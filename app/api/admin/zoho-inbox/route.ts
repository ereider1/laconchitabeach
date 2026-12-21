import { auth } from "@clerk/nextjs/server";
import { ImapFlow } from "imapflow";
import nodemailer from "nodemailer";
import PostalMime from "postal-mime";
import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/isAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGES = 50;
const MAX_MESSAGE_BYTES = 4 * 1024 * 1024;
const MAX_TOTAL_BYTES = 4 * 1024 * 1024;
const MAX_BODY_LENGTH = 10_000;
const MAX_REPLY_LENGTH = 10_000;

type MessageReference = { uidValidity: string; uid: number };

function createImapClient() {
  const smtpHost = process.env.ZOHO_SMTP_HOST ?? "smtppro.zoho.com";
  const inferredImapHost = /^smtp/i.test(smtpHost) ? smtpHost.replace(/^smtp/i, "imap") : undefined;
  const host = process.env.ZOHO_IMAP_HOST ?? inferredImapHost;
  const user = process.env.ZOHO_IMAP_USER ?? process.env.ZOHO_SMTP_USER;
  const password = process.env.ZOHO_IMAP_PASSWORD ?? process.env.ZOHO_SMTP_PASSWORD;
  const port = Number(process.env.ZOHO_IMAP_PORT ?? "993");
  if (!host || !user || !password || !Number.isInteger(port) || port < 1 || port > 65_535) {
    return null;
  }

  const client = new ImapFlow({
    host,
    port,
    secure: true,
    auth: { user, pass: password },
    logger: false,
  });
  client.on("error", (error) => console.error("Zoho IMAP client error.", error));
  return client;
}

function parseMessageReference(id: string | null): MessageReference | null {
  const match = /^(\d+):(\d+)$/.exec(id ?? "");
  if (!match) return null;
  const uid = Number(match[2]);
  if (!Number.isSafeInteger(uid) || uid < 1) return null;
  return { uidValidity: match[1], uid };
}

function getImapResponseText(error: unknown) {
  return typeof error === "object" &&
    error !== null &&
    "responseText" in error &&
    typeof error.responseText === "string"
    ? error.responseText
    : "";
}

function imapFailureResponse(error: unknown) {
  const responseText = getImapResponseText(error);
  console.error("Unable to access the Zoho inbox.", {
    message: error instanceof Error ? error.message : "Unknown IMAP error",
    responseText,
  });
  const message = /invalid credentials|authentication failed/i.test(responseText)
    ? "Zoho rejected the IMAP login. Check ZOHO_IMAP_USER and ZOHO_IMAP_PASSWORD."
    : "Unable to access Zoho Inbox. Check that IMAP is enabled and the mailbox settings are correct.";
  return NextResponse.json({ error: message }, { status: 502 });
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await isAdmin(userId))) return NextResponse.json({ error: "Admins only" }, { status: 403 });

  const client = createImapClient();
  if (!client) {
    return NextResponse.json(
      { error: "Zoho Inbox is not configured. Set valid Zoho mailbox credentials and, if needed, ZOHO_IMAP_HOST." },
      { status: 503 }
    );
  }

  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX", { readOnly: true });
    let fetchedMessages;
    let skippedCount = 0;
    let hasMore = false;
    let uidValidity = "";

    try {
      const mailbox = client.mailbox;
      if (!mailbox) throw new Error("Zoho IMAP did not select the inbox.");
      uidValidity = mailbox.uidValidity.toString();
      hasMore = mailbox.exists > MAX_MESSAGES;
      const firstSequence = Math.max(1, mailbox.exists - MAX_MESSAGES + 1);
      const recentMessages = mailbox.exists
        ? await client.fetchAll(`${firstSequence}:*`, {
            uid: true,
            size: true,
            internalDate: true,
          })
        : [];
      const selectedMessages = [];
      let totalBytes = 0;

      for (const message of recentMessages.slice().reverse()) {
        const size = message.size;
        if (
          size === undefined ||
          size > MAX_MESSAGE_BYTES ||
          totalBytes + size > MAX_TOTAL_BYTES
        ) {
          continue;
        }
        selectedMessages.push(message);
        totalBytes += size;
      }

      skippedCount = recentMessages.length - selectedMessages.length;
      fetchedMessages = selectedMessages.length
        ? await client.fetchAll(
            selectedMessages.map((message) => message.uid),
            { uid: true, source: true, internalDate: true },
            { uid: true }
          )
        : [];
    } finally {
      lock.release();
    }

    const messages = await Promise.all(
      fetchedMessages.map(async (message) => {
        if (!message.source) throw new Error(`Zoho IMAP did not return the source for message ${message.uid}.`);
        const parsed = await PostalMime.parse(message.source);
        const receivedAt = message.internalDate
          ? new Date(message.internalDate)
          : parsed.date
            ? new Date(parsed.date)
            : null;
        const date = receivedAt && !Number.isNaN(receivedAt.getTime()) ? receivedAt : null;
        const sender = parsed.from;
        const body = parsed.text?.trim() || (parsed.html ? "This email contains HTML content." : "(No message body)");

        return {
          id: `${uidValidity}:${message.uid}`,
          senderName: sender?.name || sender?.address || "Unknown sender",
          senderEmail: sender?.address ?? "",
          subject: parsed.subject || "(No subject)",
          message: body.slice(0, MAX_BODY_LENGTH),
          html: parsed.html,
          receivedAt: date?.toLocaleString() ?? "Date unavailable",
          dateTime: date?.toISOString() ?? null,
        };
      })
    );

    messages.sort((a, b) => (b.dateTime ?? "").localeCompare(a.dateTime ?? ""));
    await client.logout();

    return NextResponse.json(
      { messages, hasMore, skippedCount },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return imapFailureResponse(error);
  } finally {
    if (!client.isClosed) client.close();
  }
}

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await isAdmin(userId))) return NextResponse.json({ error: "Admins only" }, { status: 403 });

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("id" in payload) ||
    !("reply" in payload) ||
    typeof payload.id !== "string" ||
    typeof payload.reply !== "string"
  ) {
    return NextResponse.json({ error: "A message and reply are required." }, { status: 400 });
  }
  const reference = parseMessageReference(payload.id);
  const reply = payload.reply.trim();
  if (!reference || !reply || reply.length > MAX_REPLY_LENGTH) {
    return NextResponse.json({ error: `Enter a reply of 1–${MAX_REPLY_LENGTH} characters.` }, { status: 400 });
  }

  const client = createImapClient();
  if (!client) {
    return NextResponse.json({ error: "Zoho Inbox is not configured." }, { status: 503 });
  }

  let replyDetails: {
    recipient: string;
    subject: string;
    messageId?: string;
    references?: string;
  } | null = null;
  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX", { readOnly: true });
    try {
      const mailbox = client.mailbox;
      if (!mailbox || mailbox.uidValidity.toString() !== reference.uidValidity) {
        return NextResponse.json({ error: "This email is no longer in the inbox. Refresh and try again." }, { status: 404 });
      }

      const original = await client.fetchOne(
        String(reference.uid),
        { uid: true, source: true },
        { uid: true }
      );
      if (!original || !original.source) {
        return NextResponse.json({ error: "This email is no longer in the inbox. Refresh and try again." }, { status: 404 });
      }

      const parsed = await PostalMime.parse(original.source);
      const recipient = parsed.replyTo?.find((address) => address.address)?.address ?? parsed.from?.address;
      if (!recipient) {
        return NextResponse.json({ error: "This email has no valid reply address." }, { status: 409 });
      }
      const originalSubject = parsed.subject?.trim() || "(No subject)";
      replyDetails = {
        recipient,
        subject: /^re:/i.test(originalSubject) ? originalSubject : `Re: ${originalSubject}`,
        messageId: parsed.messageId,
        references: [parsed.references, parsed.messageId].filter(Boolean).join(" "),
      };
    } finally {
      lock.release();
    }
    await client.logout();
  } catch (error) {
    return imapFailureResponse(error);
  } finally {
    if (!client.isClosed) client.close();
  }

  if (!replyDetails) {
    return NextResponse.json({ error: "Unable to read the original email." }, { status: 502 });
  }

  const smtpHost = process.env.ZOHO_SMTP_HOST ?? "smtppro.zoho.com";
  const smtpPort = Number(process.env.ZOHO_SMTP_PORT ?? "465");
  const smtpUser = process.env.ZOHO_IMAP_USER ?? process.env.ZOHO_SMTP_USER;
  const smtpPassword = process.env.ZOHO_IMAP_PASSWORD ?? process.env.ZOHO_SMTP_PASSWORD;
  const fromAddress = process.env.ZOHO_FROM_EMAIL;
  if (!smtpUser || !smtpPassword || !fromAddress || !Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65_535) {
    return NextResponse.json({ error: "Zoho SMTP is not configured to send replies." }, { status: 503 });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPassword },
    });
    await transporter.sendMail({
      from: fromAddress,
      to: replyDetails.recipient,
      subject: replyDetails.subject,
      text: reply,
      ...(replyDetails.messageId ? { inReplyTo: replyDetails.messageId } : {}),
      ...(replyDetails.references ? { references: replyDetails.references } : {}),
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Zoho SMTP rejected an inbox reply.", error);
    return NextResponse.json({ error: "Zoho could not send this reply. Check the SMTP host, sender address, and Zoho app password." }, { status: 502 });
  }
}

export async function DELETE(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await isAdmin(userId))) return NextResponse.json({ error: "Admins only" }, { status: 403 });

  const reference = parseMessageReference(request.nextUrl.searchParams.get("id"));
  if (!reference) return NextResponse.json({ error: "A valid email is required." }, { status: 400 });

  const client = createImapClient();
  if (!client) return NextResponse.json({ error: "Zoho Inbox is not configured." }, { status: 503 });

  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX");
    try {
      const mailbox = client.mailbox;
      if (!mailbox || mailbox.uidValidity.toString() !== reference.uidValidity) {
        return NextResponse.json({ error: "This email is no longer in the inbox. Refresh and try again." }, { status: 404 });
      }

      const folders = await client.list();
      const trash = folders.find((folder) => folder.specialUse === "\\Trash")
        ?? folders.find((folder) => /(^|[/.])trash$/i.test(folder.path));
      if (!trash) {
        return NextResponse.json({ error: "Could not find Zoho Trash; the email was not deleted." }, { status: 503 });
      }

      const result = await client.messageMove(reference.uid, trash.path, { uid: true });
      if (!result) return NextResponse.json({ error: "Zoho could not move this email to Trash." }, { status: 502 });
    } finally {
      lock.release();
    }
    await client.logout();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return imapFailureResponse(error);
  } finally {
    if (!client.isClosed) client.close();
  }
}

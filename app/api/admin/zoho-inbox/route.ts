import { auth } from "@clerk/nextjs/server";
import { ImapFlow } from "imapflow";
import PostalMime from "postal-mime";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/isAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGES = 50;
const MAX_MESSAGE_BYTES = 4 * 1024 * 1024;
const MAX_TOTAL_BYTES = 4 * 1024 * 1024;
const MAX_BODY_LENGTH = 10_000;

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await isAdmin(userId))) return NextResponse.json({ error: "Admins only" }, { status: 403 });

  const smtpHost = process.env.ZOHO_SMTP_HOST ?? "smtppro.zoho.com";
  const inferredImapHost = /^smtp/i.test(smtpHost) ? smtpHost.replace(/^smtp/i, "imap") : undefined;
  const host = process.env.ZOHO_IMAP_HOST ?? inferredImapHost;
  const user = process.env.ZOHO_IMAP_USER ?? process.env.ZOHO_SMTP_USER;
  const password = process.env.ZOHO_IMAP_PASSWORD ?? process.env.ZOHO_SMTP_PASSWORD;
  const port = Number(process.env.ZOHO_IMAP_PORT ?? "993");
  if (!host || !user || !password || !Number.isInteger(port) || port < 1 || port > 65_535) {
    return NextResponse.json(
      { error: "Zoho Inbox is not configured. Set valid Zoho mailbox credentials and, if needed, ZOHO_IMAP_HOST." },
      { status: 503 }
    );
  }

  const client = new ImapFlow({
    host,
    port,
    secure: true,
    auth: { user, pass: password },
    logger: false,
  });
  client.on("error", (error) => console.error("Zoho IMAP client error.", error));

  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX", { readOnly: true });
    let fetchedMessages;
    let skippedCount = 0;
    let hasMore = false;

    try {
      const mailbox = client.mailbox;
      if (!mailbox) throw new Error("Zoho IMAP did not select the inbox.");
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
        const body = parsed.text?.trim() || (parsed.html ? "HTML email — open Zoho Mail to view its content." : "(No message body)");

        return {
          id: String(message.uid),
          senderName: sender?.name || sender?.address || "Unknown sender",
          senderEmail: sender?.address ?? "",
          subject: parsed.subject || "(No subject)",
          message: body.slice(0, MAX_BODY_LENGTH),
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
    const responseText =
      typeof error === "object" &&
      error !== null &&
      "responseText" in error &&
      typeof error.responseText === "string"
        ? error.responseText
        : "";
    console.error("Unable to load the Zoho inbox.", {
      message: error instanceof Error ? error.message : "Unknown IMAP error",
      responseText,
    });
    if (/invalid credentials|authentication failed/i.test(responseText)) {
      return NextResponse.json(
        {
          error: "Zoho rejected the IMAP login. Set ZOHO_IMAP_USER to the full mailbox address and ZOHO_IMAP_PASSWORD to a Zoho app-specific password, then confirm IMAP is enabled.",
        },
        { status: 502 }
      );
    }
    return NextResponse.json(
      { error: "Unable to load Zoho Inbox. Check that IMAP is enabled and the mailbox settings are correct." },
      { status: 502 }
    );
  } finally {
    if (!client.isClosed) client.close();
  }
}

"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

type ZohoInboxMessage = {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  html?: string;
  receivedAt: string;
  dateTime: string | null;
};

type InboxResponse = {
  error?: string;
  messages?: ZohoInboxMessage[];
  hasMore?: boolean;
  skippedCount?: number;
};

export default function AdminZohoInbox() {
  const [messages, setMessages] = useState<ZohoInboxMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [skippedCount, setSkippedCount] = useState(0);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [htmlOpenIds, setHtmlOpenIds] = useState<string[]>([]);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const busy = sendingId !== null || deletingId !== null;

  useEffect(() => {
    const controller = new AbortController();

    void fetch("/api/admin/zoho-inbox", { signal: controller.signal })
      .then(async (response) => {
        const result: InboxResponse = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Unable to load Zoho Inbox.");
        setError(null);
        setMessages(result.messages ?? []);
        setHasMore(result.hasMore ?? false);
        setSkippedCount(result.skippedCount ?? 0);
      })
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load Zoho Inbox.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [refreshVersion]);

  async function sendReply(message: ZohoInboxMessage) {
    const reply = replyText.trim();
    if (!reply) return;

    setSendingId(message.id);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch("/api/admin/zoho-inbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: message.id, reply }),
      });
      const result: InboxResponse = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to send this reply.");

      setReplyingId(null);
      setReplyText("");
      setSuccess(`Reply sent to ${message.senderEmail}.`);
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Unable to send this reply.");
    } finally {
      setSendingId(null);
    }
  }

  async function moveToTrash(message: ZohoInboxMessage) {
    if (!confirm("Move this email to Zoho Trash? You can restore it from Trash later.")) return;

    setDeletingId(message.id);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch(`/api/admin/zoho-inbox?id=${encodeURIComponent(message.id)}`, {
        method: "DELETE",
      });
      const result: InboxResponse = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to move this email to Trash.");

      setMessages((currentMessages) => currentMessages.filter((current) => current.id !== message.id));
      setReplyingId((current) => current === message.id ? null : current);
      setSuccess("Email moved to Zoho Trash.");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to move this email to Trash.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="mb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl text-ink">Zoho Inbox</h3>
          <p className="mt-1 text-sm text-ink/60">Recent incoming messages. Viewing here does not mark them as read.</p>
        </div>
        <div className="flex items-center gap-3">
          <a href="https://mail.zoho.com/" target="_blank" rel="noreferrer" className="text-xs font-semibold text-marina underline underline-offset-2">
            Open Zoho Mail
          </a>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(null);
              setRefreshVersion((version) => version + 1);
            }}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-marina/30 px-3 py-2 text-xs font-semibold text-marina transition hover:bg-sand/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {loading ? "Loading…" : "Refresh"}
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl bg-coral/10 px-4 py-3 text-sm text-coral">{error}</p>}
      {success && <p role="status" className="mb-4 rounded-xl bg-marina/10 px-4 py-3 text-sm text-marina">{success}</p>}
      {loading && messages.length === 0 && !error && (
        <p className="rounded-2xl bg-sand/55 px-5 py-8 text-sm text-ink/60">Loading Zoho Inbox…</p>
      )}
      {!loading && !error && messages.length === 0 && (
        <p className="rounded-2xl bg-sand/55 px-5 py-8 text-sm text-ink/60">No messages in the Zoho inbox.</p>
      )}

      {messages.length > 0 && (
        <>
          {(hasMore || skippedCount > 0) && (
            <p className="mb-3 text-xs text-ink/55">
              Showing recent messages{hasMore ? " (up to 50 newest)" : ""}
              {skippedCount > 0 ? `; ${skippedCount} large message${skippedCount === 1 ? " was" : "s were"} omitted.` : "."}
            </p>
          )}
          <ul className="space-y-3">
            {messages.map((message) => (
              <li key={message.id} className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <h4 className="break-words font-display text-lg text-ink">{message.subject}</h4>
                    <p className="mt-1 break-all text-sm text-ink/70">
                      {message.senderName}
                      {message.senderEmail && <> · <a href={`mailto:${message.senderEmail}`} className="text-marina underline underline-offset-2">{message.senderEmail}</a></>}
                    </p>
                  </div>
                  <time dateTime={message.dateTime ?? undefined} className="shrink-0 text-xs text-ink/50">{message.receivedAt}</time>
                </div>
                <p className="mt-4 whitespace-pre-wrap break-words rounded-xl bg-sand/30 px-4 py-3 text-sm leading-7 text-ink/85">
                  {message.message}
                </p>
                {message.html && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() =>
                        setHtmlOpenIds((currentIds) =>
                          currentIds.includes(message.id)
                            ? currentIds.filter((id) => id !== message.id)
                            : [...currentIds, message.id]
                        )
                      }
                      className="text-xs font-semibold text-marina underline underline-offset-2"
                      aria-expanded={htmlOpenIds.includes(message.id)}
                    >
                      {htmlOpenIds.includes(message.id) ? "Hide HTML" : "View HTML"}
                    </button>
                    {htmlOpenIds.includes(message.id) && (
                      <iframe
                        title={`HTML email: ${message.subject}`}
                        srcDoc={message.html}
                        sandbox=""
                        className="mt-3 h-[480px] w-full rounded-xl border border-ink/10 bg-white"
                      />
                    )}
                  </div>
                )}
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setSuccess(null);
                      setReplyText("");
                      setReplyingId((current) => current === message.id ? null : message.id);
                    }}
                    disabled={busy}
                    className="rounded-full border border-marina/30 px-4 py-2 text-xs font-semibold text-marina transition hover:bg-sand/50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {replyingId === message.id ? "Cancel reply" : "Respond"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void moveToTrash(message)}
                    disabled={busy}
                    className="rounded-full border border-coral/30 px-4 py-2 text-xs font-semibold text-coral transition hover:bg-coral/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === message.id ? "Moving…" : "Move to Trash"}
                  </button>
                </div>
                {replyingId === message.id && (
                  <form
                    className="mt-4 border-t border-ink/10 pt-4"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void sendReply(message);
                    }}
                  >
                    <label htmlFor={`zoho-reply-${message.id}`} className="mb-2 block text-sm font-semibold text-ink">
                      Reply to {message.senderName} ({message.senderEmail})
                    </label>
                    <textarea
                      id={`zoho-reply-${message.id}`}
                      rows={5}
                      maxLength={10_000}
                      value={replyText}
                      onChange={(event) => setReplyText(event.target.value)}
                      placeholder="Write your reply…"
                      className="w-full resize-y rounded-xl border border-marina/20 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-marina focus:ring-1 focus:ring-marina"
                      disabled={sendingId === message.id}
                      required
                    />
                    <div className="mt-3 flex justify-end">
                      <button
                        type="submit"
                        disabled={busy || !replyText.trim()}
                        className="rounded-full bg-marina px-4 py-2 text-xs font-semibold text-white transition hover:bg-marina-light disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {sendingId === message.id ? "Sending…" : "Send Reply"}
                      </button>
                    </div>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

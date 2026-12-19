"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

type ZohoInboxMessage = {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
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
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

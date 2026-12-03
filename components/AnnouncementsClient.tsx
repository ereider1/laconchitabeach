"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { getAnnouncementAuthorName } from "@/lib/announcementAuthor";
import AnnouncementMediaCarousel from "@/components/AnnouncementMediaCarousel";
import ResidentComments from "@/components/ResidentComments";

type Announcement = {
  _id: string;
  title: string;
  body: string;
  category: string;
  pinned: boolean;
  authorName: string;
  createdAt: string;
  imageDocumentId?: string;
  imageDocumentIds?: string[];
  pdfDocumentId?: string | null;
  pdfDocumentName?: string | null;
};

export default function AnnouncementsClient({ isAdmin }: { isAdmin: boolean }) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", category: "general", pinned: false });

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/announcements");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to load announcements");
      setAnnouncements(data.announcements);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (loading || !window.location.hash) return;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [loading, announcements]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPosting(true);
    setError(null);
    try {
      const res = await fetch("/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to post");
      setForm({ title: "", body: "", category: "general", pinned: false });
      await load();
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setPosting(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Announcements</h1>
      <p className="mt-2 text-ink/60">Board updates, closures, and safety notices.</p>

      {isAdmin && (
        <div className="mt-8">
          {!formOpen && (
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="rounded-full bg-marina px-5 py-2 text-sm font-semibold text-fog transition hover:bg-marina-light"
            >
              Post announcement
            </button>
          )}
          {formOpen && (
            <form onSubmit={submit} className="space-y-3 rounded-xl border border-ink/10 p-5">
              <div className="flex items-center justify-between gap-4">
                <p className="font-display text-lg text-marina">Post an announcement</p>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="text-sm font-semibold text-ink/55 transition hover:text-ink"
                >
                  Cancel
                </button>
              </div>
              <input
                className="w-full rounded-lg border border-ink/15 px-3 py-2 text-sm"
                placeholder="Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
              <textarea
                className="w-full rounded-lg border border-ink/15 px-3 py-2 text-sm"
                placeholder="Details"
                rows={3}
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                required
              />
              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
                <select
                  className="rounded-lg border border-ink/15 px-3 py-2 text-sm"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="general">General</option>
                  <option value="safety">Safety</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="event">Event</option>
                </select>
                <label className="flex items-center gap-2 text-sm text-ink/70">
                  <input
                    type="checkbox"
                    checked={form.pinned}
                    onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                  />
                  Pin to top
                </label>
                <button
                  type="submit"
                  disabled={posting}
                  className="rounded-full bg-marina px-5 py-2 text-sm font-semibold text-fog disabled:opacity-50 sm:ml-auto"
                >
                  {posting ? "Posting…" : "Post announcement"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {error && <p className="mt-4 text-sm text-coral">{error}</p>}

      <div className="mt-8 space-y-4">
        {loading && <p className="text-sm text-ink/60">Loading…</p>}
        {!loading && announcements.length === 0 && !error && (
          <p className="text-sm text-ink/60">No announcements yet.</p>
        )}
        {announcements.map((a) => (
          <article id={`announcement-${a._id}`} key={a._id} tabIndex={-1} className="rounded-xl border border-ink/10 p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              {(a.imageDocumentIds?.length || a.imageDocumentId) && <div className="w-full shrink-0 sm:w-28"><AnnouncementMediaCarousel announcementId={a._id} imageDocumentIds={a.imageDocumentIds?.length ? a.imageDocumentIds : [a.imageDocumentId as string]} /></div>}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {a.pinned && <span className="text-xs font-semibold text-coral">PINNED</span>}
                  <span className="text-xs uppercase tracking-wider text-dune">{a.category}</span>
                </div>
                <h3 className="mt-1 font-display text-xl text-ink">{a.title}</h3>
                <p className="mt-2 text-sm text-ink/70">{a.body}</p>
                {a.pdfDocumentId && (
                  <a
                    href={`/api/announcements/${a._id}/pdf`}
                    className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-marina underline underline-offset-4"
                  >
                    <Download className="h-4 w-4" />
                    {a.pdfDocumentName ?? "Download PDF"}
                  </a>
                )}
                <p className="mt-3 text-xs text-ink/40">
                  {getAnnouncementAuthorName(a.authorName)} &middot; {new Date(a.createdAt).toLocaleDateString()}
                </p>
                <ResidentComments targetType="announcement" targetId={a._id} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

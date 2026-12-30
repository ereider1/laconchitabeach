"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import InlineEditableText from "@/components/InlineEditableText";
import type { DonatePageContent as DonatePageContentType } from "@/lib/donatePageContent";

type Props = {
  content: DonatePageContentType;
  onChange?: (content: DonatePageContentType) => void;
};

export default function DonatePageContent({ content, onChange }: Props) {
  const [qrImageUrlDraft, setQrImageUrlDraft] = useState(content.qrImageUrl);
  const [zelleDialogOpen, setZelleDialogOpen] = useState(false);
  const [zelleCopyStatus, setZelleCopyStatus] = useState("");
  const zelleDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = zelleDialogRef.current;
    if (!dialog) return;

    if (zelleDialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!zelleDialogOpen && dialog.open) {
      dialog.close();
    }
  }, [zelleDialogOpen]);

  async function copyZelleEmail() {
    try {
      await navigator.clipboard.writeText(content.email);
      setZelleCopyStatus("Zelle email copied.");
    } catch {
      setZelleCopyStatus("Copy unavailable. Select and copy the email above.");
    }
  }

  function text<K extends keyof DonatePageContentType>(
    field: K,
    label: string,
    className: string,
    multiline = false,
    rows = 3,
  ) {
    const value = content[field];
    if (typeof value !== "string") return null;
    return onChange ? (
      <InlineEditableText
        label={label}
        value={value}
        onChange={(next) => onChange({ ...content, [field]: next })}
        className={className}
        multiline={multiline}
        rows={rows}
      />
    ) : (
      <span className={className}>{value}</span>
    );
  }

  function updateOtherWay(index: number, field: "label" | "description", value: string) {
    onChange?.({
      ...content,
      otherWays: content.otherWays.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    });
  }

  return (
    <>
      <section className="subpage-hero">
        <div>
          <p className="eyebrow text-white/75">
            {text("eyebrow", "Donate page eyebrow", "inline-block")}
          </p>
          <h1 className="mt-3 text-4xl font-bold uppercase tracking-[-0.05em] sm:text-6xl">
            {text("title", "Donate page title", "inline-block")}
          </h1>
        </div>
      </section>
      <article className="content-card relative max-w-4xl px-7 py-10 sm:px-12 sm:py-14">
        <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-start">
          <div className="space-y-4 text-base leading-8 text-ink/70 sm:text-lg">
            <p>{text("greeting", "Greeting", "inline-block w-full")}</p>
            <p>{text("holidayMessage", "Opening message", "inline-block w-full")}</p>
            <p>
              {text("requestParagraph", "Donation request", "inline-block w-full", true, 5)}
            </p>
          </div>
          <figure className="mx-auto w-full max-w-[220px] rounded-2xl border border-marina/10 bg-white p-3 shadow-sm sm:mx-0">
            <Image
              src={content.qrImageUrl}
              alt={content.qrImageAlt}
              width={1460}
              height={1460}
              className="h-auto w-full"
              unoptimized
            />
            <figcaption className="mt-2 text-center text-xs font-semibold uppercase tracking-[0.12em] text-ink/55">
              {text("qrCaption", "QR code caption", "inline-block")}
            </figcaption>
            <button
              type="button"
              onClick={() => {
                setZelleCopyStatus("");
                setZelleDialogOpen(true);
              }}
              className="mt-3 inline-flex w-full justify-center rounded-full bg-marina px-3 py-2.5 text-xs font-bold text-white transition hover:bg-marina-light"
            >
              Donate with Zelle
            </button>
            <a
              href="https://www.paypal.com/donate/?hosted_button_id=MERN9MCHR2BZY"
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex w-full justify-center rounded-full bg-[#003087] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#001f5b]"
            >
              Donate with PayPal
            </a>
            {onChange && (
              <div className="mt-3 space-y-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-ink/55">
                  QR code image URL
                  <input
                    type="url"
                    value={qrImageUrlDraft}
                    onChange={(event) => setQrImageUrlDraft(event.target.value)}
                    onBlur={() => {
                      const candidate = qrImageUrlDraft.trim();
                      const isLocalPath = candidate.startsWith("/") && !candidate.startsWith("//");
                      let isWebUrl = false;
                      try {
                        isWebUrl = ["http:", "https:"].includes(new URL(candidate).protocol);
                      } catch {
                        isWebUrl = false;
                      }
                      if (isLocalPath || isWebUrl) {
                        onChange({ ...content, qrImageUrl: candidate });
                      } else {
                        setQrImageUrlDraft(content.qrImageUrl);
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-marina/30 px-2 py-1.5 text-xs font-normal normal-case tracking-normal text-ink"
                  />
                </label>
                <div className="text-xs text-ink/60">
                  Image description:{" "}
                  <InlineEditableText
                    label="QR code image description"
                    value={content.qrImageAlt}
                    onChange={(qrImageAlt) => onChange({ ...content, qrImageAlt })}
                    className="inline-block"
                  />
                </div>
              </div>
            )}
          </figure>
        </div>

        <section className="mt-8 border-t border-marina/10 pt-7">
          <h2 className="text-xl font-bold tracking-[-0.03em] text-marina">
            {text("howToGiveHeading", "How to give heading", "inline-block")}
          </h2>
          <p className="mt-3 leading-7 text-ink/70">
            {text("howToGiveBeforeEmail", "How to give text before email", "inline")}
            {onChange ? (
              <InlineEditableText
                label="Donation email link text"
                value={content.emailLinkText}
                onChange={(emailLinkText) => onChange({ ...content, emailLinkText })}
                className="font-semibold text-marina"
              />
            ) : (
              <a
                href={`mailto:${content.email}`}
                className="font-semibold text-marina underline decoration-marina/40 underline-offset-4 hover:decoration-marina"
              >
                {content.emailLinkText}
              </a>
            )}
            {text("howToGiveAfterEmail", "How to give text after email", "inline", true, 3)}
          </p>
          {onChange && (
            <p className="mt-3 text-sm text-ink/60">
              Contact email:{" "}
              <InlineEditableText
                label="Donation contact email"
                value={content.email}
                onChange={(email) => onChange({ ...content, email })}
                className="inline-block"
              />
            </p>
          )}
        </section>

        <section className="mt-8 border-t border-marina/10 pt-7">
          <h2 className="text-xl font-bold tracking-[-0.03em] text-marina">
            {text("whySupportHeading", "Why your support matters heading", "inline-block")}
          </h2>
          <p className="mt-3 leading-7 text-ink/70">
            {text("whySupportParagraph", "Why your support matters text", "inline-block w-full", true, 5)}
          </p>
        </section>

        <section className="mt-8 border-t border-marina/10 pt-7">
          <h2 className="text-xl font-bold tracking-[-0.03em] text-marina">
            {text("accomplishmentsHeading", "Accomplishments heading", "inline-block")}
          </h2>
          <p className="mt-3 leading-7 text-ink/70">
            {text("accomplishmentsIntro", "Accomplishments introduction", "inline-block w-full")}
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6 leading-7 text-ink/70 marker:text-ocean">
            {content.accomplishments.map((item, index) => (
              <li key={`accomplishment-${index}`}>
                {onChange ? (
                  <InlineEditableText
                    label={`Accomplishment ${index + 1}`}
                    value={item}
                    onChange={(value) =>
                      onChange({
                        ...content,
                        accomplishments: content.accomplishments.map((current, currentIndex) =>
                          currentIndex === index ? value : current,
                        ),
                      })
                    }
                    className="inline-block w-full"
                    multiline
                    rows={2}
                  />
                ) : (
                  item
                )}
                {onChange && (
                  <button
                    type="button"
                    aria-label={`Remove accomplishment ${index + 1}`}
                    onClick={() =>
                      onChange({
                        ...content,
                        accomplishments: content.accomplishments.filter(
                          (_, currentIndex) => currentIndex !== index,
                        ),
                      })
                    }
                    className="ml-2 text-[10px] font-bold uppercase tracking-wider text-coral hover:underline"
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
          {onChange && (
            <button
              type="button"
              onClick={() =>
                onChange({ ...content, accomplishments: [...content.accomplishments, "New accomplishment"] })
              }
              disabled={content.accomplishments.length >= 30}
              className="mt-3 rounded-full border border-dashed border-marina/40 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-marina hover:bg-sand disabled:opacity-50"
            >
              Add accomplishment
            </button>
          )}
          <p className="mt-4 leading-7 text-ink/70">
            {text("accomplishmentsOutro", "Accomplishments closing text", "inline-block w-full", true, 4)}
          </p>
        </section>

        <section className="mt-8 border-t border-marina/10 pt-7">
          <h2 className="text-xl font-bold tracking-[-0.03em] text-marina">
            {text("otherWaysHeading", "Other ways to help heading", "inline-block")}
          </h2>
          <p className="mt-3 leading-7 text-ink/70">
            {text("otherWaysIntro", "Other ways to help introduction", "inline-block w-full")}
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6 leading-7 text-ink/70 marker:text-ocean">
            {content.otherWays.map((item, index) => (
              <li key={`other-way-${index}`}>
                {onChange ? (
                  <>
                    <InlineEditableText
                      label={`Other way ${index + 1} label`}
                      value={item.label}
                      onChange={(value) => updateOtherWay(index, "label", value)}
                      className="inline-block font-semibold text-ink"
                    />
                    {": "}
                    <InlineEditableText
                      label={`Other way ${index + 1} description`}
                      value={item.description}
                      onChange={(value) => updateOtherWay(index, "description", value)}
                      className="inline-block"
                      multiline
                      rows={2}
                    />
                    <button
                      type="button"
                      aria-label={`Remove other way ${index + 1}`}
                      onClick={() =>
                        onChange({
                          ...content,
                          otherWays: content.otherWays.filter((_, currentIndex) => currentIndex !== index),
                        })
                      }
                      className="ml-2 text-[10px] font-bold uppercase tracking-wider text-coral hover:underline"
                    >
                      Remove
                    </button>
                  </>
                ) : (
                  <>
                    <strong className="text-ink">{item.label}: </strong>
                    {item.description}
                  </>
                )}
              </li>
            ))}
          </ul>
          {onChange && (
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...content,
                  otherWays: [...content.otherWays, { label: "New way to help", description: "Add a description." }],
                })
              }
              disabled={content.otherWays.length >= 20}
              className="mt-3 rounded-full border border-dashed border-marina/40 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-marina hover:bg-sand disabled:opacity-50"
            >
              Add another way
            </button>
          )}
        </section>

        <section className="mt-8 border-t border-marina/10 pt-7">
          <p className="leading-7 text-ink/70">
            {text("closing", "Closing message", "inline-block w-full", true, 3)}
          </p>
          <p className="mt-5 font-bold text-marina">
            {text("signoff", "Sign-off", "inline-block")}
          </p>
          <p className="mt-3 leading-7 text-ink/70">
            {text("directorName", "Director name", "inline-block")}
            <br />
            {text("directorTitle", "Director title", "inline-block")}
            <br />
            {onChange ? (
              <InlineEditableText
                label="Donation contact phone"
                value={content.phoneDisplay}
                onChange={(phoneDisplay) => onChange({ ...content, phoneDisplay })}
                className="inline-block font-semibold text-marina"
              />
            ) : (
              <a
                href={`tel:${content.phone}`}
                className="font-semibold text-marina underline decoration-marina/40 underline-offset-4 hover:decoration-marina"
              >
                {content.phoneDisplay}
              </a>
            )}
            <br />
            {!onChange && (
              <a
                href={`mailto:${content.email}`}
                className="font-semibold text-marina underline decoration-marina/40 underline-offset-4 hover:decoration-marina"
              >
                {content.email}
              </a>
            )}
          </p>
          {onChange && (
            <p className="mt-2 text-sm text-ink/60">
              Phone link:{" "}
              <InlineEditableText
                label="Donation contact phone link"
                value={content.phone}
                onChange={(phone) => onChange({ ...content, phone })}
                className="inline-block"
              />
            </p>
          )}
        </section>
      </article>
      <dialog
        ref={zelleDialogRef}
        aria-labelledby="zelle-payment-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setZelleDialogOpen(false);
          }
        }}
        onCancel={(event) => {
          event.preventDefault();
          setZelleDialogOpen(false);
        }}
        onClose={() => setZelleDialogOpen(false)}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-marina/15 bg-white p-0 text-ink shadow-2xl backdrop:bg-deep-ocean/60"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Quick and secure</p>
              <h2 id="zelle-payment-title" className="mt-1 text-2xl font-bold text-marina">
                Donate with Zelle
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setZelleDialogOpen(false)}
              className="rounded-full border border-marina/20 px-3 py-1.5 text-sm font-semibold text-ink/70 hover:bg-sand"
            >
              Close
            </button>
          </div>

          <p className="mt-4 leading-7 text-ink/70">
            Send your donation from your bank or credit union app. Choose Zelle, then scan the
            code or use the recipient email below.
          </p>

          <figure className="mx-auto mt-5 w-fit rounded-xl border border-marina/10 bg-white p-3">
            <Image
              src={content.qrImageUrl}
              alt="Zelle payment QR code for La Conchita"
              width={1460}
              height={1460}
              className="h-40 w-40"
              unoptimized
            />
            <figcaption className="mt-2 text-center text-xs text-ink/55">
              Scan with your bank&apos;s Zelle feature
            </figcaption>
          </figure>

          <div className="mt-5 rounded-xl bg-sand p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-ink/55">Zelle email</p>
            <p className="mt-1 break-all font-semibold text-ink">{content.email}</p>
            <button
              type="button"
              onClick={() => void copyZelleEmail()}
              className="mt-3 rounded-full bg-marina px-4 py-2 text-sm font-bold text-white transition hover:bg-marina-light"
            >
              Copy Zelle email
            </button>
            <p aria-live="polite" className="mt-2 min-h-5 text-sm text-ink/70">
              {zelleCopyStatus}
            </p>
          </div>

          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-ink/70 marker:font-bold marker:text-marina">
            <li>Open Zelle in your bank or credit union app and choose Send.</li>
            <li>Scan the QR code, or enter the email above as the recipient.</li>
            <li>Enter your donation amount and review the recipient details before sending.</li>
          </ol>
        </div>
      </dialog>
    </>
  );
}

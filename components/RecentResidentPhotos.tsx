"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type Photo = { _id: string; caption?: string; thumbnailUrl: string };

export default function RecentResidentPhotos({ photos }: { photos: Photo[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const currentCarouselIndex = photos.length > 0 ? carouselIndex % photos.length : 0;
  const current = active === null ? null : photos[active];

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowLeft") {
        setActive((value) => value === null ? null : (value + photos.length - 1) % photos.length);
      }
      if (e.key === "ArrowRight") {
        setActive((value) => value === null ? null : (value + 1) % photos.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, photos.length]);

  function move(direction: number) {
    setActive((value) => value === null ? null : (value + direction + photos.length) % photos.length);
  }

  function moveCarousel(direction: number) {
    setCarouselIndex((value) => (value + direction + photos.length) % photos.length);
  }

  return (
    <section className="mb-10 rounded-2xl border border-ink/10 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg text-marina">Local Pics</h2>
          <p className="mt-1 text-sm text-ink/55">Moments shared by your neighbors.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/portal/gallery?upload=1" className="rounded-full bg-marina px-4 py-2 text-sm font-semibold text-white transition hover:bg-marina/90">
            Submit Your Photos
          </Link>
        </div>
      </div>
      {photos.length === 0 ? (
        <p className="rounded-lg bg-sand/50 px-4 py-5 text-sm text-ink/60">
          No resident photos yet. Share the first one from the gallery.
        </p>
      ) : (
        <div role="region" aria-label="Local Pics carousel" className="w-full">
          <div className="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1 lg:hidden">
            {[...photos, ...photos].map((photo, index) => (
              <button
                key={`${photo._id}-${index}`}
                type="button"
                onClick={() => setActive(index % photos.length)}
                className="group relative aspect-square w-[calc(25%-0.375rem)] min-w-[calc(25%-0.375rem)] snap-start overflow-hidden rounded-lg bg-sand focus:outline-none focus:ring-2 focus:ring-marina"
              >
                <Image
                  src={photo.thumbnailUrl}
                  alt={photo.caption || "Resident beach photo"}
                  fill
                  sizes="25vw"
                  className="object-cover"
                  unoptimized
                />
              </button>
            ))}
          </div>
          <div className="hidden items-center gap-3 lg:flex">
            <button
              type="button"
              onClick={() => moveCarousel(-1)}
              aria-label="Previous photo"
              className="grid h-9 w-8 shrink-0 place-items-center text-ink/60 transition hover:text-ink"
            >
              <ChevronLeft className="h-7 w-7" />
            </button>
            <div className="grid min-w-0 flex-1 grid-cols-3 gap-4">
              {Array.from({ length: Math.min(3, photos.length) }, (_, offset) => {
                const photoIndex = (currentCarouselIndex + offset) % photos.length;
                const photo = photos[photoIndex];

                return (
                  <button
                    key={photo._id}
                    type="button"
                    onClick={() => setActive(photoIndex)}
                    className="group relative aspect-[4/3] min-w-0 overflow-hidden rounded-lg bg-sand focus:outline-none focus:ring-2 focus:ring-marina"
                  >
                    <Image
                      src={photo.thumbnailUrl}
                      alt={photo.caption || "Resident beach photo"}
                      fill
                      sizes="(min-width: 1024px) 30vw, 100vw"
                      className="object-cover"
                      unoptimized
                    />
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => moveCarousel(1)}
              aria-label="Next photo"
              className="grid h-9 w-8 shrink-0 place-items-center text-ink/60 transition hover:text-ink"
            >
              <ChevronRight className="h-7 w-7" />
            </button>
          </div>
        </div>
      )}
      {current && active !== null && (
        <>
          <div role="dialog" aria-modal="true" aria-label="Mobile vertical photo gallery" className="fixed inset-0 z-50 overflow-y-auto bg-ink sm:hidden">
            <div className="sticky right-0 top-0 z-10 flex justify-end p-3">
              <button type="button" onClick={() => setActive(null)} aria-label="Close photo gallery" className="rounded-full bg-white p-2 text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>
            {photos.map((photo) => (
              <div key={`${photo._id}-full`} className="relative aspect-[4/3] w-full">
                <Image
                  src={`/api/gallery/${photo._id}/image`}
                  alt={photo.caption || "Resident beach photo"}
                  fill
                  sizes="100vw"
                  className="object-cover"
                  unoptimized
                />
                <p className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink/80 p-4 pt-10 text-sm text-white">
                  {photo.caption}
                </p>
              </div>
            ))}
          </div>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Recent photo viewer"
            className="fixed inset-0 z-50 hidden items-center justify-center bg-ink/85 p-3 sm:flex sm:p-6"
            onClick={() => setActive(null)}
            onTouchStart={(e) => setTouchStart(e.changedTouches[0]?.clientX ?? null)}
            onTouchEnd={(e) => {
              if (touchStart === null) return;
              const distance = (e.changedTouches[0]?.clientX ?? touchStart) - touchStart;
              if (Math.abs(distance) > 45) move(distance < 0 ? 1 : -1);
              setTouchStart(null);
            }}
          >
            <div className="relative h-[min(78vh,42rem)] w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
              <Image
                src={`/api/gallery/${current._id}/image`}
                alt={current.caption || "Resident beach photo"}
                fill
                sizes="100vw"
                className="object-contain"
                unoptimized
              />
              <button type="button" onClick={() => setActive(null)} aria-label="Close photo viewer" className="absolute right-0 top-0 rounded-full bg-white p-2 text-ink">
                <X className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => move(-1)} aria-label="Previous photo" className="absolute left-1 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-ink shadow">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => move(1)} aria-label="Next photo" className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-ink shadow">
                <ChevronRight className="h-5 w-5" />
              </button>
              <p className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink/80 p-4 pt-10 text-sm text-white">
                {current.caption}
              </p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

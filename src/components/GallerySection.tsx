import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';
import { WEDDING_DATA } from '../data/wedding';
import { BENGALI_COPY, type SiteLang } from '../data/translations';
import { CornerFiligree, OrnamentalDivider } from './RajbariMotifs';

export const GallerySection: React.FC<{ lang?: SiteLang }> = ({ lang = 'en' }) => {
  const isBn = lang === 'bn';
  const photos = WEDDING_DATA.gallery;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const openLightbox = (index: number, triggerEl: HTMLElement | null) => {
    lastFocusedRef.current = triggerEl;
    setActiveIndex(index);
  };

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
    window.setTimeout(() => {
      lastFocusedRef.current?.focus();
    }, 0);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev - 1 + photos.length) % photos.length));
  }, [photos.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
  }, [photos.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  if (photos.length === 0) return null;

  return (
    <section
      id="gallery"
      data-nav-surface="light"
      aria-labelledby="gallery-heading"
      className="on-ivory stationery-surface reveal-section relative px-4 py-16 text-[#641D2B] sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2
            id="gallery-heading"
            className="font-display mt-1 text-3xl font-semibold text-[#641D2B] sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            {isBn ? BENGALI_COPY.gallery.heading : 'Some Cherished Moments'}
          </h2>
          <OrnamentalDivider className="mx-auto my-5 h-6 w-52" color="#B88945" />
          <p className="mx-auto max-w-xl text-base leading-relaxed text-[#641D2B]/85">
            {isBn
              ? BENGALI_COPY.gallery.subtitle
              : 'Four keepsake photographs from their journey together — select any frame to view full screen.'}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 md:gap-7">
          {photos.map((photo, idx) => {
            const isBroken = Boolean(brokenIds[photo.id]);
            return (
              <figure key={photo.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={(e) => openLightbox(idx, e.currentTarget)}
                  className="relative block w-full overflow-hidden border border-[#B88945] bg-[#FFF9EF] p-2.5 text-left transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-[#641D2B]"
                  aria-label={`Open full-screen view: ${photo.caption}`}
                >
                  <CornerFiligree className="pointer-events-none absolute left-1 top-1 z-10 h-6 w-6 opacity-80" color="#B88945" />
                  <CornerFiligree className="pointer-events-none absolute right-1 top-1 z-10 h-6 w-6 rotate-90 opacity-80" color="#B88945" />
                  <CornerFiligree className="pointer-events-none absolute bottom-1 right-1 z-10 h-6 w-6 rotate-180 opacity-80" color="#B88945" />
                  <CornerFiligree className="pointer-events-none absolute bottom-1 left-1 z-10 h-6 w-6 -rotate-90 opacity-80" color="#B88945" />

                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#E5D8C1]">
                    {isBroken ? (
                      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#641D2B]/80">
                        <p className="font-display text-xl font-semibold">Photograph unavailable</p>
                        <p className="mt-2 text-xs">{photo.caption}</p>
                      </div>
                    ) : (
                      <picture>
                        {photo.webp.endsWith('.webp') && (
                          <source srcSet={photo.webp} type="image/webp" />
                        )}
                        <img
                          src={photo.thumbJpg}
                          alt={photo.alt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenIds((prev) => ({ ...prev, [photo.id]: true }))
                          }
                          className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.025]"
                        />
                      </picture>
                    )}

                    <span
                      className="pointer-events-none absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center bg-[#2B0910]/75 text-[#FFF9EF] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      aria-hidden="true"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </span>
                  </div>
                </button>

                <figcaption className="mt-4 px-1 text-center font-display text-lg italic leading-snug text-[#641D2B]/90">
                  “{isBn ? (BENGALI_COPY.gallery.captions[idx] ?? photo.caption) : photo.caption}”
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      {/* Full-screen accessible Lightbox with swipe + keyboard control */}
      {activeIndex !== null && createPortal(
        (
        <div
          className="gallery-lightbox fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#1F060B]/95 p-4 pt-18 text-[#F2E8D8] sm:p-6 sm:pt-20"
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen photo gallery viewer"
          onClick={closeLightbox}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(delta) > 48) {
              if (delta > 0) showPrev();
              else showNext();
            }
          }}
        >
          {/* Top bar */}
          <div className="gallery-lightbox-topbar flex w-full max-w-4xl shrink-0 items-center justify-between pb-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D8C29A]">
              {isBn
                ? `${BENGALI_COPY.gallery.photoLabel} ${activeIndex + 1} / ${photos.length}`
                : `Photograph ${activeIndex + 1} of ${photos.length}`}
            </span>
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close photo viewer"
              className="flex h-11 w-11 items-center justify-center border border-[#D8C29A]/50 text-[#F2E8D8] transition-colors hover:bg-[#641D2B]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Center stage: fixed-position arrows + uniform cropped frame + always-visible caption */}
          <div
            className="gallery-lightbox-stage flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full items-center justify-between gap-2 sm:gap-6">
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photograph"
                className="z-10 flex h-11 w-11 shrink-0 items-center justify-center border border-[#D8C29A]/55 bg-[#2B0910]/85 text-[#FFF9EF] transition-colors hover:bg-[#641D2B] sm:h-12 sm:w-12"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              {/* Uniform 3:4 cropped frame so all photos share the exact same dimensions */}
              <div key={photos[activeIndex].id} className={`gallery-photo-transition gallery-lightbox-frame relative aspect-[3/4] h-[52vh] max-h-[520px] max-w-[66vw] shrink-0 overflow-hidden border border-[#B88945]/80 bg-[#2B0910] sm:h-[60vh] ${photos[activeIndex].aspect === '2 / 3' ? 'gallery-lightbox-frame--portrait' : ''}`}>
                <img
                  src={photos[activeIndex].jpg}
                  alt={photos[activeIndex].alt}
                  referrerPolicy="no-referrer"
                  className="gallery-lightbox-image block h-full w-full object-contain object-top"
                />
              </div>

              <button
                type="button"
                onClick={showNext}
                aria-label="Next photograph"
                className="z-10 flex h-11 w-11 shrink-0 items-center justify-center border border-[#D8C29A]/55 bg-[#2B0910]/85 text-[#FFF9EF] transition-colors hover:bg-[#641D2B] sm:h-12 sm:w-12"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            <div className="flex min-h-[3.5rem] shrink-0 items-start justify-center sm:min-h-[3.75rem]">
              <p className="font-display max-w-2xl px-2 text-center text-lg italic leading-snug text-[#F2E8D8] sm:text-xl">
                “{isBn ? (BENGALI_COPY.gallery.captions[activeIndex] ?? photos[activeIndex].caption) : photos[activeIndex].caption}”
              </p>
            </div>
          </div>

          <p className="mt-2 shrink-0 text-xs text-[#D8C29A]/80">
            Use arrow keys, swipe left/right, or press Escape to close
          </p>
        </div>
        ),
        document.body,
      )}
    </section>
  );
};

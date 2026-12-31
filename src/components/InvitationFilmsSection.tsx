import React, { useState } from 'react';
import { Film } from 'lucide-react';
import { WEDDING_DATA } from '../data/wedding';
import { BENGALI_COPY, type SiteLang } from '../data/translations';
import { KhorkhoriWindow, OrnamentalDivider } from './RajbariMotifs';

export const InvitationFilmsSection: React.FC<{ lang?: SiteLang }> = ({ lang = 'en' }) => {
  const isBn = lang === 'bn';
  const [landscapeError, setLandscapeError] = useState(false);
  const [portraitError, setPortraitError] = useState(false);

  return (
    <section
      id="films"
      data-nav-surface="dark"
      aria-labelledby="films-heading"
      className="rajbari-wall reveal-section relative px-4 py-16 text-[#F2E8D8] sm:px-8 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[3%] right-[3%] z-0 hidden items-center justify-between lg:flex xl:left-[3%] xl:right-[3%]"
      >
        <KhorkhoriWindow className="h-52 w-26 opacity-85" />
        <KhorkhoriWindow className="h-52 w-26 opacity-85" />
      </div>
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#D8C29A]">
            {isBn
              ? BENGALI_COPY.films.eyebrow
              : "It's warm, personal and works beautifully alongside a short wedding invitation video."}
          </p>
          <h2
            id="films-heading"
            className="font-display mt-4 text-3xl font-semibold text-[#FFF9EF] sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            {isBn ? BENGALI_COPY.films.heading : 'Video Invitation'}
          </h2>
          <OrnamentalDivider className="mx-auto my-5 h-6 w-52" color="#D8C29A" />
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#F2E8D8]/88">
            {isBn
              ? BENGALI_COPY.films.subtitle
              : "It's warm, personal and works beautifully alongside a short wedding invitation video."}
          </p>
        </div>

        <div className="mt-12">
          {/* Landscape 1920x1080 — visible in landscape orientation */}
          <div className="hidden landscape:block mx-auto max-w-4xl bg-[#3E0F19]/65 p-4 sm:p-6">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl font-semibold text-[#FFF9EF]">
                {isBn ? BENGALI_COPY.films.landscapeLabel : WEDDING_DATA.videos.landscape.label}
              </h3>
              <span className="text-xs tracking-[0.14em] uppercase text-[#D8C29A]">
                {WEDDING_DATA.videos.landscape.resolution} · {WEDDING_DATA.videos.landscape.durationSeconds}s
              </span>
            </div>

            {landscapeError ? (
              <div className="flex aspect-video w-full flex-col items-center justify-center border border-[#B88945]/40 bg-[#2B0910] p-6 text-center">
                <Film className="h-8 w-8 text-[#D8C29A]" aria-hidden="true" />
                <p className="mt-3 text-sm text-[#F2E8D8]">
                  Landscape video file could not be loaded in this browser.
                </p>
              </div>
            ) : (
              <video
                controls
                preload="none"
                playsInline
                poster={WEDDING_DATA.videos.landscape.poster}
                onError={() => setLandscapeError(true)}
                className="aspect-video w-full border border-[#B88945]/40 bg-[#2B0910]"
              >
                <source src={WEDDING_DATA.videos.landscape.src} type="video/mp4" />
                Your browser does not support HTML5 MP4 playback.
              </video>
            )}
          </div>

          {/* Portrait 1080x1920 — visible in portrait orientation */}
          <div className="hidden portrait:block mx-auto max-w-md bg-[#3E0F19]/65 p-4 sm:p-6">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl font-semibold text-[#FFF9EF]">
                {isBn ? BENGALI_COPY.films.portraitLabel : WEDDING_DATA.videos.portrait.label}
              </h3>
              <span className="text-xs tracking-[0.14em] uppercase text-[#D8C29A]">
                {WEDDING_DATA.videos.portrait.resolution} · {WEDDING_DATA.videos.portrait.durationSeconds}s
              </span>
            </div>

            {portraitError ? (
              <div className="mx-auto flex aspect-[9/16] max-w-[260px] flex-col items-center justify-center border border-[#B88945]/40 bg-[#2B0910] p-6 text-center">
                <Film className="h-8 w-8 text-[#D8C29A]" aria-hidden="true" />
                <p className="mt-3 text-sm text-[#F2E8D8]">
                  Portrait video file could not be loaded.
                </p>
              </div>
            ) : (
              <video
                controls
                preload="none"
                playsInline
                poster={WEDDING_DATA.videos.portrait.poster}
                onError={() => setPortraitError(true)}
                className="mx-auto aspect-[9/16] max-h-[440px] w-auto border border-[#B88945]/40 bg-[#2B0910]"
              >
                <source src={WEDDING_DATA.videos.portrait.src} type="video/mp4" />
                Your browser does not support HTML5 MP4 playback.
              </video>
            )}
          </div>
        </div>

      </div>
    </section>
  );
};

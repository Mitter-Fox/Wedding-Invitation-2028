import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  BusFront,
  Check,
  Copy,
  FileDown,
  MapPin,
  Music,
  Navigation,
  ParkingCircle,
  RotateCcw,
  TramFront,
  TrainFront,
  VolumeX,
} from 'lucide-react';
import { WEDDING_DATA, getFunctionsForGroup } from './data/wedding';
import { BENGALI_COPY, type SiteLang } from './data/translations';
import { getSuppliedEndIso } from './utils/calendar';
import { CalendarSheet, type CalendarTarget } from './components/CalendarSheet';
import { CountdownSection } from './components/CountdownSection';
import { GallerySection } from './components/GallerySection';
import { GrandEntrance } from './components/GrandEntrance';
import { InvitationFilmsSection } from './components/InvitationFilmsSection';
import { PetalConfettiButton } from './components/PetalConfettiButton';
import {
  AlpanaMandala,
  CornerFiligree,
  FloralToran,
  FunctionMotifIcon,
  HangingLantern,
  KhorkhoriWindow,
  OrnamentalDivider,
  PairedFishMotif,
  ShankhaLotusMotif,
  ThakurDalanArch,
} from './components/RajbariMotifs';
import { CreditsModal, RsvpSection } from './components/RsvpAndCredits';

const STORAGE_KEY = 'sr_royal_bengali_wedding_visited_v1';

function formatFestivityDate(dateDisplay: string): string {
  const match = dateDisplay.match(/^(\d+)(?:st|nd|rd|th)\s+(\w+),\s+(\d{4})$/);
  if (!match) return dateDisplay;
  const month = match[2].slice(0, 3);
  return `${match[1]} ${month}, ${match[3]}`;
}

function readVisitedSafely(): boolean {
  try {
    return (
      window.localStorage.getItem(STORAGE_KEY) === '1' ||
      window.sessionStorage.getItem(STORAGE_KEY) === '1'
    );
  } catch {
    return false;
  }
}

function writeVisitedSafely(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, '1');
    window.sessionStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // Storage unavailable (private mode / blocked); continue gracefully.
  }
}

const ROOSREE_TARGET = '#RooSree';
const ROOSREE_POOL = 'SreejoneeRohit#';

const RooSreeHashtag: React.FC<{
  prefersReducedMotion: boolean;
  isReady: boolean;
  initialText: string;
  isBn: boolean;
}> = ({ prefersReducedMotion, isReady, initialText, isBn }) => {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const [display, setDisplay] = useState(prefersReducedMotion ? ROOSREE_TARGET : initialText);
  const [settled, setSettled] = useState(prefersReducedMotion);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!startedRef.current && !prefersReducedMotion) {
      setDisplay(initialText);
    }
  }, [initialText, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplay(ROOSREE_TARGET);
      setSettled(true);
      return;
    }
    if (!isReady) return;
    const el = ref.current;
    if (!el) return;

    let intervalId: number | undefined;
    let delayId: number | undefined;
    const startShuffle = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      delayId = window.setTimeout(() => {
        let step = 0;
        const totalSteps = ROOSREE_TARGET.length * 4;
        intervalId = window.setInterval(() => {
          step += 1;
          const lockedCount = Math.floor(step / 4);
          const next = ROOSREE_TARGET.split('')
            .map((ch, idx) =>
              idx < lockedCount
                ? ch
                : ROOSREE_POOL[Math.floor(Math.random() * ROOSREE_POOL.length)]
            )
            .join('');
          setDisplay(next);
          if (step >= totalSteps) {
            window.clearInterval(intervalId);
            setDisplay(ROOSREE_TARGET);
            setSettled(true);
          }
        }, 50);
      }, 350);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && window.scrollY > 200) {
          startShuffle();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (delayId) window.clearTimeout(delayId);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [prefersReducedMotion, isReady]);

  return (
    <p
      ref={ref}
      lang={isBn && !settled ? 'bn' : 'en'}
      className={`mt-4 min-h-[2.5rem] text-3xl font-semibold tracking-wide sm:text-4xl ${isBn && !settled ? 'font-bn-display font-bold text-[#FFF9EF]' : 'font-display text-[#FFF9EF]'
        } ${settled && !prefersReducedMotion ? 'hashtag-shimmer-glow text-[#D8C29A]' : ''}`}
    >
      {display}
    </p>
  );
};

export default function App() {
  const [hasReturnedBefore] = useState<boolean>(() => readVisitedSafely());
  const [showEntrance, setShowEntrance] = useState<boolean>(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  // Audio state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userWantsMusicRef = useRef<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [musicUnavailable, setMusicUnavailable] = useState<boolean>(
    !WEDDING_DATA.music.approvedForWebsiteAndVideo
  );
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  // UI modals & feedback
  const [calendarTarget, setCalendarTarget] = useState<CalendarTarget | null>(null);
  const [creditsOpen, setCreditsOpen] = useState<boolean>(false);
  const [addressCopied, setAddressCopied] = useState<boolean>(false);
  const [bridePhotoBroken, setBridePhotoBroken] = useState<boolean>(false);
  const [groomPhotoBroken, setGroomPhotoBroken] = useState<boolean>(false);
  const [brideHovered, setBrideHovered] = useState<boolean>(false);
  const [groomHovered, setGroomHovered] = useState<boolean>(false);
  const [calendarTileOpen, setCalendarTileOpen] = useState<string | null>(null);
  const [brideRevealVisible, setBrideRevealVisible] = useState<boolean>(false);
  const [groomRevealVisible, setGroomRevealVisible] = useState<boolean>(false);
  const brideRevealRef = useRef<HTMLDivElement | null>(null);
  const groomRevealRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      setBrideRevealVisible(true);
      setGroomRevealVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (entry.target === brideRevealRef.current) setBrideRevealVisible(true);
        if (entry.target === groomRevealRef.current) setGroomRevealVisible(true);
      }),
      { threshold: 0.2, rootMargin: '0px 0px -8% 0px' }
    );

    if (brideRevealRef.current) observer.observe(brideRevealRef.current);
    if (groomRevealRef.current) observer.observe(groomRevealRef.current);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  // Sticky liquid-glass header state
  const [navOnLight, setNavOnLight] = useState<boolean>(false);
  const [activeNav, setActiveNav] = useState<string>('invitation');
  const [lang, setLang] = useState<SiteLang>('en');
  const [langTooltipDismissed, setLangTooltipDismissed] = useState<boolean>(false);
  const [cursorSparkles, setCursorSparkles] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const cursorSparkleId = useRef(0);
  const navLockRef = useRef<number>(0);
  const isBn = lang === 'bn';

  useEffect(() => {
    if (prefersReducedMotion) return;
    const onPointerMove = (event: PointerEvent) => {
      const x = event.clientX;
      const y = event.clientY;
      const id = cursorSparkleId.current++;
      setCursorSparkles((current) => [...current.slice(-8), { id, x, y }]);
      window.setTimeout(() => {
        setCursorSparkles((current) => current.filter((sparkle) => sparkle.id !== id));
      }, 500);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [prefersReducedMotion]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Optional non-guessable guest-group query param (convenience only, not security)
  const visibleFunctions = useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const groupParam = params.get('group');
      return getFunctionsForGroup(groupParam);
    } catch {
      return getFunctionsForGroup(null);
    }
  }, []);

  // Track prefers-reduced-motion live
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const userPausedExplicitlyRef = useRef<boolean>(false);

  const playMusic = useCallback(async (fromAutoplay = false) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fromAutoplay && userPausedExplicitlyRef.current) return;
    userWantsMusicRef.current = true;
    try {
      // If a previous transient network/range error occurred, reload the source before playing
      if (audio.error) {
        audio.load();
      }
      await audio.play();
      setMusicUnavailable(false);
      setIsPlaying(true);
      setAudioNotice(null);
    } catch {
      setIsPlaying(!audio.paused);
      if (!fromAutoplay) {
        userWantsMusicRef.current = false;
        setAudioNotice('Tap the music icon in the top right to start playback.');
      }
    }
  }, []);

  const pauseMusic = useCallback((rememberPause = true) => {
    const audio = audioRef.current;
    if (rememberPause) {
      userWantsMusicRef.current = false;
      userPausedExplicitlyRef.current = true;
    }
    if (audio) audio.pause();
    setIsPlaying(false);
  }, []);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    // Always inspect the real DOM paused state so button clicks never get out of sync
    if (!audio.paused) {
      pauseMusic(true);
    } else {
      userPausedExplicitlyRef.current = false;
      void playMusic(false);
    }
  }, [pauseMusic, playMusic]);

  // Attempt autoplay immediately on page launch; if blocked by browser policy,
  // retry smoothly on any first gesture (click, touch, pointer, key) until playing
  // or until the guest explicitly mutes.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const tryAutoplay = () => {
      if (userPausedExplicitlyRef.current || !audio.paused) return;
      void playMusic(true);
    };

    tryAutoplay();

    const onGesture = (e: Event) => {
      if (userPausedExplicitlyRef.current || !audio.paused) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-music-toggle="true"]')) return;
      void playMusic(true);
    };

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'touchstart', 'click', 'keydown'];
    events.forEach((ev) => window.addEventListener(ev, onGesture, { passive: true }));
    audio.addEventListener('canplay', tryAutoplay);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onGesture));
      audio.removeEventListener('canplay', tryAutoplay);
    };
  }, [playMusic]);

  // Listen for GrandEntrance door-tap playback trigger
  useEffect(() => {
    const onRequestPlay = () => {
      userPausedExplicitlyRef.current = false;
      void playMusic(false);
    };
    window.addEventListener('wedding-request-music-play', onRequestPlay);
    return () => window.removeEventListener('wedding-request-music-play', onRequestPlay);
  }, [playMusic]);

  // Pause when tab hidden, resume only if guest had chosen to play
  useEffect(() => {
    const onVisChange = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) {
        audio.pause();
        setIsPlaying(false);
      } else if (userWantsMusicRef.current && !userPausedExplicitlyRef.current) {
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  // Dynamic liquid-glass nav scroll spy + surface luminance detection
  useEffect(() => {
    const NAV_IDS = ['invitation', 'couple', 'festivities', 'gallery', 'venue'];
    let ticking = false;

    const updateNav = () => {
      ticking = false;

      // Determine whether the surface right under the header center (y = 28px) is light or dark
      const probeY = 28;
      // Prioritize the inner ivory invitation card when it spans across the header
      const surfaces = document.querySelectorAll<HTMLElement>('[data-nav-surface]');
      let surfaceTheme: 'light' | 'dark' = 'dark';
      for (const el of Array.from(surfaces)) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          const t = el.getAttribute('data-nav-surface');
          if (t === 'light' || t === 'dark') {
            surfaceTheme = t;
          }
        }
      }
      const nextOnLight = surfaceTheme === 'light';
      setNavOnLight((prev) => (prev === nextOnLight ? prev : nextOnLight));

      // Update active nav item from scroll position unless a click just occurred
      if (Date.now() < navLockRef.current) return;
      let current = NAV_IDS[0];
      const anchorY = 140;
      for (const id of NAV_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          current = id;
        }
      }
      setActiveNav(current);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateNav);
      }
    };

    updateNav();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [showEntrance]);

  // Subtle reveal-on-scroll (progressive enhancement; reduced-motion keeps all visible)
  useEffect(() => {
    if (showEntrance || prefersReducedMotion) return;
    const nodes = document.querySelectorAll('.reveal-section');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [showEntrance, prefersReducedMotion]);

  const handleEnter = useCallback((withMusic: boolean) => {
    writeVisitedSafely();
    setShowEntrance(false);
    if (!withMusic) {
      // Ensure nothing plays unless requested
      setAudioNotice(null);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openWeddingCalendar = useCallback(() => {
    setCalendarTarget({
      id: 'wedding-ceremony',
      title: `শুভ বিবাহ · ${WEDDING_DATA.bride.nameEn.split(' ')[0]} & ${WEDDING_DATA.groom.nameEn.split(' ')[0]}`,
      description: WEDDING_DATA.wording.en,
      location: WEDDING_DATA.ceremony.venueFull,
      startIso: WEDDING_DATA.ceremony.startIso,
      startDisplay: `${WEDDING_DATA.ceremony.weekday}, ${WEDDING_DATA.ceremony.dateDisplay} · ${WEDDING_DATA.ceremony.lagnaDisplay}`,
      suppliedEndIso: WEDDING_DATA.ceremony.calendarEndIso || WEDDING_DATA.ceremony.endIso,
      suppliedEndDisplay: null,
      filename: 'Sreejonee-Rohit-Wedding-2028-02-20.ics',
    });
  }, []);

  const handleCopyAddress = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(WEDDING_DATA.ceremony.venueFull);
      setAddressCopied(true);
      setTimeout(() => setAddressCopied(false), 2600);
    } catch {
      setAddressCopied(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#641D2B] text-[#F2E8D8]">
      {/* Accessible skip link for keyboard users */}
      <a
        href="#invitation"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#FFF9EF] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#641D2B]"
      >
        Skip to invitation
      </a>

      {/* Family-approved audio track — attempts autoplay on load with gesture fallback */}
      {WEDDING_DATA.music.approvedForWebsiteAndVideo && (
        <audio
          ref={audioRef}
          src={WEDDING_DATA.music.src}
          autoPlay
          loop
          playsInline
          preload="auto"
          onPlay={() => {
            setIsPlaying(true);
            setMusicUnavailable(false);
          }}
          onPause={() => setIsPlaying(false)}
          onError={() => {
            setIsPlaying(false);
          }}
        />
      )}

      {/* Grand Entrance Overlay */}
      {showEntrance && (
        <GrandEntrance
          onEnter={handleEnter}
          prefersReducedMotion={prefersReducedMotion}
          lang={lang}
        />
      )}

      {/* Compact single-row 3-zone header: fixed GPU-composited iOS-style liquid glass */}
      <header className="fixed inset-x-0 top-0 z-40 h-14 isolate border-0 [transform:translate3d(0,0,0)] [backface-visibility:hidden]">
        {/* Static light-frost + vibrancy layer — never animates blur radius, preventing compositor flicker */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 backdrop-blur-[6px] backdrop-saturate-[1.85] backdrop-brightness-105 [transform:translate3d(0,0,0)]"
        />
        {/* Dark-surface liquid glass tint & specular sheen */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 -z-10 bg-[#2B0910]/16 bg-gradient-to-b from-white/[0.16] via-white/[0.03] to-white/[0.06] shadow-[0_8px_28px_-6px_rgba(0,0,0,0.22)] transition-opacity duration-300 ${!navOnLight ? 'opacity-100' : 'opacity-0'
            }`}
        />
        {/* Light-surface liquid glass tint & specular sheen */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 -z-10 bg-[#FFF9EF]/24 bg-gradient-to-b from-white/40 via-white/10 to-white/20 shadow-[0_8px_28px_-6px_rgba(43,9,16,0.12)] transition-opacity duration-300 ${navOnLight ? 'opacity-100' : 'opacity-0'
            }`}
        />
        <div className="relative mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          {/* Zone 1: Monogram */}
          <a
            href="#invitation"
            onClick={() => {
              setActiveNav('invitation');
              navLockRef.current = Date.now() + 700;
            }}
            aria-label="Sreejonee & Rohit — Return to invitation"
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center ${navOnLight ? 'focus-visible:outline-[#641D2B]' : 'focus-visible:outline-[#D8C29A]'
              }`}
          >
            <img
              src={
                navOnLight
                  ? `${import.meta.env.BASE_URL}assets/aistudio/Monogram_dark.png`
                  : `${import.meta.env.BASE_URL}assets/aistudio/Monogram_2b1a4f3c.png`
              }
              alt="Sreejonee & Rohit Monogram"
              className="header-monogram h-11 w-11 object-contain"
              referrerPolicy="no-referrer"
            />
          </a>

          {/* Zone 2: 5 concise single-line navigation links with auto-highlight & dynamic color polarity */}
          <nav
            aria-label="Wedding sections"
            className="hidden items-center gap-6 text-sm md:flex"
          >
            {[
              { id: 'invitation', label: isBn ? BENGALI_COPY.nav.invitation : 'Invitation' },
              { id: 'couple', label: isBn ? BENGALI_COPY.nav.couple : 'Couple' },
              { id: 'festivities', label: isBn ? BENGALI_COPY.nav.festivities : 'Festivities' },
              { id: 'gallery', label: isBn ? BENGALI_COPY.nav.gallery : 'Gallery' },
              { id: 'venue', label: isBn ? BENGALI_COPY.nav.venue : 'Venue' },
            ].map((item) => {
              const isActive = activeNav === item.id;
              const useDarkInk = navOnLight;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => {
                    setActiveNav(item.id);
                    navLockRef.current = Date.now() + 800;
                  }}
                  className={`relative shrink-0 whitespace-nowrap py-1.5 transition-colors duration-300 ${useDarkInk
                    ? isActive
                      ? 'font-bold text-[#3E0F19]'
                      : 'font-normal text-[#641D2B]/80 hover:text-[#3E0F19]'
                    : isActive
                      ? 'font-bold text-[#FFF9EF]'
                      : 'font-normal text-[#F2E8D8]/85 hover:text-[#FFF9EF]'
                    }`}
                >
                  {item.label}
                  {/* Thick underline in a distinct accent color from the font */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 -bottom-0.5 h-[3px] rounded-full transition-all duration-300 ${useDarkInk ? 'bg-[#A52B32]' : 'bg-[#D8C29A]'
                      } ${isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Language toggle ("A" / "অ") + Music Mute / Play toggle */}
          <div className="relative z-50 flex shrink-0 items-center gap-2.5">
            <div
              className="group relative"
              onMouseLeave={() => setLangTooltipDismissed(false)}
            >
              <span
                role="tooltip"
                className={`pointer-events-none absolute right-0 top-full mt-2.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide backdrop-blur-[6px] backdrop-saturate-[1.85] transition-all duration-200 ${langTooltipDismissed
                  ? '-translate-y-1 opacity-0'
                  : '-translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100'
                  } ${navOnLight
                    ? 'bg-[#FFF9EF]/85 text-[#641D2B] shadow-[0_6px_20px_-4px_rgba(43,9,16,0.18)]'
                    : 'bg-[#2B0910]/75 text-[#FFF9EF] shadow-[0_6px_20px_-4px_rgba(0,0,0,0.32)]'
                  }`}
              >
                {isBn ? 'ইংরেজিতে অনুবাদ করুন' : 'Translate to Bengali'}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  setLangTooltipDismissed(true);
                  e.currentTarget.blur();
                  setLang((prev) => (prev === 'en' ? 'bn' : 'en'));
                }}
                aria-label={isBn ? 'ইংরেজিতে অনুবাদ করুন' : 'Translate to Bengali'}
                className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors duration-300 ${navOnLight
                  ? 'border-[#641D2B]/55 bg-[#FFF9EF]/65 text-[#641D2B] hover:bg-[#FFF9EF]/90'
                  : 'border-[#D8C29A]/75 bg-[#2B0910]/45 text-[#FFF9EF] hover:border-[#D8C29A] hover:bg-[#46131E]/75'
                  }`}
              >
                <span
                  className={
                    isBn
                      ? 'font-display text-lg font-semibold leading-none'
                      : 'font-bn-display text-lg font-bold leading-none'
                  }
                >
                  {isBn ? 'A' : 'অ'}
                </span>
              </button>
            </div>

            <button
              type="button"
              data-music-toggle="true"
              onClick={toggleMusic}
              aria-label={
                isPlaying
                  ? `Mute ${WEDDING_DATA.music.title}`
                  : `Play ${WEDDING_DATA.music.title}`
              }
              title={isPlaying ? 'Mute music' : 'Play music'}
              aria-pressed={!isPlaying}
              className={`relative z-50 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors duration-300 ${navOnLight
                ? isPlaying
                  ? 'border-[#641D2B]/55 bg-[#FFF9EF]/65 text-[#641D2B] hover:bg-[#FFF9EF]/90'
                  : 'border-[#641D2B] bg-[#641D2B] text-[#FFF9EF] hover:bg-[#46131E]'
                : isPlaying
                  ? 'border-[#D8C29A]/75 bg-[#2B0910]/45 text-[#FFF9EF] hover:border-[#D8C29A] hover:bg-[#46131E]/75'
                  : 'border-[#D8C29A] bg-[#F2E8D8]/90 text-[#641D2B] hover:bg-[#FFF9EF]'
                }`}
            >
              {isPlaying ? (
                <VolumeX className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Music className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {audioNotice && (
        <div
          role="status"
          className="border-b border-[#B88945]/40 bg-[#4A141F] px-4 py-2 text-center text-xs text-[#F2E8D8]"
        >
          {audioNotice}
        </div>
      )}

      <main>
        {/* ════════════════════════════════════════════════════════════════
            SECTION 1: THE ROYAL INVITATION (Warm Ivory Stationery inside Thakur Dalan)
           ════════════════════════════════════════════════════════════════ */}
        <section
          id="invitation"
          data-nav-surface="dark"
          aria-labelledby="invitation-heading"
          className="rajbari-wall relative overflow-hidden pb-16 pt-14 sm:pb-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[3%] right-[3%] z-0 hidden items-center justify-between lg:flex xl:left-[3%] xl:right-[3%]"
          >
            <KhorkhoriWindow className="h-52 w-26 opacity-85" />
            <KhorkhoriWindow className="h-52 w-26 opacity-85" />
          </div>
          {/* Draped marigold & rajnigandha toran crowning the arrival */}
          <div className="pointer-events-none w-full">
            <FloralToran className="h-12 w-full sm:h-16" />
          </div>

          {/* Left/Right hanging brass lanterns for desktop Rajbari continuity */}
          <div className="pointer-events-none absolute left-4 top-8 hidden lg:block xl:left-12">
            <HangingLantern className={prefersReducedMotion ? '' : 'animate-lantern'} chainHeight={32} />
          </div>
          <div className="pointer-events-none absolute right-4 top-8 hidden lg:block xl:right-12">
            <HangingLantern className={prefersReducedMotion ? '' : 'animate-lantern-alt'} chainHeight={46} />
          </div>

          <div className="mx-auto mt-2 max-w-4xl px-4 sm:px-8">
            {/* Arch crowning the ivory invitation card */}
            <ThakurDalanArch className="mx-auto block h-14 w-full max-w-3xl sm:h-20" strokeColor="#D8C29A" />

            {/* Textured Warm Ivory Stationery Card */}
            <article data-nav-surface="light" className="print-invitation on-ivory stationery-surface paper-texture stationery-frame relative mx-auto max-w-3xl px-6 py-10 text-center text-[#641D2B] sm:px-14 sm:py-16">
              <img
                src={`${import.meta.env.BASE_URL}assets/aistudio/Bold%20Burgundy%20Horned%20Symbol.png`}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-11 top-5 h-10 w-10 object-contain mix-blend-multiply sm:right-14 sm:top-6 sm:h-12 sm:w-12"
              />
              <CornerFiligree className="pointer-events-none absolute left-3.5 top-3.5 h-10 w-10 sm:h-12 sm:w-12" />
              <CornerFiligree className="pointer-events-none absolute right-3.5 top-3.5 h-10 w-10 rotate-90 sm:h-12 sm:w-12" />
              <CornerFiligree className="pointer-events-none absolute bottom-3.5 right-3.5 h-10 w-10 rotate-180 sm:h-12 sm:w-12" />
              <CornerFiligree className="pointer-events-none absolute bottom-3.5 left-3.5 h-10 w-10 -rotate-90 sm:h-12 sm:w-12" />

              {/* Auspicious Red & Yellow Teeka at top-left corner */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute left-11 top-5 h-7 w-18 sm:left-14 sm:top-6 sm:h-9 sm:w-22 ${!showEntrance ? 'is-playing-teeka' : ''
                  }`}
              >
                <img
                  src={`${import.meta.env.BASE_URL}assets/aistudio/Red%20Yellow%20Teeka.png`}
                  alt=""
                  className="teeka-dot-red absolute inset-0 h-full w-full object-contain mix-blend-multiply"
                  referrerPolicy="no-referrer"
                />
                <img
                  src={`${import.meta.env.BASE_URL}assets/aistudio/Red%20Yellow%20Teeka.png`}
                  alt=""
                  className="teeka-dot-yellow absolute inset-0 h-full w-full object-contain mix-blend-multiply"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* One-time Monogram Choreography: S (left) & R (right) styled to match Monogram_2b1a4f3c.png */}
              <div
                className="flex justify-center"
                aria-label="Sreejonee & Rohit monogram"
              >
                <div
                  className={`relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32 ${!showEntrance ? 'is-playing-monogram' : ''
                    }`}
                >
                  {/* Static frosted glass halo isolated from animated transforms to avoid compositing stutter */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full border border-[#B88945]/45 bg-[#FFF9EF]/60 shadow-[0_10px_28px_-10px_rgba(100,29,43,0.2)] backdrop-blur-md"
                  />

                  {/* Delicate heart fading in as S and R meet */}
                  <svg
                    viewBox="0 0 32 32"
                    fill="#8A1C28"
                    className="monogram-heart pointer-events-none absolute h-8 w-8 sm:h-9 sm:w-9"
                    aria-hidden="true"
                  >
                    <path d="M16 27.2C15.5 27.2 15 27 14.6 26.6C7.6 20.5 4 16.9 4 12.1C4 8.2 7 5.2 10.7 5.2C12.8 5.2 14.8 6.2 16 7.8C17.2 6.2 19.2 5.2 21.3 5.2C25 5.2 28 8.2 28 12.1C28 16.9 24.4 20.5 17.4 26.6C17 27 16.5 27.2 16 27.2Z" />
                  </svg>

                  {/* Gold-outlined, ivory-filled, burgundy-accented S matching the monogram */}
                  <svg
                    viewBox="0 0 72 86"
                    className="monogram-letter-s pointer-events-none absolute h-16 w-14 sm:h-[4.5rem] sm:w-16"
                    aria-hidden="true"
                  >
                    <text
                      x="36"
                      y="64"
                      textAnchor="middle"
                      fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                      fontSize="66"
                      fontWeight="600"
                      fill="#FFF9EF"
                      stroke="#C59B38"
                      strokeWidth="3.2"
                      paintOrder="stroke fill"
                    >
                      S
                    </text>
                    <text
                      x="36"
                      y="64"
                      textAnchor="middle"
                      fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                      fontSize="66"
                      fontWeight="600"
                      fill="none"
                      stroke="#7A1320"
                      strokeWidth="0.9"
                      strokeDasharray="18 28"
                      opacity="0.85"
                    >
                      S
                    </text>
                  </svg>

                  {/* Gold-outlined, ivory-filled, burgundy-accented R matching the monogram */}
                  <svg
                    viewBox="0 0 72 86"
                    className="monogram-letter-r pointer-events-none absolute h-16 w-14 sm:h-[4.5rem] sm:w-16"
                    aria-hidden="true"
                  >
                    <text
                      x="36"
                      y="64"
                      textAnchor="middle"
                      fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                      fontSize="66"
                      fontWeight="600"
                      fill="#FFF9EF"
                      stroke="#C59B38"
                      strokeWidth="3.2"
                      paintOrder="stroke fill"
                    >
                      R
                    </text>
                    <text
                      x="36"
                      y="64"
                      textAnchor="middle"
                      fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
                      fontSize="66"
                      fontWeight="600"
                      fill="none"
                      stroke="#7A1320"
                      strokeWidth="0.9"
                      strokeDasharray="18 28"
                      opacity="0.85"
                    >
                      R
                    </text>
                  </svg>

                  <img
                    src={`${import.meta.env.BASE_URL}assets/aistudio/Monogram_2b1a4f3c.png`}
                    alt="Sreejonee & Rohit Monogram"
                    className="monogram-final-img relative z-10 h-full w-full p-2 object-contain"
                    referrerPolicy="no-referrer"
                  />
                  <img
                    src={`${import.meta.env.BASE_URL}assets/aistudio/Monogram_dark.png`}
                    alt=""
                    aria-hidden="true"
                    className="monogram-dark-transition pointer-events-none absolute inset-0 z-20 h-full w-full p-2 object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              {/* Sanskrit opening invocation */}
              <div className="mt-5 space-y-1.5" lang="sa">
                <p className="font-bn-display text-lg font-semibold text-[#A52B32] sm:text-xl">
                  {WEDDING_DATA.invocation.sanskritLine1}
                </p>
                <p className="font-bn-display text-base text-[#641D2B] sm:text-lg">
                  {WEDDING_DATA.invocation.sanskritLine2}
                </p>
              </div>

              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#641D2B]/90">
                {isBn ? BENGALI_COPY.invitation.englishInvocationBn : WEDDING_DATA.invocation.english}
              </p>

              <OrnamentalDivider className="mx-auto my-7 h-6 w-52" color="#B88945" />

              {/* Bride-first couple heading (English & Bengali) */}
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#641D2B]/80">
                {isBn ? BENGALI_COPY.invitation.eyebrow : 'The Wedding Celebration of'}
              </p>

              <h1
                id="invitation-heading"
                className="font-display mt-3 text-4xl font-semibold leading-[1.12] text-[#641D2B] sm:text-6xl"
                style={{ textWrap: 'balance' }}
              >
                {isBn ? WEDDING_DATA.bride.nameBn : WEDDING_DATA.bride.nameEn}
                <span className="my-2 block font-display text-3xl italic text-[#A52B32] sm:text-4xl">
                  {isBn ? 'ও' : '&'}
                </span>
                {isBn ? WEDDING_DATA.groom.nameBn : WEDDING_DATA.groom.nameEn}
              </h1>

              {/* Parents with exact family-supplied honorifics */}
              <div className="mt-8 grid grid-cols-1 gap-6 border-y border-[#B88945]/50 py-6 sm:grid-cols-2 sm:gap-8">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A52B32]">
                    {isBn ? (
                      <span className="font-bn-body" lang="bn">{BENGALI_COPY.invitation.daughterOf}</span>
                    ) : (
                      'Daughter of'
                    )}
                  </p>
                  <p className="mt-2 font-display text-xl font-semibold leading-snug text-[#641D2B]">
                    {isBn ? WEDDING_DATA.bride.parentsBn : WEDDING_DATA.bride.parentsEn}
                  </p>
                </div>

                <div className="border-t border-[#B88945]/35 pt-6 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A52B32]">
                    {isBn ? (
                      <span className="font-bn-body" lang="bn">{BENGALI_COPY.invitation.sonOf}</span>
                    ) : (
                      'Son of'
                    )}
                  </p>
                  <p className="mt-2 font-display text-xl font-semibold leading-snug text-[#641D2B]">
                    {isBn ? WEDDING_DATA.groom.parentsBn : WEDDING_DATA.groom.parentsEn}
                  </p>
                </div>
              </div>

              {/* Exact English or Bengali invitation wording */}
              {isBn ? (
                <p
                  className="font-bn-body mx-auto mt-7 max-w-2xl text-base leading-[1.9] text-[#641D2B]/95 sm:text-lg"
                  lang="bn"
                >
                  {WEDDING_DATA.wording.bn}
                </p>
              ) : (
                <p className="mx-auto mt-7 max-w-2xl text-base leading-[1.8] text-[#641D2B] sm:text-lg">
                  {WEDDING_DATA.wording.en}
                </p>
              )}

              <OrnamentalDivider className="mx-auto my-7 h-6 w-48" color="#B88945" />

              {/* Core Wedding Date, Lagna & Venue — immediately reachable after entry */}
              <div className="space-y-2 text-[#641D2B]">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A52B32]">
                  {isBn ? (
                    <span className="font-bn-body" lang="bn">{BENGALI_COPY.invitation.ceremonyLabel}</span>
                  ) : (
                    'Shubho Bibaha'
                  )}
                </p>
                <p className="font-display text-2xl font-semibold sm:text-3xl">
                  {isBn
                    ? BENGALI_COPY.invitation.dateDisplay
                    : `${WEDDING_DATA.ceremony.weekday}, ${WEDDING_DATA.ceremony.dateDisplay}`}
                </p>
                {isBn ? (
                  <p className="font-bn-body text-base text-[#641D2B]/90" lang="bn">
                    {WEDDING_DATA.ceremony.bengaliDateBn}
                  </p>
                ) : (
                  <p className="font-body text-base font-normal text-[#641D2B]/90" lang="en">
                    {WEDDING_DATA.ceremony.bengaliDateEn}
                  </p>
                )}
                <p className="pt-1 text-base font-bold text-[#641D2B]">
                  {isBn ? BENGALI_COPY.invitation.lagnaDisplay : WEDDING_DATA.ceremony.lagnaDisplay}
                </p>
                <p className="pt-1 text-sm font-semibold uppercase tracking-[0.18em] text-[#A52B32]">
                  {isBn ? 'স্থান' : 'At'}
                </p>
                <p className="mx-auto max-w-md pt-2 text-base leading-relaxed text-[#641D2B]/90">
                  <strong className="font-bold">
                    {isBn ? BENGALI_COPY.invitation.venueName : WEDDING_DATA.ceremony.venueName}
                  </strong>
                  <br />
                  {isBn ? BENGALI_COPY.invitation.venueAddress : WEDDING_DATA.ceremony.venueAddress}
                </p>
              </div>

              {/* Essential Actions */}
              <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <a
                  href={WEDDING_DATA.ceremony.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="print-directions-link inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#641D2B] px-6 py-3 text-sm font-bold tracking-wide text-[#FFF9EF] transition-colors hover:bg-[#4B141F]"
                >
                  <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{isBn ? BENGALI_COPY.invitation.directions : 'Get Directions'}</span>
                </a>
                <a
                  href="#festivities"
                  className="print-hide inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#641D2B] bg-[#FFF9EF] px-6 py-3 text-sm font-bold tracking-wide text-[#641D2B] transition-colors hover:bg-[#641D2B]/8"
                >
                  <span>{isBn ? BENGALI_COPY.festivities.heading : 'View All Ceremonies'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="print-hide inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#641D2B] bg-[#F2E8D8] px-6 py-3 text-sm font-bold tracking-wide text-[#641D2B] transition-colors hover:bg-[#641D2B]/8"
                >
                  <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{isBn ? 'পিডিএফ ডাউনলোড করুন' : 'Download PDF'}</span>
                </button>
              </div>
            </article>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            SECTION 2: COUNTDOWN TO THE LAGNA (+05:30 IST)
           ════════════════════════════════════════════════════════════════ */}
        <CountdownSection onAddWeddingToCalendar={openWeddingCalendar} lang={lang} />

        {/* ════════════════════════════════════════════════════════════════
            SECTION 3: THE COUPLE (Editorial Feature, NOT profile cards)
           ════════════════════════════════════════════════════════════════ */}
        <section
          id="couple"
          data-nav-surface="light"
          aria-labelledby="couple-heading"
          className="on-ivory stationery-surface reveal-section relative px-4 py-16 text-[#641D2B] sm:px-8 sm:py-24"
        >
          <div className="mx-auto max-w-5xl">
            <div className="text-center">
              <PairedFishMotif className="mx-auto mb-3 h-11 w-28" color="#B88945" />
              <h2
                id="couple-heading"
                className="font-display mt-1 text-3xl font-semibold text-[#641D2B] sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                {isBn ? BENGALI_COPY.couple.heading : 'The Bride & The Groom'}
              </h2>
              <OrnamentalDivider className="mx-auto my-5 h-6 w-48" color="#B88945" />
            </div>

            {/* Editorial spread 1: The Bride (Bride first per Section B1) */}
            <div className="mt-12 grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
              <div ref={brideRevealRef} className={`couple-photo-flip ${brideRevealVisible ? 'is-couple-visible' : ''} md:col-span-5`}>
                <div
                  className="relative mx-auto max-w-sm border border-[#B88945] bg-[#FFF9EF] p-3"
                  onMouseEnter={() => setBrideHovered(true)}
                  onMouseLeave={() => setBrideHovered(false)}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[160px] border border-[#B88945]/50 bg-[#E5D8C1]">
                    {brideHovered ? (
                      <video
                        src={`${import.meta.env.BASE_URL}assets/videos/Bride_Video.mp4`}
                        autoPlay
                        muted
                        loop
                        playsInline
                        onError={() => setBrideHovered(false)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : bridePhotoBroken ? (
                      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#641D2B]/80">
                        <p className="font-display text-2xl font-semibold">{WEDDING_DATA.bride.nameEn}</p>
                        <p className="mt-1 text-xs">Photograph unavailable</p>
                      </div>
                    ) : (
                      <picture>
                        <source srcSet={WEDDING_DATA.bride.photo.webp} type="image/webp" />
                        <img
                          src={WEDDING_DATA.bride.photo.jpg}
                          alt={WEDDING_DATA.bride.photo.alt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => setBridePhotoBroken(true)}
                          className="h-full w-full object-cover object-top"
                        />
                      </picture>
                    )}
                  </div>
                </div>
              </div>

              <div className={`couple-bio-from-left ${brideRevealVisible ? 'is-couple-visible' : ''} text-center md:col-span-7 md:text-left`}>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A52B32]">
                  {isBn ? (
                    <span className="font-bn-body" lang="bn">{BENGALI_COPY.couple.brideRole}</span>
                  ) : (
                    'The Bride'
                  )}
                </p>
                <h3 className="font-display mt-2 text-3xl font-semibold text-[#641D2B] sm:text-4xl">
                  {isBn ? WEDDING_DATA.bride.nameBn : WEDDING_DATA.bride.nameEn}
                </h3>
                <p className="mt-3 text-sm text-[#641D2B]/85">
                  {isBn ? (
                    <>
                      {BENGALI_COPY.invitation.daughterOf}:{' '}
                      <strong className="font-bn-body">{WEDDING_DATA.bride.parentsBn}</strong>
                    </>
                  ) : (
                    <>
                      Daughter of <strong>{WEDDING_DATA.bride.parentsEn}</strong>
                    </>
                  )}
                </p>
                <p className="mt-5 text-base leading-[1.85] text-[#641D2B]/95">
                  {isBn ? BENGALI_COPY.couple.brideBio : WEDDING_DATA.bride.bio}
                </p>
              </div>
            </div>

            <OrnamentalDivider className="mx-auto my-14 h-6 w-56" color="#B88945" />

            {/* Editorial spread 2: The Groom */}
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
              <div className={`couple-bio-from-right ${groomRevealVisible ? 'is-couple-visible' : ''} text-center md:order-1 md:col-span-7 md:text-right`}>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A52B32]">
                  {isBn ? (
                    <span className="font-bn-body" lang="bn">{BENGALI_COPY.couple.groomRole}</span>
                  ) : (
                    'The Groom'
                  )}
                </p>
                <h3 className="font-display mt-2 text-3xl font-semibold text-[#641D2B] sm:text-4xl">
                  {isBn ? WEDDING_DATA.groom.nameBn : WEDDING_DATA.groom.nameEn}
                </h3>
                <p className="mt-3 text-sm text-[#641D2B]/85">
                  {isBn ? (
                    <>
                      {BENGALI_COPY.invitation.sonOf}:{' '}
                      <strong className="font-bn-body">{WEDDING_DATA.groom.parentsBn}</strong>
                    </>
                  ) : (
                    <>
                      Son of <strong>{WEDDING_DATA.groom.parentsEn}</strong>
                    </>
                  )}
                </p>
                <p className="mt-5 text-base leading-[1.85] text-[#641D2B]/95">
                  {isBn ? BENGALI_COPY.couple.groomBio : WEDDING_DATA.groom.bio}
                </p>
              </div>

              <div ref={groomRevealRef} className={`couple-photo-flip ${groomRevealVisible ? 'is-couple-visible' : ''} md:order-2 md:col-span-5`}>
                <div
                  className="relative mx-auto max-w-sm border border-[#B88945] bg-[#FFF9EF] p-3"
                  onMouseEnter={() => setGroomHovered(true)}
                  onMouseLeave={() => setGroomHovered(false)}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[160px] border border-[#B88945]/50 bg-[#E5D8C1]">
                    {groomHovered ? (
                      <video
                        src={`${import.meta.env.BASE_URL}assets/videos/Groom_Video.mp4`}
                        autoPlay
                        muted
                        loop
                        playsInline
                        onError={() => setGroomHovered(false)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : groomPhotoBroken ? (
                      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#641D2B]/80">
                        <p className="font-display text-2xl font-semibold">{WEDDING_DATA.groom.nameEn}</p>
                        <p className="mt-1 text-xs">Photograph unavailable</p>
                      </div>
                    ) : (
                      <picture>
                        <source srcSet={WEDDING_DATA.groom.photo.webp} type="image/webp" />
                        <img
                          src={WEDDING_DATA.groom.photo.jpg}
                          alt={WEDDING_DATA.groom.photo.alt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => setGroomPhotoBroken(true)}
                          className="h-full w-full object-cover object-top"
                        />
                      </picture>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            SECTION 4: THE FESTIVITIES (Arched Verandah Timeline)
           ════════════════════════════════════════════════════════════════ */}
        <section
          id="festivities"
          data-nav-surface="dark"
          aria-labelledby="festivities-heading"
          className="rajbari-wall reveal-section relative px-4 py-16 text-[#F2E8D8] sm:px-8 sm:py-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[3%] right-[3%] z-0 hidden items-center justify-between lg:flex xl:left-[3%] xl:right-[3%]"
          >
            <KhorkhoriWindow className="h-52 w-26 opacity-85" />
            <KhorkhoriWindow className="h-52 w-26 opacity-85" />
          </div>
          <div className="mx-auto max-w-5xl xl:max-w-none">
            <div className="text-center">
              <h2
                id="festivities-heading"
                className="font-display mt-1 text-3xl font-semibold text-[#FFF9EF] sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                {isBn ? BENGALI_COPY.festivities.heading : 'The Festivities'}
              </h2>
              <OrnamentalDivider className="mx-auto my-5 h-6 w-52" color="#D8C29A" />
              <p className="mx-auto max-w-xl text-base leading-relaxed text-[#F2E8D8]/85">
                {isBn
                  ? BENGALI_COPY.festivities.subtitle
                  : 'Two joyful days of blessings, colour, and togetherness leading to the Shubho Bibaha.'}
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4 xl:gap-6">
              {visibleFunctions.map((fn, index) => {
                const suppliedEnd = getSuppliedEndIso(fn);
                const isWedding = fn.id === 'wedding-ceremony';
                return (
                  <article
                    key={fn.id}
                    onClick={() => {
                      if (window.innerWidth < 768) {
                        setCalendarTileOpen((current) => (current === fn.id ? null : fn.id));
                      }
                    }}
                    className={`group relative flex flex-col justify-between p-6 transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_18px_40px_-18px_rgba(216,194,154,0.8)] ${calendarTileOpen === fn.id ? 'ring-1 ring-[#D8C29A]/70' : ''} ${isWedding
                      ? 'bg-[#4B141F]/90'
                      : 'bg-[#3E0F19]/75'
                      }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="hidden text-xs font-bold uppercase tracking-[0.2em] text-[#D8C29A]">
                            0{index + 1} · {isBn ? (BENGALI_COPY.festivities.weekdays[fn.weekday] ?? fn.weekday) : fn.weekday}
                          </p>
                          <h3 className="festivity-title-shimmer font-display mt-1.5 text-2xl font-semibold leading-tight text-[#FFF9EF] sm:text-3xl">
                            {isBn ? fn.nameBn : fn.nameEn}
                          </h3>
                          {!isBn && (
                            <p className="festivity-title-shimmer font-bn-display mt-1 text-xl text-[#D8C29A]" lang="bn">
                              {fn.nameBn}
                            </p>
                          )}
                          <p className="mt-2 text-xs font-normal uppercase tracking-[0.16em] text-[#D8C29A]">
                            {isBn ? (BENGALI_COPY.festivities.weekdays[fn.weekday] ?? fn.weekday) : fn.weekday} · {formatFestivityDate(fn.dateDisplay)} · {fn.startTimeDisplay}
                          </p>
                        </div>
                        <div className="shrink-0">
                          <FunctionMotifIcon
                            motif={fn.motif}
                            color={fn.accentSwatch || '#D8C29A'}
                          />
                        </div>
                      </div>

                      <div className={`mt-5 ${fn.id === 'haldi' ? 'haldi-details space-y-2 border-t border-[#B88945]/35 pt-4 text-sm text-[#F2E8D8]/92' : 'hidden'}`}>
                        <p>
                          <span className="font-bold text-[#D8C29A]">{isBn ? 'তারিখ:' : 'Date:'}</span>{' '}
                          {isBn ? (BENGALI_COPY.festivities.dates[fn.dateDisplay] ?? fn.dateDisplay) : fn.dateDisplay}
                        </p>
                        <p>
                          <span className="font-bold text-[#D8C29A]">{isBn ? 'সময়:' : 'Time:'}</span>{' '}
                          {isBn ? (BENGALI_COPY.festivities.times[fn.startTimeDisplay] ?? fn.startTimeDisplay) : fn.startTimeDisplay}
                          {fn.endTimeDisplay
                            ? ` – ${isBn ? (BENGALI_COPY.festivities.times[fn.endTimeDisplay] ?? fn.endTimeDisplay) : fn.endTimeDisplay}`
                            : ''}
                        </p>
                        <p className="leading-relaxed">
                          <span className="font-bold text-[#D8C29A]">{isBn ? 'স্থান:' : 'Venue:'}</span>{' '}
                          {isBn ? (BENGALI_COPY.festivities.venues[fn.venue] ?? fn.venue) : fn.venue}
                        </p>
                        {fn.dressCode && (
                          <p className="flex items-start gap-2.5 pt-2 text-[#FFF9EF]">
                            {fn.accentSwatch && (
                              <svg className="mt-0.5 h-6 w-6 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path d="M9 3h6l1 4 3 3-2 2-2-2-1 11H10L9 10l-2 2-2-2 3-3 1-4Z" fill={fn.accentSwatch} stroke="#FFF9EF" strokeWidth="1.2" strokeLinejoin="round" />
                                <path d="M8 7h8" stroke="#FFF9EF" strokeWidth="1" />
                              </svg>
                            )}
                            <span>
                              <span className="font-bold text-[#D8C29A]">
                                {isBn ? BENGALI_COPY.festivities.attireLabel : 'Dress Code:'}
                              </span>{' '}
                              {isBn ? (BENGALI_COPY.festivities.dressCodes[fn.dressCode] ?? fn.dressCode) : fn.dressCode}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className={`mt-6 flex flex-wrap gap-3 transition-all duration-300 lg:opacity-0 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 lg:pointer-events-none lg:group-hover:pointer-events-auto ${calendarTileOpen === fn.id ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'} lg:translate-y-2`}>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setCalendarTarget({
                            id: fn.id,
                            title: `${fn.nameEn} (${fn.nameBn})`,
                            description: `${fn.nameEn} for Sreejonee & Rohit's wedding celebration.${fn.dressCode ? ` Dress code: ${fn.dressCode}` : ''
                              }`,
                            location: fn.venue,
                            startIso: fn.startIso,
                            startDisplay: `${fn.weekday}, ${fn.dateDisplay} · ${fn.startTimeDisplay}`,
                            suppliedEndIso: suppliedEnd,
                            suppliedEndDisplay: fn.endTimeDisplay,
                            filename: `Sreejonee-Rohit-${fn.id}.ics`,
                          });
                        }}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 bg-[#F2E8D8] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#641D2B] transition-colors hover:bg-[#FFF9EF] whitespace-nowrap"
                      >
                        <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{isBn ? BENGALI_COPY.festivities.addCalendar : 'Add to Calendar'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            SECTION 5: PHOTO GALLERY (Supplied Photos Only + Lightbox)
           ════════════════════════════════════════════════════════════════ */}
        <GallerySection lang={lang} />

        {/* ════════════════════════════════════════════════════════════════
            SECTION 6: VENUE (Architectural Doorway Framing PARKSTONE)
           ════════════════════════════════════════════════════════════════ */}
        <section
          id="venue"
          data-nav-surface="dark"
          aria-labelledby="venue-heading"
          className="rajbari-wall reveal-section relative overflow-hidden px-4 py-16 text-[#F2E8D8] sm:px-8 sm:py-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[3%] right-[3%] z-0 hidden items-center justify-between lg:flex xl:left-[3%] xl:right-[3%]"
          >
            <KhorkhoriWindow className="h-52 w-26 opacity-85" />
            <KhorkhoriWindow className="h-52 w-26 opacity-85" />
          </div>
          <div className="relative z-10 mx-auto max-w-5xl">
            <div className="text-center">
              <h2
                id="venue-heading"
                className="font-display mt-1 text-3xl font-semibold text-[#FFF9EF] sm:text-5xl"
              >
                {isBn ? BENGALI_COPY.venue.heading : 'The Wedding Venue'}
              </h2>
              <OrnamentalDivider className="mx-auto my-5 h-6 w-52" color="#D8C29A" />
            </div>

            <div className="mx-auto mt-10 max-w-4xl bg-[#3E0F19]/80 p-7 text-center sm:p-10">
              {/* Top row: Venue name & address (left) + Venue photo (right) */}
              <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
                <div className="flex flex-col items-center md:col-span-6">
                  <MapPin className="h-6 w-6 shrink-0 text-[#D8C29A]" aria-hidden="true" />
                  <h3 className="font-display mt-3 text-3xl font-semibold tracking-wide text-[#FFF9EF] sm:text-4xl">
                    {isBn ? BENGALI_COPY.invitation.venueName : WEDDING_DATA.ceremony.venueName}
                  </h3>
                  <address className="mt-3 not-italic text-base leading-relaxed text-[#F2E8D8]/92">
                    {isBn ? (
                      <>
                        ১৫০এ, ডায়মন্ড হারবার রোড,
                        <br />
                        পোড়া অশ্বত্থতলা, বেহালা ঠাকুরপুকুর,
                        <br />
                        কলকাতা ৭০০০৬৩
                      </>
                    ) : (
                      <>
                        150A, Diamond Harbour Rd,
                        <br />
                        Pora Aswathatola, Behala Thakurpukur,
                        <br />
                        Kolkata 700063
                      </>
                    )}
                  </address>

                  {/* Transport and parking information */}
                  <div className="mt-5 grid w-full max-w-md gap-1 text-left text-sm text-[#F2E8D8]/95 sm:text-base">
                    {[
                      { Icon: TramFront, label: 'Nearest Metro', value: 'Sakher Bazar Metro (~600 m)' },
                      { Icon: BusFront, label: 'Nearest Bus Stand', value: 'Porashotala Bus Stand (~200 m)' },
                      { Icon: TrainFront, label: 'Nearest Railway Station', value: 'Majerhat Railway Station (~6Km)' },
                      {
                        Icon: ParkingCircle,
                        label: 'Parking',
                        value: 'Ample, convenient parking is available on-site for all guests.',
                      },
                    ].map(({ Icon, label, value }, index) => (
                      <div
                        key={label}
                        className={`flex items-start gap-2.5 py-1.5 ${index === 0 || index === 3 ? 'border-t border-[#B88945]/35' : ''}`}
                      >
                        <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#D8C29A]" strokeWidth={1.7} aria-hidden="true" />
                        <p className="leading-snug">
                          <span className="font-semibold text-[#FFF9EF]">{label}:</span>{' '}
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Venue Street View */}
                <div className="h-[320px] overflow-hidden border border-[#B88945]/60 bg-[#2B0910]/70 p-1.5 md:col-span-6 sm:h-[340px]">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!4v1798663095119!6m8!1m7!1sp86SBzM5ZOPNMaP3vJ1Dxw!2m2!1d22.46946578591042!2d88.30957827406654!3f263.65802!4f6.230930000000001!5f1.1924812503605782"
                    title="PARKSTONE wedding venue Street View in Behala Thakurpukur, Kolkata"
                    className="block h-full w-full border-0"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              </div>

              {/* Bottom: Action buttons */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={WEDDING_DATA.ceremony.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[46px] flex-1 items-center justify-center gap-2 bg-[#F2E8D8] px-5 py-3 text-sm font-bold tracking-wide text-[#641D2B] transition-colors hover:bg-[#FFF9EF]"
                >
                  <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{isBn ? BENGALI_COPY.venue.getDirections : 'Get Directions'}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="flex min-h-[46px] flex-1 items-center justify-center gap-2 border border-[#D8C29A] px-5 py-3 text-sm font-bold tracking-wide text-[#FFF9EF] transition-colors hover:bg-[#641D2B]"
                >
                  {addressCopied ? (
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {addressCopied
                      ? isBn
                        ? BENGALI_COPY.venue.copiedAddress
                        : 'Address Copied'
                      : isBn
                        ? BENGALI_COPY.venue.copyAddress
                        : 'Copy Address'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            SECTION 7: INVITATION FILMS (1920x1080 & 1080x1920 MP4s)
           ════════════════════════════════════════════════════════════════ */}
        <InvitationFilmsSection lang={lang} />

        {/* ════════════════════════════════════════════════════════════════
            SECTION 8: RSVP & BLESSINGS (WhatsApp composer, no fake backend)
           ════════════════════════════════════════════════════════════════ */}
        <RsvpSection lang={lang} />
      </main>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 9: THE FINALE (Last page of a fine Bengali invitation)
         ════════════════════════════════════════════════════════════════ */}
      <footer
        id="finale"
        data-nav-surface="dark"
        className="rajbari-wall reveal-section relative overflow-hidden px-4 pb-16 pt-16 text-center text-[#F2E8D8] sm:px-8 sm:pt-24"
      >
        <div className="pointer-events-none absolute left-4 top-0 hidden sm:block lg:left-16">
          <HangingLantern className={prefersReducedMotion ? '' : 'animate-lantern'} chainHeight={28} />
        </div>
        <div className="pointer-events-none absolute right-4 top-0 hidden sm:block lg:right-16">
          <HangingLantern className={prefersReducedMotion ? '' : 'animate-lantern-alt'} chainHeight={40} />
        </div>

        <div className="mx-auto max-w-2xl">
          <ShankhaLotusMotif className="mx-auto h-20 w-20" color="#D8C29A" />

          <RooSreeHashtag
            prefersReducedMotion={prefersReducedMotion}
            isReady={!showEntrance}
            isBn={isBn}
            initialText={
              isBn
                ? `${WEDDING_DATA.bride.nameBn.split(' ')[0]} ও ${WEDDING_DATA.groom.nameBn.split(' ')[0]}`
                : `${WEDDING_DATA.bride.nameEn.split(' ')[0]} & ${WEDDING_DATA.groom.nameEn.split(' ')[0]}`
            }
          />

          <img
            src={`${import.meta.env.BASE_URL}assets/aistudio/bengali_calligraphy_gold.svg`}
            alt="Shubho Bibaha"
            className="finale-shubho-write mx-auto mt-4 h-auto w-56 max-w-[75%] object-contain sm:w-64"
          />

          <OrnamentalDivider className="mx-auto my-6 h-6 w-48" color="#D8C29A" />

          <p className="font-display text-xl italic leading-relaxed text-[#FFF9EF] sm:text-2xl">
            “{WEDDING_DATA.messages.blessing}”
          </p>

          <p className="mt-6 text-base leading-relaxed text-[#F2E8D8]/90">
            {isBn ? BENGALI_COPY.footer.closing : WEDDING_DATA.messages.closing}
          </p>

          <div className="mt-8 border-t border-[#B88945]/40 pt-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D8C29A]">
              {isBn ? 'বিনীত আমন্ত্রণে কনেপক্ষ' : 'Warmly Hosted By the Bride’s Family'}
            </p>
            <p className="mt-2 font-display text-xl font-semibold text-[#FFF9EF]">
              {isBn ? WEDDING_DATA.bride.parentsBn : WEDDING_DATA.bride.parentsEn}
            </p>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs uppercase tracking-[0.16em] text-[#D8C29A]">
            <button
              type="button"
              onClick={() => {
                setShowEntrance(true);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 underline underline-offset-4 hover:text-[#FFF9EF]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? BENGALI_COPY.footer.replayDoors : 'Replay Entrance'}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Floating Petal Confetti */}
      {!prefersReducedMotion && (
        <div className="pointer-events-none fixed inset-0 z-[9998]" aria-hidden="true">
          {cursorSparkles.map((sparkle, index) => (
            <span
              key={sparkle.id}
              className="cursor-sparkle"
              style={{ left: sparkle.x + ((index % 3) - 1) * 8, top: sparkle.y + ((index % 2) ? 7 : -7) }}
            />
          ))}
        </div>
      )}
      {!showEntrance && <PetalConfettiButton onLightSurface={navOnLight} />}
      {!showEntrance && !prefersReducedMotion && (
        <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
          {Array.from({ length: 30 }, (_, index) => ['#B88945', '#D8C29A', '#A52B32', '#D99B26'][index % 4]).map((color, index) => (
            <span key={index} className={`ambient-butterfly ambient-butterfly-path-${(index % 4) + 1}`} style={{ color, left: `${(index * 23) % 108 - 4}%`, top: `${(index * 37) % 108 - 4}%`, animationDelay: `${(index * 0.27) % 5}s` }}>
              <svg viewBox="0 0 40 32" fill="none" aria-hidden="true">
                <g className="butterfly-wing-left" fill="currentColor"><path d="M19 15C13 2 3 1 2 5c-2 8 6 13 16 13Z" /><path d="M18 18C9 14 3 17 5 23c2 6 9 5 14-2Z" opacity=".82" /></g>
                <g className="butterfly-wing-right" fill="currentColor"><path d="M21 15C27 2 37 1 38 5c2 8-6 13-16 13Z" /><path d="M22 18c9-4 15-1 13 5-2 6-9 5-14-2Z" opacity=".82" /></g>
                <path d="M20 10v14M18 8l-3-4M22 8l3-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </span>
          ))}
        </div>
      )}
      <CalendarSheet target={calendarTarget} onClose={() => setCalendarTarget(null)} />
      <CreditsModal open={creditsOpen} onClose={() => setCreditsOpen(false)} />
    </div>
  );
}

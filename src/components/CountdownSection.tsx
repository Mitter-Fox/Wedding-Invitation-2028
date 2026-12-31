import React, { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { WEDDING_DATA } from '../data/wedding';
import { KhorkhoriWindow, OrnamentalDivider } from './RajbariMotifs';

interface CountdownSectionProps {
  onAddWeddingToCalendar: () => void;
  lang?: 'en' | 'bn';
}

const AnimatedDigit: React.FC<{ value: string }> = ({ value }) => {
  const [curr, setCurr] = useState(value);
  const [prev, setPrev] = useState<string | null>(null);

  useEffect(() => {
    if (value === curr) return;
    setPrev(curr);
    setCurr(value);
    const timer = window.setTimeout(() => {
      setPrev(null);
    }, 440);
    return () => window.clearTimeout(timer);
  }, [value, curr]);

  const digitClass =
    'col-start-1 row-start-1 font-display text-5xl font-semibold tabular-nums leading-none text-[#FFF9EF] sm:text-6xl';

  return (
    <span className="digit-roll-stage relative inline-grid place-items-center overflow-hidden py-1" data-reflection={value}>
      <span className={`invisible ${digitClass}`} aria-hidden="true">
        {curr}
      </span>
      {prev !== null && (
        <span key={`out-${prev}-${curr}`} aria-hidden="true" className={`digit-roll-out ${digitClass}`}>
          {prev}
        </span>
      )}
      <span key={`in-${curr}`} className={`${prev !== null ? 'digit-roll-in ' : ''}${digitClass}`}>
        {curr}
      </span>
    </span>
  );
};

type CountdownPhase = 'before' | 'during' | 'after' | 'invalid';

interface CountdownState {
  phase: CountdownPhase;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeIstCountdown(): CountdownState {
  const startMs = Date.parse(WEDDING_DATA.ceremony.startIso);
  const endMs = Date.parse(
    WEDDING_DATA.ceremony.endIso || WEDDING_DATA.ceremony.dayEndFallbackIso
  );

  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return { phase: 'invalid', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const nowMs = Date.now();
  if (nowMs < startMs) {
    const diff = Math.max(0, startMs - nowMs);
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { phase: 'before', days, hours, minutes, seconds };
  }
  if (nowMs <= endMs) {
    return { phase: 'during', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return { phase: 'after', days: 0, hours: 0, minutes: 0, seconds: 0 };
}

export const CountdownSection: React.FC<CountdownSectionProps> = ({
  onAddWeddingToCalendar,
  lang = 'en',
}) => {
  const isBn = lang === 'bn';
  const [state, setState] = useState<CountdownState>(() => computeIstCountdown());

  useEffect(() => {
    const id = window.setInterval(() => {
      setState(computeIstCountdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (state.phase === 'invalid') return null;

  const pad = (n: number) => String(n).padStart(2, '0');
  const toBnDigits = (val: string) =>
    val.replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const fmt = (val: string) => (isBn ? toBnDigits(val) : val);

  return (
    <section
      id="countdown"
      data-nav-surface="dark"
      aria-labelledby="countdown-heading"
      className="rajbari-wall relative px-4 py-16 text-center sm:px-8 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[3%] right-[3%] z-0 hidden items-center justify-between lg:flex xl:left-[3%] xl:right-[3%]"
      >
        <KhorkhoriWindow className="h-52 w-26 opacity-85" />
        <KhorkhoriWindow className="h-52 w-26 opacity-85" />
      </div>
      <div className="relative z-10 mx-auto max-w-4xl">
        <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#D8C29A]">
          {isBn
            ? 'শুভ লগ্নের প্রতীক্ষায় · ভারতীয় সময় (+০৫:৩০)'
            : 'Counting Down to the Shubho Lagna · IST (+05:30)'}
        </p>

        <h2
          id="countdown-heading"
          className="font-display mt-4 text-3xl font-semibold text-[#FFF9EF] sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          {state.phase === 'before' &&
            (isBn
              ? 'শুভ মিলনের আনন্দঘন মুহূর্তের অপেক্ষায়'
              : 'Until We Gather to Bless This New Beginning')}
          {state.phase === 'during' &&
            (isBn ? 'শুভ বিবাহের অনুষ্ঠান শুরু হয়েছে' : 'The Wedding Celebrations Have Begun')}
          {state.phase === 'after' &&
            (isBn ? 'আন্তরিক কৃতজ্ঞতা ও ধন্যবাদ' : 'With Heartfelt Gratitude')}
        </h2>

        {isBn ? (
          <p className="font-bn-display mt-2 text-xl text-[#D8C29A]" lang="bn">
            রবিবার, ২০শে ফেব্রুয়ারি, ২০২৮ · {WEDDING_DATA.ceremony.bengaliDateBn}
          </p>
        ) : (
          <p className="font-body mt-2 text-base font-normal text-[#D8C29A]" lang="en">
            {WEDDING_DATA.ceremony.weekday}, {WEDDING_DATA.ceremony.dateDisplay} · {WEDDING_DATA.ceremony.bengaliDateEn}
          </p>
        )}

        <OrnamentalDivider className="mx-auto my-7 h-6 w-56" color="#D8C29A" />

        {state.phase === 'before' && (
          <div
            className="mx-auto grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6"
            aria-live="off"
            aria-label={`${state.days} days, ${state.hours} hours, ${state.minutes} minutes, ${state.seconds} seconds until the wedding ceremony`}
          >
            {[
              { label: 'Days', labelBn: 'দিন', value: fmt(String(state.days)) },
              { label: 'Hours', labelBn: 'ঘণ্টা', value: fmt(pad(state.hours)) },
              { label: 'Minutes', labelBn: 'মিনিট', value: fmt(pad(state.minutes)) },
              { label: 'Seconds', labelBn: 'সেকেন্ড', value: fmt(pad(state.seconds)) },
            ].map((item) => (
              <div
                key={item.label}
                onMouseMove={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  event.currentTarget.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
                  event.currentTarget.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
                }}
                onMouseLeave={(event) => {
                  event.currentTarget.style.removeProperty('--mouse-x');
                  event.currentTarget.style.removeProperty('--mouse-y');
                }}
                className="countdown-tile group relative flex flex-col items-center justify-center border border-[#D8C29A]/45 px-4 py-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[#D8C29A]/90 hover:shadow-[0_14px_32px_-12px_rgba(216,194,154,0.65)]"
              >
                <AnimatedDigit value={item.value} />
                {isBn ? (
                  <span className="font-bn-body mt-2.5 text-sm font-bold text-[#D8C29A]" lang="bn">
                    {item.labelBn}
                  </span>
                ) : (
                  <span className="mt-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#D8C29A]">
                    {item.label}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {state.phase === 'during' && (
          <div className="mx-auto max-w-xl bg-[#3E0F19]/70 px-6 py-8">
            {isBn ? (
              <p className="font-bn-display text-2xl font-bold text-[#FFF9EF]" lang="bn">
                শুভ বিবাহ · আজ আমাদের আনন্দের দিন
              </p>
            ) : (
              <p className="font-display text-2xl font-bold text-[#FFF9EF]">
                Shubho Bibaha · Our Joyful Wedding Day
              </p>
            )}
            <p className="mt-3 text-base leading-relaxed text-[#F2E8D8]">
              We warmly await your presence at {WEDDING_DATA.ceremony.venueName},{' '}
              {WEDDING_DATA.ceremony.venueAddress}.
            </p>
          </div>
        )}

        {state.phase === 'after' && (
          <div className="mx-auto max-w-xl bg-[#3E0F19]/70 px-6 py-8">
            <p className="font-display text-2xl text-[#FFF9EF]">
              Thank you for gracing Sreejonee &amp; Rohit’s wedding with your love and blessings.
            </p>
            {isBn && (
              <p className="font-bn-body mt-3 text-base text-[#D8C29A]" lang="bn">
                আপনার উপস্থিতি ও আশীর্বাদের জন্য আন্তরিক ধন্যবাদ ও কৃতজ্ঞতা।
              </p>
            )}
          </div>
        )}

        <p className="mt-7 text-sm text-[#F2E8D8]/85">
          {isBn
            ? 'সন্ধ্যা ৭:০০ ঘটিকা হতে (IST)'
            : WEDDING_DATA.ceremony.lagnaDisplay}
        </p>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onAddWeddingToCalendar}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#D8C29A] bg-[#F2E8D8] px-6 py-3 text-sm font-bold tracking-wide text-[#641D2B] transition-colors hover:bg-[#FFF9EF]"
          >
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isBn ? 'দিনটি স্মরণে রাখুন' : 'Save the Date'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};

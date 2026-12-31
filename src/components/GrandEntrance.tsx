import React, { useEffect, useState } from 'react';
import {
  AlpanaMandala,
  CarvedDoorLeaf,
  FloralToran,
  HangingLantern,
  KhorkhoriWindow,
} from './RajbariMotifs';
import { WEDDING_DATA } from '../data/wedding';

interface GrandEntranceProps {
  onEnter: (withMusic: boolean) => void;
  prefersReducedMotion: boolean;
  lang?: 'en' | 'bn';
}

const PETAL_SPECS = [
  { left: '16%', x: '35px', rot: '220deg', dur: '10s', delay: '0s', size: 12, color: '#D98E26' },
  { left: '28%', x: '-25px', rot: '180deg', dur: '12s', delay: '0.8s', size: 10, color: '#A52B32' },
  { left: '42%', x: '42px', rot: '260deg', dur: '11s', delay: '0.3s', size: 11, color: '#FFF9EF' },
  { left: '56%', x: '-38px', rot: '210deg', dur: '9.5s', delay: '1.1s', size: 12, color: '#D98E26' },
  { left: '70%', x: '30px', rot: '240deg', dur: '11.5s', delay: '0.5s', size: 10, color: '#A52B32' },
  { left: '84%', x: '-32px', rot: '200deg', dur: '10.8s', delay: '1.4s', size: 11, color: '#FFF9EF' },
];

const BUTTERFLY_SPECS = Array.from({ length: 100 }, (_, index) => {
  const angle = (index * 137.5 * Math.PI) / 180;
  const palette = ['#641D2B', '#A52B32', '#B88945', '#D8C29A', '#FFF9EF', '#D99B26'];
  return {
    x: `${Math.sin(angle) * (42 + (index % 5) * 9)}vw`,
    y: `${Math.cos(angle) * (34 + (index % 4) * 8)}vh`,
    delay: `${(index % 18) * 0.045}s`,
    color: palette[index % palette.length],
    scale: 0.55 + (index % 5) * 0.14,
  };
});

export const GrandEntrance: React.FC<GrandEntranceProps> = ({
  onEnter,
  prefersReducedMotion,
  lang = 'en',
}) => {
  const isBn = lang === 'bn';
  const [stage, setStage] = useState<'closed' | 'opening' | 'fading'>('closed');

  const triggerOpen = () => {
    if (stage !== 'closed') return;
    window.dispatchEvent(new CustomEvent('wedding-request-music-play'));

    if (prefersReducedMotion) {
      setStage('fading');
      setTimeout(() => onEnter(true), 320);
      return;
    }

    setStage('opening');
    // ~3.65s cinematic reveal: doors swing open (2.4s) + camera glides inside & dissolves
    setTimeout(() => {
      setStage('fading');
    }, 2600);
    setTimeout(() => {
      onEnter(true);
    }, 3650);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onEnter(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onEnter]);

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden bg-[#2B0910] transition-opacity duration-1000 ${stage === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      role="dialog"
      aria-modal="true"
      aria-label="Grand Entrance to the wedding invitation of Sreejonee Biswas and Rohit Mitra"
    >
      {/* Camera wrapper */}
      <div
        className={`door-camera relative flex h-full w-full items-center justify-center ${stage !== 'closed' && !prefersReducedMotion ? 'is-entering' : ''
          }`}
      >
        {/* LAYER 1: Deep glowing courtyard interior revealed behind doors */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{
            background:
              'radial-gradient(ellipse 68% 68% at 50% 48%, #FFF4D4 0%, #E7BC70 28%, #9A482D 58%, #47121D 88%, #2B0910 100%)',
          }}
        >
          {/* Interior golden light bloom */}
          <div
            className={`absolute inset-0 transition-opacity duration-[1800ms] ${stage !== 'closed' ? 'opacity-100' : 'opacity-65'
              }`}
            style={{
              background:
                'radial-gradient(circle at 50% 46%, rgba(255,249,239,0.92) 0%, rgba(217,155,38,0.45) 32%, transparent 66%)',
            }}
          />
          <div className="relative flex items-center justify-center">
            <AlpanaMandala
              className={`h-80 w-80 opacity-35 sm:h-[28rem] sm:w-[28rem] ${prefersReducedMotion ? '' : 'animate-alpana-slow'}`}
              color="#641D2B"
            />
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
              <div
                className={`relative w-64 max-w-[85%] overflow-hidden sm:w-80 md:w-96 ${prefersReducedMotion ? '' : 'entrance-img-shimmer'
                  }`}
              >
                <img
                  src={`${import.meta.env.BASE_URL}assets/aistudio/Shubho%20Bibaha.png`}
                  alt="Shubho Bibaha"
                  className="block h-auto w-full object-contain"
                />
              </div>
              <p
                className={`mt-3 text-base font-bold tracking-wider sm:text-xl ${prefersReducedMotion ? 'text-[#B88945]' : 'entrance-text-shimmer'
                  }`}
                lang="sa"
              >
                ॥ श्री गणेशाय नमः ॥
              </p>
            </div>
          </div>
        </div>

        {/* LAYER 2: Outer Rajbari Facade, Classical Fluted Columns & Khorkhori Windows */}
        <div className="pointer-events-none absolute inset-0 flex items-stretch justify-between">
          {/* Left facade wing */}
          <div className="hidden lg:flex w-1/4 flex-col items-center justify-center bg-[#3E0F19] border-r border-[#B88945]/45 px-6 relative overflow-hidden">
            <div className="pilaster-stripe absolute inset-y-0 right-0 w-10 border-l border-[#B88945]/40" />
            <div className="pilaster-stripe absolute inset-y-0 left-0 w-6 opacity-70" />
            <KhorkhoriWindow className="w-24 h-52 opacity-85" />
          </div>

          {/* Right facade wing */}
          <div className="hidden lg:flex w-1/4 flex-col items-center justify-center bg-[#3E0F19] border-l border-[#B88945]/45 px-6 relative overflow-hidden">
            <div className="pilaster-stripe absolute inset-y-0 left-0 w-10 border-r border-[#B88945]/40" />
            <div className="pilaster-stripe absolute inset-y-0 right-0 w-6 opacity-70" />
            <KhorkhoriWindow className="w-24 h-52 opacity-85" />
          </div>
        </div>

        {/* LAYER 3: Hanging swaying brass lanterns (left & right) */}
        <div className="pointer-events-none absolute left-4 top-0 z-30 sm:left-12 lg:left-[18%]">
          <HangingLantern className={prefersReducedMotion ? '' : 'animate-lantern'} chainHeight={38} />
        </div>
        <div className="pointer-events-none absolute right-4 top-0 z-30 sm:right-12 lg:right-[18%]">
          <HangingLantern className={prefersReducedMotion ? '' : 'animate-lantern-alt'} chainHeight={52} />
        </div>

        {/* LAYER 4: Top floral marigold & rajnigandha toran */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
          <FloralToran className="h-14 w-full sm:h-16" />
        </div>

        {/* LAYER 5: Red-oxide & ivory courtyard floor border + foreground alpana */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 oxide-floor-border border-t border-[#B88945]/50 bg-[#3B0E17]" />

        {stage === 'opening' && !prefersReducedMotion && (
          <div className="pointer-events-none absolute inset-0 z-15 overflow-hidden" aria-hidden="true">
            {BUTTERFLY_SPECS.map((butterfly, index) => (
              <span
                key={index}
                className="entrance-butterfly"
                style={{
                  top: butterfly.y,
                  '--butterfly-x': butterfly.x,
                  '--butterfly-y': butterfly.y,
                  '--butterfly-delay': butterfly.delay,
                  '--butterfly-color': butterfly.color,
                  '--butterfly-scale': butterfly.scale,
                } as React.CSSProperties}
              >
                <svg viewBox="0 0 40 32" className="entrance-butterfly-svg" fill="none" aria-hidden="true">
                  <g className="butterfly-wing-left" fill="currentColor">
                    <path d="M19 15C13 2 3 1 2 5c-2 8 6 13 16 13Z" />
                    <path d="M18 18C9 14 3 17 5 23c2 6 9 5 14-2Z" opacity=".82" />
                  </g>
                  <g className="butterfly-wing-right" fill="currentColor">
                    <path d="M21 15C27 2 37 1 38 5c2 8-6 13-16 13Z" />
                    <path d="M22 18c9-4 15-1 13 5-2 6-9 5-14-2Z" opacity=".82" />
                  </g>
                  <path d="M20 10v14M18 8l-3-4M22 8l3-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </span>
            ))}
          </div>
        )}

        {/* LAYER 6: Central Symmetrical Carved Double Doors */}
        <div
          className={`door-stage relative z-20 flex w-[90vw] max-w-[560px] flex-none sm:h-[82vh] sm:max-w-[600px] ${stage !== 'closed' && !prefersReducedMotion ? 'is-opening' : ''
            }`}
          style={{
            boxShadow: '0 0 0 10px #3E0F19, 0 0 0 12px rgba(184,137,69,0.7), 0 32px 90px rgba(15,2,5,0.85)',
          }}
        >
          {/* Left door leaf — click anywhere on the door to open */}
          <button
            type="button"
            onClick={triggerOpen}
            aria-label="Tap on the door to enter the wedding invitation"
            className={`door-leaf-left h-full w-1/2 cursor-pointer p-0 text-left focus-visible:outline-offset-[-6px] ${stage !== 'closed' ? 'pointer-events-none' : ''
              }`}
          >
            <CarvedDoorLeaf side="left" />
          </button>

          {/* Right door leaf — click anywhere on the door to open */}
          <button
            type="button"
            onClick={triggerOpen}
            aria-label="Tap on the door to enter the wedding invitation"
            className={`door-leaf-right h-full w-1/2 cursor-pointer p-0 text-left focus-visible:outline-offset-[-6px] ${stage !== 'closed' ? 'pointer-events-none' : ''
              }`}
          >
            <CarvedDoorLeaf side="right" />
          </button>
        </div>

        {/* Minimal floating tap cue — no box or monogram, clicks pass straight to the doors */}
        <div
          className={`pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center transition-all duration-700 ${stage !== 'closed' ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
            }`}
          aria-hidden="true"
        >
          <p className="font-monogram inline-block rounded-full border border-[#D8C29A]/55 bg-[#2B0910]/45 px-6 py-2.5 text-sm font-semibold tracking-[0.2em] text-[#FFF9EF] shadow-[0_8px_28px_-6px_rgba(15,2,5,0.7)] backdrop-blur-md sm:px-8 sm:py-3 sm:text-base">
            Tap on the door to enter
          </p>
        </div>

        {/* LAYER 8: Drifting marigold/rose/jasmine petals during door opening */}
        {stage === 'opening' && !prefersReducedMotion && (
          <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden" aria-hidden="true">
            {PETAL_SPECS.map((p, i) => (
              <span
                key={i}
                className="animate-petal absolute top-0 rounded-full opacity-85"
                style={
                  {
                    left: p.left,
                    width: `${p.size}px`,
                    height: `${p.size * 1.45}px`,
                    backgroundColor: p.color,
                    '--drift-x': p.x,
                    '--drift-rot': p.rot,
                    '--drift-dur': p.dur,
                    '--drift-delay': p.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

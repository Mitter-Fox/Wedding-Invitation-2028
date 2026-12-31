import React, { useCallback, useEffect, useRef, useState } from 'react';

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  tilt: number;
  tiltSpeed: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  color: string;
  highlight: string;
  opacity: number;
  age: number;
  maxAge: number;
}

const PETAL_PALETTE = [
  { color: '#C93B4B', highlight: '#E8737F' }, // Rose crimson
  { color: '#A52B32', highlight: '#D45A61' }, // Sindoor red
  { color: '#E8A328', highlight: '#F8D174' }, // Marigold
  { color: '#F4C44E', highlight: '#FFE699' }, // Holud gold
  { color: '#F29CA3', highlight: '#FAD0D4' }, // Lotus blush
  { color: '#E86A50', highlight: '#F59B87' }, // Coral
  { color: '#FFF6E3', highlight: '#FFFFFF' }, // Rajnigandha ivory
];

interface PetalConfettiButtonProps {
  onLightSurface?: boolean;
}

export const PetalConfettiButton: React.FC<PetalConfettiButtonProps> = ({
  onLightSurface = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petalsRef = useRef<Petal[]>([]);
  const rafRef = useRef<number | null>(null);
  const [pulse, setPulse] = useState(false);
  const [dismissedOnClick, setDismissedOnClick] = useState(false);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }, []);

  useEffect(() => {
    syncCanvasSize();
    window.addEventListener('resize', syncCanvasSize, { passive: true });
    return () => {
      window.removeEventListener('resize', syncCanvasSize);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [syncCanvasSize]);

  const drawPetal = (ctx: CanvasRenderingContext2D, p: Petal) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    // 3D tumble compression
    const tiltScale = 0.35 + 0.65 * Math.abs(Math.cos(p.tilt));
    ctx.scale(1, tiltScale);

    ctx.globalAlpha = p.opacity;

    const w = p.size;
    const h = p.size * 1.38;

    // Organic teardrop / rose-petal silhouette
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.55);
    ctx.bezierCurveTo(w * 0.72, -h * 0.35, w * 0.68, h * 0.38, 0, h * 0.55);
    ctx.bezierCurveTo(-w * 0.68, h * 0.38, -w * 0.72, -h * 0.35, 0, -h * 0.55);
    ctx.closePath();

    const grad = ctx.createLinearGradient(-w * 0.4, -h * 0.5, w * 0.4, h * 0.5);
    grad.addColorStop(0, p.highlight);
    grad.addColorStop(1, p.color);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.restore();
  };

  const runAnimation = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    const nextPetals: Petal[] = [];
    for (const p of petalsRef.current) {
      p.age += 1 / 60;

      // Horizontal air drag + gentle flutter
      p.vx *= 0.972;
      // Gentle gravity with terminal velocity for a slow ~5-6s fall
      p.vy = Math.min(p.vy + 0.055, 1.85);

      p.swayPhase += p.swaySpeed;
      p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
      p.y += p.vy;

      p.rotation += p.rotationSpeed;
      p.tilt += p.tiltSpeed;

      // Keep visible until it exits the bottom of the screen (or maxAge ~5.4s)
      if (p.y < h + 40 && p.age < p.maxAge) {
        if (p.age > p.maxAge - 0.6) {
          p.opacity = Math.max(0, (p.maxAge - p.age) / 0.6);
        }
        drawPetal(ctx, p);
        nextPetals.push(p);
      }
    }

    petalsRef.current = nextPetals;

    if (nextPetals.length > 0) {
      rafRef.current = requestAnimationFrame(runAnimation);
    } else {
      ctx.clearRect(0, 0, w, h);
      rafRef.current = null;
    }
  }, []);

  const spawnPetalShower = useCallback(() => {
    syncCanvasSize();
    const w = window.innerWidth;
    const h = window.innerHeight;
    const countPerSide = w < 640 ? 70 : 110;
    const speedScale = Math.max(0.75, Math.min(1.25, w / 1100));

    const newPetals: Petal[] = [];
    for (const side of [-1, 1] as const) {
      const originX = side === -1 ? -10 : w + 10;
      for (let i = 0; i < countPerSide; i++) {
        const swatch = PETAL_PALETTE[Math.floor(Math.random() * PETAL_PALETTE.length)];
        const originY = h * (0.28 + Math.random() * 0.44);
        const inwardSpeed = (7 + Math.random() * 11) * speedScale;
        const upwardSpeed = -(3.5 + Math.random() * 7.5);

        newPetals.push({
          x: originX,
          y: originY,
          vx: side === -1 ? inwardSpeed : -inwardSpeed,
          vy: upwardSpeed,
          size: 7 + Math.random() * 7,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.07,
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 0.03 + Math.random() * 0.05,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.03 + Math.random() * 0.04,
          swayAmp: 0.45 + Math.random() * 0.85,
          color: swatch.color,
          highlight: swatch.highlight,
          opacity: 0.92,
          age: 0,
          maxAge: 5.3 + Math.random() * 0.9,
        });
      }
    }

    petalsRef.current.push(...newPetals);

    setPulse(true);
    window.setTimeout(() => setPulse(false), 320);

    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(runAnimation);
    }
  }, [runAnimation, syncCanvasSize]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50"
      />
      <div
        className="group fixed bottom-5 right-5 z-40 sm:bottom-7 sm:right-7"
        onMouseLeave={() => setDismissedOnClick(false)}
      >
        <span
          role="tooltip"
          className={`pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide backdrop-blur-[6px] backdrop-saturate-[1.85] transition-all duration-200 ${
            dismissedOnClick
              ? 'translate-x-1 opacity-0'
              : 'translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
          } ${
            onLightSurface
              ? 'bg-[#FFF9EF]/75 text-[#641D2B] shadow-[0_6px_20px_-4px_rgba(43,9,16,0.18)]'
              : 'bg-[#2B0910]/65 text-[#FFF9EF] shadow-[0_6px_20px_-4px_rgba(0,0,0,0.32)]'
          }`}
        >
          Shower some Love
        </span>
        <button
          type="button"
          onClick={(e) => {
            setDismissedOnClick(true);
            e.currentTarget.blur();
            spawnPetalShower();
          }}
          aria-label="Shower some Love"
          className={`flex h-13 w-13 cursor-pointer items-center justify-center rounded-full border-0 backdrop-blur-[6px] backdrop-saturate-[1.85] backdrop-brightness-105 transition-all duration-300 ${
            pulse ? 'scale-90' : 'hover:scale-105 active:scale-95'
          } ${
            onLightSurface
              ? 'bg-[#FFF9EF]/24 bg-gradient-to-b from-white/40 via-white/10 to-white/20 text-[#641D2B] shadow-[0_8px_28px_-4px_rgba(43,9,16,0.18)] hover:bg-[#FFF9EF]/35'
              : 'bg-[#2B0910]/16 bg-gradient-to-b from-white/[0.18] via-white/[0.03] to-white/[0.08] text-[#FFF9EF] shadow-[0_8px_28px_-4px_rgba(0,0,0,0.28)] hover:bg-[#2B0910]/26'
          }`}
        >
          {/* Antique-engraved ornamental heart SVG matching RajbariMotifs linework */}
          <svg
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`h-7 w-7 ${onLightSurface ? 'text-[#641D2B]' : 'text-[#F2E8D8]'}`}
            aria-hidden="true"
          >
            <circle
              cx="18"
              cy="18"
              r="15.5"
              stroke="currentColor"
              strokeWidth="0.7"
              strokeDasharray="1.5 2.5"
              opacity="0.55"
            />
            <path
              d="M18 27.5C18 27.5 8.5 21.4 8.5 14.4C8.5 11.2 10.9 8.8 13.8 8.8C15.6 8.8 17.2 9.8 18 11.2C18.8 9.8 20.4 8.8 22.2 8.8C25.1 8.8 27.5 11.2 27.5 14.4C27.5 21.4 18 27.5 18 27.5Z"
              fill="currentColor"
              fillOpacity="0.16"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            <path
              d="M18 24.4C18 24.4 11.2 19.8 11.2 14.6C11.2 12.7 12.5 11.4 14.1 11.4C15.5 11.4 16.8 12.3 18 14C19.2 12.3 20.5 11.4 21.9 11.4C23.5 11.4 24.8 12.7 24.8 14.6C24.8 19.8 18 24.4 18 24.4Z"
              stroke="currentColor"
              strokeWidth="0.75"
              opacity="0.65"
              strokeLinejoin="round"
            />
            <circle cx="18" cy="7.2" r="0.9" fill="currentColor" opacity="0.75" />
          </svg>
        </button>
      </div>
    </>
  );
};

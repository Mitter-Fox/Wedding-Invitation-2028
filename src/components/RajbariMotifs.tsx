import React from 'react';

/**
 * Original bespoke inline vector motifs drawn in one consistent antique-engraved
 * Bengali bonedi-bari linework style. Strictly decorative (aria-hidden).
 */

export const AlpanaMandala: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-64 h-64',
  color = '#B88945',
}) => (
  <svg
    viewBox="0 0 240 240"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <g stroke={color} strokeWidth="1" opacity="0.9">
      <circle cx="120" cy="120" r="110" strokeDasharray="3 5" opacity="0.55" />
      <circle cx="120" cy="120" r="98" strokeWidth="1.2" />
      <circle cx="120" cy="120" r="78" strokeWidth="0.9" opacity="0.8" />
      <circle cx="120" cy="120" r="46" strokeWidth="1.1" />
      <circle cx="120" cy="120" r="18" strokeWidth="1.2" />
      <circle cx="120" cy="120" r="6" fill={color} opacity="0.7" />
      {Array.from({ length: 16 }).map((_, i) => (
        <g key={`outer-${i}`} transform={`rotate(${i * 22.5} 120 120)`}>
          <path d="M120 22 C127 32 127 38 120 44 C113 38 113 32 120 22 Z" fill={color} fillOpacity="0.1" />
          <circle cx="120" cy="15" r="2" fill={color} opacity="0.7" />
        </g>
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <g key={`mid-${i}`} transform={`rotate(${i * 30} 120 120)`}>
          <path
            d="M120 44 C132 58 130 70 120 78 C110 70 108 58 120 44 Z"
            fill={color}
            fillOpacity="0.14"
            strokeWidth="1.1"
          />
          <path d="M120 52 C124 60 124 66 120 72 C116 66 116 60 120 52 Z" opacity="0.6" />
        </g>
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={`inner-${i}`} transform={`rotate(${i * 45} 120 120)`}>
          <path d="M120 76 C126 88 125 96 120 102 C115 96 114 88 120 76 Z" fill={color} fillOpacity="0.22" />
          <circle cx="120" cy="91" r="1.4" fill={color} />
        </g>
      ))}
    </g>
  </svg>
);

export const MonogramCrest: React.FC<{
  initials: string;
  className?: string;
  variant?: 'dark' | 'light';
}> = ({ initials, className = 'w-28 h-28', variant = 'dark' }) => {
  const stroke = variant === 'dark' ? '#D8C29A' : '#B88945';
  const fillText = variant === 'dark' ? '#FFF9EF' : '#641D2B';
  const innerBg = variant === 'dark' ? 'rgba(62, 15, 25, 0.72)' : 'rgba(255, 249, 239, 0.9)';
  return (
    <svg viewBox="0 0 160 160" fill="none" className={className} aria-hidden="true">
      <circle cx="80" cy="80" r="72" stroke={stroke} strokeWidth="0.9" strokeDasharray="2 4" opacity="0.7" />
      <circle cx="80" cy="80" r="64" fill={innerBg} stroke={stroke} strokeWidth="1.5" />
      <circle cx="80" cy="80" r="56" stroke={stroke} strokeWidth="0.8" opacity="0.85" />
      {/* Top & bottom lotus finials */}
      <path d="M80 6 C84 12 84 16 80 20 C76 16 76 12 80 6 Z" fill={stroke} />
      <path d="M80 154 C84 148 84 144 80 140 C76 144 76 148 80 154 Z" fill={stroke} />
      <path d="M6 80 C12 76 16 76 20 80 C16 84 12 84 6 80 Z" fill={stroke} opacity="0.8" />
      <path d="M154 80 C148 76 144 76 140 80 C144 84 148 84 154 80 Z" fill={stroke} opacity="0.8" />
      {/* Four diagonal diamond points */}
      <circle cx="34" cy="34" r="2" fill={stroke} opacity="0.7" />
      <circle cx="126" cy="34" r="2" fill={stroke} opacity="0.7" />
      <circle cx="34" cy="126" r="2" fill={stroke} opacity="0.7" />
      <circle cx="126" cy="126" r="2" fill={stroke} opacity="0.7" />
      <text
        x="80"
        y="94"
        textAnchor="middle"
        fill={fillText}
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontSize="44"
        fontWeight="600"
        letterSpacing="4"
      >
        {initials}
      </text>
    </svg>
  );
};

export const HangingLantern: React.FC<{
  className?: string;
  chainHeight?: number;
}> = ({ className = '', chainHeight = 48 }) => (
  <div className={`inline-flex flex-col items-center pointer-events-none select-none ${className}`} aria-hidden="true">
    <svg width="64" height={chainHeight + 96} viewBox={`0 0 64 ${chainHeight + 96}`} fill="none">
      {/* Chain */}
      <line x1="32" y1="0" x2="32" y2={chainHeight} stroke="#B88945" strokeWidth="1.8" strokeDasharray="4 3" />
      {/* Warm glow halo */}
      <radialGradient id={`lanternGlow-${chainHeight}`} cx="50%" cy="55%" r="50%">
        <stop offset="0%" stopColor="#FFE6A8" stopOpacity="0.65" />
        <stop offset="50%" stopColor="#D99B26" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#B88945" stopOpacity="0" />
      </radialGradient>
      <circle cx="32" cy={chainHeight + 48} r="32" fill={`url(#lanternGlow-${chainHeight})`} className="animate-candle" />
      {/* Brass finial & dome */}
      <circle cx="32" cy={chainHeight + 4} r="3.5" stroke="#D8C29A" strokeWidth="1.3" />
      <path
        d={`M18 ${chainHeight + 22} Q32 ${chainHeight + 4} 46 ${chainHeight + 22} Z`}
        fill="#7A5621"
        stroke="#D8C29A"
        strokeWidth="1.2"
      />
      <rect x="14" y={chainHeight + 21} width="36" height="4" rx="1" fill="#B88945" />
      {/* Glass body */}
      <path
        d={`M17 ${chainHeight + 25} L21 ${chainHeight + 65} L43 ${chainHeight + 65} L47 ${chainHeight + 25} Z`}
        fill="#FFF0C4"
        fillOpacity="0.32"
        stroke="#D8C29A"
        strokeWidth="1.4"
      />
      {/* Mullions */}
      <line x1="25" y1={chainHeight + 25} x2="27" y2={chainHeight + 65} stroke="#B88945" strokeWidth="1" />
      <line x1="39" y1={chainHeight + 25} x2="37" y2={chainHeight + 65} stroke="#B88945" strokeWidth="1" />
      {/* Flame */}
      <path
        d={`M32 ${chainHeight + 39} C36 ${chainHeight + 46} 36 ${chainHeight + 54} 32 ${chainHeight + 57} C28 ${chainHeight + 54} 28 ${chainHeight + 46} 32 ${chainHeight + 39} Z`}
        fill="#FFD470"
        className="animate-candle"
      />
      <path
        d={`M32 ${chainHeight + 45} C34 ${chainHeight + 49} 34 ${chainHeight + 53} 32 ${chainHeight + 55} C30 ${chainHeight + 53} 30 ${chainHeight + 49} 32 ${chainHeight + 45} Z`}
        fill="#FFFDF2"
      />
      {/* Bottom cup & tassel */}
      <rect x="19" y={chainHeight + 65} width="26" height="4" rx="1" fill="#B88945" />
      <path
        d={`M22 ${chainHeight + 69} L32 ${chainHeight + 79} L42 ${chainHeight + 69} Z`}
        fill="#7A5621"
        stroke="#D8C29A"
        strokeWidth="1.1"
      />
      <line x1="32" y1={chainHeight + 79} x2="32" y2={chainHeight + 90} stroke="#D8C29A" strokeWidth="1.2" />
      <circle cx="32" cy={chainHeight + 91} r="2.2" fill="#D8C29A" />
    </svg>
  </div>
);

/**
 * Thakur Dalan neoclassical arch header framing sections across the entire site.
 */
export const ThakurDalanArch: React.FC<{
  className?: string;
  strokeColor?: string;
}> = ({ className = 'w-full h-16', strokeColor = '#B88945' }) => (
  <svg
    viewBox="0 0 1200 100"
    fill="none"
    preserveAspectRatio="none"
    className={className}
    aria-hidden="true"
  >
    <path d="M0 98 L410 98 C445 36 518 12 600 12 C682 12 755 36 790 98 L1200 98" stroke={strokeColor} strokeWidth="1.6" />
    <path d="M0 90 L422 90 C456 38 524 22 600 22 C676 22 744 38 778 90 L1200 90" stroke={strokeColor} strokeWidth="0.9" opacity="0.65" />
    {/* Keystone lotus */}
    <path d="M600 2 C608 10 608 18 600 24 C592 18 592 10 600 2 Z" fill={strokeColor} />
    <circle cx="582" cy="14" r="2" fill={strokeColor} opacity="0.7" />
    <circle cx="618" cy="14" r="2" fill={strokeColor} opacity="0.7" />
  </svg>
);

/**
 * Corner ornament for ivory heritage stationery frames.
 */
export const CornerFiligree: React.FC<{
  className?: string;
  color?: string;
}> = ({ className = 'w-10 h-10', color = '#B88945' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path d="M2 46 V10 Q2 2 10 2 H46" stroke={color} strokeWidth="1.4" />
    <path d="M8 40 V14 Q8 8 14 8 H40" stroke={color} strokeWidth="0.9" opacity="0.75" />
    <path d="M12 12 C18 12 20 18 12 22 C16 14 22 16 22 12" stroke={color} strokeWidth="1.1" fill={color} fillOpacity="0.16" />
    <circle cx="13" cy="13" r="1.8" fill={color} />
  </svg>
);

/**
 * Ornamental horizontal divider with centered lotus / diamond motif.
 */
export const OrnamentalDivider: React.FC<{
  className?: string;
  color?: string;
}> = ({ className = 'w-56 h-6 mx-auto', color = '#B88945' }) => (
  <svg viewBox="0 0 280 28" fill="none" className={`ornamental-divider ${className}`} aria-hidden="true">
    <line x1="8" y1="14" x2="108" y2="14" stroke={color} strokeWidth="1" opacity="0.75" />
    <line x1="172" y1="14" x2="272" y2="14" stroke={color} strokeWidth="1" opacity="0.75" />
    <circle cx="116" cy="14" r="2" fill={color} opacity="0.8" />
    <circle cx="164" cy="14" r="2" fill={color} opacity="0.8" />
    <path
      d="M140 3 C145 9 145 19 140 25 C135 19 135 9 140 3 Z"
      stroke={color}
      strokeWidth="1.2"
      fill={color}
      fillOpacity="0.18"
    />
    <path
      d="M140 14 C147 8 153 8 157 14 C153 20 147 20 140 14 Z"
      stroke={color}
      strokeWidth="1"
      fill={color}
      fillOpacity="0.12"
    />
    <path
      d="M140 14 C133 8 127 8 123 14 C127 20 133 20 140 14 Z"
      stroke={color}
      strokeWidth="1"
      fill={color}
      fillOpacity="0.12"
    />
  </svg>
);

/**
 * Paired Fish (Jora Maach) — classic auspicious Bengali wedding motif.
 */
export const PairedFishMotif: React.FC<{
  className?: string;
  color?: string;
}> = ({ className = 'w-28 h-12', color = '#B88945' }) => (
  <svg viewBox="0 0 140 52" fill="none" className={className} aria-hidden="true">
    {/* Left fish */}
    <path
      d="M62 26 C52 14 32 12 20 26 C32 40 52 38 62 26 Z"
      stroke={color}
      strokeWidth="1.3"
      fill={color}
      fillOpacity="0.12"
    />
    <path d="M20 26 L8 17 L12 26 L8 35 Z" stroke={color} strokeWidth="1.2" fill={color} fillOpacity="0.1" />
    <circle cx="50" cy="24" r="1.8" fill={color} />
    <path d="M36 18 C39 23 39 29 36 34" stroke={color} strokeWidth="0.9" opacity="0.7" />
    {/* Right fish (mirrored) */}
    <path
      d="M78 26 C88 14 108 12 120 26 C108 40 88 38 78 26 Z"
      stroke={color}
      strokeWidth="1.3"
      fill={color}
      fillOpacity="0.12"
    />
    <path d="M120 26 L132 17 L128 26 L132 35 Z" stroke={color} strokeWidth="1.2" fill={color} fillOpacity="0.1" />
    <circle cx="90" cy="24" r="1.8" fill={color} />
    <path d="M104 18 C101 23 101 29 104 34" stroke={color} strokeWidth="0.9" opacity="0.7" />
    {/* Center auspicious bindi */}
    <circle cx="70" cy="26" r="2.8" fill={color} />
  </svg>
);

/**
 * Stylized Conch (Shankha) & Lotus crest for Finale / Invitation accents.
 */
export const ShankhaLotusMotif: React.FC<{
  className?: string;
  color?: string;
}> = ({ className = 'w-20 h-20', color = '#D8C29A' }) => (
  <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
    {/* Outer radiating petals */}
    <path d="M48 16 C56 30 56 44 48 56 C40 44 40 30 48 16 Z" stroke={color} strokeWidth="1.3" fill={color} fillOpacity="0.16" />
    <path d="M48 56 C32 48 22 36 22 24 C34 28 42 40 48 56 Z" stroke={color} strokeWidth="1.2" fill={color} fillOpacity="0.12" />
    <path d="M48 56 C64 48 74 36 74 24 C62 28 54 40 48 56 Z" stroke={color} strokeWidth="1.2" fill={color} fillOpacity="0.12" />
    <path d="M48 60 C26 58 14 48 10 38 C24 38 38 46 48 60 Z" stroke={color} strokeWidth="1.1" fill={color} fillOpacity="0.08" />
    <path d="M48 60 C70 58 82 48 86 38 C72 38 58 46 48 60 Z" stroke={color} strokeWidth="1.1" fill={color} fillOpacity="0.08" />
    {/* Stylized conch spiral nestled at center */}
    <path d="M36 72 C36 62 42 58 48 58 C54 58 60 62 60 72 C56 78 40 78 36 72 Z" stroke={color} strokeWidth="1.3" fill={color} fillOpacity="0.18" />
    <path d="M43 68 C45 64 51 64 53 68" stroke={color} strokeWidth="1" />
    <circle cx="48" cy="70" r="1.5" fill={color} />
    {/* Base */}
    <path d="M24 82 Q48 76 72 82" stroke={color} strokeWidth="1.1" opacity="0.7" />
  </svg>
);

/**
 * Small single-motif emblem for each wedding function card.
 */
export const FunctionMotifIcon: React.FC<{
  motif: 'alpona' | 'lotus' | 'holud' | 'topor' | 'food' | 'mehndi' | 'dristi' | 'garlands' | 'vermillion' | 'banquet' | 'couple';
  color?: string;
}> = ({ motif, color = '#B88945' }) => {
  const customPaths: Record<string, string[]> = {
    food: ['M8 22q12-7 24 0', 'M10 22q2 8 10 8t10-8', 'M9 22h22', 'M14 18q1-5 6-5t6 5', 'M16 15q2-4 4 0M21 15q2-4 4 0', 'M25 10q3-2 5 1l-2 2-3-1', 'M28 13l3 1', 'M13 31h14'],
    mehndi: ['M14 35c0-5-1-9-1-13l-4-9c-1-2 2-4 3-2l4 7V7c0-2 3-2 3 0v10V5c0-2 3-2 3 0v12l1-10c0-2 3-2 3 0v11l2-7c1-2 4-1 3 2l-2 12c-1 6-5 9-10 10Z', 'M14 25q6-5 14 0M15 29q5-4 12 0', 'M17 22l3 3 3-3M18 28l2 3 2-3', 'M16 18h2M22 18h2M26 20h2'],
    dristi: ['M20 20C14 18 9 14 11 10c2-3 6-2 9 3c-1-6 1-10 5-10c4 1 4 6 1 11c5-3 9-2 10 2c0 4-5 6-11 5c4 4 4 8 1 10c-4 1-6-3-6-8c-3 5-7 6-10 3c-2-3 1-6 6-6Z', 'M20 16v8M16 20h8', 'M20 24q-2 5 0 9M16 31h8', 'M20 18a3 3 0 1 0 0-6a3 3 0 1 0 0 6Z'],
    garlands: ['M20 5C17 10 8 15 8 23c0 5 6 7 12 1 6 6 12 4 12-1 0-8-9-13-12-18Z', 'M20 5v19', 'M14 18q6-5 12 0', 'M20 24l-3 4M20 24l3 4'],
    vermillion: ['M17 7h6l2 3-2 2h-6l-2-2 2-3Z', 'M15 12q5 3 10 0l2 5q-2 3-7 3t-7-3l2-5Z', 'M11 20q9 4 18 0l3 5q-3 6-12 6t-12-6l3-5Z', 'M9 26h22M10 29h20', 'M14 15h12M12 23h16', 'M18 5h4M16 10h8', 'M12 34h16'],
    banquet: ['M5 29h30M8 25h24M10 29v5M30 29v5', 'M10 18h8v7h-8zM22 16h8v9h-8z', 'M12 15q2-5 4 0M24 13q2-5 4 0', 'M11 20h6M23 18h6M12 22h4M24 20h4', 'M14 11q3-3 6 0M25 9q3-3 6 0', 'M7 25q2-4 4 0M29 25q2-4 4 0'],
    couple: ['M20 34C16 29 7 24 7 16c0-5 6-8 10-3l3 3 3-3c4-5 10-2 10 3c0 8-9 13-13 18Z', 'M15 25l5-8 5 8-5 4-5-4Z', 'M20 17v12', 'M17 25h6'],
  };
  if (customPaths[motif]) return <svg viewBox="0 0 40 40" fill="none" className="h-9 w-9" aria-hidden="true"><circle cx="20" cy="20" r="18" stroke={color} strokeOpacity=".25" />{customPaths[motif].map((path) => <path key={path} d={path} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />)}</svg>;
  if (motif === 'alpona') {
    return (
      <svg viewBox="0 0 40 40" fill="none" className="w-8 h-8" aria-hidden="true">
        <circle cx="20" cy="20" r="16" stroke={color} strokeWidth="1" strokeDasharray="2 3" />
        <circle cx="20" cy="20" r="10" stroke={color} strokeWidth="1.2" />
        <circle cx="20" cy="20" r="3" fill={color} />
        {[0, 90, 180, 270].map((deg) => (
          <path
            key={deg}
            transform={`rotate(${deg} 20 20)`}
            d="M20 4 C23 9 23 11 20 14 C17 11 17 9 20 4 Z"
            fill={color}
            fillOpacity="0.35"
          />
        ))}
      </svg>
    );
  }
  if (motif === 'lotus') {
    return (
      <svg viewBox="0 0 40 40" fill="none" className="w-8 h-8" aria-hidden="true">
        <path d="M20 7 C24 14 24 22 20 28 C16 22 16 14 20 7 Z" stroke={color} strokeWidth="1.2" fill={color} fillOpacity="0.22" />
        <path d="M20 28 C12 24 8 18 8 12 C14 15 18 21 20 28 Z" stroke={color} strokeWidth="1.1" fill={color} fillOpacity="0.12" />
        <path d="M20 28 C28 24 32 18 32 12 C26 15 22 21 20 28 Z" stroke={color} strokeWidth="1.1" fill={color} fillOpacity="0.12" />
        <path d="M10 32 Q20 29 30 32" stroke={color} strokeWidth="1.1" />
      </svg>
    );
  }
  if (motif === 'holud') {
    return (
      <svg viewBox="0 0 40 40" fill="none" className="w-8 h-8" aria-hidden="true">
        <circle cx="20" cy="20" r="7" stroke={color} strokeWidth="1.2" />
        {Array.from({ length: 10 }).map((_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 36} 20 20)`}
            d="M20 5 C22 8 22 11 20 13 C18 11 18 8 20 5 Z"
            fill="none"
            stroke={color}
            strokeWidth="0.9"
          />
        ))}
      </svg>
    );
  }
  // topor & mukut silhouette
  return (
    <svg viewBox="0 0 40 40" fill="none" className="w-8 h-8" aria-hidden="true">
      <path d="M13 30 L20 7 L27 30 Z" stroke={color} strokeWidth="1.2" fill={color} fillOpacity="0.18" />
      <path d="M10 30 Q20 26 30 30" stroke={color} strokeWidth="1.5" />
      <circle cx="20" cy="6" r="2" fill={color} />
    </svg>
  );
};

/**
 * Marigold, rajnigandha & jasmine garland toran draped across top arches.
 */
export const FloralToran: React.FC<{ className?: string }> = ({ className = 'w-full h-14' }) => (
  <svg
    viewBox="0 0 1200 72"
    fill="none"
    preserveAspectRatio="xMidYMin slice"
    className={className}
    aria-hidden="true"
  >
    {/* Draped scalloped stems */}
    {[0, 200, 400, 600, 800, 1000].map((x) => (
      <g key={x}>
        <path
          d={`M${x} 4 Q${x + 100} 58 ${x + 200} 4`}
          stroke="#4F613A"
          strokeWidth="2.5"
          opacity="0.7"
        />
        {/* Marigold & jasmine beads along the swag */}
        {[0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88].map((t, idx) => {
          const px = x + 200 * t;
          const py = (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * 58 + t * t * 4;
          const isJasmine = idx % 2 === 1;
          return (
            <circle
              key={idx}
              cx={px}
              cy={py}
              r={isJasmine ? 5.2 : 7}
              fill={isJasmine ? '#FFF9EF' : '#D98E26'}
              stroke={isJasmine ? '#D8C29A' : '#A52B32'}
              strokeWidth={isJasmine ? 0.8 : 1}
              opacity="0.92"
            />
          );
        })}
        {/* Hanging rajnigandha bell drop at trough */}
        <line x1={x + 100} y1="31" x2={x + 100} y2="54" stroke="#FFF9EF" strokeWidth="1.6" opacity="0.85" />
        <circle cx={x + 100} cy="43" r="3" fill="#FFF9EF" />
        <circle cx={x + 100} cy="56" r="4.5" fill="#A52B32" />
        <circle cx={x + 100} cy="62" r="2.2" fill="#D8C29A" />
      </g>
    ))}
  </svg>
);

/**
 * Khorkhori (Bengali louvred shutter) arched window motif framing sections.
 */
export const KhorkhoriWindow: React.FC<{ className?: string }> = ({ className = 'w-20 h-44' }) => (
  <svg viewBox="0 0 88 180" fill="none" className={className} aria-hidden="true">
    {/* Outer arch frame */}
    <path
      d="M8 172 V48 A36 36 0 0 1 80 48 V172 Z"
      fill="#3E0F19"
      stroke="#B88945"
      strokeWidth="1.5"
    />
    {/* Fanlight glass radiating bars */}
    <path
      d="M14 52 A30 30 0 0 1 74 52 Z"
      fill="#D99B26"
      fillOpacity="0.16"
      stroke="#B88945"
      strokeWidth="1"
    />
    <line x1="44" y1="52" x2="44" y2="22" stroke="#B88945" strokeWidth="0.9" opacity="0.7" />
    <line x1="44" y1="52" x2="23" y2="31" stroke="#B88945" strokeWidth="0.9" opacity="0.7" />
    <line x1="44" y1="52" x2="65" y2="31" stroke="#B88945" strokeWidth="0.9" opacity="0.7" />
    {/* Centre mullion */}
    <line x1="44" y1="56" x2="44" y2="168" stroke="#B88945" strokeWidth="1.4" />
    {/* Horizontal khorkhori louvres */}
    {Array.from({ length: 12 }).map((_, i) => (
      <g key={i}>
        <line x1="16" y1={66 + i * 8.2} x2="40" y2={66 + i * 8.2} stroke="#D8C29A" strokeWidth="1.1" opacity="0.5" />
        <line x1="48" y1={66 + i * 8.2} x2="72" y2={66 + i * 8.2} stroke="#D8C29A" strokeWidth="1.1" opacity="0.5" />
      </g>
    ))}
    {/* Sill */}
    <rect x="2" y="170" width="84" height="6" fill="#B88945" opacity="0.75" />
  </svg>
);

/**
 * Full-height carved wood double door leaf for the Grand Entrance.
 */
export const CarvedDoorLeaf: React.FC<{ side: 'left' | 'right' }> = ({ side }) => {
  const isLeft = side === 'left';
  return (
    <div
      className={`relative w-full h-full overflow-hidden border-[#B88945]/75 bg-[#46131E] ${
        isLeft ? 'border-r-2 border-l border-y' : 'border-l-2 border-r border-y'
      }`}
      style={{
        backgroundImage:
          'linear-gradient(135deg, rgba(184,137,69,0.08) 0%, rgba(43,9,16,0.45) 55%, rgba(100,29,43,0.28) 100%)',
      }}
    >
      <svg
        viewBox="0 0 260 620"
        preserveAspectRatio="none"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`wood-${side}`} x1={isLeft ? '0%' : '100%'} y1="0%" x2={isLeft ? '100%' : '0%'} y2="0%">
            <stop offset="0%" stopColor="#3B0E18" />
            <stop offset="48%" stopColor="#5A1A26" />
            <stop offset="100%" stopColor="#2F0B12" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="260" height="620" fill={`url(#wood-${side})`} />

        {/* Outer bevel frame */}
        <rect x="14" y="14" width="232" height="592" stroke="#B88945" strokeWidth="2.2" fill="none" opacity="0.82" />
        <rect x="24" y="24" width="212" height="572" stroke="#D8C29A" strokeWidth="1" fill="none" opacity="0.55" />

        {/* Upper arched niche panel */}
        <path
          d="M42 250 V110 A88 88 0 0 1 218 110 V250 Z"
          fill="#350D15"
          stroke="#B88945"
          strokeWidth="2"
        />
        <path
          d="M56 238 V116 A74 74 0 0 1 204 116 V238 Z"
          fill="none"
          stroke="#D8C29A"
          strokeWidth="1"
          opacity="0.7"
        />
        {/* Carved lotus relief inside upper arch */}
        <circle cx="130" cy="146" r="40" stroke="#B88945" strokeWidth="1.2" opacity="0.75" />
        <circle cx="130" cy="146" r="24" stroke="#D8C29A" strokeWidth="0.9" opacity="0.65" />
        {Array.from({ length: 8 }).map((_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 45} 130 146)`}
            d="M130 110 C138 122 138 134 130 142 C122 134 122 122 130 110 Z"
            fill="#B88945"
            fillOpacity="0.24"
            stroke="#D8C29A"
            strokeWidth="0.9"
          />
        ))}
        <circle cx="130" cy="146" r="5" fill="#D8C29A" opacity="0.8" />

        {/* Middle narrow carved rail with studs */}
        <rect x="42" y="274" width="176" height="58" fill="#3A0F18" stroke="#B88945" strokeWidth="1.6" />
        {[64, 97, 130, 163, 196].map((cx) => (
          <circle key={cx} cx={cx} cy="303" r="6" fill="#B88945" stroke="#D8C29A" strokeWidth="1" opacity="0.85" />
        ))}

        {/* Lower tall coffered panel */}
        <rect x="42" y="356" width="176" height="214" fill="#350D15" stroke="#B88945" strokeWidth="2" />
        <rect x="56" y="370" width="148" height="186" fill="none" stroke="#D8C29A" strokeWidth="1" opacity="0.65" />
        {/* Diamond carved center */}
        <path
          d="M130 390 L182 463 L130 536 L78 463 Z"
          fill="#B88945"
          fillOpacity="0.1"
          stroke="#B88945"
          strokeWidth="1.4"
        />
        <circle cx="130" cy="463" r="14" stroke="#D8C29A" strokeWidth="1.1" fill="#B88945" fillOpacity="0.24" />
        <circle cx="130" cy="463" r="4" fill="#FFF9EF" opacity="0.65" />

        {/* Corner brass rosettes */}
        {[
          [32, 32],
          [228, 32],
          [32, 588],
          [228, 588],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="4" fill="#D8C29A" opacity="0.72" />
        ))}

        {/* Heavy brass ring knocker near the meeting seam */}
        <g transform={`translate(${isLeft ? 212 : 48}, 303)`}>
          <circle cx="0" cy="0" r="16" fill="#7A5621" stroke="#D8C29A" strokeWidth="1.6" />
          <circle cx="0" cy="0" r="9" fill="#B88945" />
          <circle cx="0" cy="14" r="14" stroke="#E5C785" strokeWidth="4.2" fill="none" />
          <circle cx="0" cy="14" r="14" stroke="#7A5621" strokeWidth="0.9" fill="none" />
        </g>
      </svg>
    </div>
  );
};

import { useState } from 'react';
import dragonGoldCrest from '../assets/images/dragon_gold_crest_1798378790677.jpg';

interface DragonCornerClaspProps {
  position: 'tl' | 'tr' | 'bl' | 'br';
  size?: 'sm' | 'md';
}

const CORNER_TRANSFORM: Record<DragonCornerClaspProps['position'], string> = {
  tl: 'left-0 top-0',
  tr: 'right-0 top-0 -scale-x-100',
  bl: 'left-0 bottom-0 -scale-y-100',
  br: 'right-0 bottom-0 -scale-x-100 -scale-y-100',
};

/**
 * Luxury machined-obsidian & antique-gold chamfered armor corner clasp
 * with precision filigree lines, beveled corner plates, and micro rivets.
 */
export function DragonCornerClasp({ position, size = 'md' }: DragonCornerClaspProps) {
  const dim = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      fill="none"
      className={`pointer-events-none absolute z-20 ${CORNER_TRANSFORM[position]} ${dim} drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]`}
    >
      <defs>
        <linearGradient
          id={`clasp-gold-${position}`}
          x1="0"
          y1="0"
          x2="44"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff4d1" />
          <stop offset="32%" stopColor="#e8b24f" />
          <stop offset="68%" stopColor="#b0731e" />
          <stop offset="100%" stopColor="#5e3a0a" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={`clasp-edge-${position}`}
          x1="0"
          y1="0"
          x2="26"
          y2="26"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1b1416" />
          <stop offset="100%" stopColor="#090507" stopOpacity="0.92" />
        </linearGradient>
      </defs>
      {/* Outer sculpted chamfered obsidian armor plate */}
      <path
        d="M1 38V6L6 1H38L32 5H8L5 8V32L1 38Z"
        fill={`url(#clasp-edge-${position})`}
        stroke={`url(#clasp-gold-${position})`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Precision inner brushed gold filigree rail */}
      <path
        d="M8.5 28V10.5L10.5 8.5H28"
        stroke="#f5cc78"
        strokeOpacity="0.65"
        strokeWidth="0.95"
      />
      {/* Subtle sapphire-ice micro inlay at apex reflecting the video eyes */}
      <polygon
        points="4.8,4.8 11.4,6.4 8.8,8.8 6.4,11.4"
        fill="#ffe8a8"
      />
      <circle cx="16.5" cy="3.2" r="1" fill="#ffe19c" opacity="0.82" />
      <circle cx="3.2" cy="16.5" r="1" fill="#ffe19c" opacity="0.82" />
    </svg>
  );
}

interface DragonChronoGaugeProps {
  secondsLeft: number;
  isUrgent: boolean;
}

export function DragonChronoGauge({ secondsLeft, isUrgent }: DragonChronoGaugeProps) {
  const pct = Math.max(0, Math.min(1, secondsLeft / 60));
  const radius = 11.5;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  return (
    <div
      className="relative w-7 h-7 grid place-items-center shrink-0"
      aria-label={`${secondsLeft} seconds remaining`}
    >
      <svg viewBox="0 0 28 28" className="w-7 h-7 -rotate-90">
        <circle
          cx="14"
          cy="14"
          r={radius}
          fill="rgba(5,6,12,0.78)"
          stroke="rgba(240,180,76,0.22)"
          strokeWidth="2.1"
        />
        <circle
          cx="14"
          cy="14"
          r={radius}
          fill="none"
          stroke={isUrgent ? '#ffe19c' : '#38bdf8'}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset,stroke] duration-250 ease-linear"
        />
      </svg>
      <span
        className={`absolute inset-0 grid place-items-center text-[9.5px] font-extrabold tabular-nums leading-none ${
          isUrgent ? 'text-[#ffe39f]' : 'text-white'
        }`}
      >
        {String(secondsLeft).padStart(2, '0')}
      </span>
    </div>
  );
}

interface DragonCrestMarkProps {
  sizeClass?: string;
}

export function DragonCrestMark({ sizeClass = 'w-7 h-7' }: DragonCrestMarkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative ${sizeClass} shrink-0 rounded-[4px] overflow-hidden bg-[#070203] border border-[#f0b44c]/55 shadow-[0_0_10px_rgba(240,180,76,0.24),inset_0_0_6px_rgba(217,8,20,0.28)] grid place-items-center`}
    >
      {!imgFailed ? (
        <img
          src={dragonGoldCrest}
          alt="Dragon emblem"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="w-[118%] h-[118%] object-contain mix-blend-screen scale-110"
        />
      ) : (
        <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#f0b44c]" fill="currentColor" aria-hidden="true">
          <path d="M12 2L15.5 7.5L21 9L16.5 13.2L17.5 19.5L12 16.4L6.5 19.5L7.5 13.2L3 9L8.5 7.5L12 2Z" />
        </svg>
      )}
    </div>
  );
}

/**
 * Ornate faceted icy-blue crystal spikes, bottom armored ice-wing filigree,
 * interior neural cyan/gold energy arcs, and top-right faceted X button
 * recreating Screenshot 3's AKSHY PRO PENI crystal HUD frame.
 */
export function CrystalShardsBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 340 370"
      className="pointer-events-none absolute -left-[34px] -right-[34px] -top-[40px] -bottom-[42px] w-[calc(100%+68px)] h-[calc(100%+82px)] z-10 overflow-visible"
    >
      <defs>
        <linearGradient id="iceFacetBright" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f0fbff" stopOpacity="0.96" />
          <stop offset="40%" stopColor="#7dd3fc" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.88" />
        </linearGradient>
        <linearGradient id="iceFacetDeep" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.88" />
          <stop offset="50%" stopColor="#0ea5e9" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#0b2e73" stopOpacity="0.92" />
        </linearGradient>
        <filter id="iceGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#38bdf8" floodOpacity="0.85" />
        </filter>
      </defs>

      {/* Top center large crystal crown spike */}
      <g filter="url(#iceGlow)">
        <polygon points="170,2 146,56 172,46" fill="url(#iceFacetBright)" stroke="#e0f7ff" strokeWidth="1" />
        <polygon points="170,2 194,56 172,46" fill="url(#iceFacetDeep)" stroke="#bae6fd" strokeWidth="1" />
        <polygon points="148,54 128,28 158,52" fill="url(#iceFacetBright)" stroke="#e0f7ff" strokeWidth="0.8" />
        <polygon points="192,54 212,26 184,52" fill="url(#iceFacetDeep)" stroke="#e0f7ff" strokeWidth="0.8" />
      </g>

      {/* Left crystal wing cluster */}
      <g filter="url(#iceGlow)">
        <polygon points="2,186 48,162 48,188" fill="url(#iceFacetBright)" stroke="#e0f7ff" strokeWidth="1" />
        <polygon points="2,186 48,214 48,188" fill="url(#iceFacetDeep)" stroke="#bae6fd" strokeWidth="1" />
        <polygon points="12,148 48,158 46,174" fill="url(#iceFacetBright)" stroke="#ffffff" strokeWidth="0.8" />
        <polygon points="14,226 48,206 48,224" fill="url(#iceFacetDeep)" stroke="#e0f7ff" strokeWidth="0.8" />
      </g>

      {/* Right crystal shard burst */}
      <g filter="url(#iceGlow)">
        <polygon points="338,176 290,152 292,180" fill="url(#iceFacetBright)" stroke="#e0f7ff" strokeWidth="1" />
        <polygon points="338,176 290,210 292,180" fill="url(#iceFacetDeep)" stroke="#bae6fd" strokeWidth="1" />
        <polygon points="326,136 290,156 294,168" fill="url(#iceFacetBright)" stroke="#ffffff" strokeWidth="0.8" />
        <polygon points="322,226 286,204 294,228" fill="url(#iceFacetDeep)" stroke="#e0f7ff" strokeWidth="0.8" />
      </g>

      {/* Bottom sharp glacial ice fang spike */}
      <g filter="url(#iceGlow)">
        <polygon points="168,366 142,306 170,316" fill="url(#iceFacetBright)" stroke="#e0f7ff" strokeWidth="1" />
        <polygon points="168,366 196,306 170,316" fill="url(#iceFacetDeep)" stroke="#bae6fd" strokeWidth="1" />
        <polygon points="132,330 144,302 156,318" fill="url(#iceFacetDeep)" stroke="#e0f7ff" strokeWidth="0.8" />
        <polygon points="204,332 192,302 180,320" fill="url(#iceFacetBright)" stroke="#ffffff" strokeWidth="0.8" />
      </g>

      {/* Floating 4-point glacial sparkles */}
      <path d="M56 76 L58.5 85 L67.5 87.5 L58.5 90 L56 99 L53.5 90 L44.5 87.5 L53.5 85 Z" fill="#ffffff" className="crystal-glint" />
      <path d="M294 118 L296 124.5 L302.5 126.5 L296 128.5 L294 135 L292 128.5 L285.5 126.5 L292 124.5 Z" fill="#e0f7ff" className="crystal-glint-delayed" />
      <path d="M62 288 L64.5 296 L72.5 298.5 L64.5 301 L62 309 L59.5 301 L51.5 298.5 L59.5 296 Z" fill="#fff7c2" className="crystal-glint-delayed" />
      <path d="M286 276 L288 282 L294 284 L288 286 L286 292 L284 286 L278 284 L284 282 Z" fill="#ffffff" className="crystal-glint" />
    </svg>
  );
}

export function InteriorEnergyArcs() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 280"
      className="pointer-events-none absolute inset-0 w-full h-full opacity-90"
    >
      <defs>
        <linearGradient id="arcCyan" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f7ff" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="arcGold" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Radiating neural lightning veins converging into center ball */}
      <path d="M14 54 L66 84 L106 112 L132 134" fill="none" stroke="url(#arcCyan)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M266 56 L218 86 L176 114 L148 134" fill="none" stroke="url(#arcCyan)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18 228 L76 196 L112 164 L134 148" fill="none" stroke="url(#arcGold)" strokeWidth="1.35" strokeLinecap="round" />
      <path d="M262 224 L204 192 L168 164 L146 148" fill="none" stroke="url(#arcGold)" strokeWidth="1.35" strokeLinecap="round" />
      <path d="M40 138 Q92 124 128 140" fill="none" stroke="#67e8f9" strokeOpacity="0.45" strokeWidth="1.2" />
      <path d="M240 142 Q188 124 152 140" fill="none" stroke="#67e8f9" strokeOpacity="0.45" strokeWidth="1.2" />

      {/* Outer subtle precision circle */}
      <circle cx="140" cy="138" r="96" fill="none" stroke="#38bdf8" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="6 8" />
      <circle cx="140" cy="138" r="72" fill="none" stroke="#fde68a" strokeOpacity="0.2" strokeWidth="0.8" />
    </svg>
  );
}

export function CenterMandalaHalo() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 180"
      className="mandala-spin pointer-events-none absolute w-[142px] h-[142px] -z-0"
    >
      <defs>
        <radialGradient id="haloSun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffce6" stopOpacity="0.95" />
          <stop offset="38%" stopColor="#fef08a" stopOpacity="0.68" />
          <stop offset="68%" stopColor="#38bdf8" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="90" cy="90" r="88" fill="url(#haloSun)" />
      <circle cx="90" cy="90" r="56" fill="none" stroke="#fef08a" strokeOpacity="0.85" strokeWidth="1.4" strokeDasharray="4 4" />
      <circle cx="90" cy="90" r="64" fill="none" stroke="#7dd3fc" strokeOpacity="0.72" strokeWidth="1.1" />
      {/* 12 radiant geometric starburst petals */}
      {Array.from({ length: 12 }).map((_, i) => (
        <polygon
          key={i}
          points="90,14 95,38 90,46 85,38"
          fill={i % 2 === 0 ? '#fff7c2' : '#7dd3fc'}
          fillOpacity={i % 2 === 0 ? '0.88' : '0.68'}
          transform={`rotate(${i * 30} 90 90)`}
        />
      ))}
    </svg>
  );
}

export function BottomWingedCrest() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 260 32"
      className="pointer-events-none w-full h-[22px] -mb-[10px] z-20"
    >
      <defs>
        <linearGradient id="wingMetal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="28%" stopColor="#e0f7ff" />
          <stop offset="50%" stopColor="#0ea5e9" />
          <stop offset="72%" stopColor="#e0f7ff" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      {/* Left wing ornament */}
      <path d="M12 18 Q42 2 84 18 Q58 28 24 26 Z" fill="#07224d" stroke="url(#wingMetal)" strokeWidth="1.6" />
      <path d="M24 18 Q48 10 72 18" fill="none" stroke="#bae6fd" strokeWidth="1.1" />
      {/* Right wing ornament */}
      <path d="M248 18 Q218 2 176 18 Q202 28 236 26 Z" fill="#07224d" stroke="url(#wingMetal)" strokeWidth="1.6" />
      <path d="M236 18 Q212 10 188 18" fill="none" stroke="#bae6fd" strokeWidth="1.1" />
      {/* Center diamond jewel */}
      <polygon points="130,2 146,16 130,30 114,16" fill="#063970" stroke="#e0f7ff" strokeWidth="1.5" />
      <polygon points="130,8 138,16 130,24 122,16" fill="#7dd3fc" />
    </svg>
  );
}

interface CrystalCloseButtonProps {
  onClick: () => void;
}

export function CrystalCloseButton({ onClick }: CrystalCloseButtonProps) {
  return (
    <button
      type="button"
      data-action="minimize"
      onClick={onClick}
      aria-label="Minimize signal box to blue orb"
      title="Minimize"
      className="crystal-close-btn absolute -top-[14px] -right-[14px] z-40 w-[38px] h-[38px] grid place-items-center cursor-pointer active:scale-90 transition-transform"
    >
      <svg viewBox="0 0 44 44" className="w-full h-full drop-shadow-[0_0_10px_rgba(56,189,248,0.92)]">
        <defs>
          <linearGradient id="closeGem" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f0fbff" />
            <stop offset="45%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0b2e73" />
          </linearGradient>
        </defs>
        <polygon
          points="22,2 38,10 42,22 36,36 22,42 8,36 2,22 8,10"
          fill="#061938"
          stroke="url(#closeGem)"
          strokeWidth="2.4"
        />
        <polygon
          points="22,6 34,12 37,22 32,33 22,38 12,33 7,22 12,12"
          fill="url(#closeGem)"
          fillOpacity="0.28"
          stroke="#bae6fd"
          strokeWidth="1"
        />
        <path
          d="M15 15 L29 29 M29 15 L15 29"
          stroke="#e0f7ff"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M15 15 L29 29 M29 15 L15 29"
          stroke="#38bdf8"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}

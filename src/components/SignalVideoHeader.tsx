import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CRYSTAL_FRAME_IMG,
  REAL_WING_IMG,
  getDigitTheme,
  getShortPeriod3,
} from '../utils/signalEngine';
import { CrystalEnergyOrb } from './CrystalEnergyOrb';
import { MagicRevealCanvas } from './MagicRevealCanvas';

interface SignalVideoHeaderProps {
  shownPeriod: string;
  shownNumber: number;
  readyNumber: number;
  hasNewReady: boolean;
  isOpen: boolean;
  isUnlocked: boolean;
  isGenerating: boolean;
  ritualKey: number;
  onAutoUnlock: () => void;
  onSignalLockBurst: () => void;
  onOpenSignal: () => void;
  onCloseSignal: () => void;
  onRevealLatest: () => void;
  revealKey: number;
  impactKey: number;
  headerBoxRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Ultra-Premium Compact DRAKORIX Anime HUD:
 * - Sleek obsidian-titanium & glowing cyan-rune octagonal ice-dragon frame with deep sapphire glass backing
 * - Animated ice-and-fire dual-beam perimeter aura tracing all 4 edges of the box continuously
 * - Separate HUGE stylized ANIME flaming wings (NO bird heads, NO snakes!) with live flickering fire glow
 * - Auto-unlock login box inside the portal before showing signal (small Telegram icon + password input, NO submit button)
 * - Dragon breathes sub-zero ice blizzard -> wings hurl curved fire waves -> ice slowly melts -> sudden ignition that KEEPS burning continuously!
 * - Single high-graphics multi-color frosted crystal hero digit dead-center inside portal (50%, 65.8%)
 */
export function SignalVideoHeader({
  shownPeriod,
  shownNumber,
  readyNumber,
  hasNewReady,
  isOpen,
  isUnlocked,
  isGenerating,
  ritualKey,
  onAutoUnlock,
  onSignalLockBurst,
  onOpenSignal,
  onCloseSignal,
  onRevealLatest,
  revealKey,
  impactKey,
  headerBoxRef,
}: SignalVideoHeaderProps) {
  const floatRef = useRef<HTMLDivElement | null>(null);
  const movedRef = useRef<boolean>(false);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const getDefaultPos = useCallback((open: boolean) => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 400;
    const h = typeof window !== 'undefined' ? window.innerHeight : 760;
    const boxW = open ? Math.min(252, Math.max(202, w - 122)) : 76;
    return {
      x: open ? Math.round((w - boxW) / 2) : 16,
      y: open ? Math.max(22, Math.round((h - boxW) * 0.28)) : 92,
    };
  }, []);

  const [pos, setPos] = useState<{ x: number; y: number }>(() => getDefaultPos(false));
  const [isDragging, setIsDragging] = useState(false);
  const [isImpacting, setIsImpacting] = useState(false);
  const [frameFailed, setFrameFailed] = useState(false);
  const [passInput, setPassInput] = useState('');

  const clampPos = useCallback(
    (rawX: number, rawY: number) => {
      const el = floatRef.current;
      const w = el ? el.offsetWidth : isOpen ? 252 : 76;
      const h = el ? el.offsetHeight : isOpen ? 252 : 76;
      const sidePad = isOpen ? 10 : 6;
      const topPad = isOpen ? 10 : 8;
      const bottomPad = isOpen ? 10 : 12;
      const maxX = Math.max(sidePad, window.innerWidth - w - sidePad);
      const maxY = Math.max(topPad, window.innerHeight - h - bottomPad);
      return {
        x: Math.min(maxX, Math.max(sidePad, rawX)),
        y: Math.min(maxY, Math.max(topPad, rawY)),
      };
    },
    [isOpen],
  );

  useEffect(() => {
    setPos((prev) => (isOpen ? getDefaultPos(true) : clampPos(prev.x, prev.y)));
  }, [isOpen, clampPos, getDefaultPos]);

  useEffect(() => {
    const handleResize = () => setPos((prev) => clampPos(prev.x, prev.y));
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [clampPos]);

  useEffect(() => {
    if (impactKey <= 0) return;
    setIsImpacting(true);
    const id = window.setTimeout(() => setIsImpacting(false), 400);
    return () => window.clearTimeout(id);
  }, [impactKey]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button[data-action], input, a')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    movedRef.current = false;
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pos.x,
      originY: pos.y,
    };
    setIsDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (Math.hypot(dx, dy) > 5) movedRef.current = true;
    setPos(clampPos(st.originX + dx, st.originY + dy));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (st.pointerId !== e.pointerId) return;
    st.active = false;
    setIsDragging(false);
    if (!isOpen && !movedRef.current) onOpenSignal();
  };

  const period3 = getShortPeriod3(shownPeriod);
  const theme = getDigitTheme(shownNumber);

  // Small Floating Frost-Chakra Vortex Orb Button
  if (!isOpen) {
    return (
      <div
        ref={floatRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="button"
        tabIndex={0}
        aria-label="Open DRAKORIX signal"
        title="Tap to show signal · Drag to move"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenSignal();
          }
        }}
        style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
        className={`fixed left-0 top-0 z-40 w-[76px] h-[76px] touch-none select-none flex items-center justify-center ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <CrystalEnergyOrb hasNewReady={hasNewReady} />
      </div>
    );
  }

  return (
    <div
      ref={floatRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
      className={`fixed left-0 top-0 z-40 w-[min(252px,calc(100vw-122px))] aspect-square touch-none select-none crystal-box-enter overflow-visible ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <div
        ref={headerBoxRef}
        className={`relative w-full h-full overflow-visible ${isDragging ? '' : 'crystal-float-live'} ${
          isImpacting ? 'crystal-box-impact' : ''
        }`}
      >
        {/* Rotating Dual-Element (Ice & Fire) Ambient Outer Halo */}
        <span
          aria-hidden="true"
          className="box-aura-halo pointer-events-none absolute -inset-[8%] rounded-full -z-20"
        />
        <span
          aria-hidden="true"
          className="hud-back-aura pointer-events-none absolute -inset-x-[42%] -inset-y-[12%] rounded-full -z-20"
        />

        {/* ─── HUGE ANIME FLAMING WINGS (Zero heads, zero snakes!) ─── */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[83%] top-[19%] w-[78%] -z-10 overflow-visible"
        >
          <span className="wing-fire-glow absolute -inset-x-[8%] -inset-y-[18%] rounded-full" />
          <img
            src={REAL_WING_IMG}
            alt=""
            draggable={false}
            referrerPolicy="no-referrer"
            className={`relative w-full h-auto object-contain select-none origin-[96%_44%] ${
              isGenerating ? 'wing-flap-power' : 'wing-flap-live'
            }`}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[83%] top-[19%] w-[78%] -z-10 overflow-visible -scale-x-100"
        >
          <span className="wing-fire-glow absolute -inset-x-[8%] -inset-y-[18%] rounded-full" />
          <img
            src={REAL_WING_IMG}
            alt=""
            draggable={false}
            referrerPolicy="no-referrer"
            className={`relative w-full h-auto object-contain select-none origin-[96%_44%] ${
              isGenerating ? 'wing-flap-power' : 'wing-flap-live'
            }`}
          />
        </div>

        {/* Sleek Deep Obsidian-Sapphire Glass Backing inside Octagon Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            clipPath: 'polygon(31% 11%, 69% 11%, 89% 31%, 89% 71%, 69% 90%, 31% 90%, 11% 71%, 11% 31%)',
            background:
              'radial-gradient(circle at 50% 62%, rgba(8,28,60,0.96) 0%, rgba(4,12,28,0.96) 62%, rgba(2,6,18,0.98) 100%)',
          }}
        />

        {/* Animated Dual Ice & Fire Perimeter Energy Circuit hugging all 4 sides */}
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[2.5%] w-[105%] h-[105%] z-15 overflow-visible"
        >
          <polygon
            points="31,11 69,11 90,32 90,71 69,91 31,91 10,71 10,32"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="1.25"
            strokeOpacity="0.92"
            pathLength={360}
            className="box-perimeter-dash"
            style={{ filter: 'drop-shadow(0 0 5px #38bdf8)' }}
          />
          <polygon
            points="31,11 69,11 90,32 90,71 69,91 31,91 10,71 10,32"
            fill="none"
            stroke="#fb923c"
            strokeWidth="1.2"
            strokeOpacity="0.9"
            pathLength={360}
            className="box-perimeter-dash-fire"
            style={{ filter: 'drop-shadow(0 0 5px #f97316)' }}
          />
        </svg>

        {/* Ultra-Premium Sleek Anime Ice-Dragon Octagonal Core Frame */}
        {!frameFailed ? (
          <img
            src={CRYSTAL_FRAME_IMG}
            alt="DRAKORIX anime dragon frame"
            draggable={false}
            referrerPolicy="no-referrer"
            onError={() => setFrameFailed(true)}
            className="crystal-frame-breathe relative z-10 w-full h-full object-contain pointer-events-none select-none"
          />
        ) : (
          <div className="relative z-10 w-[80%] h-[82%] mx-auto my-[9%] rounded-2xl bg-[#061838]/95 border-2 border-[#38bdf8]" />
        )}

        {/* Crisp Diagonal Glass Sheen across Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[18%] top-[36%] w-[64%] h-[50%] rounded-xl overflow-hidden z-15"
        >
          <span className="crystal-sheen-sweep absolute inset-y-[-25%] w-[38%]" />
        </div>

        {/* Glowing Ice-Dragon Eyes & Sharp Horn Tips */}
        <span aria-hidden="true" className="frame-light-orb left-[46.8%] top-[21.6%] !w-[11px] !h-[11px]" />
        <span aria-hidden="true" className="frame-light-orb delay-1 left-[53.2%] top-[21.6%] !w-[11px] !h-[11px]" />
        <span aria-hidden="true" className="diamond-tip-star left-[42.5%] top-[2.0%]" />
        <span aria-hidden="true" className="diamond-tip-star delay-2 left-[57.5%] top-[2.0%]" />

        {/* 1) Pro Esports Title Bar seated cleanly inside blank dark sapphire plaque */}
        <div className="absolute left-[22%] top-[38.2%] w-[56%] h-[6.2%] flex items-center justify-center gap-1.5 pointer-events-none z-20">
          <span className="text-crystal-title text-[10px] sm:text-[10.5px] font-black tracking-[0.19em] whitespace-nowrap leading-none">
            DRAKORIX
          </span>
          <span aria-hidden="true" className="w-[1px] h-[52%] bg-[#38bdf8]/65 rounded-full" />
          <span className="font-period text-[8px] sm:text-[8.5px] font-bold tracking-[0.08em] text-[#bae6fd] whitespace-nowrap leading-none drop-shadow-[0_0_6px_rgba(56,189,248,0.85)]">
            P·{period3}
          </span>
        </div>

        {/* 2) Rotating Aurora-Frost Portal Rings centered dead-on (50%, 65.8%) */}
        <div
          aria-hidden="true"
          className="mandala-ring-overlay absolute left-[50%] top-[65.8%] -translate-x-1/2 -translate-y-1/2 w-[31%] aspect-square rounded-full pointer-events-none z-15"
        />
        <div
          aria-hidden="true"
          className="mandala-ring-counter absolute left-[50%] top-[65.8%] -translate-x-1/2 -translate-y-1/2 w-[39%] aspect-square rounded-full pointer-events-none z-15"
        />

        {/* 3) Overscanned Anime Elemental FX Canvas (wing flames + perimeter sparks + ice-breath + melt + persistent burning fire) */}
        <MagicRevealCanvas
          ritualKey={ritualKey}
          targetDigit={isGenerating ? readyNumber : shownNumber}
          isNumberLit={isUnlocked && !isGenerating}
          onSignalLockBurst={onSignalLockBurst}
        />

        {/* 4A) SLEEK AUTO-UNLOCK LOGIN BOX (NO button! Telegram icon + password input) */}
        {!isUnlocked && (
          <div className="absolute left-[50%] top-[65.8%] -translate-x-1/2 -translate-y-1/2 w-[66%] z-30">
            <div className="flex items-center gap-1.5 px-2 py-2 rounded-xl bg-[#04122b]/90 border border-[#38bdf8]/65 shadow-[0_0_20px_rgba(56,189,248,0.35),inset_0_0_12px_rgba(14,165,233,0.18)] backdrop-blur-md">
              <a
                href="https://t.me/ikramb25freemood"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram"
                title="Telegram"
                className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center bg-gradient-to-br from-[#38bdf8] to-[#0284c7] shadow-[0_0_10px_rgba(56,189,248,0.7)] hover:scale-105 active:scale-95 transition-transform"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white -translate-x-[0.5px]">
                  <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
                </svg>
              </a>
              <input
                type="password"
                value={passInput}
                onChange={(e) => {
                  const next = e.target.value;
                  setPassInput(next);
                  if (next.trim() === 'papa') {
                    setPassInput('');
                    onAutoUnlock();
                  }
                }}
                placeholder="Password"
                aria-label="Password"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                className="w-full min-w-0 bg-[#071c3d]/90 border border-[#7dd3fc]/40 focus:border-[#fb923c] rounded-lg px-2 py-1 text-[11px] font-bold tracking-[0.08em] text-[#e0f7ff] placeholder:text-[#7dd3fc]/60 outline-none shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)] transition-colors"
              />
            </div>
          </div>
        )}

        {/* 4B) SINGLE Majestic High-Graphics Multi-Color Crystal Number (burns continuously!) */}
        {isUnlocked && !isGenerating && (
          <div
            key={`hero-digit-${revealKey}`}
            className="digit-ignite-pop pointer-events-none absolute left-[50%] top-[65.8%] w-[32%] aspect-square flex items-center justify-center z-20"
          >
            <span
              aria-hidden="true"
              style={{
                borderColor: theme.flameAccent,
                boxShadow: `0 0 12px ${theme.auraOuter}`,
              }}
              className="ball-ripple-wave absolute inset-[4%] rounded-full"
            />
            <span
              aria-hidden="true"
              style={{
                borderColor: theme.iceAccent,
                boxShadow: `0 0 12px ${theme.auraInner}`,
              }}
              className="ball-ripple-wave delay-1 absolute inset-[4%] rounded-full"
            />
            <span
              aria-hidden="true"
              style={{
                background: `radial-gradient(circle, rgba(255,255,255,0.44) 0%, ${theme.auraInner} 36%, ${theme.auraOuter} 66%, transparent 82%)`,
              }}
              className="hero-ball-highlight absolute -inset-[26%] rounded-full"
            />
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="hero-hex-spin absolute -inset-[10%] w-[120%] h-[120%] opacity-85"
            >
              <polygon
                points="50,6 88,28 88,72 50,94 12,72 12,28"
                fill="none"
                stroke={theme.iceAccent}
                strokeWidth="1.25"
                strokeOpacity="0.65"
                strokeDasharray="10 5"
              />
              <circle cx="50" cy="6" r="2.6" fill="#ffffff" />
              <circle cx="50" cy="94" r="2.4" fill={theme.flameAccent} />
            </svg>
            <span aria-hidden="true" className="side-ball-glint absolute top-[2%] right-[6%]" />
            <span aria-hidden="true" className="side-ball-glint delay-1 absolute bottom-[6%] left-[6%]" />

            <svg
              viewBox="0 0 120 120"
              role="img"
              aria-label={`Signal number ${shownNumber}`}
              className="digit-fire-core relative z-10 w-[98%] h-[98%] overflow-visible"
            >
              <defs>
                <clipPath id={`dgFireClip-${shownNumber}`}>
                  <text
                    x="60"
                    y="62"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontFamily="Outfit, system-ui, sans-serif"
                    fontWeight="900"
                    fontSize="88"
                  >
                    {shownNumber}
                  </text>
                </clipPath>
                <linearGradient id={`dgFireBase-${shownNumber}`} x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#9a3412" />
                  <stop offset="28%" stopColor="#ea580c" />
                  <stop offset="60%" stopColor="#fb923c" />
                  <stop offset="84%" stopColor="#fde047" />
                  <stop offset="100%" stopColor="#fffbeb" />
                </linearGradient>
                <linearGradient id={`dgFireCore-${shownNumber}`} x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#ea580c" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#facc15" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.98" />
                </linearGradient>
              </defs>

              {/* Soft diamond rune cradle behind the burning digit */}
              <polygon
                points="60,8 104,60 60,112 16,60"
                fill="rgba(22,8,4,0.52)"
                stroke="#fb923c"
                strokeWidth="1.2"
                strokeOpacity="0.48"
              />

              {/* Subtle crisp dark depth shadow directly under burning glyph */}
              <text
                x="60"
                y="65"
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily="Outfit, system-ui, sans-serif"
                fontWeight="900"
                fontSize="88"
                fill="#431407"
                opacity="0.7"
              >
                {shownNumber}
              </text>

              {/* 100% FULL-GLYPH PURE LIVING FIRE clipped strictly INSIDE the number shape! */}
              <g clipPath={`url(#dgFireClip-${shownNumber})`}>
                <rect x="0" y="0" width="120" height="120" fill={`url(#dgFireBase-${shownNumber})`} />

                {/* Rising molten fire ribbon layer A (covers top, middle, and bottom evenly) */}
                <g className="digit-flame-rise-a" fill="#fde047" opacity="0.78">
                  <path d="M-10,164 C8,144 26,174 44,148 C62,126 80,170 98,144 C116,126 130,154 140,140 L140,190 L-10,190 Z" />
                  <path d="M-10,120 C8,100 26,130 44,104 C62,82 80,126 98,100 C116,82 130,110 140,96 L140,146 L-10,146 Z" />
                  <path d="M-10,76 C8,56 26,86 44,60 C62,38 80,82 98,56 C116,38 130,66 140,52 L140,102 L-10,102 Z" />
                  <path d="M-10,32 C8,12 26,42 44,16 C62,-6 80,38 98,12 C116,-6 130,22 140,8 L140,58 L-10,58 Z" />
                </g>

                {/* Rising incandescent white-gold flame streaks layer B */}
                <g className="digit-flame-rise-b" fill={`url(#dgFireCore-${shownNumber})`} opacity="0.82">
                  <path d="M8,148 Q22,126 30,148 Q42,118 52,146 Q68,120 76,148 Q92,122 104,148 L108,162 L4,162 Z" />
                  <path d="M8,112 Q22,90 30,112 Q42,82 52,110 Q68,84 76,112 Q92,86 104,112 L108,126 L4,126 Z" />
                  <path d="M8,76 Q22,54 30,76 Q42,46 52,74 Q68,48 76,76 Q92,50 104,76 L108,90 L4,90 Z" />
                  <path d="M8,40 Q22,18 30,40 Q42,10 52,38 Q68,12 76,40 Q92,14 104,40 L108,54 L4,54 Z" />
                </g>

                {/* White-hot ember veins pulsing gently inside the entire number */}
                <rect x="0" y="0" width="120" height="120" fill="#fff7ed" opacity="0.16" />
              </g>

              {/* Razor-crisp fiery outer rim hugging strictly the digit contour */}
              <text
                x="60"
                y="62"
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily="Outfit, system-ui, sans-serif"
                fontWeight="900"
                fontSize="88"
                fill="none"
                stroke="#fef08a"
                strokeWidth="2.0"
                strokeOpacity="0.85"
                strokeLinejoin="round"
              >
                {shownNumber}
              </text>
            </svg>
          </div>
        )}

        {/* 5) Bottom Faceted Electric-Cyan Button: REFRESH / FORGING (or subtle lock while locked) */}
        {isUnlocked ? (
          <button
            type="button"
            data-action="refresh"
            disabled={isGenerating}
            onClick={onRevealLatest}
            aria-label="Reveal confirmed signal"
            className="absolute left-[37.1%] top-[85.6%] w-[25.8%] h-[8.8%] flex items-center justify-center rounded-md cursor-pointer active:scale-95 disabled:opacity-90 transition-transform z-30"
          >
            <span
              className={`text-[8.2px] sm:text-[9px] font-black tracking-[0.09em] whitespace-nowrap drop-shadow-[0_1px_5px_rgba(2,12,28,0.92)] ${
                isGenerating
                  ? 'text-[#0c1d36]'
                  : hasNewReady
                    ? 'text-[#041428] refresh-ready-glow'
                    : 'text-[#031426]'
              }`}
            >
              {isGenerating ? 'FORGING' : 'REFRESH'}
            </span>
          </button>
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[37.1%] top-[85.6%] w-[25.8%] h-[8.8%] flex items-center justify-center z-30"
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#041428] opacity-85">
              <path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 1 1 4 0v2h-4V7Z" />
            </svg>
          </div>
        )}

        {/* 6) Top-Right Faceted Octagonal Crystal X Button */}
        <button
          type="button"
          data-action="minimize"
          onClick={onCloseSignal}
          aria-label="Minimize signal box"
          title="Minimize"
          className="crystal-x-hit absolute left-[72.1%] top-[15.8%] w-[14.2%] aspect-square flex items-center justify-center rounded-full cursor-pointer active:scale-90 transition-transform z-30"
        >
          <svg
            viewBox="0 0 64 64"
            className="w-[88%] h-[88%] drop-shadow-[0_0_8px_rgba(56,189,248,0.92)]"
          >
            <defs>
              <linearGradient id="crystalXOuter" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="crystalXStroke" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#e0f7ff" />
                <stop offset="100%" stopColor="#a5f3fc" />
              </linearGradient>
            </defs>
            <polygon
              points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20"
              fill="url(#crystalXOuter)"
              stroke="url(#crystalXStroke)"
              strokeWidth="2.4"
            />
            <polygon
              points="22,10 42,10 54,22 54,42 42,54 22,54 10,42 10,22"
              fill="#0c4a6e"
              fillOpacity="0.62"
              stroke="#bae6fd"
              strokeWidth="1"
              strokeOpacity="0.72"
            />
            <path d="M21 21 L43 43 M43 21 L21 43" stroke="#ffffff" strokeWidth="6.4" strokeLinecap="round" />
            <path d="M21 21 L43 43 M43 21 L21 43" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

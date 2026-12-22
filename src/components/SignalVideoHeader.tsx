import React, { useRef, useState } from 'react';
import {
  Clock,
  Crosshair,
  Flame,
  History,
  Orbit,
  Radar,
  ShieldCheck,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  SIGNAL_VIDEO_URL,
  SignalPrediction,
  getDigitBallSrc,
  getDigitColorMeta,
} from '../utils/signalEngine';

interface SignalVideoHeaderProps {
  displayedPeriod: string;
  displayedNumber: number | null;
  displayedPrediction: SignalPrediction | null;
  secondsLeft: number;
  isCharging: boolean;
  isRevealed: boolean;
  revealKey: number;
  historyCount: number;
  stageRef: React.RefObject<HTMLDivElement | null>;
  onGenerate: () => void;
  onOpenHistory: () => void;
}

export function SignalVideoHeader({
  displayedPeriod,
  displayedNumber,
  displayedPrediction,
  secondsLeft,
  isCharging,
  isRevealed,
  revealKey,
  historyCount,
  stageRef,
  onGenerate,
  onOpenHistory,
}: SignalVideoHeaderProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!nextMuted) {
        videoRef.current.play().catch(() => {
          setIsMuted(true);
        });
      }
    }
  };

  const shortPeriod = displayedPeriod ? displayedPeriod.slice(-4) : '----';
  const periodPrefix = displayedPeriod ? displayedPeriod.slice(0, -4) : '';
  const colorMeta = displayedNumber !== null ? getDigitColorMeta(displayedNumber) : null;
  const countdownPct = Math.max(0, Math.min(100, (secondsLeft / 60) * 100));

  return (
    <header className="relative shrink-0 w-full z-20 px-2.5 pt-2.5 sm:px-4 sm:pt-3">
      <div className="relative w-full max-w-6xl mx-auto rounded-[22px] overflow-hidden border border-[#ff3a5c]/35 bg-[#090306] shadow-[0_14px_38px_rgba(0,0,0,0.8),0_0_28px_rgba(230,12,50,0.18)]">
        {/* Background Video */}
        <video
          ref={videoRef}
          src={SIGNAL_VIDEO_URL}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-[50%_42%] scale-[1.03] pointer-events-none select-none"
        />

        {/* Measured Scrim & Subtle Tactical Grid */}
        <div
          aria-hidden="true"
          className="signal-video-scrim absolute inset-0 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="signal-grid-overlay absolute inset-0 pointer-events-none opacity-65"
        />
        <div
          aria-hidden="true"
          className="signal-scanline absolute inset-0 pointer-events-none"
        />

        {/* Precision Corner Frame Ticks */}
        <span
          aria-hidden="true"
          className="absolute left-2.5 top-2.5 w-3.5 h-3.5 border-l-2 border-t-2 border-[#ff4d6d]/80 pointer-events-none rounded-tl-[2px]"
        />
        <span
          aria-hidden="true"
          className="absolute right-2.5 top-2.5 w-3.5 h-3.5 border-r-2 border-t-2 border-[#ff4d6d]/80 pointer-events-none rounded-tr-[2px]"
        />
        <span
          aria-hidden="true"
          className="absolute left-2.5 bottom-3 w-3.5 h-3.5 border-l-2 border-b-2 border-[#ff4d6d]/80 pointer-events-none rounded-bl-[2px]"
        />
        <span
          aria-hidden="true"
          className="absolute right-2.5 bottom-3 w-3.5 h-3.5 border-r-2 border-b-2 border-[#ff4d6d]/80 pointer-events-none rounded-br-[2px]"
        />

        {/* Content Grid: Compact Mobile Stack / Balanced 3-Zone Desktop */}
        <div className="relative z-10 flex flex-col sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center gap-2 sm:gap-5 px-3.5 pt-2.5 pb-3.5 sm:px-6 sm:py-4">
          {/* Top / Left Zone: Brand + Period Number + Countdown */}
          <div className="flex items-center justify-between sm:flex-col sm:items-start sm:justify-center gap-1.5 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#e60c32]/20 border border-[#ff4d6d]/50 grid place-items-center shrink-0">
                <Flame className="w-4 h-4 text-[#ff6b85]" strokeWidth={2.2} />
              </div>
              <div className="min-w-0">
                <h1 className="text-[15px] sm:text-lg font-extrabold tracking-tight text-white leading-tight whitespace-nowrap truncate">
                  NEXO Signal
                </h1>
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[#ffd2da]/85 font-period">
                  <Clock className="w-3 h-3 text-[#ff5c78] shrink-0" />
                  <span>{String(secondsLeft).padStart(2, '0')}s</span>
                  <span aria-hidden="true" className="text-white/40">·</span>
                  <span className="truncate">
                    <span className="hidden md:inline text-white/60">{periodPrefix}</span>
                    <strong className="text-white font-extrabold tracking-wide">#{shortPeriod}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Mobile quick sound + history buttons right beside header */}
            <div className="flex items-center gap-1.5 sm:hidden shrink-0">
              <button
                type="button"
                onClick={toggleSound}
                aria-label={isMuted ? 'Unmute signal video' : 'Mute signal video'}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-black/50 border border-white/15 hover:border-[#ff4d6d]/60 grid place-items-center text-white/90 active:scale-95 transition-transform cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#ff6b85]" />}
              </button>
              <button
                type="button"
                onClick={onOpenHistory}
                aria-label="Open signal history"
                className="relative min-w-[40px] min-h-[40px] rounded-xl bg-black/50 border border-white/15 hover:border-[#ff4d6d]/60 grid place-items-center text-white/90 active:scale-95 transition-transform cursor-pointer"
              >
                <History className="w-4 h-4" />
                {historyCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#e60c32] text-[10px] font-bold text-white grid place-items-center leading-none">
                    {historyCount > 9 ? '9+' : historyCount}
                  </span>
                )}
              </button>
            </div>

            {/* Desktop secondary metadata */}
            <div className="hidden sm:flex items-center gap-2 mt-2 text-xs text-white/75">
              <ShieldCheck className="w-3.5 h-3.5 text-[#ff6b85]" />
              <span>UTC Period Sync</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span className="font-period tabular-nums text-white/90">
                {displayedPeriod}
              </span>
            </div>
          </div>

          {/* Center Focal Stage: High-Graphics Orbital Signal & Signal Number */}
          <div className="flex items-center justify-center gap-4 sm:gap-5">
            {/* Signal Reactor Orb */}
            <div
              ref={stageRef}
              id="stageContainer"
              className={`relative w-[108px] h-[108px] sm:w-[132px] sm:h-[132px] grid place-items-center shrink-0 ${
                isCharging ? 'stage-charging' : ''
              }`}
            >
              {/* Outer Dashed Orbit Arc */}
              <svg
                viewBox="0 0 140 140"
                aria-hidden="true"
                className={`absolute inset-0 w-full h-full pointer-events-none ${
                  isCharging ? 'orbit-ring-fast' : 'orbit-ring-cw'
                }`}
              >
                <circle
                  cx="70"
                  cy="70"
                  r="64"
                  fill="none"
                  stroke="rgba(255, 58, 92, 0.35)"
                  strokeWidth="1.5"
                  strokeDasharray="10 8"
                />
                <path
                  d="M 70 6 A 64 64 0 0 1 134 70"
                  fill="none"
                  stroke="#ff2449"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </svg>

              {/* Inner Counter-Rotating Precision Ring */}
              <svg
                viewBox="0 0 140 140"
                aria-hidden="true"
                className={`absolute inset-[9px] w-[calc(100%-18px)] h-[calc(100%-18px)] pointer-events-none ${
                  isCharging ? 'orbit-ring-fast-ccw' : 'orbit-ring-ccw'
                }`}
              >
                <circle
                  cx="70"
                  cy="70"
                  r="58"
                  fill="none"
                  stroke="rgba(255, 210, 218, 0.25)"
                  strokeWidth="1.2"
                  strokeDasharray="4 10"
                />
                <path
                  d="M 70 128 A 58 58 0 0 1 14 70"
                  fill="none"
                  stroke="#ffd2da"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>

              {/* Reveal Sonar Shockwaves */}
              {isRevealed && revealKey > 0 && (
                <div key={`sonar-${revealKey}`} className="absolute inset-0 pointer-events-none">
                  <span className="sonar-ring" />
                  <span className="sonar-ring delay-1" />
                  <span className="sonar-ring delay-2" />
                </div>
              )}

              {/* Dark Glass Core Backing */}
              <div
                aria-hidden="true"
                className="w-[74px] h-[74px] sm:w-[90px] sm:h-[90px] rounded-full bg-[radial-gradient(circle,rgba(230,12,50,0.34)_0%,rgba(12,3,7,0.82)_68%,rgba(6,2,4,0.94)_100%)] border border-[#ff4d6d]/55 shadow-[inset_0_0_20px_rgba(255,36,73,0.45),0_0_24px_rgba(230,12,50,0.32)]"
              />

              {/* Revealed Signal Number Ball or Idle High-Graphics Emblem */}
              <div className="absolute inset-0 grid place-items-center">
                {displayedNumber !== null && !isCharging ? (
                  <div
                    key={revealKey}
                    className="ball-reveal-enter grid place-items-center"
                    aria-label={`Signal number ${displayedNumber}`}
                  >
                    <img
                      src={getDigitBallSrc(displayedNumber)}
                      alt={`Signal ball ${displayedNumber}`}
                      draggable={false}
                      className="ball-float-idle w-[64px] h-[64px] sm:w-[76px] sm:h-[76px] object-contain"
                    />
                  </div>
                ) : (
                  <div className="grid place-items-center text-center">
                    {isCharging ? (
                      <Radar className="w-8 h-8 sm:w-9 sm:h-9 text-[#ff758e] orbit-ring-fast" strokeWidth={2} />
                    ) : (
                      <Crosshair className="w-8 h-8 sm:w-9 sm:h-9 text-[#ffdfe5]" strokeWidth={1.8} />
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Signal Readout & Mobile CTA beside the Reactor */}
            <div className="flex flex-col items-start gap-1.5 min-w-[126px] sm:min-w-[144px]">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#ffb5c2]">
                <Orbit className="w-3.5 h-3.5 text-[#ff3b5c] shrink-0" />
                <span>{isCharging ? 'Scanning...' : displayedNumber !== null ? 'Active Signal' : 'Ready'}</span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-period text-[26px] sm:text-[32px] font-extrabold leading-none text-white drop-shadow-[0_2px_10px_rgba(255,36,73,0.65)]">
                  {isCharging ? '--' : displayedNumber !== null ? displayedNumber : '?'}
                </span>
                <span className="text-sm sm:text-base font-extrabold tracking-wide text-[#ffd8df]">
                  {isCharging ? 'WAIT' : displayedPrediction ?? 'SIGNAL'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-white/80">
                {colorMeta && !isCharging ? (
                  <>
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: colorMeta.dotColor }}
                      aria-hidden="true"
                    />
                    <span className={colorMeta.textClass}>{colorMeta.name}</span>
                    <span aria-hidden="true" className="text-white/35">·</span>
                    <span className="font-period">#{shortPeriod}</span>
                  </>
                ) : (
                  <span className="text-white/70">Period #{shortPeriod}</span>
                )}
              </div>

              {/* Mobile Primary Signal Trigger */}
              <button
                type="button"
                disabled={isCharging}
                onClick={onGenerate}
                className="sm:hidden cta-crimson-sheen mt-0.5 min-h-[40px] px-4 rounded-xl bg-gradient-to-r from-[#b80728] via-[#e60c32] to-[#ff3b5c] border border-[#ffb5c2]/55 text-white text-xs font-bold tracking-wide inline-flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(230,12,50,0.45)] active:scale-95 transition-transform disabled:opacity-70 cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>{isCharging ? 'Scanning' : displayedNumber === null ? 'Get Signal' : 'Next Signal'}</span>
              </button>
            </div>
          </div>

          {/* Right Zone (Desktop): Action Controls */}
          <div className="hidden sm:flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={isMuted ? 'Unmute signal video' : 'Mute signal video'}
              title={isMuted ? 'Enable video audio' : 'Mute video audio'}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-black/55 border border-white/15 hover:border-[#ff4d6d]/65 grid place-items-center text-white/90 hover:text-white active:scale-95 transition-all cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#ff6b85]" />}
            </button>

            <button
              type="button"
              onClick={onOpenHistory}
              aria-label="Open signal history"
              className="relative min-h-[44px] px-3.5 rounded-xl bg-black/55 border border-white/15 hover:border-[#ff4d6d]/65 inline-flex items-center gap-2 text-xs font-semibold text-white/90 hover:text-white active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <History className="w-4 h-4 text-[#ff6b85]" />
              <span>History</span>
              {historyCount > 0 && (
                <span className="font-period text-[#ffb5c2]">{historyCount}</span>
              )}
            </button>

            <button
              type="button"
              disabled={isCharging}
              onClick={onGenerate}
              className="cta-crimson-sheen min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#b80728] via-[#e60c32] to-[#ff3b5c] border border-[#ffb5c2]/60 text-white text-sm font-bold tracking-wide inline-flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(230,12,50,0.45)] hover:brightness-110 active:scale-95 transition-all disabled:opacity-70 cursor-pointer whitespace-nowrap"
            >
              <Zap className="w-4 h-4 shrink-0" />
              <span>{isCharging ? 'Scanning...' : displayedNumber === null ? 'Get Signal' : 'Next Signal'}</span>
            </button>
          </div>
        </div>

        {/* Bottom UTC Period Countdown Bar */}
        <div
          aria-hidden="true"
          className="relative h-[3px] w-full bg-white/10 overflow-hidden"
        >
          <div
            className="h-full bg-gradient-to-r from-[#9e0822] via-[#ff2449] to-[#ffd2da] transition-transform duration-700 ease-linear origin-left"
            style={{ transform: `scaleX(${countdownPct / 100})` }}
          />
        </div>
      </div>
    </header>
  );
}

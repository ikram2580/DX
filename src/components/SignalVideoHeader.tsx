import React, { useEffect, useRef } from 'react';
import { Clock, Flame } from 'lucide-react';
import { SIGNAL_VIDEO_URL, getDigitBallSrc } from '../utils/signalEngine';

interface SignalVideoHeaderProps {
  displayedPeriod: string;
  displayedNumber: number | null;
  secondsLeft: number;
  isForging: boolean;
  revealKey: number;
  headerBoxRef: React.RefObject<HTMLDivElement | null>;
}

export function SignalVideoHeader({
  displayedPeriod,
  displayedNumber,
  secondsLeft,
  isForging,
  revealKey,
  headerBoxRef,
}: SignalVideoHeaderProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Permanently silence background video (no music/audio)
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.defaultMuted = true;
    vid.muted = true;
    vid.volume = 0;
    vid.play().catch(() => {
      // Autoplay may be deferred on low-power mobile browsers.
    });
  }, []);

  const shortPeriod = displayedPeriod ? displayedPeriod.slice(-4) : '----';
  const countdownPct = Math.max(0, Math.min(100, (secondsLeft / 60) * 100));

  return (
    <header className="relative shrink-0 w-full z-20 px-2.5 pt-2.5 sm:px-4 sm:pt-3">
      <div
        ref={headerBoxRef}
        className="relative w-full max-w-6xl mx-auto min-h-[196px] sm:min-h-[224px] rounded-[22px] overflow-hidden border border-[#ff242c]/50 bg-[#050203] shadow-[0_14px_38px_rgba(0,0,0,0.85),0_0_28px_rgba(217,8,20,0.28)] flex flex-col justify-between"
      >
        <video
          ref={videoRef}
          src={SIGNAL_VIDEO_URL}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-[50%_46%] brightness-110 contrast-110 saturate-[1.15] pointer-events-none select-none"
        />

        <div
          aria-hidden="true"
          className="signal-video-scrim absolute inset-0 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="signal-grid-overlay absolute inset-0 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="signal-scanline absolute inset-0 pointer-events-none"
        />

        {/* Corner HUD brackets */}
        <span
          aria-hidden="true"
          className="absolute left-2.5 top-2.5 w-3.5 h-3.5 border-l-2 border-t-2 border-[#ff262e]/85 pointer-events-none rounded-tl-[2px]"
        />
        <span
          aria-hidden="true"
          className="absolute right-2.5 top-2.5 w-3.5 h-3.5 border-r-2 border-t-2 border-[#ff262e]/85 pointer-events-none rounded-tr-[2px]"
        />
        <span
          aria-hidden="true"
          className="absolute left-2.5 bottom-3 w-3.5 h-3.5 border-l-2 border-b-2 border-[#ff262e]/85 pointer-events-none rounded-bl-[2px]"
        />
        <span
          aria-hidden="true"
          className="absolute right-2.5 bottom-3 w-3.5 h-3.5 border-r-2 border-b-2 border-[#ff262e]/85 pointer-events-none rounded-br-[2px]"
        />

        {/* Corner Period & Countdown Only */}
        <div className="relative z-10 flex items-start justify-between px-3.5 pt-2.5 sm:px-5 sm:pt-3 pointer-events-none">
          <div className="flex items-center gap-2 bg-black/50 backdrop-blur-[2px] border border-[#ff262e]/45 rounded-xl px-3 py-1.5 shadow-[0_4px_14px_rgba(0,0,0,0.45)]">
            <Flame className="w-4 h-4 text-[#ff2a32] shrink-0" strokeWidth={2.5} />
            <span className="text-[15px] sm:text-[17px] font-black tracking-wide text-white tabular-nums leading-none">
              #{shortPeriod}
            </span>
            <span aria-hidden="true" className="text-white/35 text-xs">·</span>
            <Clock className="w-3.5 h-3.5 text-[#ff2a32] shrink-0" />
            <span className="text-xs sm:text-[13px] font-bold text-white/90 tabular-nums leading-none">
              {String(secondsLeft).padStart(2, '0')}s
            </span>
          </div>
        </div>

        {/* Dual-Eye Fire Streams & Flares (only ignite while forging a new number) */}
        {isForging && (
          <div aria-hidden="true" className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
            {/* Left eye blaze */}
            <span className="eye-fire-flare left-[34%] top-[45%]" />
            {/* Right eye blaze */}
            <span className="eye-fire-flare left-[68%] top-[45%]" />
            {/* Twin converging flame jets from both eyes to center forge */}
            <span className="eye-fire-beam eye-fire-beam-left" />
            <span className="eye-fire-beam eye-fire-beam-right" />
            {/* Center ignition core */}
            <span className="eye-forge-core left-1/2 top-[58%]" />
          </div>
        )}

        {/* Forged Number Ball Only (no forehead circle, no rings, no crosshair, no buttons) */}
        {displayedNumber !== null && !isForging && (
          <div className="absolute inset-x-0 top-[58%] -translate-y-1/2 z-20 flex items-center justify-center pointer-events-none">
            <div
              key={revealKey}
              className="fire-ball-forge relative grid place-items-center"
              aria-label={`Latest number ${displayedNumber}`}
            >
              <span aria-hidden="true" className="fire-ball-aura" />
              <img
                src={getDigitBallSrc(displayedNumber)}
                alt={`Number ${displayedNumber}`}
                draggable={false}
                className="ball-float-idle relative z-10 w-[78px] h-[78px] sm:w-[94px] sm:h-[94px] object-contain"
              />
            </div>
          </div>
        )}

        {/* Countdown Progress Bar along bottom edge */}
        <div
          aria-hidden="true"
          className="relative z-10 h-[3px] w-full bg-white/10 overflow-hidden mt-auto"
        >
          <div
            className="h-full bg-gradient-to-r from-[#8a000a] via-[#ff1a24] to-[#ffffff] transition-transform duration-700 ease-linear origin-left"
            style={{ transform: `scaleX(${countdownPct / 100})` }}
          />
        </div>
      </div>
    </header>
  );
}

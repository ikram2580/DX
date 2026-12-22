import React, { useEffect, useRef } from 'react';
import { Clock, Crosshair, Flame, Radar, Zap } from 'lucide-react';
import { SIGNAL_VIDEO_URL, getDigitBallSrc } from '../utils/signalEngine';

interface SignalVideoHeaderProps {
  displayedPeriod: string;
  displayedNumber: number | null;
  secondsLeft: number;
  isCharging: boolean;
  isRevealed: boolean;
  revealKey: number;
  stageRef: React.RefObject<HTMLDivElement | null>;
  onGenerate: () => void;
}

export function SignalVideoHeader({
  displayedPeriod,
  displayedNumber,
  secondsLeft,
  isCharging,
  isRevealed,
  revealKey,
  stageRef,
  onGenerate,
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
      <div className="relative w-full max-w-6xl mx-auto min-h-[196px] sm:min-h-[214px] rounded-[22px] overflow-hidden border border-[#ff242c]/50 bg-[#050203] shadow-[0_14px_38px_rgba(0,0,0,0.85),0_0_28px_rgba(217,8,20,0.28)] flex flex-col justify-between">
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
          <div className="flex items-center gap-2 bg-black/45 backdrop-blur-[2px] border border-[#ff262e]/35 rounded-xl px-2.5 py-1">
            <Flame className="w-3.5 h-3.5 text-[#ff2a32] shrink-0" strokeWidth={2.4} />
            <span className="font-period text-xs sm:text-[13px] font-extrabold tracking-wide text-white tabular-nums">
              #{shortPeriod}
            </span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <Clock className="w-3 h-3 text-[#ff2a32] shrink-0" />
            <span className="font-period text-xs font-bold text-white/90 tabular-nums">
              {String(secondsLeft).padStart(2, '0')}s
            </span>
          </div>
        </div>

        {/* Dead-Center Orbital Number Ball */}
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none pb-11 sm:pb-12">
          <div
            ref={stageRef}
            id="stageContainer"
            className={`relative w-[108px] h-[108px] sm:w-[132px] sm:h-[132px] grid place-items-center ${
              isCharging ? 'stage-charging' : ''
            }`}
          >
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
                stroke="rgba(255, 32, 40, 0.55)"
                strokeWidth="1.6"
                strokeDasharray="10 8"
              />
              <path
                d="M 70 6 A 64 64 0 0 1 134 70"
                fill="none"
                stroke="#ff1a24"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>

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
                stroke="rgba(255, 255, 255, 0.34)"
                strokeWidth="1.2"
                strokeDasharray="4 10"
              />
              <path
                d="M 70 128 A 58 58 0 0 1 14 70"
                fill="none"
                stroke="#ffeded"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>

            {isRevealed && revealKey > 0 && (
              <div key={`sonar-${revealKey}`} className="absolute inset-0 pointer-events-none">
                <span className="sonar-ring" />
                <span className="sonar-ring delay-1" />
                <span className="sonar-ring delay-2" />
              </div>
            )}

            <div
              aria-hidden="true"
              className="w-[74px] h-[74px] sm:w-[90px] sm:h-[90px] rounded-full bg-[radial-gradient(circle,rgba(224,8,20,0.34)_0%,rgba(12,2,4,0.52)_68%,rgba(5,1,2,0.72)_100%)] border border-[#ff262e]/70 shadow-[inset_0_0_20px_rgba(255,26,36,0.48),0_0_26px_rgba(217,8,20,0.4)]"
            />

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
                    className="ball-float-idle w-[68px] h-[68px] sm:w-[82px] sm:h-[82px] object-contain"
                  />
                </div>
              ) : (
                <div className="grid place-items-center text-center">
                  {isCharging ? (
                    <Radar className="w-8 h-8 sm:w-9 sm:h-9 text-[#ff2a32] orbit-ring-fast" strokeWidth={2.3} />
                  ) : (
                    <Crosshair className="w-8 h-8 sm:w-9 sm:h-9 text-white/90 drop-shadow-[0_0_10px_rgba(255,26,36,0.85)]" strokeWidth={1.9} />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom-Center Trigger Button Only */}
        <div className="relative z-20 flex flex-col items-center justify-end gap-2 pt-24 sm:pt-28">
          <button
            type="button"
            disabled={isCharging}
            onClick={onGenerate}
            className="cta-crimson-sheen min-h-[38px] sm:min-h-[40px] px-5 rounded-xl bg-gradient-to-r from-[#9e040e] via-[#e00818] to-[#ff242c] border border-[#ff7070]/65 text-white text-xs sm:text-sm font-bold tracking-wide inline-flex items-center justify-center gap-1.5 shadow-[0_6px_22px_rgba(224,8,20,0.58)] hover:brightness-110 active:scale-95 transition-all disabled:opacity-70 cursor-pointer whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>{isCharging ? '...' : displayedNumber === null ? 'Get Signal' : 'Next Signal'}</span>
          </button>

          <div
            aria-hidden="true"
            className="relative h-[3px] w-full bg-white/10 overflow-hidden"
          >
            <div
              className="h-full bg-gradient-to-r from-[#8a000a] via-[#ff1a24] to-[#ffffff] transition-transform duration-700 ease-linear origin-left"
              style={{ transform: `scaleX(${countdownPct / 100})` }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}

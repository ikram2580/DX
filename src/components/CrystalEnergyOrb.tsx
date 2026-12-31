import { useState } from 'react';
import { BLUE_ORB_IMG } from '../utils/signalEngine';

interface CrystalEnergyOrbProps {
  hasNewReady: boolean;
}

/**
 * Small floating electric-blue swirling energy orb button (exact Screenshots 1 & 2).
 * Tap reveals the confirmed locked signal box; drag moves it anywhere over HGNICE.
 */
export function CrystalEnergyOrb({ hasNewReady }: CrystalEnergyOrbProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative w-[76px] h-[76px] flex items-center justify-center pointer-events-none select-none">
      {/* Luminous pure electric ice-blue & cyan radial halo */}
      <span
        aria-hidden="true"
        className={`orb-aura-halo absolute -inset-[10px] rounded-full ${
          hasNewReady ? 'opacity-100 scale-105' : 'opacity-80'
        }`}
      />

      {/* Rotating dashed ice-blue orbit ring with tiny diamond glints */}
      <svg
        aria-hidden="true"
        viewBox="0 0 104 104"
        className="orb-dashed-ring absolute -inset-[11px] w-[98px] h-[98px]"
      >
        <defs>
          <linearGradient id="orbDashHaloGrad" x1="0" y1="0" x2="104" y2="104" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e0f7ff" />
            <stop offset="50%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </linearGradient>
        </defs>
        <circle
          cx="52"
          cy="52"
          r="46"
          fill="none"
          stroke="url(#orbDashHaloGrad)"
          strokeWidth="1.6"
          strokeDasharray="3.5 5.2"
          strokeLinecap="round"
        />
        <circle
          cx="52"
          cy="52"
          r="39"
          fill="none"
          stroke="#e0f7ff"
          strokeOpacity="0.48"
          strokeWidth="0.95"
          strokeDasharray="2 7.5"
        />
        {/* 4-point ice-white star sparkles orbiting the sphere */}
        <path d="M52 1 L53.4 5.2 L57.5 6.5 L53.4 7.8 L52 12 L50.6 7.8 L46.5 6.5 L50.6 5.2 Z" fill="#e0f7ff" />
        <path d="M94 52 L95.1 54.8 L98 56 L95.1 57.2 L94 60 L92.9 57.2 L90 56 L92.9 54.8 Z" fill="#7dd3fc" />
        <path d="M18 85 L19 87.4 L21.4 88.4 L19 89.4 L18 91.8 L17 89.4 L14.6 88.4 L17 87.4 Z" fill="#e0f7ff" />
      </svg>

      {/* Main high-speed swirling Rasengan chakra energy sphere */}
      <div className="relative w-[60px] h-[60px] rounded-full flex items-center justify-center drop-shadow-[0_6px_20px_rgba(2,132,199,0.88)]">
        {!imgFailed ? (
          <>
            <img
              src={BLUE_ORB_IMG}
              alt="Show confirmed signal"
              draggable={false}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="rasengan-orb-spin w-full h-full object-contain rounded-full select-none pointer-events-none"
            />
            <span
              aria-hidden="true"
              className="rasengan-orb-spin absolute -inset-[2px] rounded-full border border-transparent border-t-[#a78bfa]/80 border-r-[#7dd3fc]/85 opacity-80"
            />
          </>
        ) : (
          <div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_35%_30%,#e0f7ff_0%,#0284c7_55%,#041433_100%)] border border-[#7dd3fc]" />
        )}
      </div>
    </div>
  );
}

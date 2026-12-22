import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  History,
  Maximize2,
  Minimize2,
  RefreshCw,
} from 'lucide-react';
import { SITE_BACKGROUND_URL } from '../utils/signalEngine';

interface ClubViewportProps {
  isExpanded: boolean;
  onToggleExpand: () => void;
  onOpenHistory: () => void;
}

const EMBERS = [
  { left: '6%', size: 4, dur: '4.2s', delay: '0s' },
  { left: '16%', size: 3, dur: '5.1s', delay: '1.2s' },
  { left: '28%', size: 5, dur: '3.9s', delay: '0.6s' },
  { left: '41%', size: 3, dur: '4.8s', delay: '2.1s' },
  { left: '54%', size: 4, dur: '4.4s', delay: '0.3s' },
  { left: '67%', size: 3, dur: '5.4s', delay: '1.8s' },
  { left: '79%', size: 5, dur: '4.1s', delay: '0.9s' },
  { left: '91%', size: 3, dur: '4.9s', delay: '1.5s' },
];

export function ClubViewport({
  isExpanded,
  onToggleExpand,
  onOpenHistory,
}: ClubViewportProps) {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isReloading, setIsReloading] = useState(false);

  const handleReload = () => {
    setIsReloading(true);
    setReloadNonce((n) => n + 1);
    window.setTimeout(() => setIsReloading(false), 600);
  };

  return (
    <section
      aria-label="Club area"
      className="relative flex-1 min-h-0 w-full flex flex-col px-2.5 pt-2.5 pb-2.5 sm:px-4 sm:pt-3 sm:pb-3.5 overflow-hidden"
    >
      {/* Subtle animated atmospheric bed beneath & around the club container */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[radial-gradient(ellipse_75%_90%_at_50%_100%,rgba(230,12,50,0.22)_0%,rgba(120,6,28,0.08)_48%,transparent_80%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-14 overflow-hidden">
        {EMBERS.map((ember, i) => (
          <span
            key={i}
            className="ember-dot absolute bottom-0 rounded-full bg-[#ff4d6d] shadow-[0_0_8px_#ff2449]"
            style={{
              left: ember.left,
              width: `${ember.size}px`,
              height: `${ember.size}px`,
              ['--ember-dur' as string]: ember.dur,
              ['--ember-delay' as string]: ember.delay,
            }}
          />
        ))}
      </div>

      {/* Animated Glowing Outer Frame wrapping the Club Viewport */}
      <div className="relative flex-1 min-h-0 w-full max-w-6xl mx-auto flex flex-col">
        <div className="club-animated-shell relative flex-1 min-h-0 w-full flex flex-col">
          <div className="relative flex-1 min-h-0 w-full rounded-[18px] bg-[#0b0407] overflow-hidden flex flex-col">
            {/* Actual Embedded Club Website */}
            <iframe
              key={reloadNonce}
              id="clubViewportFrame"
              title="NEXO Club"
              src={SITE_BACKGROUND_URL}
              referrerPolicy="no-referrer"
              allow="autoplay; clipboard-read; clipboard-write; fullscreen"
              loading="eager"
              className="w-full flex-1 min-h-0 border-0 bg-[#0b0407]"
            />

            {/* Subtle Animated Energy Line + Slim Mobile-Friendly Control Rim */}
            <div className="relative shrink-0 h-[44px] bg-[#0c0408]/95 border-t border-[#ff3a5c]/25 px-3 flex items-center justify-between gap-2">
              <div
                aria-hidden="true"
                className="club-energy-bar absolute left-0 right-0 top-0 h-[1.5px] overflow-hidden bg-white/5 pointer-events-none"
              />

              <div className="flex items-center gap-2 min-w-0 text-xs text-white/75">
                <span className="font-semibold tracking-wide text-white/90 whitespace-nowrap truncate">
                  NEXO Club
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-white/30">·</span>
                <span className="hidden sm:inline text-white/60 whitespace-nowrap truncate">
                  Interactive Area
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleReload}
                  aria-label="Reload club website"
                  className="min-h-[34px] px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/85 hover:text-white inline-flex items-center gap-1.5 text-xs font-medium active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-[#ff6b85] ${isReloading ? 'orbit-ring-fast' : ''}`} />
                  <span className="hidden xs:inline sm:inline">Reload</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenHistory}
                  aria-label="View signal history"
                  className="min-h-[34px] px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/85 hover:text-white inline-flex items-center gap-1.5 text-xs font-medium active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  <History className="w-3.5 h-3.5 text-[#ff6b85]" />
                  <span>History</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleExpand}
                  aria-label={isExpanded ? 'Show signal box' : 'Expand club view'}
                  className="min-h-[34px] px-2.5 rounded-lg bg-[#e60c32]/20 hover:bg-[#e60c32]/35 border border-[#ff4d6d]/40 text-white inline-flex items-center gap-1 text-xs font-semibold active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  {isExpanded ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 text-[#ff9eb0]" />
                      <ChevronDown className="w-3.5 h-3.5 sm:hidden" />
                      <span className="hidden sm:inline">Show Signal</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 text-[#ff9eb0]" />
                      <ChevronUp className="w-3.5 h-3.5 sm:hidden" />
                      <span className="hidden sm:inline">Expand</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

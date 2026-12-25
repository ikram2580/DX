import { useCallback, useEffect, useRef, useState } from 'react';
import { ClubViewport } from './components/ClubViewport';
import { PortalFxCanvas, PortalFxHandle } from './components/PortalFxCanvas';
import { SignalVideoHeader } from './components/SignalVideoHeader';
import {
  getCurrentUtcPeriod,
  getCurrentUtcPeriodEndTime,
  syncLiveWingo1M,
} from './utils/signalEngine';

const NORMAL_POLL_MS = 1500;
const FAST_BURST_POLL_MS = 350;
const FAST_WINDOW_MS = 6000;

export default function App() {
  const fxRef = useRef<PortalFxHandle | null>(null);
  const headerBoxRef = useRef<HTMLDivElement | null>(null);
  const lastResultKeyRef = useRef<string>('');
  const periodEndTimeRef = useRef<number>(getCurrentUtcPeriodEndTime());
  const inFlightRef = useRef<boolean>(false);
  const abortRef = useRef<AbortController | null>(null);

  const [isForging, setIsForging] = useState(false);
  const [isClubExpanded, setIsClubExpanded] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const [revealKey, setRevealKey] = useState(0);

  const [displayedPeriod, setDisplayedPeriod] = useState<string>(() => getCurrentUtcPeriod());
  const [displayedNumber, setDisplayedNumber] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    Math.max(0, Math.ceil((periodEndTimeRef.current - Date.now()) / 1000)),
  );

  const pollLive1M = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const snap = await syncLiveWingo1M(controller.signal);
      if (controller.signal.aborted) return;

      if (snap.currentIssue) {
        setDisplayedPeriod(snap.currentIssue);
      }
      if (snap.endTime > Date.now()) {
        periodEndTimeRef.current = snap.endTime;
        setSecondsLeft(Math.max(0, Math.ceil((snap.endTime - Date.now()) / 1000)));
      }

      if (snap.latestResult) {
        const resultKey = `${snap.latestResult.period}:${snap.latestResult.digit}`;
        if (resultKey !== lastResultKeyRef.current) {
          lastResultKeyRef.current = resultKey;
          const nextDigit = snap.latestResult.digit;

          // Fire shoots from both eyes and forges the new number in the center
          setIsForging(true);
          if (fxRef.current) {
            fxRef.current.triggerDualEyeFireForge(headerBoxRef.current, () => {
              setDisplayedNumber(nextDigit);
              setIsForging(false);
              setRevealKey((k) => k + 1);
              setFlashKey((k) => k + 1);
            });
          } else {
            setDisplayedNumber(nextDigit);
            setIsForging(false);
            setRevealKey((k) => k + 1);
            setFlashKey((k) => k + 1);
          }
        }
      }
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  // Adaptive rapid polling: 350ms near period boundary, 1500ms otherwise
  useEffect(() => {
    let cancelled = false;
    let nextTimer: number | undefined;

    const scheduleNext = () => {
      if (cancelled) return;
      const leftMs = periodEndTimeRef.current - Date.now();
      const awaitingRollover =
        leftMs <= FAST_WINDOW_MS ||
        leftMs >= 54000 ||
        !lastResultKeyRef.current;
      const delay = awaitingRollover ? FAST_BURST_POLL_MS : NORMAL_POLL_MS;
      nextTimer = window.setTimeout(async () => {
        if (!document.hidden) {
          await pollLive1M();
        }
        scheduleNext();
      }, delay);
    };

    void pollLive1M().then(scheduleNext);

    const clockId = window.setInterval(() => {
      const now = Date.now();
      const leftMs = periodEndTimeRef.current - now;
      const leftSec = Math.max(0, Math.ceil(leftMs / 1000));
      setSecondsLeft(leftSec);

      if (leftMs <= 0) {
        periodEndTimeRef.current = getCurrentUtcPeriodEndTime(now + 500);
        void pollLive1M();
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearInterval(clockId);
      if (nextTimer !== undefined) window.clearTimeout(nextTimer);
      abortRef.current?.abort();
    };
  }, [pollLive1M]);

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden flex flex-col bg-[#050203] text-[#f7f4f4] select-none">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_90%_55%_at_50%_0%,rgba(145,4,14,0.38)_0%,rgba(10,2,3,0.92)_46%,#050203_100%)]"
      />

      {/* Dual-Eye Fire Stream Particle Layer */}
      <PortalFxCanvas ref={fxRef} />

      {/* Crimson Fire Reveal Flash */}
      {flashKey > 0 && (
        <div
          key={flashKey}
          aria-hidden="true"
          className="flash-crimson-burst fixed inset-0 z-40 pointer-events-none opacity-0"
        />
      )}

      {/* Fixed Top Signal Video Box (hidden only when user expands club fullscreen) */}
      {!isClubExpanded && (
        <SignalVideoHeader
          displayedPeriod={displayedPeriod}
          displayedNumber={displayedNumber}
          secondsLeft={secondsLeft}
          isForging={isForging}
          revealKey={revealKey}
          headerBoxRef={headerBoxRef}
        />
      )}

      {/* Dedicated Bottom Club Area with Animated Frame & Rising Ember Bed */}
      <ClubViewport
        isExpanded={isClubExpanded}
        onToggleExpand={() => setIsClubExpanded((e) => !e)}
      />
    </main>
  );
}

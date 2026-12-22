import { useCallback, useEffect, useRef, useState } from 'react';
import { ClubViewport } from './components/ClubViewport';
import { HistorySheet } from './components/HistorySheet';
import { PortalFxCanvas, PortalFxHandle } from './components/PortalFxCanvas';
import { SignalVideoHeader } from './components/SignalVideoHeader';
import {
  SignalHistoryEntry,
  formatFullPeriod,
  getDigitColorMeta,
  getPeriodAndResult,
} from './utils/signalEngine';

export default function App() {
  const fxRef = useRef<PortalFxHandle | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const lastPeriodRef = useRef<string>('');
  const hasActivatedRef = useRef<boolean>(false);

  const [isCharging, setIsCharging] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isClubExpanded, setIsClubExpanded] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const [revealKey, setRevealKey] = useState(0);

  const [displayedPeriod, setDisplayedPeriod] = useState<string>(() => {
    const initial = getPeriodAndResult();
    const formatted = formatFullPeriod(initial.hashCode);
    lastPeriodRef.current = formatted;
    return formatted;
  });
  const [displayedNumber, setDisplayedNumber] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => 60 - new Date().getUTCSeconds());
  // Session-only log (no localStorage persistence, no fabricated profit/jackpot outcomes)
  const [sessionSignals, setSessionSignals] = useState<SignalHistoryEntry[]>([]);

  const applySignalResult = useCallback((now: Date, recordEntry: boolean) => {
    const result = getPeriodAndResult(now);
    const fullPeriod = formatFullPeriod(result.hashCode, now);
    const colorMeta = getDigitColorMeta(result.singleNum);

    lastPeriodRef.current = fullPeriod;
    setDisplayedPeriod(fullPeriod);
    setDisplayedNumber(result.singleNum);
    setIsCharging(false);
    setIsRevealed(true);
    setRevealKey((k) => k + 1);
    setFlashKey((k) => k + 1);

    if (recordEntry) {
      setSessionSignals((prev) => {
        if (prev[0]?.fullPeriod === fullPeriod) return prev;
        const entry: SignalHistoryEntry = {
          id: `${fullPeriod}-${Date.now()}`,
          fullPeriod,
          shortPeriod: fullPeriod.slice(-4),
          digit: result.singleNum,
          pred: result.pred,
          colorName: colorMeta.name,
          timestamp: Date.now(),
        };
        return [entry, ...prev].slice(0, 30);
      });
    }
  }, []);

  // Sync UTC countdown and auto-update signal when the period rolls over (after user starts)
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setSecondsLeft(60 - now.getUTCSeconds());
      const result = getPeriodAndResult(now);
      const fullPeriod = formatFullPeriod(result.hashCode, now);

      if (lastPeriodRef.current !== fullPeriod) {
        if (hasActivatedRef.current) {
          applySignalResult(now, true);
        } else {
          lastPeriodRef.current = fullPeriod;
          setDisplayedPeriod(fullPeriod);
        }
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [applySignalResult]);

  const handleGenerate = () => {
    if (isCharging) return;
    hasActivatedRef.current = true;
    setIsCharging(true);
    setIsRevealed(false);

    const completeReveal = () => {
      applySignalResult(new Date(), true);
    };

    if (fxRef.current) {
      fxRef.current.triggerDeepPortalReveal(stageRef.current, completeReveal);
    } else {
      completeReveal();
    }
  };

  const handleClearHistory = () => {
    setSessionSignals([]);
  };

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden flex flex-col bg-[#050203] text-[#f7f4f4] select-none">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_90%_55%_at_50%_0%,rgba(145,4,14,0.38)_0%,rgba(10,2,3,0.92)_46%,#050203_100%)]"
      />

      {/* Portal Particle Burst FX Layer */}
      <PortalFxCanvas ref={fxRef} />

      {/* Crimson Reveal Screen Flash */}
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
          isCharging={isCharging}
          isRevealed={isRevealed}
          revealKey={revealKey}
          stageRef={stageRef}
          onGenerate={handleGenerate}
        />
      )}

      {/* Dedicated Bottom Club Area with Animated Frame & Rising Ember Bed */}
      <ClubViewport
        isExpanded={isClubExpanded}
        onToggleExpand={() => setIsClubExpanded((e) => !e)}
        onOpenHistory={() => setIsHistoryOpen(true)}
      />

      {/* Session Signal Log Sheet */}
      <HistorySheet
        open={isHistoryOpen}
        entries={sessionSignals}
        onClose={() => setIsHistoryOpen(false)}
        onClear={handleClearHistory}
      />
    </main>
  );
}

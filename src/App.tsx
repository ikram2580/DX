import { useEffect, useRef, useState } from 'react';
import { ClubViewport } from './components/ClubViewport';
import { HistorySheet } from './components/HistorySheet';
import { PortalFxCanvas, PortalFxHandle } from './components/PortalFxCanvas';
import { SignalVideoHeader } from './components/SignalVideoHeader';
import {
  SignalHistoryEntry,
  SignalPrediction,
  formatFullPeriod,
  getDigitColorMeta,
  getPeriodAndResult,
} from './utils/signalEngine';

const HISTORY_STORAGE_KEY = 'nexo_crimson_signal_history_v1';

function loadInitialHistory(): SignalHistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 30) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const fxRef = useRef<PortalFxHandle | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [isCharging, setIsCharging] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isClubExpanded, setIsClubExpanded] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const [revealKey, setRevealKey] = useState(0);

  const [displayedPeriod, setDisplayedPeriod] = useState<string>(() => {
    const initial = getPeriodAndResult();
    return formatFullPeriod(initial.hashCode);
  });
  const [displayedNumber, setDisplayedNumber] = useState<number | null>(null);
  const [displayedPrediction, setDisplayedPrediction] = useState<SignalPrediction | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => 60 - new Date().getUTCSeconds());
  const [history, setHistory] = useState<SignalHistoryEntry[]>(loadInitialHistory);

  // Sync UTC countdown and period banner every second
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setSecondsLeft(60 - now.getUTCSeconds());
      const result = getPeriodAndResult(now);
      const fullPeriod = formatFullPeriod(result.hashCode, now);
      setDisplayedPeriod((prev) => {
        if (prev !== fullPeriod) {
          return fullPeriod;
        }
        return prev;
      });
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  // Persist history to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore storage quota issues
    }
  }, [history]);

  const handleGenerate = () => {
    if (isCharging) return;
    setIsCharging(true);
    setIsRevealed(false);

    const completeReveal = () => {
      const now = new Date();
      const result = getPeriodAndResult(now);
      const fullPeriod = formatFullPeriod(result.hashCode, now);
      const colorMeta = getDigitColorMeta(result.singleNum);

      setDisplayedPeriod(fullPeriod);
      setDisplayedNumber(result.singleNum);
      setDisplayedPrediction(result.pred);
      setIsCharging(false);
      setIsRevealed(true);
      setRevealKey((k) => k + 1);
      setFlashKey((k) => k + 1);

      setHistory((prev) => {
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
    };

    if (fxRef.current) {
      fxRef.current.triggerDeepPortalReveal(stageRef.current, completeReveal);
    } else {
      completeReveal();
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden flex flex-col bg-[#050204] text-[#fff5f7] select-none">
      {/* Subtle Ambient Obsidian-Crimson Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_90%_55%_at_50%_0%,rgba(130,8,30,0.35)_0%,rgba(12,4,8,0.92)_46%,#050204_100%)]"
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
          displayedPrediction={displayedPrediction}
          secondsLeft={secondsLeft}
          isCharging={isCharging}
          isRevealed={isRevealed}
          revealKey={revealKey}
          historyCount={history.length}
          stageRef={stageRef}
          onGenerate={handleGenerate}
          onOpenHistory={() => setIsHistoryOpen(true)}
        />
      )}

      {/* Dedicated Bottom Club Area with Animated Frame & Rising Ember Bed */}
      <ClubViewport
        isExpanded={isClubExpanded}
        onToggleExpand={() => setIsClubExpanded((e) => !e)}
        onOpenHistory={() => setIsHistoryOpen(true)}
      />

      {/* Signal History Bottom Sheet */}
      <HistorySheet
        open={isHistoryOpen}
        entries={history}
        onClose={() => setIsHistoryOpen(false)}
        onClear={handleClearHistory}
      />
    </main>
  );
}

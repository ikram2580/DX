import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Download,
  Globe,
  Hash,
  History,
  Layers,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  PenSquare,
  RefreshCw,
  Rows2,
  X,
} from 'lucide-react';
import { PortalFxCanvas, PortalFxHandle } from './components/PortalFxCanvas';
import { SignalVideoHeader } from './components/SignalVideoHeader';
import { ChatbotPage, StudioPageId } from './components/studio/ChatbotPage';
import { ClubBrowserPage } from './components/studio/ClubBrowserPage';
import { DashboardPage } from './components/studio/DashboardPage';
import { SequencePatternPage } from './components/studio/SequencePatternPage';
import { SignalHistoryPage } from './components/studio/SignalHistoryPage';
import { SignalMakerPage } from './components/studio/SignalMakerPage';
import { SinglePatternPage } from './components/studio/SinglePatternPage';
import { ImportHistoryModal } from './components/studio/WinGoVisuals';
import {
  downloadStudioHtmlOnce,
  hasStudioDownloadedOnce,
} from './utils/exportStudioHtml';
import {
  AppLang,
  LANG_OPTIONS,
  loadAppLang,
  saveAppLang,
  STRINGS,
} from './utils/i18n';
import {
  getCurrentUtcPeriodEndTime,
  getInitialLocalSnapshot,
  LockedSignal,
  syncLiveWingo1M,
} from './utils/signalEngine';
import {
  CustomSignalEntry,
  evaluateSignal,
  loadSignalHistory,
  saveSignalHistory,
} from './utils/signalHistory';
import {
  computeFallbackIssue,
  DrawRecord,
  fetchMarketSnapshot,
  loadCachedHistory,
  MarketId,
  MARKETS,
  MarketSnapshot,
  parseImportedHistory,
  shortPeriod,
} from './utils/wingoAnalytics';

function createInitialSnapshots(): Record<MarketId, MarketSnapshot> {
  const now = Date.now();
  const build = (market: MarketId): MarketSnapshot => {
    const fb = computeFallbackIssue(market, now);
    const cached = loadCachedHistory(market);
    return {
      market,
      currentIssue: fb.issue,
      endTime: fb.endTime,
      history: cached,
      source: cached.length > 0 ? 'cached' : 'empty',
      lastUpdated: 0,
    };
  };
  return {
    '30S': build('30S'),
    '1M': build('1M'),
    '3M': build('3M'),
    '5M': build('5M'),
  };
}

function formatCountdown(ms: number): string {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function App() {
  const [lang, setLang] = useState<AppLang>(() => loadAppLang());
  const strings = STRINGS[lang];
  const langMeta = LANG_OPTIONS.find((l) => l.id === lang) ?? LANG_OPTIONS[0];

  const [page, setPage] = useState<StudioPageId>('dashboard');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [market, setMarket] = useState<MarketId>('1M');
  const [snapshots, setSnapshots] = useState<Record<MarketId, MarketSnapshot>>(() =>
    createInitialSnapshots(),
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [importOpen, setImportOpen] = useState(false);
  const [downloadedOnce, setDownloadedOnce] = useState<boolean>(() =>
    hasStudioDownloadedOnce(),
  );
  const [isExportingHtml, setIsExportingHtml] = useState(false);
  const [exportErr, setExportErr] = useState<string | null>(null);

  // Pattern View States
  const [singleDigit, setSingleDigit] = useState<number>(0);
  const [singleWin, setSingleWin] = useState<50 | 100>(50);
  const [singleInitialized, setSingleInitialized] = useState<Record<MarketId, boolean>>({
    '30S': false,
    '1M': false,
    '3M': false,
    '5M': false,
  });

  const [pairPattern, setPairPattern] = useState<number[]>([0, 5]);
  const [pairWin, setPairWin] = useState<50 | 100>(50);
  const [triplePattern, setTriplePattern] = useState<number[]>([2, 3, 1]);
  const [tripleWin, setTripleWin] = useState<50 | 100>(50);

  // Custom Signal History
  const [signals, setSignals] = useState<CustomSignalEntry[]>(() => loadSignalHistory());

  // Optional preserved DRAKORIX Floating Signal HUD Overlay inside Club Browser tab
  const [hudOverlayEnabled, setHudOverlayEnabled] = useState(false);
  const fxRef = useRef<PortalFxHandle | null>(null);
  const headerBoxRef = useRef<HTMLDivElement | null>(null);
  const periodEndTimeRef = useRef<number>(getCurrentUtcPeriodEndTime());
  const safetyTimerRef = useRef<number | null>(null);
  const pendingSignalRef = useRef<LockedSignal | null>(null);
  const [initialHudSnap] = useState(() => getInitialLocalSnapshot());
  const [readySignal, setReadySignal] = useState<LockedSignal>(initialHudSnap.lockedSignal);
  const [shownSignal, setShownSignal] = useState<LockedSignal>(initialHudSnap.lockedSignal);
  const [hudOpen, setHudOpen] = useState(false);
  const [hudUnlocked, setHudUnlocked] = useState(false);
  const [hudGenerating, setHudGenerating] = useState(false);
  const [ritualKey, setRitualKey] = useState(0);
  const [flashKey, setFlashKey] = useState(0);
  const [revealKey, setRevealKey] = useState(1);
  const [impactKey, setImpactKey] = useState(0);

  const navItems: { id: StudioPageId; label: string; icon: typeof LayoutDashboard }[] = useMemo(
    () => [
      { id: 'dashboard', label: strings.nav.dashboard, icon: LayoutDashboard },
      { id: 'chatbot', label: strings.nav.chatbot, icon: MessageSquareText },
      { id: 'single', label: strings.nav.single, icon: Hash },
      { id: 'pair', label: strings.nav.pair, icon: Rows2 },
      { id: 'triple', label: strings.nav.triple, icon: Layers },
      { id: 'maker', label: strings.nav.maker, icon: PenSquare },
      { id: 'history', label: strings.nav.history, icon: History },
      { id: 'browser', label: strings.nav.browser, icon: Globe },
    ],
    [strings],
  );

  const mobileTabs: StudioPageId[] = ['dashboard', 'chatbot', 'single', 'maker', 'history'];

  const handleLangChange = (next: AppLang) => {
    setLang(next);
    saveAppLang(next);
  };

  const handleOneTimeDownload = async () => {
    if (downloadedOnce || isExportingHtml) return;
    setIsExportingHtml(true);
    setExportErr(null);
    try {
      const status = await downloadStudioHtmlOnce();
      if (status === 'ok' || status === 'locked') {
        setDownloadedOnce(true);
      } else {
        setExportErr('Build bundle not ready yet.');
        window.setTimeout(() => setExportErr(null), 3500);
      }
    } finally {
      setIsExportingHtml(false);
    }
  };

  const syncMarket = useCallback(
    async (target: MarketId) => {
      const snap = await fetchMarketSnapshot(target);
      setSnapshots((prev) => ({ ...prev, [target]: snap }));
      if (snap.history.length > 0) {
        setSingleInitialized((prev) => {
          if (!prev[target]) {
            if (target === market) {
              setSingleDigit(snap.history[0].digit);
            }
            return { ...prev, [target]: true };
          }
          return prev;
        });
      }
    },
    [market],
  );

  const syncAllMarkets = useCallback(async () => {
    setIsSyncing(true);
    try {
      const results = await Promise.all(MARKETS.map((m) => fetchMarketSnapshot(m.id)));
      setSnapshots((prev) => {
        const next = { ...prev };
        for (const snap of results) {
          next[snap.market] = snap;
        }
        return next;
      });
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    void syncAllMarkets();
  }, [syncAllMarkets]);

  useEffect(() => {
    const tick = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    const poll = window.setInterval(() => {
      if (!document.hidden) {
        void syncMarket(market);
      }
    }, 4500);
    return () => {
      window.clearInterval(tick);
      window.clearInterval(poll);
    };
  }, [market, syncMarket]);

  useEffect(() => {
    const hist = snapshots[market].history;
    if (hist.length > 0 && !singleInitialized[market]) {
      setSingleDigit(hist[0].digit);
      setSingleInitialized((prev) => ({ ...prev, [market]: true }));
    }
  }, [market, snapshots, singleInitialized]);

  const activeSnap = snapshots[market];
  const remainingMs = activeSnap.endTime - nowMs;
  useEffect(() => {
    if (remainingMs <= -500) {
      const timer = window.setTimeout(() => {
        void syncMarket(market);
      }, 600);
      return () => window.clearTimeout(timer);
    }
  }, [remainingMs, market, syncMarket]);

  // Optional floating HUD sync
  const runHudSync = useCallback(async () => {
    try {
      const snap = await syncLiveWingo1M();
      if (snap.endTime > Date.now()) periodEndTimeRef.current = snap.endTime;
      setReadySignal((prev) => {
        if (prev.targetPeriod === snap.lockedSignal.targetPeriod && prev.source === 'live') {
          return prev;
        }
        return snap.lockedSignal;
      });
    } catch {
      // keep existing locked signal
    }
  }, []);

  useEffect(() => {
    if (!hudOverlayEnabled) return;
    void runHudSync();
    const id = window.setInterval(() => {
      if (!document.hidden) void runHudSync();
    }, 3000);
    return () => window.clearInterval(id);
  }, [hudOverlayEnabled, runHudSync]);

  const handleHudLockBurst = useCallback(() => {
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (pendingSignalRef.current) {
      setShownSignal(pendingSignalRef.current);
      pendingSignalRef.current = null;
    }
    setHudGenerating(false);
    setRevealKey((k) => k + 1);
    setImpactKey((k) => k + 1);
    setFlashKey((k) => k + 1);
    fxRef.current?.triggerCrystalBurst(headerBoxRef.current);
  }, []);

  const startHudReveal = useCallback(
    (target: LockedSignal) => {
      pendingSignalRef.current = target;
      setHudGenerating(true);
      setRitualKey((k) => k + 1);
      if (safetyTimerRef.current !== null) window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = window.setTimeout(handleHudLockBurst, 9700);
    },
    [handleHudLockBurst],
  );

  const handleSaveSignal = useCallback((entry: CustomSignalEntry) => {
    setSignals((prev) => {
      const next = [entry, ...prev];
      saveSignalHistory(next);
      return next;
    });
  }, []);

  const handleDeleteSignal = useCallback((id: string) => {
    setSignals((prev) => {
      const next = prev.filter((s) => s.id !== id);
      saveSignalHistory(next);
      return next;
    });
  }, []);

  const handleClearSignals = useCallback(() => {
    setSignals([]);
    saveSignalHistory([]);
  }, []);

  const handleImportHistory = useCallback(
    (raw: string): number => {
      const cur = snapshots[market];
      const { added, merged } = parseImportedHistory(raw, market, cur.history);
      if (added > 0) {
        setSnapshots((prev) => ({
          ...prev,
          [market]: { ...prev[market], history: merged, source: 'cached' },
        }));
      }
      return added;
    },
    [market, snapshots],
  );

  const marketHistories = useMemo<Record<MarketId, DrawRecord[]>>(
    () => ({
      '30S': snapshots['30S'].history,
      '1M': snapshots['1M'].history,
      '3M': snapshots['3M'].history,
      '5M': snapshots['5M'].history,
    }),
    [snapshots],
  );

  const pendingCount = useMemo(
    () => signals.filter((s) => evaluateSignal(s, marketHistories).status === 'PENDING').length,
    [signals, marketHistories],
  );

  const navigate = (nextPage: StudioPageId) => {
    setPage(nextPage);
    setDrawerOpen(false);
    if (nextPage === 'history') {
      void syncAllMarkets();
    }
  };

  const showMarketBar = page !== 'browser' && page !== 'maker' && page !== 'history';

  return (
    <div
      dir={langMeta.dir}
      className="flex h-[100dvh] w-screen overflow-hidden bg-[#070B14] text-slate-100"
    >
      {/* Mobile Sidebar Backdrop */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar (Desktop fixed, Mobile slide drawer) */}
      <aside
        className={`fixed lg:static inset-y-0 start-0 z-50 w-[248px] shrink-0 bg-[#0A101D] border-e border-slate-800/90 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          drawerOpen
            ? 'translate-x-0'
            : langMeta.dir === 'rtl'
              ? 'translate-x-full'
              : '-translate-x-full'
        }`}
      >
        <div className="h-14 px-5 border-b border-slate-800/90 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-sky-400 text-slate-950 font-display font-black text-sm flex items-center justify-center shrink-0">
              V
            </span>
            <span className="font-display text-lg font-extrabold tracking-wide text-slate-50 whitespace-nowrap truncate">
              {strings.brand}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label={strings.common.close}
            className="lg:hidden p-1.5 rounded-md text-slate-400 hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1 studio-scroll" aria-label="Primary pages">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-sky-500/15 text-sky-300 border border-sky-400/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'history' && pendingCount > 0 && (
                  <span className="text-[11px] font-period tabular-nums text-amber-300">
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Language Switcher inside Sidebar */}
        <div className="p-3.5 border-t border-slate-800/80 space-y-2">
          <div className="grid grid-cols-5 gap-1">
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleLangChange(opt.id)}
                title={opt.label}
                className={`py-1.5 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                  lang === opt.id
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-[#070B14] border border-slate-800 text-slate-400 hover:text-slate-100'
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>
          <div className="text-[11px] text-slate-500 text-center">
            30S · 1M · 3M · 5M
          </div>
        </div>
      </aside>

      {/* Main Shell */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Clean Single-Row Top Bar */}
        <header className="h-14 shrink-0 px-3 sm:px-6 border-b border-slate-800/90 bg-[#0A101D]/95 backdrop-blur-sm flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Menu + Active Page */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ms-1 rounded-lg border border-slate-800 text-slate-200 hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-sm sm:text-base font-bold text-slate-100 truncate whitespace-nowrap">
              {navItems.find((n) => n.id === page)?.label}
            </span>
          </div>

          {/* Zone 2: Period & Countdown */}
          <div className="hidden md:flex items-center gap-2.5 text-xs text-slate-400 whitespace-nowrap shrink-0">
            <span>{strings.markets[market]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-period tabular-nums text-slate-200">
              #{shortPeriod(activeSnap.currentIssue, 6)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-period tabular-nums text-sky-300">
              <Clock className="w-3.5 h-3.5" />
              {formatCountdown(remainingMs)}
            </span>
          </div>

          {/* Zone 3: Language (mobile quick) + One-Time HTML Download + Refresh */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <select
              value={lang}
              onChange={(e) => handleLangChange(e.target.value as AppLang)}
              aria-label="Select language"
              className="lg:hidden rounded-lg border border-slate-700 bg-[#070B14] px-2 py-1.5 text-[11px] font-bold text-slate-200 focus:outline-none focus:border-sky-400"
            >
              {LANG_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.short}
                </option>
              ))}
            </select>

            {!downloadedOnce && (
              <button
                type="button"
                disabled={isExportingHtml}
                onClick={() => void handleOneTimeDownload()}
                title={exportErr ?? strings.common.downloadHtml}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <Download className={`w-3.5 h-3.5 ${isExportingHtml ? 'animate-pulse' : ''}`} />
                <span className="hidden sm:inline">
                  {exportErr ? exportErr : strings.common.downloadHtml}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void syncAllMarkets()}
              disabled={isSyncing}
              aria-label={strings.common.refresh}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{strings.common.refresh}</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Viewport */}
        <main className="flex-1 overflow-y-auto studio-scroll px-3.5 py-4 pb-20 sm:px-6 sm:py-6 lg:pb-6">
          <div className="max-w-[1280px] mx-auto space-y-5">
            {showMarketBar && (
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0D1422] border border-slate-800/90">
                  {MARKETS.map((m) => {
                    const active = market === m.id;
                    const count = snapshots[m.id].history.length;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMarket(m.id)}
                        className={`px-2.5 sm:px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                          active
                            ? 'bg-sky-400 text-slate-950'
                            : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                        }`}
                      >
                        <span>{strings.markets[m.id]}</span>
                        <span
                          className={`text-[10px] font-period tabular-nums ${
                            active ? 'text-slate-900/80' : 'text-slate-500'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="md:hidden text-xs font-period tabular-nums text-sky-300 whitespace-nowrap">
                  #{shortPeriod(activeSnap.currentIssue, 5)} · {formatCountdown(remainingMs)}
                </div>

                <div className="hidden md:flex items-center gap-2 text-xs text-slate-400">
                  <span>
                    {strings.common.storedPeriods}: {activeSnap.history.length} {strings.common.periods}
                  </span>
                  <button
                    type="button"
                    onClick={() => setImportOpen(true)}
                    className="text-sky-300 hover:text-sky-200 font-medium underline cursor-pointer ms-1"
                  >
                    {strings.common.importData}
                  </button>
                </div>
              </div>
            )}

            {page === 'dashboard' && (
              <DashboardPage
                market={market}
                snapshots={snapshots}
                strings={strings}
                onSelectMarket={setMarket}
                onSaveSignal={handleSaveSignal}
                onOpenMaker={() => navigate('maker')}
                onJumpSingle={(d, w) => {
                  setSingleDigit(d);
                  setSingleWin(w);
                  navigate('single');
                }}
              />
            )}

            {page === 'chatbot' && (
              <ChatbotPage
                market={market}
                history={activeSnap.history}
                strings={strings}
                onNavigate={navigate}
                onJumpSingle={(d, w) => {
                  setSingleDigit(d);
                  setSingleWin(w);
                  navigate('single');
                }}
                onJumpPair={(a, b, w) => {
                  setPairPattern([a, b]);
                  setPairWin(w);
                  navigate('pair');
                }}
                onJumpTriple={(a, b, c, w) => {
                  setTriplePattern([a, b, c]);
                  setTripleWin(w);
                  navigate('triple');
                }}
              />
            )}

            {page === 'single' && (
              <SinglePatternPage
                market={market}
                history={activeSnap.history}
                targetDigit={singleDigit}
                windowSize={singleWin}
                strings={strings}
                onChangeDigit={setSingleDigit}
                onChangeWindow={setSingleWin}
                onOpenImport={() => setImportOpen(true)}
              />
            )}

            {page === 'pair' && (
              <SequencePatternPage
                mode="pair"
                market={market}
                history={activeSnap.history}
                pattern={pairPattern}
                windowSize={pairWin}
                strings={strings}
                onChangePattern={setPairPattern}
                onChangeWindow={setPairWin}
                onOpenImport={() => setImportOpen(true)}
              />
            )}

            {page === 'triple' && (
              <SequencePatternPage
                mode="triple"
                market={market}
                history={activeSnap.history}
                pattern={triplePattern}
                windowSize={tripleWin}
                strings={strings}
                onChangePattern={setTriplePattern}
                onChangeWindow={setTripleWin}
                onOpenImport={() => setImportOpen(true)}
              />
            )}

            {page === 'maker' && (
              <SignalMakerPage
                activeMarket={market}
                snapshots={snapshots}
                strings={strings}
                onSaveSignal={handleSaveSignal}
                onGoHistory={() => navigate('history')}
              />
            )}

            {page === 'history' && (
              <SignalHistoryPage
                signals={signals}
                marketHistories={marketHistories}
                strings={strings}
                onDelete={handleDeleteSignal}
                onClearAll={handleClearSignals}
                onSyncAll={() => void syncAllMarkets()}
                onGoMaker={() => navigate('maker')}
              />
            )}

            {page === 'browser' && (
              <ClubBrowserPage
                strings={strings}
                hudOverlayEnabled={hudOverlayEnabled}
                onToggleHudOverlay={() => {
                  setHudOverlayEnabled((prev) => {
                    const next = !prev;
                    if (!next) {
                      setHudOpen(false);
                      setHudGenerating(false);
                    }
                    return next;
                  });
                }}
              />
            )}
          </div>
        </main>

        {/* Mobile Fixed Bottom App Navigation Bar */}
        <nav
          aria-label="Mobile quick navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-[#0A101D]/98 backdrop-blur-md border-t border-slate-800/90 grid grid-cols-5"
        >
          {mobileTabs.map((tabId) => {
            const item = navItems.find((n) => n.id === tabId)!;
            const Icon = item.icon;
            const active = page === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => navigate(tabId)}
                className={`flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                  active ? 'text-sky-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-[10px] font-semibold leading-none truncate max-w-[68px]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Import History Modal */}
      {importOpen && (
        <ImportHistoryModal
          market={market}
          existingCount={activeSnap.history.length}
          strings={strings}
          onClose={() => setImportOpen(false)}
          onImport={handleImportHistory}
        />
      )}

      {/* Optional Preserved DRAKORIX Floating Signal HUD Overlay */}
      {hudOverlayEnabled && (
        <>
          <PortalFxCanvas ref={fxRef} />
          {flashKey > 0 && hudOpen && (
            <div
              key={flashKey}
              aria-hidden="true"
              className="flash-ice-burst fixed inset-0 z-30 pointer-events-none opacity-0"
            />
          )}
          <SignalVideoHeader
            shownPeriod={shownSignal.targetPeriod}
            shownNumber={shownSignal.digit}
            readyNumber={readySignal.digit}
            hasNewReady={readySignal.targetPeriod !== shownSignal.targetPeriod}
            isOpen={hudOpen}
            isUnlocked={hudUnlocked}
            isGenerating={hudGenerating}
            ritualKey={ritualKey}
            onAutoUnlock={() => {
              setHudUnlocked(true);
              setShownSignal(readySignal);
              startHudReveal(readySignal);
              void runHudSync();
            }}
            onSignalLockBurst={handleHudLockBurst}
            onOpenSignal={() => {
              setHudOpen(true);
              if (hudUnlocked) {
                setShownSignal(readySignal);
                startHudReveal(readySignal);
              }
              void runHudSync();
            }}
            onCloseSignal={() => {
              if (safetyTimerRef.current !== null) {
                window.clearTimeout(safetyTimerRef.current);
                safetyTimerRef.current = null;
              }
              setHudGenerating(false);
              setHudOpen(false);
            }}
            onRevealLatest={() => {
              if (!hudUnlocked || hudGenerating) return;
              startHudReveal(readySignal);
              void runHudSync();
            }}
            revealKey={revealKey}
            impactKey={impactKey}
            headerBoxRef={headerBoxRef}
          />
        </>
      )}
    </div>
  );
}

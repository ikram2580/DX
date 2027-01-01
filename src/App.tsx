import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Download,
  Globe,
  Hash,
  History,
  Layers,
  LayoutDashboard,
  MessageSquareText,
  MoreVertical,
  PenSquare,
  RefreshCw,
  Rows2,
  Upload,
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

  const handleLangChange = (next: AppLang) => {
    setLang(next);
    saveAppLang(next);
  };

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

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
      className="relative flex flex-col h-[100dvh] w-screen overflow-hidden bg-[#060A13] text-slate-100"
    >
      {/* Subtle atmospheric obsidian glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_40%_at_50%_-8%,rgba(56,189,248,0.12),transparent_65%),radial-gradient(ellipse_45%_32%_at_92%_12%,rgba(251,191,36,0.06),transparent_60%)]"
      />

      {/* Click-outside backdrop for Three-Dot Menu (strictly BELOW header z-[60]) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[50] bg-black/25"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sleek Website Top Header (outside any lower stacking context so menu is always visible) */}
      <header className="relative z-[60] h-16 shrink-0 border-b border-slate-800/90 bg-[#080E1B]/95 backdrop-blur-md shadow-[0_6px_28px_rgba(0,0,0,0.4)]">
        <div className="max-w-[1320px] h-full mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
            {/* Zone 1: Brand Logo + Active Page */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="flex items-center gap-2.5 shrink-0 cursor-pointer group"
              >
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-300 via-sky-400 to-cyan-500 text-slate-950 font-display font-black text-sm flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.32)] group-hover:scale-105 transition-transform">
                  V
                </span>
                <span className="font-display text-base sm:text-lg font-extrabold tracking-wide text-slate-50 whitespace-nowrap">
                  {strings.brand}
                </span>
              </button>
              <span className="hidden sm:inline text-slate-700" aria-hidden="true">
                /
              </span>
              <span className="hidden sm:inline text-xs sm:text-sm font-semibold text-slate-300 truncate whitespace-nowrap">
                {navItems.find((n) => n.id === page)?.label}
              </span>
            </div>

            {/* Zone 2: Live Period & Countdown */}
            <div className="hidden lg:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-slate-800/90 bg-[#0B1220]/90 text-xs text-slate-400 whitespace-nowrap shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-semibold text-slate-200">{strings.markets[market]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-period tabular-nums text-slate-200">
                #{shortPeriod(activeSnap.currentIssue, 6)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-period tabular-nums text-sky-300 font-semibold">
                <Clock className="w-3.5 h-3.5" />
                {formatCountdown(remainingMs)}
              </span>
            </div>

            {/* Zone 3: Language + One-Time HTML Download + Refresh + Three-Dot Menu */}
            <div className="relative flex items-center gap-1.5 sm:gap-2 shrink-0">
              <select
                value={lang}
                onChange={(e) => handleLangChange(e.target.value as AppLang)}
                aria-label="Select language"
                className="rounded-lg border border-slate-700/80 bg-[#0C1322] px-2 py-1.5 text-[11px] font-bold text-slate-200 focus:outline-none focus:border-sky-400 cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 disabled:opacity-60 text-slate-950 text-[11px] sm:text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 shadow-[0_0_16px_rgba(251,191,36,0.28)] transition-all"
                >
                  <Download className={`w-3.5 h-3.5 shrink-0 ${isExportingHtml ? 'animate-pulse' : ''}`} />
                  <span className="sm:hidden">HTML</span>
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
                title={strings.common.refresh}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#0C1322] hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-100 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span className="hidden md:inline">{strings.common.refresh}</span>
              </button>

              {/* Website Three-Dot Dropdown Trigger */}
              <button
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                aria-label="Open menu"
                aria-expanded={drawerOpen}
                aria-haspopup="menu"
                className={`inline-flex items-center justify-center w-9 h-8 rounded-lg border cursor-pointer shrink-0 transition-colors ${
                  drawerOpen
                    ? 'bg-sky-400 border-sky-300 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.4)]'
                    : 'bg-[#0C1322] hover:bg-slate-800 border-slate-700/80 text-slate-100'
                }`}
              >
                {drawerOpen ? <X className="w-4 h-4" /> : <MoreVertical className="w-4 h-4" />}
              </button>

              {/* Three-Dot Dropdown Menu Panel — always rendered crisply above everything */}
              {drawerOpen && (
                <div
                  role="menu"
                  className="absolute top-[calc(100%+10px)] end-0 z-[70] w-[min(19rem,calc(100vw-1.5rem))] rounded-2xl border border-slate-700 bg-[#0D1526] shadow-[0_24px_64px_rgba(0,0,0,0.85)] overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-slate-800 bg-[#090F1D] flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                      {strings.brand}
                    </span>
                    <span className="text-[11px] font-period tabular-nums text-slate-300">
                      {strings.markets[market]} · {formatCountdown(remainingMs)}
                    </span>
                  </div>

                  {/* Pages section */}
                  <div className="p-2 grid grid-cols-1 gap-1 max-h-[52vh] overflow-y-auto studio-scroll">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const active = page === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          onClick={() => navigate(item.id)}
                          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-sky-400 text-slate-950'
                              : 'text-slate-100 hover:bg-slate-800/90'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.id === 'history' && pendingCount > 0 && (
                            <span
                              className={`text-[11px] font-period tabular-nums font-bold px-1.5 py-0.5 rounded-md ${
                                active ? 'bg-slate-950/20 text-slate-950' : 'bg-amber-400/20 text-amber-300'
                              }`}
                            >
                              {pendingCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Language + Tools section */}
                  <div className="p-3 border-t border-slate-800 bg-[#090F1D] space-y-2.5">
                    <div className="grid grid-cols-5 gap-1">
                      {LANG_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleLangChange(opt.id)}
                          title={opt.label}
                          className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                            lang === opt.id
                              ? 'bg-sky-400 text-slate-950'
                              : 'bg-[#111A2E] border border-slate-700/70 text-slate-300 hover:text-white'
                          }`}
                        >
                          {opt.short}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setDrawerOpen(false);
                          setImportOpen(true);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#111A2E] hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5 text-sky-300" />
                        <span className="truncate">{strings.common.importData}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isSyncing}
                        onClick={() => {
                          setDrawerOpen(false);
                          void syncAllMarkets();
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#111A2E] hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-60"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 text-emerald-300 ${isSyncing ? 'animate-spin' : ''}`} />
                        <span className="truncate">{strings.common.refresh}</span>
                      </button>
                    </div>

                    {!downloadedOnce && (
                      <button
                        type="button"
                        disabled={isExportingHtml}
                        onClick={() => {
                          setDrawerOpen(false);
                          void handleOneTimeDownload();
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 disabled:opacity-60 text-slate-950 text-xs font-extrabold cursor-pointer shadow-[0_0_20px_rgba(251,191,36,0.28)] transition-all"
                      >
                        <Download className="w-4 h-4" />
                        <span>{strings.common.downloadHtml} (1×)</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
      </header>

      {/* Scrollable Website Viewport */}
      <main className="relative z-0 flex-1 overflow-y-auto studio-scroll px-3 py-4 sm:px-6 sm:py-5">
        <div className="max-w-[1320px] mx-auto space-y-4">
          {/* Unmistakable One-Time Full HTML Export Bar (permanently disappears after 1 download) */}
          {!downloadedOnce && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-amber-400/35 bg-gradient-to-r from-amber-500/12 via-[#0F172A]/95 to-sky-500/10 shadow-[0_12px_30px_rgba(0,0,0,0.3)]">
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0">
                  <Download className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-slate-50 leading-snug">
                    {strings.common.downloadHtml} — VORTEXIQ.html
                  </div>
                  <div className="text-[11px] text-slate-300/90 leading-snug">
                    Full standalone website with all 8 pages, graphics, 5 languages &amp; logic (1-time download).
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={isExportingHtml}
                onClick={() => void handleOneTimeDownload()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 disabled:opacity-60 text-slate-950 text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap shrink-0 shadow-[0_0_20px_rgba(251,191,36,0.3)] transition-all"
              >
                <Download className={`w-4 h-4 ${isExportingHtml ? 'animate-pulse' : ''}`} />
                <span>{exportErr ? exportErr : strings.common.downloadHtml}</span>
              </button>
            </div>
          )}

          {/* Clean Organized Page & Market Control Bar */}
          {showMarketBar && (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-3.5 py-3 rounded-2xl border border-slate-800/90 bg-[#0B1220]/90 shadow-[0_8px_24px_rgba(0,0,0,0.28)]">
              <div className="grid grid-cols-4 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-[#070B14] border border-slate-800/80">
                {MARKETS.map((m) => {
                  const active = market === m.id;
                  const count = snapshots[m.id].history.length;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMarket(m.id)}
                      className={`px-2 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold cursor-pointer whitespace-nowrap transition-all flex items-center justify-center gap-1.5 ${
                        active
                          ? 'bg-sky-400 text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.3)]'
                          : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                      }`}
                    >
                      <span>{strings.markets[m.id]}</span>
                      <span
                        className={`hidden sm:inline text-[10px] font-period tabular-nums ${
                          active ? 'text-slate-950/75' : 'text-slate-500'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between md:justify-end gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-period tabular-nums text-sky-300 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  #{shortPeriod(activeSnap.currentIssue, 6)} · {formatCountdown(remainingMs)}
                </span>
                <div className="flex items-center gap-2 text-slate-400">
                  <span className="hidden sm:inline">
                    {strings.common.storedPeriods}: <strong className="text-slate-200">{activeSnap.history.length}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setImportOpen(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sky-400/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 font-semibold cursor-pointer transition-colors"
                  >
                    <Upload className="w-3 h-3" />
                    <span>{strings.common.importData}</span>
                  </button>
                </div>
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

      {/* Always-Visible Organized Bottom Button Navigation Bar (4×2 mobile grid · 8-column desktop row) */}
      <nav
        aria-label="Bottom navigation buttons"
        className="relative z-[30] shrink-0 border-t border-slate-800/90 bg-[#080E1B]/96 backdrop-blur-md shadow-[0_-8px_28px_rgba(0,0,0,0.45)] px-2 py-2 sm:px-4 sm:py-2.5"
      >
        <div className="max-w-[1320px] mx-auto grid grid-cols-4 lg:grid-cols-8 gap-1.5 sm:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  navigate(item.id);
                  document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-1.5 py-2 sm:px-2.5 sm:py-2.5 rounded-xl border text-[10px] sm:text-xs font-bold cursor-pointer transition-all min-w-0 ${
                  active
                    ? 'bg-sky-400 border-sky-300 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.32)]'
                    : 'bg-[#0E1626] border-slate-800/90 text-slate-300 hover:text-white hover:border-slate-600 hover:bg-[#152038]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="truncate max-w-full leading-tight">{item.label}</span>
                {item.id === 'history' && pendingCount > 0 && (
                  <span
                    className={`absolute -top-1.5 -end-1 px-1.5 py-0.2 rounded-full text-[9px] font-period tabular-nums font-black ${
                      active ? 'bg-slate-950 text-sky-300' : 'bg-amber-400 text-slate-950'
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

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

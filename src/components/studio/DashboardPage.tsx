import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Check,
  Copy,
  Flame,
  Gauge,
  GitBranch,
  Layers,
  Snowflake,
  Timer,
} from 'lucide-react';
import analyticsHeroBanner from '../../assets/images/analytics_hero_banner_1798730148853.jpg';
import { StudioStrings } from '../../utils/i18n';
import {
  buildMarketForecast,
  CustomSignalEntry,
  formatSignalText,
  SIGNAL_TEMPLATES,
  SignalTemplateId,
} from '../../utils/signalHistory';
import {
  emptyFrequency,
  getWinGoColorSimple,
  getWinGoSize,
  MarketId,
  MARKETS,
  MarketSnapshot,
  shortPeriod,
} from '../../utils/wingoAnalytics';
import { DigitBarChart, DigitOrb } from './WinGoVisuals';

export function DashboardPage({
  market,
  snapshots,
  strings,
  onSelectMarket,
  onSaveSignal,
  onOpenMaker,
  onJumpSingle,
}: {
  market: MarketId;
  snapshots: Record<MarketId, MarketSnapshot>;
  strings: StudioStrings;
  onSelectMarket: (m: MarketId) => void;
  onSaveSignal: (entry: CustomSignalEntry) => void;
  onOpenMaker: () => void;
  onJumpSingle: (digit: number, win: 50 | 100) => void;
}) {
  const [tplId, setTplId] = useState<SignalTemplateId>('bold_arrow');
  const [freqWindow, setFreqWindow] = useState<50 | 100>(50);
  const [copied, setCopied] = useState(false);

  const snap = snapshots[market];
  const history = snap.history;
  const forecast = useMemo(
    () => buildMarketForecast(market, snap.currentIssue, history),
    [market, snap.currentIssue, history],
  );

  const allMarketForecasts = useMemo(
    () =>
      MARKETS.map((m) => ({
        meta: m,
        snap: snapshots[m.id],
        forecast: buildMarketForecast(m.id, snapshots[m.id].currentIssue, snapshots[m.id].history),
      })),
    [snapshots],
  );

  const freqSummary = useMemo(() => {
    const f = emptyFrequency();
    const slice = history.slice(0, freqWindow);
    for (const r of slice) {
      f.total += 1;
      f.digits[r.digit] += 1;
      if (getWinGoSize(r.digit) === 'BIG') f.big += 1;
      else f.small += 1;
      if (getWinGoColorSimple(r.digit) === 'RED') f.red += 1;
      else f.green += 1;
      if (r.digit === 0 || r.digit === 5) f.violet += 1;
    }
    return f;
  }, [history, freqWindow]);

  const previewText = useMemo(() => {
    if (!forecast) return '';
    const nums =
      forecast.primaryDigit === forecast.backupDigit
        ? [forecast.primaryDigit]
        : [forecast.primaryDigit, forecast.backupDigit];
    return formatSignalText({
      market,
      targetPeriod: forecast.targetPeriod,
      direction: forecast.direction,
      color: forecast.color,
      numbers: nums,
      stake: 0,
      note: '',
      templateId: tplId,
    });
  }, [forecast, market, tplId]);

  const handleCopyAndLog = async () => {
    if (!forecast) return;
    try {
      await navigator.clipboard.writeText(previewText);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = previewText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }

    const nums =
      forecast.primaryDigit === forecast.backupDigit
        ? [forecast.primaryDigit]
        : [forecast.primaryDigit, forecast.backupDigit];

    onSaveSignal({
      id: `dash-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      market,
      targetPeriod: forecast.targetPeriod,
      direction: forecast.direction,
      color: forecast.color,
      numbers: nums,
      stake: 0,
      note: forecast.regime,
      templateId: tplId,
      formattedText: previewText,
      createdAt: Date.now(),
    });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
  };

  const roadmapDraws = history.slice(0, 36);
  const maxMarkov = forecast ? Math.max(1, ...forecast.markovNext.map((m) => m.count)) : 1;

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
        <div>
          <h1 className="text-lg sm:text-2xl font-bold text-slate-50 leading-tight tracking-tight">
            {strings.dashboard.title}
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {strings.dashboard.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenMaker}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700/80 hover:border-sky-400/60 bg-[#0D1422] text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap self-start sm:self-auto transition-colors"
        >
          {strings.dashboard.openMaker}
          <ArrowRight className="w-3.5 h-3.5 text-sky-400" />
        </button>
      </div>

      {/* Hero Forecast Panel (Crisp Obsidian Glass + Directional Accent Border) */}
      <div
        className={`relative overflow-hidden rounded-2xl border bg-[#0B1220] shadow-[0_18px_48px_rgba(0,0,0,0.45)] ${
          forecast?.direction === 'BIG'
            ? 'border-amber-500/30'
            : forecast?.direction === 'SMALL'
              ? 'border-sky-500/30'
              : 'border-slate-800/90'
        }`}
      >
        <img
          src={analyticsHeroBanner}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-22 pointer-events-none"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(56,189,248,0.14),transparent_42%),radial-gradient(circle_at_88%_82%,rgba(251,191,36,0.1),transparent_44%),linear-gradient(135deg,rgba(7,11,20,0.92),rgba(11,19,36,0.88))] pointer-events-none" />

        <div className="relative z-10 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Left: Signal Targets + Quick Confluence Meter */}
          <div className="lg:col-span-7 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-400" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                  {strings.dashboard.nextSignal} · {strings.markets[market]}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-period tabular-nums">
                {forecast && (
                  <span className="text-emerald-300 font-semibold">
                    {forecast.agreementCount}/4 Confluence
                  </span>
                )}
                <span className="text-slate-300">
                  #{shortPeriod(snap.currentIssue, 6)}
                </span>
              </div>
            </div>

            {forecast ? (
              <>
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  <div
                    className={`rounded-xl border bg-[#060A13]/90 p-3 sm:p-3.5 ${
                      forecast.direction === 'BIG' ? 'border-amber-400/35' : 'border-sky-400/35'
                    }`}
                  >
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      {strings.dashboard.predictedDir}
                    </div>
                    <div
                      className={`mt-1 text-lg sm:text-2xl font-display font-extrabold tracking-tight ${
                        forecast.direction === 'BIG' ? 'text-amber-300' : 'text-sky-300'
                      }`}
                    >
                      {forecast.direction === 'BIG' ? strings.common.big : strings.common.small}
                    </div>
                  </div>

                  <div
                    className={`rounded-xl border bg-[#060A13]/90 p-3 sm:p-3.5 ${
                      forecast.color === 'RED' ? 'border-rose-400/35' : 'border-emerald-400/35'
                    }`}
                  >
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      {strings.dashboard.predictedColor}
                    </div>
                    <div
                      className={`mt-1 text-lg sm:text-2xl font-display font-extrabold tracking-tight ${
                        forecast.color === 'RED' ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {forecast.color === 'RED' ? strings.common.red : strings.common.green}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-700/80 bg-[#060A13]/90 p-3 sm:p-3.5">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      {strings.dashboard.topNumbers}
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5 sm:gap-2">
                      <DigitOrb digit={forecast.primaryDigit} size="sm" />
                      <span className="text-slate-500 text-xs font-bold">-</span>
                      <DigitOrb digit={forecast.backupDigit} size="sm" />
                    </div>
                  </div>
                </div>

                {/* Compact Agreement Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className={`h-1.5 w-7 rounded-full ${
                          i < forecast.agreementCount
                            ? forecast.direction === 'BIG'
                              ? 'bg-amber-400'
                              : 'bg-sky-400'
                            : 'bg-slate-800'
                        }`}
                      />
                    ))}
                    <span className="ml-1 text-slate-400">{forecast.regime}</span>
                  </div>
                  <span className="font-period tabular-nums text-slate-400">
                    Streak: <strong className="text-slate-200">{forecast.activeStreakLabel}</strong>
                  </span>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-slate-800/80 bg-[#070B14]/80 p-4 text-sm text-slate-300">
                {strings.common.noData} — {strings.markets[market]} ({history.length}/6)
              </div>
            )}
          </div>

          {/* Right: Stylish Bold Unicode Selector + Copy & Log */}
          <div className="lg:col-span-5 rounded-xl border border-slate-700/70 bg-[#060A13]/92 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-300">
                {strings.dashboard.stylishPreview}
              </span>
              <span className="text-[10px] font-period text-slate-400 tabular-nums">
                {history.length} {strings.common.periods}
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {SIGNAL_TEMPLATES.slice(0, 4).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTplId(t.id)}
                  className={`px-2 py-1 rounded-md text-[10px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    tplId === t.id
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#04070E] px-3 py-2.5 text-sm sm:text-base font-medium text-slate-50 whitespace-pre-wrap break-all leading-relaxed select-all">
              {previewText || '—'}
            </div>

            <button
              type="button"
              disabled={!forecast}
              onClick={() => void handleCopyAndLog()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:opacity-50 text-slate-950 text-xs font-bold cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? strings.common.copiedSaved : strings.dashboard.copySignal}
            </button>
          </div>
        </div>
      </div>

      {/* 4-Factor Transparent Confluence + Honest Backtest KPI Strip */}
      {forecast && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-stretch">
          {/* 4-Factor Analysis Matrix */}
          <div className="xl:col-span-8 rounded-xl border border-slate-800/90 bg-[#0C1322] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-400" />
                <h2 className="text-xs sm:text-sm font-semibold text-slate-100">
                  4-Factor Real Signal Confluence
                </h2>
              </div>
              <span className="text-[11px] font-period tabular-nums text-slate-400">
                {forecast.agreementCount}/4 aligned
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {forecast.confluence.map((f) => {
                const dirCls =
                  f.dir === 'BIG'
                    ? 'text-amber-300'
                    : f.dir === 'SMALL'
                      ? 'text-sky-300'
                      : 'text-slate-400';
                const colCls =
                  f.color === 'RED'
                    ? 'text-rose-400'
                    : f.color === 'GREEN'
                      ? 'text-emerald-400'
                      : 'text-slate-400';
                const barCls =
                  f.dir === 'BIG'
                    ? 'bg-amber-400'
                    : f.dir === 'SMALL'
                      ? 'bg-sky-400'
                      : 'bg-slate-600';
                return (
                  <div
                    key={f.id}
                    className="rounded-lg border border-slate-800/80 bg-[#070B14] p-3 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-semibold text-slate-300 truncate">
                        {f.label}
                      </span>
                      <span className="text-[10px] font-period tabular-nums text-slate-500">
                        n={f.sample}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-1 text-xs font-bold">
                      <span className={dirCls}>{f.dir}</span>
                      <span className={colCls}>{f.color === 'NEUTRAL' ? '—' : f.color}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barCls}`}
                        style={{ width: `${Math.max(8, f.strengthPct)}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{f.detail}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Backtest + Streak KPIs */}
          <div className="xl:col-span-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-slate-800/90 bg-[#0C1322] p-3.5">
              <div className="text-[11px] text-slate-400">{strings.dashboard.dirAccuracy}</div>
              <div className="mt-1 text-2xl font-display font-bold tabular-nums text-amber-300">
                {forecast.dirHitRate}%
              </div>
              <div className="text-[10px] font-period text-slate-500 mt-0.5">
                {forecast.backtestSample} real draws
              </div>
            </div>
            <div className="rounded-xl border border-slate-800/90 bg-[#0C1322] p-3.5">
              <div className="text-[11px] text-slate-400">{strings.dashboard.colorAccuracy}</div>
              <div className="mt-1 text-2xl font-display font-bold tabular-nums text-emerald-400">
                {forecast.colorHitRate}%
              </div>
              <div className="text-[10px] font-period text-slate-500 mt-0.5">
                {forecast.backtestSample} real draws
              </div>
            </div>
            <div className="rounded-xl border border-slate-800/90 bg-[#0C1322] p-3.5">
              <div className="text-[11px] text-slate-400">Dir Run (Avg / Max)</div>
              <div className="mt-1 text-sm font-period font-bold text-slate-100 tabular-nums">
                {forecast.streakStats.currentDirLen} / {forecast.streakStats.avgDirLen} / {forecast.streakStats.maxDirLen}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">{forecast.streakStats.currentDir} active</div>
            </div>
            <div className="rounded-xl border border-slate-800/90 bg-[#0C1322] p-3.5">
              <div className="text-[11px] text-slate-400">Color Run (Avg / Max)</div>
              <div className="mt-1 text-sm font-period font-bold text-slate-100 tabular-nums">
                {forecast.streakStats.currentColLen} / {forecast.streakStats.avgColLen} / {forecast.streakStats.maxColLen}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">{forecast.streakStats.currentCol} active</div>
            </div>
          </div>
        </div>
      )}

      {/* Markov Next-Digit Probability Strip + Multi-Window Momentum (10/25/50) */}
      {forecast && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5">
          {/* Markov Next-Digit Heatmap */}
          <div className="xl:col-span-7 rounded-xl border border-slate-800/90 bg-[#0C1322] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-sky-400" />
                <h3 className="text-xs sm:text-sm font-semibold text-slate-100">
                  Next Digit After #{forecast.lastDigit} (Exact Markov)
                </h3>
              </div>
              <span className="text-[11px] font-period tabular-nums text-slate-400">
                {forecast.markovSample} consecutive transitions
              </span>
            </div>

            <div className="grid grid-cols-10 gap-1 sm:gap-1.5 items-end h-28 pt-2">
              {forecast.markovNext.map((m) => {
                const hPct = forecast.markovSample > 0 ? Math.round((m.count / maxMarkov) * 100) : 0;
                const isPeak = m.count > 0 && m.count === maxMarkov;
                return (
                  <button
                    key={m.digit}
                    type="button"
                    onClick={() => onJumpSingle(m.digit, 100)}
                    className="flex flex-col items-center justify-end h-full gap-1 cursor-pointer group"
                    title={`#${m.digit}: ${m.count}x (${m.pct}%)`}
                  >
                    <span
                      className={`text-[10px] font-period tabular-nums leading-none ${
                        isPeak ? 'text-amber-300 font-bold' : 'text-slate-400'
                      }`}
                    >
                      {m.pct}%
                    </span>
                    <div className="w-full max-w-[28px] flex-1 bg-slate-900/90 rounded-t-md flex items-end overflow-hidden border border-slate-800/70 group-hover:border-sky-400/50">
                      <div
                        className={`w-full transition-all duration-300 rounded-t-sm ${
                          isPeak
                            ? 'bg-gradient-to-t from-amber-500 to-yellow-300'
                            : m.count > 0
                              ? 'bg-gradient-to-t from-sky-600/85 to-sky-400'
                              : ''
                        }`}
                        style={{ height: `${m.count > 0 ? Math.max(14, hPct) : 0}%` }}
                      />
                    </div>
                    <DigitOrb digit={m.digit} size="xs" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Multi-Window Momentum Compare (10 / 25 / 50) */}
          <div className="xl:col-span-5 rounded-xl border border-slate-800/90 bg-[#0C1322] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-sky-400" />
              <h3 className="text-xs sm:text-sm font-semibold text-slate-100">
                Momentum Tilt (Last 10 · 25 · 50)
              </h3>
            </div>

            <div className="space-y-3">
              {forecast.momentumWindows.map((mw) => (
                <div key={mw.window} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-period tabular-nums">
                    <span className="font-bold text-slate-200">Last {mw.window}</span>
                    <span className="text-slate-400">
                      <strong className="text-amber-300">B {mw.bigPct}%</strong>
                      {' · '}
                      <strong className="text-sky-300">S {100 - mw.bigPct}%</strong>
                      {'  |  '}
                      <strong className="text-rose-400">R {mw.redPct}%</strong>
                      {' · '}
                      <strong className="text-emerald-400">G {100 - mw.redPct}%</strong>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-2 rounded-full overflow-hidden bg-slate-900 flex">
                      <div className="bg-amber-400 h-full" style={{ width: `${mw.bigPct}%` }} />
                      <div className="bg-sky-400 h-full" style={{ width: `${100 - mw.bigPct}%` }} />
                    </div>
                    <div className="h-2 rounded-full overflow-hidden bg-slate-900 flex">
                      <div className="bg-rose-500 h-full" style={{ width: `${mw.redPct}%` }} />
                      <div className="bg-emerald-500 h-full" style={{ width: `${100 - mw.redPct}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* All 4 Markets Compact Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {allMarketForecasts.map(({ meta, snap: mSnap, forecast: mFore }) => {
          const active = market === meta.id;
          return (
            <button
              key={meta.id}
              type="button"
              onClick={() => onSelectMarket(meta.id)}
              className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                active
                  ? 'border-sky-400/70 bg-sky-500/10'
                  : 'border-slate-800/90 bg-[#0C1322] hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-100">
                  {strings.markets[meta.id]}
                </span>
                <span className="text-[10px] font-period tabular-nums text-slate-400">
                  #{shortPeriod(mSnap.currentIssue, 4)}
                </span>
              </div>
              {mFore ? (
                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold">
                    <span className={mFore.direction === 'BIG' ? 'text-amber-300' : 'text-sky-300'}>
                      {mFore.direction}
                    </span>
                    <span className="text-slate-600 mx-1">·</span>
                    <span className={mFore.color === 'RED' ? 'text-rose-400' : 'text-emerald-400'}>
                      {mFore.color}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <DigitOrb digit={mFore.primaryDigit} size="xs" />
                    <DigitOrb digit={mFore.backupDigit} size="xs" />
                  </div>
                </div>
              ) : (
                <div className="mt-2 text-[11px] text-slate-500">
                  {mSnap.history.length} {strings.common.periods}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Bead Roadmap + Digit Distribution + Hot/Cold/Due */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        <div className="xl:col-span-5 rounded-xl border border-slate-800/90 bg-[#0C1322] p-4 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-slate-100">
                {strings.dashboard.roadmapTitle}
              </h3>
              <p className="text-[11px] text-slate-400">{strings.dashboard.roadmapSub}</p>
            </div>
            <span className="text-[11px] font-period text-slate-400 tabular-nums">
              {roadmapDraws.length}/36
            </span>
          </div>

          {roadmapDraws.length > 0 ? (
            <div className="grid grid-cols-6 sm:grid-cols-9 xl:grid-cols-6 gap-1.5">
              {roadmapDraws.map((r, idx) => {
                const big = getWinGoSize(r.digit) === 'BIG';
                return (
                  <button
                    key={r.period}
                    type="button"
                    onClick={() => onJumpSingle(r.digit, 50)}
                    className={`flex flex-col items-center gap-0.5 py-1.5 rounded-lg border cursor-pointer transition-colors ${
                      idx === 0
                        ? 'border-sky-400/60 bg-sky-500/14'
                        : 'border-slate-800/80 bg-[#070B14] hover:border-slate-600'
                    }`}
                    title={`#${r.period} → ${r.digit}`}
                  >
                    <DigitOrb digit={r.digit} size="xs" />
                    <span
                      className={`text-[10px] font-bold leading-none ${
                        big ? 'text-amber-300' : 'text-sky-300'
                      }`}
                    >
                      {big ? 'B' : 'S'}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-slate-500">
              {strings.common.noData}
            </div>
          )}
        </div>

        <div className="xl:col-span-7 space-y-3">
          <div className="flex items-center justify-end gap-1">
            {([50, 100] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setFreqWindow(w)}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  freqWindow === w
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-[#0C1322] border border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {w === 50 ? strings.common.last50 : strings.common.last100}
              </button>
            ))}
          </div>

          <DigitBarChart
            title={strings.dashboard.freqTitle}
            subtitle={`${strings.markets[market]} · ${strings.dashboard.freqSub}`}
            freq={freqSummary}
            accent="sky"
            strings={strings}
          />

          {forecast && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-slate-800/90 bg-[#0C1322] p-3 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                  <Flame className="w-3.5 h-3.5" />
                  {strings.dashboard.hotDigits}
                </div>
                <div className="flex items-center gap-2.5">
                  {forecast.hotDigits.map((h) => (
                    <button
                      key={h.digit}
                      type="button"
                      onClick={() => onJumpSingle(h.digit, 50)}
                      className="flex flex-col items-center gap-0.5 cursor-pointer hover:opacity-90"
                    >
                      <DigitOrb digit={h.digit} size="sm" />
                      <span className="text-[10px] font-period tabular-nums text-slate-300">
                        ×{h.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-[#0C1322] p-3 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-300">
                  <Snowflake className="w-3.5 h-3.5" />
                  {strings.dashboard.coldDigits}
                </div>
                <div className="flex items-center gap-2.5">
                  {forecast.coldDigits.map((c) => (
                    <button
                      key={c.digit}
                      type="button"
                      onClick={() => onJumpSingle(c.digit, 50)}
                      className="flex flex-col items-center gap-0.5 cursor-pointer hover:opacity-90"
                    >
                      <DigitOrb digit={c.digit} size="sm" />
                      <span className="text-[10px] font-period tabular-nums text-slate-300">
                        ×{c.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-[#0C1322] p-3 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                  <Timer className="w-3.5 h-3.5" />
                  {strings.dashboard.dueDigits}
                </div>
                <div className="flex items-center gap-2.5">
                  {forecast.dueDigits.map((d) => (
                    <button
                      key={d.digit}
                      type="button"
                      onClick={() => onJumpSingle(d.digit, 50)}
                      className="flex flex-col items-center gap-0.5 cursor-pointer hover:opacity-90"
                    >
                      <DigitOrb digit={d.digit} size="sm" />
                      <span className="text-[10px] font-period tabular-nums text-slate-300">
                        {d.gap}g
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

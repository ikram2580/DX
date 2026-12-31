import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { StudioStrings } from '../../utils/i18n';
import {
  analyzeSinglePattern,
  DrawRecord,
  getPredictionHint,
  MarketId,
  shortPeriod,
} from '../../utils/wingoAnalytics';
import {
  DataDepthNotice,
  DigitBarChart,
  DigitMetaText,
  DigitOrb,
  localizeColor,
  localizeSize,
} from './WinGoVisuals';

export function SinglePatternPage({
  market,
  history,
  targetDigit,
  windowSize,
  strings,
  onChangeDigit,
  onChangeWindow,
  onOpenImport,
}: {
  market: MarketId;
  history: DrawRecord[];
  targetDigit: number;
  windowSize: 50 | 100;
  strings: StudioStrings;
  onChangeDigit: (d: number) => void;
  onChangeWindow: (w: 50 | 100) => void;
  onOpenImport: () => void;
}) {
  const latestDigit = history[0]?.digit ?? 0;
  const result = analyzeSinglePattern(history, targetDigit, windowSize);
  const otherWin: 50 | 100 = windowSize === 50 ? 100 : 50;
  const compare = analyzeSinglePattern(history, targetDigit, otherWin);
  const afterHint = getPredictionHint(result.afterFreq);

  return (
    <div className="space-y-5">
      {/* Header + 50/100 Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-50">
            {strings.single.title} ({windowSize})
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {strings.markets[market]} · {strings.single.subtitle}
          </p>
        </div>
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0D1422] border border-slate-800/90 shrink-0 self-start">
          {([50, 100] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => onChangeWindow(w)}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                windowSize === w
                  ? 'bg-sky-400 text-slate-950'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              {w === 50 ? strings.common.last50 : strings.common.last100}
            </button>
          ))}
        </div>
      </div>

      {/* Verified Range Banner */}
      {result.fromPeriod && result.toPeriod && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/8 px-3.5 py-2 text-xs text-emerald-200">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            {strings.single.verifiedRange}:
          </span>
          <span className="font-period tabular-nums text-emerald-100">
            {shortPeriod(result.fromPeriod, 6)} → {shortPeriod(result.toPeriod, 6)} ({result.analyzedCount} {strings.common.periods})
          </span>
        </div>
      )}

      <DataDepthNotice
        market={market}
        available={history.length}
        windowSize={windowSize}
        strings={strings}
        onImportClick={onOpenImport}
      />

      {/* Digit Picker */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-300 mr-1">{strings.single.pickDigit}</span>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
            const active = targetDigit === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => onChangeDigit(d)}
                className={`p-1 rounded-full cursor-pointer transition-transform ${
                  active
                    ? 'ring-2 ring-sky-400 ring-offset-2 ring-offset-[#0D1422] scale-110'
                    : 'opacity-75 hover:opacity-100'
                }`}
                aria-label={`Select digit ${d}`}
              >
                <DigitOrb digit={d} size="sm" />
              </button>
            );
          })}
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={() => onChangeDigit(latestDigit)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-sky-400/60 bg-slate-900/70 text-xs font-medium text-slate-200 cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            {strings.single.useLatest} <DigitOrb digit={latestDigit} size="xs" />
          </button>
        )}
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4">
          <div className="text-xs text-slate-400">{strings.single.appearedIn}</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display tabular-nums text-slate-50">
              {result.occurrences.length}
            </span>
            <span className="text-xs text-slate-400 tabular-nums">
              ({result.analyzedCount ? Math.round((result.occurrences.length / result.analyzedCount) * 100) : 0}%)
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4">
          <div className="text-xs text-slate-400">
            {strings.single.compareWindow} ({otherWin})
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display tabular-nums text-sky-300">
              {compare.occurrences.length}
            </span>
            <span className="text-xs text-slate-400">{strings.common.times}</span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4">
          <div className="text-xs text-slate-400">{strings.single.lastGap}</div>
          <div className="mt-1.5 text-xl sm:text-2xl font-bold font-display tabular-nums text-slate-50">
            {result.lastGap === null ? '—' : result.lastGap === 0 ? strings.single.justNow : `${result.lastGap} ${strings.single.drawsAgo}`}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4">
          <div className="text-xs text-slate-400">{strings.single.nextTrend}</div>
          <div className="mt-1.5 text-sm font-semibold text-slate-100 leading-snug">
            {afterHint.nextSize ? (
              <>
                <span className="text-amber-300">{localizeSize(afterHint.nextSize, strings)}</span> ({afterHint.nextSizeRate}%) ·{' '}
                <span className={afterHint.nextColor === 'RED' ? 'text-rose-300' : 'text-emerald-300'}>
                  {localizeColor(afterHint.nextColor!, strings)}
                </span>
              </>
            ) : (
              strings.common.noData
            )}
          </div>
        </div>
      </div>

      {/* Before & After Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <DigitBarChart
          title={`${strings.single.afterChart} #${targetDigit}`}
          subtitle={`${result.afterFreq.total} ${strings.common.periods}`}
          freq={result.afterFreq}
          accent="amber"
          strings={strings}
        />
        <DigitBarChart
          title={`${strings.single.beforeChart} #${targetDigit}`}
          subtitle={`${result.beforeFreq.total} ${strings.common.periods}`}
          freq={result.beforeFreq}
          accent="sky"
          strings={strings}
        />
      </div>

      {/* Verified Period Details (Mobile Card List + Desktop Table) */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-100">
            {strings.single.tableTitle} ({result.occurrences.length})
          </h3>
          <span className="text-xs text-slate-400">
            {strings.common.before} · {strings.common.target} · {strings.common.after}
          </span>
        </div>

        {result.occurrences.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            {strings.single.notSeen}
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-800/70">
              {result.occurrences.map((occ, idx) => (
                <div key={occ.period} className="p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-period tabular-nums text-slate-200">
                      #{idx + 1} · {occ.period}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 items-center rounded-lg bg-[#070B14] border border-slate-800/80 p-2.5 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[10px] text-slate-400">{strings.common.before}</span>
                      {occ.before ? (
                        <DigitOrb digit={occ.before.digit} size="sm" />
                      ) : !occ.beforeAdjacent ? (
                        <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-300" title={strings.single.gapWarn}>
                          <AlertTriangle className="w-3 h-3" /> gap
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">—</span>
                      )}
                    </div>
                    <div className="flex flex-col items-center gap-1 border-x border-slate-800/80">
                      <span className="text-[10px] text-sky-400 font-semibold">{strings.common.target}</span>
                      <DigitOrb digit={occ.digit} size="md" />
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[10px] text-slate-400">{strings.common.after}</span>
                      {occ.after ? (
                        <DigitOrb digit={occ.after.digit} size="sm" />
                      ) : !occ.afterAdjacent ? (
                        <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-300" title={strings.single.gapWarn}>
                          <AlertTriangle className="w-3 h-3" /> gap
                        </span>
                      ) : (
                        <span className="text-[10px] text-sky-400">{strings.common.latest}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#090F1B] text-[11px] font-semibold text-slate-400 border-b border-slate-800/80">
                    <th className="py-2.5 px-4">{strings.common.order}</th>
                    <th className="py-2.5 px-4">{strings.common.period}</th>
                    <th className="py-2.5 px-4">{strings.common.before}</th>
                    <th className="py-2.5 px-4">{strings.common.target}</th>
                    <th className="py-2.5 px-4">{strings.common.after}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm">
                  {result.occurrences.map((occ, idx) => (
                    <tr key={occ.period} className="hover:bg-[#131C2E]/70 transition-colors">
                      <td className="py-2.5 px-4 text-xs font-period tabular-nums text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-4 font-period tabular-nums text-xs sm:text-sm text-slate-200 whitespace-nowrap">
                        {occ.period}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        {occ.before ? (
                          <div className="inline-flex items-center gap-2">
                            <DigitOrb digit={occ.before.digit} size="xs" />
                            <DigitMetaText digit={occ.before.digit} strings={strings} />
                            <span className="text-[10px] font-period text-slate-500">
                              #{shortPeriod(occ.before.period, 4)}
                            </span>
                          </div>
                        ) : !occ.beforeAdjacent ? (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {strings.single.gapWarn}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <DigitOrb digit={occ.digit} size="sm" />
                          <DigitMetaText digit={occ.digit} strings={strings} />
                        </div>
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        {occ.after ? (
                          <div className="inline-flex items-center gap-2">
                            <DigitOrb digit={occ.after.digit} size="xs" />
                            <DigitMetaText digit={occ.after.digit} strings={strings} />
                            <span className="text-[10px] font-period text-slate-500">
                              #{shortPeriod(occ.after.period, 4)}
                            </span>
                          </div>
                        ) : !occ.afterAdjacent ? (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {strings.single.gapWarn}
                          </span>
                        ) : (
                          <span className="text-xs text-sky-400">{strings.common.latest}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

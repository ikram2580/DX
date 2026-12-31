import { AlertTriangle, ArrowLeftRight, ArrowRight, CheckCircle2 } from 'lucide-react';
import { StudioStrings } from '../../utils/i18n';
import {
  analyzeSequencePattern,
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

export function SequencePatternPage({
  mode,
  market,
  history,
  pattern,
  windowSize,
  strings,
  onChangePattern,
  onChangeWindow,
  onOpenImport,
}: {
  mode: 'pair' | 'triple';
  market: MarketId;
  history: DrawRecord[];
  pattern: number[];
  windowSize: 50 | 100;
  strings: StudioStrings;
  onChangePattern: (next: number[]) => void;
  onChangeWindow: (w: 50 | 100) => void;
  onOpenImport: () => void;
}) {
  const len = mode === 'pair' ? 2 : 3;
  const result = analyzeSequencePattern(history, pattern, windowSize);
  const otherWin: 50 | 100 = windowSize === 50 ? 100 : 50;
  const compare = analyzeSequencePattern(history, pattern, otherWin);
  const afterHint = getPredictionHint(result.afterFreq);

  const loadLatestSequence = () => {
    if (history.length < len) return;
    const seq: number[] = [];
    for (let i = len - 1; i >= 0; i--) {
      seq.push(history[i].digit);
    }
    onChangePattern(seq);
  };

  const setSlotDigit = (slotIdx: number, digit: number) => {
    const next = [...pattern];
    next[slotIdx] = digit;
    onChangePattern(next);
  };

  const reversePattern = () => {
    onChangePattern([...pattern].reverse());
  };

  const slotLabels =
    mode === 'pair'
      ? [strings.sequence.slot1, strings.sequence.slot2]
      : [strings.sequence.slot1, strings.sequence.slot2, strings.sequence.slot3];

  return (
    <div className="space-y-5">
      {/* Header + 50/100 Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-50">
            {mode === 'pair' ? strings.sequence.pairTitle : strings.sequence.tripleTitle} · {windowSize}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {strings.markets[market]} · {pattern.join(' → ')} · {strings.sequence.subtitle}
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

      {/* Verified Consecutive Range Note */}
      {result.fromPeriod && result.toPeriod && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/8 px-3.5 py-2 text-xs text-emerald-200">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            {strings.sequence.consecutiveNote}
          </span>
          <span className="font-period tabular-nums text-emerald-100">
            {shortPeriod(result.fromPeriod, 6)} → {shortPeriod(result.toPeriod, 6)}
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

      {/* Interactive Pattern Builder */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            {pattern.map((val, idx) => (
              <div key={idx} className="flex items-center gap-2 sm:gap-3">
                <div className="flex flex-col items-center gap-1">
                  <DigitOrb digit={val} size="lg" />
                  <span className="text-[11px] text-slate-400 whitespace-nowrap">{slotLabels[idx]}</span>
                </div>
                {idx < pattern.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-slate-500 -mt-5 shrink-0" />
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={reversePattern}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900/70 text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              {strings.common.swap}
            </button>
            <button
              type="button"
              onClick={loadLatestSequence}
              disabled={history.length < len}
              className="px-3.5 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:opacity-50 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap transition-colors"
            >
              {strings.common.loadLatest} ({len})
            </button>
          </div>
        </div>

        <div className={`grid grid-cols-1 ${mode === 'pair' ? 'md:grid-cols-2' : 'lg:grid-cols-3'} gap-3 pt-3 border-t border-slate-800/70`}>
          {pattern.map((val, slotIdx) => (
            <div key={slotIdx} className="space-y-1.5">
              <div className="text-xs font-medium text-slate-300">{slotLabels[slotIdx]}</div>
              <div className="flex flex-wrap gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSlotDigit(slotIdx, d)}
                    className={`w-7 h-7 rounded-md font-display font-bold text-xs tabular-nums cursor-pointer transition-colors ${
                      val === d
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4">
          <div className="text-xs text-slate-400">{strings.sequence.matchedIn}</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display tabular-nums text-slate-50">
              {result.occurrences.length}
            </span>
            <span className="text-xs text-slate-400">{strings.common.times}</span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4">
          <div className="text-xs text-slate-400">
            {strings.sequence.compareIn} ({otherWin})
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display tabular-nums text-sky-300">
              {compare.occurrences.length}
            </span>
            <span className="text-xs text-slate-400">{strings.common.times}</span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4">
          <div className="text-xs text-slate-400">{strings.sequence.analyzed}</div>
          <div className="mt-1.5 text-2xl font-bold font-display tabular-nums text-slate-50">
            {result.analyzedCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4">
          <div className="text-xs text-slate-400">{strings.sequence.trendAfter}</div>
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

      {/* Before / After Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <DigitBarChart
          title={strings.sequence.afterChart}
          subtitle={`${result.afterFreq.total} ${strings.common.periods}`}
          freq={result.afterFreq}
          accent="amber"
          strings={strings}
        />
        <DigitBarChart
          title={strings.sequence.beforeChart}
          subtitle={`${result.beforeFreq.total} ${strings.common.periods}`}
          freq={result.beforeFreq}
          accent="sky"
          strings={strings}
        />
      </div>

      {/* Verified Sequence Matches (Mobile Cards + Desktop Table) */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-100">
            {strings.sequence.tableTitle} ({result.occurrences.length})
          </h3>
          <span className="text-xs text-slate-400">
            {strings.common.before} · {strings.common.target} · {strings.common.after}
          </span>
        </div>

        {result.occurrences.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            {strings.sequence.noMatch}
            {windowSize === 50 && compare.occurrences.length > 0 && (
              <div className="mt-2">
                <button
                  type="button"
                  onClick={() => onChangeWindow(100)}
                  className="text-sky-300 hover:text-sky-200 font-semibold underline cursor-pointer"
                >
                  {strings.sequence.foundIn100} ({compare.occurrences.length})
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-800/70">
              {result.occurrences.map((occ, idx) => (
                <div key={occ.sequence[0].period} className="p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-period tabular-nums text-slate-300">
                    <span>#{idx + 1}</span>
                    <span>
                      {shortPeriod(occ.sequence[0].period, 6)} → {shortPeriod(occ.sequence[occ.sequence.length - 1].period, 6)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-[#070B14] border border-slate-800/80 p-2.5">
                    <div className="flex flex-col items-center gap-1 min-w-[44px]">
                      <span className="text-[10px] text-slate-400">{strings.common.before}</span>
                      {occ.before ? (
                        <DigitOrb digit={occ.before.digit} size="xs" />
                      ) : !occ.beforeAdjacent ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                      ) : (
                        <span className="text-xs text-slate-500">—</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 px-2 border-x border-slate-800/80">
                      {occ.sequence.map((s, si) => (
                        <div key={s.period} className="inline-flex items-center gap-1">
                          <DigitOrb digit={s.digit} size="sm" />
                          {si < occ.sequence.length - 1 && (
                            <ArrowRight className="w-3 h-3 text-slate-500" />
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-col items-center gap-1 min-w-[44px]">
                      <span className="text-[10px] text-slate-400">{strings.common.after}</span>
                      {occ.after ? (
                        <DigitOrb digit={occ.after.digit} size="xs" />
                      ) : !occ.afterAdjacent ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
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
                    <th className="py-2.5 px-4">{strings.sequence.periodRange}</th>
                    <th className="py-2.5 px-4">{strings.common.before}</th>
                    <th className="py-2.5 px-4">{strings.common.target}</th>
                    <th className="py-2.5 px-4">{strings.common.after}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm">
                  {result.occurrences.map((occ, idx) => (
                    <tr key={occ.sequence[0].period} className="hover:bg-[#131C2E]/70 transition-colors">
                      <td className="py-2.5 px-4 text-xs font-period tabular-nums text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-4 font-period tabular-nums text-xs text-slate-200 whitespace-nowrap">
                        {shortPeriod(occ.sequence[0].period, 6)} → {shortPeriod(occ.sequence[occ.sequence.length - 1].period, 6)}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        {occ.before ? (
                          <div className="inline-flex items-center gap-2">
                            <DigitOrb digit={occ.before.digit} size="xs" />
                            <DigitMetaText digit={occ.before.digit} strings={strings} />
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
                        <div className="inline-flex items-center gap-1.5">
                          {occ.sequence.map((s, si) => (
                            <div key={s.period} className="inline-flex items-center gap-1.5">
                              <DigitOrb digit={s.digit} size="sm" />
                              {si < occ.sequence.length - 1 && (
                                <ArrowRight className="w-3 h-3 text-slate-500" />
                              )}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        {occ.after ? (
                          <div className="inline-flex items-center gap-2">
                            <DigitOrb digit={occ.after.digit} size="xs" />
                            <DigitMetaText digit={occ.after.digit} strings={strings} />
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

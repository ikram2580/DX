import { useState } from 'react';
import { CheckCircle2, Clock, RefreshCw, Trash2, XCircle } from 'lucide-react';
import { StudioStrings } from '../../utils/i18n';
import {
  CustomSignalEntry,
  evaluateSignal,
  SignalStatus,
} from '../../utils/signalHistory';
import {
  DrawRecord,
  MarketId,
  MARKETS,
  shortPeriod,
} from '../../utils/wingoAnalytics';
import { DigitOrb, localizeColor } from './WinGoVisuals';

export function SignalHistoryPage({
  signals,
  marketHistories,
  strings,
  onDelete,
  onClearAll,
  onSyncAll,
  onGoMaker,
}: {
  signals: CustomSignalEntry[];
  marketHistories: Record<MarketId, DrawRecord[]>;
  strings: StudioStrings;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onSyncAll: () => void;
  onGoMaker: () => void;
}) {
  const [marketFilter, setMarketFilter] = useState<'ALL' | MarketId>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | SignalStatus>('ALL');

  const evaluated = signals.map((s) => evaluateSignal(s, marketHistories));
  const filtered = evaluated.filter((ev) => {
    if (marketFilter !== 'ALL' && ev.entry.market !== marketFilter) return false;
    if (statusFilter !== 'ALL' && ev.status !== statusFilter) return false;
    return true;
  });

  const wins = evaluated.filter((e) => e.status === 'WIN').length;
  const losses = evaluated.filter((e) => e.status === 'LOSS').length;
  const pending = evaluated.filter((e) => e.status === 'PENDING').length;
  const settled = wins + losses;
  const winRate = settled > 0 ? Math.round((wins / settled) * 100) : 0;
  const netPnl = +evaluated.reduce((sum, e) => sum + e.pnl, 0).toFixed(2);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-50">
            {strings.history.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {strings.history.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSyncAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-sky-400/60 bg-[#0D1422] text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {strings.common.refresh}
          </button>
          {signals.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-500/35 hover:bg-rose-500/15 text-xs font-semibold text-rose-300 cursor-pointer whitespace-nowrap"
            >
              {strings.common.clearAll}
            </button>
          )}
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4">
          <div className="text-xs text-slate-400">{strings.history.totalSignals}</div>
          <div className="mt-1.5 text-2xl font-bold font-display tabular-nums text-slate-50">
            {signals.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4">
          <div className="text-xs text-slate-400">{strings.history.wins}</div>
          <div className="mt-1.5 text-2xl font-bold font-display tabular-nums text-emerald-400">
            {wins}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4">
          <div className="text-xs text-slate-400">{strings.history.losses}</div>
          <div className="mt-1.5 text-2xl font-bold font-display tabular-nums text-rose-400">
            {losses}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4">
          <div className="text-xs text-slate-400">{strings.history.winRate}</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display tabular-nums text-sky-300">
              {winRate}%
            </span>
            <span className="text-xs text-slate-400 tabular-nums">({pending})</span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4 col-span-2 lg:col-span-1">
          <div className="text-xs text-slate-400">{strings.history.netPnl}</div>
          <div
            className={`mt-1.5 text-2xl font-bold font-display tabular-nums ${
              netPnl > 0 ? 'text-emerald-400' : netPnl < 0 ? 'text-rose-400' : 'text-slate-300'
            }`}
          >
            {netPnl > 0 ? '+' : ''}
            {netPnl}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0D1422] border border-slate-800/90">
          <button
            type="button"
            onClick={() => setMarketFilter('ALL')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              marketFilter === 'ALL' ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            {strings.history.allMarkets}
          </button>
          {MARKETS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMarketFilter(m.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                marketFilter === m.id ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {m.shortLabel}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0D1422] border border-slate-800/90">
          {[
            { id: 'ALL' as const, label: strings.history.allStatus },
            { id: 'WIN' as const, label: strings.common.win },
            { id: 'LOSS' as const, label: strings.common.loss },
            { id: 'PENDING' as const, label: strings.common.pending },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatusFilter(s.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                statusFilter === s.id ? 'bg-slate-200 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* History List (Mobile Cards + Desktop Table) */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-slate-400">
              {signals.length === 0 ? strings.history.emptyFirst : strings.history.emptyFilter}
            </p>
            {signals.length === 0 && (
              <button
                type="button"
                onClick={onGoMaker}
                className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold cursor-pointer"
              >
                {strings.history.createFirst}
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-800/70">
              {filtered.map((ev) => {
                const { entry } = ev;
                const pickSummary = [
                  entry.direction === 'BIG' ? strings.common.big : entry.direction === 'SMALL' ? strings.common.small : '',
                  entry.color !== 'NONE' ? localizeColor(entry.color, strings) : '',
                  entry.numbers.length > 0 ? entry.numbers.join('-') : '',
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <div key={entry.id} className="p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-slate-100">
                          {strings.markets[entry.market]} · #{shortPeriod(entry.targetPeriod, 5)}
                        </div>
                        <div className="text-xs text-slate-300 mt-0.5 font-medium">{pickSummary}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDelete(entry.id)}
                        aria-label="Delete signal"
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-lg bg-[#070B14] border border-slate-800/80 px-3 py-2 text-xs">
                      <div className="flex items-center gap-2">
                        {ev.actualDigit !== null ? (
                          <DigitOrb digit={ev.actualDigit} size="xs" />
                        ) : (
                          <span className="text-slate-500">{strings.history.awaiting}</span>
                        )}
                      </div>
                      <div>
                        {ev.status === 'WIN' ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" /> {strings.common.win}
                          </span>
                        ) : ev.status === 'LOSS' ? (
                          <span className="inline-flex items-center gap-1 font-bold text-rose-400">
                            <XCircle className="w-3.5 h-3.5" /> {strings.common.loss}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-medium text-amber-300">
                            <Clock className="w-3.5 h-3.5" /> {strings.common.pending}
                          </span>
                        )}
                      </div>
                      <span
                        className={`font-period tabular-nums font-bold ${
                          ev.pnl > 0 ? 'text-emerald-400' : ev.pnl < 0 ? 'text-rose-400' : 'text-slate-500'
                        }`}
                      >
                        {ev.status === 'PENDING' ? '—' : `${ev.pnl > 0 ? '+' : ''}${ev.pnl}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#090F1B] text-[11px] font-semibold text-slate-400 border-b border-slate-800/80">
                    <th className="py-2.5 px-4">{strings.history.colMarket}</th>
                    <th className="py-2.5 px-4">{strings.history.colSignal}</th>
                    <th className="py-2.5 px-4">{strings.history.colResult}</th>
                    <th className="py-2.5 px-4">{strings.history.colStatus}</th>
                    <th className="py-2.5 px-4 text-right">{strings.history.colPnl}</th>
                    <th className="py-2.5 px-4 text-right">{strings.history.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm">
                  {filtered.map((ev) => {
                    const { entry } = ev;
                    const pickSummary = [
                      entry.direction === 'BIG' ? strings.common.big : entry.direction === 'SMALL' ? strings.common.small : '',
                      entry.color !== 'NONE' ? localizeColor(entry.color, strings) : '',
                      entry.numbers.length > 0 ? entry.numbers.join('-') : '',
                    ]
                      .filter(Boolean)
                      .join(' · ');

                    return (
                      <tr key={entry.id} className="hover:bg-[#131C2E]/70 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="text-xs font-bold text-slate-200">{strings.markets[entry.market]}</div>
                          <div className="text-xs font-period tabular-nums text-slate-400">
                            #{shortPeriod(entry.targetPeriod, 6)}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-xs font-semibold text-slate-100">{pickSummary}</div>
                          {entry.stake > 0 && (
                            <div className="text-[11px] font-period text-slate-400 tabular-nums">
                              {strings.common.amount}: {entry.stake}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {ev.actualDigit !== null ? (
                            <div className="inline-flex items-center gap-2">
                              <DigitOrb digit={ev.actualDigit} size="sm" />
                              <span className="text-xs text-slate-300">
                                {ev.actualDigit >= 5 ? strings.common.big : strings.common.small}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-500">{strings.history.awaiting}</span>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {ev.status === 'WIN' ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                              <CheckCircle2 className="w-4 h-4" />
                              {strings.common.win}
                            </span>
                          ) : ev.status === 'LOSS' ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-400">
                              <XCircle className="w-4 h-4" />
                              {strings.common.loss}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
                              <Clock className="w-4 h-4" />
                              {strings.common.pending}
                            </span>
                          )}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-period tabular-nums text-xs font-bold whitespace-nowrap ${
                            ev.pnl > 0
                              ? 'text-emerald-400'
                              : ev.pnl < 0
                                ? 'text-rose-400'
                                : 'text-slate-500'
                          }`}
                        >
                          {ev.status === 'PENDING' ? '—' : `${ev.pnl > 0 ? '+' : ''}${ev.pnl}`}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onDelete(entry.id)}
                            aria-label="Delete signal"
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

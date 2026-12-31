import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { StudioStrings } from '../../utils/i18n';
import {
  DrawRecord,
  FrequencySummary,
  getWinGoColor,
  getWinGoSize,
  MarketId,
  WinGoColor,
  WinGoSize,
} from '../../utils/wingoAnalytics';

export function localizeColor(color: WinGoColor | 'RED' | 'GREEN' | 'VIOLET', strings: StudioStrings): string {
  switch (color) {
    case 'RED': return strings.common.red;
    case 'GREEN': return strings.common.green;
    case 'VIOLET': return strings.common.violet;
    case 'RED_VIOLET': return strings.common.redViolet;
    case 'GREEN_VIOLET': return strings.common.greenViolet;
  }
}

export function localizeSize(size: WinGoSize, strings: StudioStrings): string {
  return size === 'BIG' ? strings.common.big : strings.common.small;
}

export function DigitOrb({
  digit,
  size = 'md',
  muted = false,
  className = '',
}: {
  digit: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  muted?: boolean;
  className?: string;
}) {
  const color = getWinGoColor(digit);
  const bgStyle =
    color === 'RED_VIOLET'
      ? 'bg-[linear-gradient(135deg,#ef4444_0%,#ef4444_48%,#8b5cf6_52%,#8b5cf6_100%)] border-violet-300/40'
      : color === 'GREEN_VIOLET'
        ? 'bg-[linear-gradient(135deg,#10b981_0%,#10b981_48%,#8b5cf6_52%,#8b5cf6_100%)] border-violet-300/40'
        : color === 'RED'
          ? 'bg-gradient-to-br from-rose-500 to-red-700 border-rose-300/35'
          : 'bg-gradient-to-br from-emerald-400 to-emerald-700 border-emerald-300/35';

  const sz =
    size === 'xs'
      ? 'w-6 h-6 text-[11px]'
      : size === 'sm'
        ? 'w-7 h-7 text-xs'
        : size === 'md'
          ? 'w-9 h-9 text-sm'
          : size === 'lg'
            ? 'w-12 h-12 text-lg'
            : 'w-16 h-16 text-2xl';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border font-display font-extrabold text-white tabular-nums shrink-0 shadow-[inset_0_2px_4px_rgba(255,255,255,0.28)] ${bgStyle} ${sz} ${
        muted ? 'opacity-45 grayscale' : ''
      } ${className}`}
      title={`${digit} · ${color} · ${getWinGoSize(digit)}`}
    >
      {digit}
    </span>
  );
}

export function DigitMetaText({
  digit,
  strings,
}: {
  digit: number;
  strings: StudioStrings;
}) {
  const color = getWinGoColor(digit);
  const sz = getWinGoSize(digit);
  return (
    <span className="text-[11px] text-slate-400 whitespace-nowrap">
      {localizeColor(color, strings)} · {localizeSize(sz, strings)}
    </span>
  );
}

export function DigitBarChart({
  title,
  subtitle,
  freq,
  accent = 'sky',
  strings,
}: {
  title: string;
  subtitle?: string;
  freq: FrequencySummary;
  accent?: 'sky' | 'amber' | 'emerald';
  strings: StudioStrings;
}) {
  const maxVal = Math.max(1, ...freq.digits);
  const barColor = (digit: number) => {
    const c = getWinGoColor(digit);
    if (c === 'RED_VIOLET') return 'bg-[linear-gradient(180deg,#a78bfa,#ef4444)]';
    if (c === 'GREEN_VIOLET') return 'bg-[linear-gradient(180deg,#a78bfa,#10b981)]';
    if (c === 'RED') return 'bg-gradient-to-t from-red-600/80 to-rose-400';
    return 'bg-gradient-to-t from-emerald-600/80 to-emerald-400';
  };

  const accentText =
    accent === 'amber'
      ? 'text-amber-300'
      : accent === 'emerald'
        ? 'text-emerald-300'
        : 'text-sky-300';

  const bigPct = freq.total ? Math.round((freq.big / freq.total) * 100) : 0;
  const smallPct = freq.total ? 100 - bigPct : 0;
  const redPct = freq.total ? Math.round((freq.red / freq.total) * 100) : 0;
  const greenPct = freq.total ? 100 - redPct : 0;

  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        <span className={`text-xs font-period tabular-nums ${accentText}`}>
          {strings.common.total} {freq.total} {strings.common.times}
        </span>
      </div>

      {/* 0–9 Visual Column Chart */}
      <div className="grid grid-cols-10 gap-1 sm:gap-2 items-end h-32 pt-4 pb-1 border-b border-slate-800/80">
        {freq.digits.map((count, d) => {
          const pct = Math.round((count / maxVal) * 100);
          return (
            <div key={d} className="flex flex-col items-center justify-end h-full gap-1">
              <span className="text-[11px] font-period tabular-nums text-slate-300 leading-none">
                {count}
              </span>
              <div className="w-full max-w-[26px] flex-1 flex items-end bg-slate-900/70 rounded-t-md overflow-hidden">
                <div
                  className={`w-full rounded-t-md transition-all duration-300 ${barColor(d)}`}
                  style={{ height: `${count > 0 ? Math.max(12, pct) : 0}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-10 gap-1 sm:gap-2 pt-2">
        {freq.digits.map((_, d) => (
          <div key={d} className="flex justify-center">
            <DigitOrb digit={d} size="xs" />
          </div>
        ))}
      </div>

      {/* Size & Color ratio bars */}
      {freq.total > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5 pt-4 border-t border-slate-800/70">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-amber-300 font-medium tabular-nums">
                {strings.common.big} {freq.big} ({bigPct}%)
              </span>
              <span className="text-sky-300 font-medium tabular-nums">
                {strings.common.small} {freq.small} ({smallPct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full overflow-hidden bg-slate-900 flex">
              <div className="bg-amber-500 h-full transition-all duration-300" style={{ width: `${bigPct}%` }} />
              <div className="bg-sky-500 h-full transition-all duration-300" style={{ width: `${smallPct}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-rose-300 font-medium tabular-nums">
                {strings.common.red} {freq.red} ({redPct}%)
              </span>
              <span className="text-emerald-300 font-medium tabular-nums">
                {strings.common.green} {freq.green} ({greenPct}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full overflow-hidden bg-slate-900 flex">
              <div className="bg-rose-500 h-full transition-all duration-300" style={{ width: `${redPct}%` }} />
              <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${greenPct}%` }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DataDepthNotice({
  market,
  available,
  windowSize,
  strings,
  onImportClick,
}: {
  market: MarketId;
  available: number;
  windowSize: number;
  strings: StudioStrings;
  onImportClick: () => void;
}) {
  if (available >= windowSize) return null;
  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="text-xs sm:text-sm text-amber-100 leading-relaxed">
        <strong>{strings.markets[market]}</strong> — <strong>{available}</strong> / {windowSize} real {strings.common.periods} cached. New draws append automatically, or import historical periods now.
      </div>
      <button
        type="button"
        onClick={onImportClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 border border-amber-400/35 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
      >
        <Upload className="w-3.5 h-3.5" />
        {strings.common.importData}
      </button>
    </div>
  );
}

export function ImportHistoryModal({
  market,
  existingCount,
  strings,
  onClose,
  onImport,
}: {
  market: MarketId;
  existingCount: number;
  strings: StudioStrings;
  onClose: () => void;
  onImport: (raw: string) => number;
}) {
  const [text, setText] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = () => {
    const added = onImport(text);
    if (added > 0) {
      setMsg(`+${added} ${strings.common.periods} imported.`);
      setText('');
      window.setTimeout(onClose, 850);
    } else {
      setMsg('Enter digits (e.g. 6 1 0 7) or "period digit" per line.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700/80 bg-[#0D1422] p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <h2 className="text-base font-bold text-slate-100">
              {strings.markets[market]} · {strings.common.importData}
            </h2>
            <p className="text-xs text-slate-400">
              {strings.common.storedPeriods}: {existingCount} {strings.common.periods}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.common.close}
            className="w-9 h-9 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed mb-3">
          Paste one period &amp; digit per line (<span className="font-period text-sky-300">20261231100020305 9</span>) or digits from newest to oldest (<span className="font-period text-sky-300">9 4 3 1 2 4</span>).
        </p>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          placeholder="20261231100020305 9&#10;20261231100020304 4&#10;or: 9 4 3 1 2 4 6 8"
          className="w-full rounded-xl border border-slate-700 bg-[#070B14] px-3.5 py-2.5 text-sm font-period text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
        />

        {msg && <p className="text-xs text-amber-300 mt-2">{msg}</p>}

        <div className="flex items-center justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-300 border border-slate-700 hover:bg-slate-800 cursor-pointer"
          >
            {strings.common.close}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 cursor-pointer"
          >
            {strings.common.importData}
          </button>
        </div>
      </div>
    </div>
  );
}

export function RecentDrawStrip({
  history,
  strings,
}: {
  history: DrawRecord[];
  strings: StudioStrings;
}) {
  const latest = history.slice(0, 14);
  if (latest.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#0D1422] px-4 py-3">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-semibold text-slate-300">{strings.common.latest} 14</span>
        <span className="text-[11px] text-slate-400">← {strings.common.latest}</span>
      </div>
      <div className="flex items-center gap-2 overflow-x-auto pb-1 studio-scroll">
        {latest.map((item, idx) => (
          <div
            key={item.period}
            className={`flex flex-col items-center gap-1 shrink-0 px-1.5 py-1 rounded-lg ${
              idx === 0 ? 'bg-sky-500/12 border border-sky-400/35' : ''
            }`}
          >
            <DigitOrb digit={item.digit} size="sm" />
            <span className="text-[10px] font-period tabular-nums text-slate-400">
              {item.period.slice(-3)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

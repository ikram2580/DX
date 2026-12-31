import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import { StudioStrings } from '../../utils/i18n';
import {
  CustomSignalEntry,
  formatSignalText,
  SIGNAL_TEMPLATES,
  SignalColorChoice,
  SignalDirectionChoice,
  SignalTemplateId,
} from '../../utils/signalHistory';
import {
  MARKET_MAP,
  MarketId,
  MARKETS,
  MarketSnapshot,
  shortPeriod,
} from '../../utils/wingoAnalytics';
import { DigitOrb, localizeColor } from './WinGoVisuals';

export function SignalMakerPage({
  activeMarket,
  snapshots,
  strings,
  onSaveSignal,
  onGoHistory,
}: {
  activeMarket: MarketId;
  snapshots: Record<MarketId, MarketSnapshot>;
  strings: StudioStrings;
  onSaveSignal: (entry: CustomSignalEntry) => void;
  onGoHistory: () => void;
}) {
  const [market, setMarket] = useState<MarketId>(activeMarket);
  const [targetPeriod, setTargetPeriod] = useState<string>(snapshots[activeMarket].currentIssue);
  const [direction, setDirection] = useState<SignalDirectionChoice>('BIG');
  const [color, setColor] = useState<SignalColorChoice>('NONE');
  const [numbers, setNumbers] = useState<number[]>([2, 6]);
  const [stake, setStake] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [templateId, setTemplateId] = useState<SignalTemplateId>('bold_arrow');
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);

  const parsedStake = Math.max(0, Number(stake) || 0);
  const liveIssue = snapshots[market].currentIssue;

  const formattedText = useMemo(
    () =>
      formatSignalText({
        market,
        targetPeriod: targetPeriod.trim() || liveIssue,
        direction,
        color,
        numbers,
        stake: parsedStake,
        note,
        templateId,
      }),
    [market, targetPeriod, liveIssue, direction, color, numbers, parsedStake, note, templateId],
  );

  const toggleNumber = (d: number) => {
    setNumbers((prev) =>
      prev.includes(d) ? prev.filter((n) => n !== d) : [...prev, d].sort((a, b) => a - b),
    );
  };

  const canSave = direction !== 'NONE' || color !== 'NONE' || numbers.length > 0;

  const handleCopyAndSave = async () => {
    if (!canSave) return;
    const periodToSave = targetPeriod.trim() || liveIssue;
    try {
      await navigator.clipboard.writeText(formattedText);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = formattedText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }

    const entry: CustomSignalEntry = {
      id: `sig-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      market,
      targetPeriod: periodToSave,
      direction,
      color,
      numbers: [...numbers],
      stake: parsedStake,
      note: note.trim(),
      templateId,
      formattedText,
      createdAt: Date.now(),
    };
    onSaveSignal(entry);
    setCopiedMsg(strings.common.copiedSaved);
    window.setTimeout(() => setCopiedMsg(null), 3200);
  };

  const handleDownloadCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bg = ctx.createLinearGradient(0, 0, 960, 540);
    bg.addColorStop(0, '#060B18');
    bg.addColorStop(0.5, '#0C1A33');
    bg.addColorStop(1, '#070E1E');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 960, 540);

    ctx.strokeStyle = 'rgba(56,189,248,0.32)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 888, 468);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 22px Outfit, sans-serif';
    ctx.fillText(`VORTEXIQ  ·  WINGO ${MARKET_MAP[market].shortLabel}`, 76, 98);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 52px "JetBrains Mono", monospace';
    ctx.fillText(`PERIOD #${shortPeriod(targetPeriod.trim() || liveIssue, 4)}`, 76, 178);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(targetPeriod.trim() || liveIssue, 76, 214);

    const targets = [
      direction !== 'NONE' ? direction : '',
      color !== 'NONE' ? color : '',
      numbers.length > 0 ? numbers.join('-') : '',
    ]
      .filter(Boolean)
      .join('   ·   ');

    ctx.fillStyle = direction === 'BIG' ? '#fbbf24' : '#38bdf8';
    ctx.font = '800 54px Outfit, sans-serif';
    ctx.fillText(targets || 'CUSTOM', 76, 326);

    if (parsedStake > 0) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 28px Outfit, sans-serif';
      ctx.fillText(`Amount: ${parsedStake}`, 76, 396);
    }
    if (note.trim()) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 24px Outfit, sans-serif';
      ctx.fillText(note.trim().slice(0, 48), 76, 446);
    }

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `vortexiq-${market.toLowerCase()}-${shortPeriod(targetPeriod.trim() || liveIssue, 5)}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const resetForm = () => {
    setTargetPeriod(liveIssue);
    setDirection('BIG');
    setColor('NONE');
    setNumbers([2, 6]);
    setStake('');
    setNote('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-50">
            {strings.maker.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {strings.maker.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onGoHistory}
          className="px-3.5 py-2 rounded-lg border border-slate-700 hover:border-sky-400/60 bg-[#0D1422] text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap self-start"
        >
          {strings.maker.viewHistory}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Form Builder */}
        <div className="xl:col-span-7 rounded-2xl border border-slate-800/90 bg-[#0D1422] p-4 sm:p-5 space-y-5">
          {/* Market Select */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              {strings.maker.selectMarket}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MARKETS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMarket(m.id);
                    setTargetPeriod(snapshots[m.id].currentIssue);
                  }}
                  className={`py-2.5 px-3 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    market === m.id
                      ? 'bg-sky-400 border-sky-300 text-slate-950'
                      : 'bg-[#070B14] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {m.shortLabel} · {strings.markets[m.id]}
                </button>
              ))}
            </div>
          </div>

          {/* Target Period */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-300">
                {strings.maker.targetPeriod}
              </label>
              <button
                type="button"
                onClick={() => setTargetPeriod(liveIssue)}
                className="text-xs font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
              >
                {strings.maker.fillLivePeriod} (#{shortPeriod(liveIssue, 4)})
              </button>
            </div>
            <input
              value={targetPeriod}
              onChange={(e) => setTargetPeriod(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder={liveIssue}
              className="w-full rounded-lg border border-slate-700/80 bg-[#070B14] px-3.5 py-2.5 font-period tabular-nums text-sm text-slate-100 focus:outline-none focus:border-sky-400"
            />
          </div>

          {/* Direction & Color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                {strings.maker.direction}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'BIG' as const, label: strings.common.big, cls: 'bg-amber-400 text-slate-950 border-amber-300' },
                  { id: 'SMALL' as const, label: strings.common.small, cls: 'bg-sky-400 text-slate-950 border-sky-300' },
                  { id: 'NONE' as const, label: strings.common.none, cls: 'bg-slate-700 text-white border-slate-500' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDirection(opt.id)}
                    className={`py-2 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                      direction === opt.id
                        ? opt.cls
                        : 'bg-[#070B14] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                {strings.maker.colorOpt}
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'RED' as const, label: strings.common.red, cls: 'bg-rose-500 text-white border-rose-400' },
                  { id: 'GREEN' as const, label: strings.common.green, cls: 'bg-emerald-500 text-slate-950 border-emerald-400' },
                  { id: 'VIOLET' as const, label: strings.common.violet, cls: 'bg-violet-500 text-white border-violet-400' },
                  { id: 'NONE' as const, label: strings.common.none, cls: 'bg-slate-700 text-white border-slate-500' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setColor(opt.id)}
                    className={`py-2 rounded-lg border text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                      color === opt.id
                        ? opt.cls
                        : 'bg-[#070B14] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Numbers Multi-Select */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                {strings.maker.numbersOpt}
              </label>
              {numbers.length > 0 && (
                <button
                  type="button"
                  onClick={() => setNumbers([])}
                  className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {strings.maker.clearNums}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                const selected = numbers.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleNumber(d)}
                    className={`p-1 rounded-full cursor-pointer transition-transform ${
                      selected
                        ? 'ring-2 ring-sky-400 ring-offset-2 ring-offset-[#0D1422] scale-110'
                        : 'opacity-55 hover:opacity-100'
                    }`}
                  >
                    <DigitOrb digit={d} size="sm" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stake & Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                {strings.maker.stakeLabel}
              </label>
              <input
                type="number"
                min="0"
                value={stake}
                onChange={(e) => setStake(e.target.value)}
                placeholder="100"
                className="w-full rounded-lg border border-slate-700/80 bg-[#070B14] px-3.5 py-2 font-period text-sm text-slate-100 focus:outline-none focus:border-sky-400"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                {strings.maker.noteLabel}
              </label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Level 1"
                className="w-full rounded-lg border border-slate-700/80 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          {/* Stylish Bold Unicode Format Picker */}
          <div className="space-y-2 pt-2 border-t border-slate-800/70">
            <label className="text-xs font-semibold text-slate-300 block">
              {strings.maker.styleLabel}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SIGNAL_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplateId(tpl.id)}
                  className={`text-left rounded-lg border px-3 py-2.5 cursor-pointer transition-colors ${
                    templateId === tpl.id
                      ? 'bg-sky-500/15 border-sky-400/70 text-sky-100'
                      : 'bg-[#070B14] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="text-xs font-bold">{tpl.name}</div>
                  <div className="text-[12px] text-slate-300 mt-1 truncate">{tpl.sample}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Live Preview Card & Copy */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl border border-sky-500/35 bg-[linear-gradient(145deg,#0C172B_0%,#070D1A_60%,#0A1526_100%)] p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-display font-bold tracking-wider text-sky-300">
                {strings.brand} · {MARKET_MAP[market].shortLabel}
              </span>
              <span className="font-period tabular-nums">
                #{shortPeriod(targetPeriod.trim() || liveIssue, 4)}
              </span>
            </div>

            <div className="py-3 border-y border-slate-800/80 space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                {direction !== 'NONE' && (
                  <span
                    className={`text-2xl font-display font-extrabold ${
                      direction === 'BIG' ? 'text-amber-300' : 'text-sky-300'
                    }`}
                  >
                    {direction === 'BIG' ? strings.common.big : strings.common.small}
                  </span>
                )}
                {color !== 'NONE' && (
                  <span
                    className={`text-lg font-bold ${
                      color === 'RED'
                        ? 'text-rose-400'
                        : color === 'GREEN'
                          ? 'text-emerald-400'
                          : 'text-violet-400'
                    }`}
                  >
                    {localizeColor(color, strings)}
                  </span>
                )}
              </div>
              {numbers.length > 0 && (
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  {numbers.map((d) => (
                    <DigitOrb key={d} digit={d} size="sm" />
                  ))}
                </div>
              )}
              {!canSave && (
                <p className="text-xs text-amber-300">{strings.maker.pickAtLeastOne}</p>
              )}
            </div>

            <pre className="rounded-xl bg-[#050912] border border-slate-800/80 p-3.5 text-sm font-medium text-slate-100 whitespace-pre-wrap leading-relaxed overflow-x-auto select-all">
              {formattedText}
            </pre>

            {copiedMsg && (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                <Check className="w-4 h-4 shrink-0" />
                {copiedMsg}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => void handleCopyAndSave()}
                disabled={!canSave}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:opacity-45 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors"
              >
                <Copy className="w-4 h-4" />
                {strings.maker.copyAndSave}
              </button>
              <button
                type="button"
                onClick={handleDownloadCard}
                disabled={!canSave}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-700 hover:border-slate-500 disabled:opacity-45 text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors"
              >
                <Download className="w-4 h-4" />
                {strings.maker.downloadPng}
              </button>
              <button
                type="button"
                onClick={resetForm}
                aria-label={strings.common.reset}
                className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-400 px-1 leading-relaxed">
            {strings.maker.tip}
          </p>
        </div>
      </div>
    </div>
  );
}

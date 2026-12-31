import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Send } from 'lucide-react';
import analyticsHeroBanner from '../../assets/images/analytics_hero_banner_1798730148853.jpg';
import chatbotEmblem from '../../assets/images/chatbot_emblem_1798730150083.jpg';
import { StudioStrings } from '../../utils/i18n';
import {
  analyzeSequencePattern,
  analyzeSinglePattern,
  DrawRecord,
  getPredictionHint,
  getWinGoColorSimple,
  getWinGoSize,
  MARKET_MAP,
  MarketId,
  parseChatbotQuery,
  shortPeriod,
} from '../../utils/wingoAnalytics';
import { DigitOrb, localizeColor, localizeSize, RecentDrawStrip } from './WinGoVisuals';

export type StudioPageId =
  | 'dashboard'
  | 'chatbot'
  | 'single'
  | 'pair'
  | 'triple'
  | 'maker'
  | 'history'
  | 'browser';

interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text?: string;
  intent?: ReturnType<typeof parseChatbotQuery>;
  createdAt: number;
}

export function ChatbotPage({
  market,
  history,
  strings,
  onNavigate,
  onJumpSingle,
  onJumpPair,
  onJumpTriple,
}: {
  market: MarketId;
  history: DrawRecord[];
  strings: StudioStrings;
  onNavigate: (page: StudioPageId) => void;
  onJumpSingle: (digit: number, win: 50 | 100) => void;
  onJumpPair: (a: number, b: number, win: 50 | 100) => void;
  onJumpTriple: (a: number, b: number, c: number, win: 50 | 100) => void;
}) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const endRef = useRef<HTMLDivElement | null>(null);
  const meta = MARKET_MAP[market];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length]);

  const sendQuery = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const intent = parseChatbotQuery(trimmed, history);
    const now = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `u-${now}`, role: 'user', text: trimmed, createdAt: now },
      { id: `b-${now + 1}`, role: 'bot', intent, createdAt: now + 1 },
    ]);
    setInput('');
  };

  const quickPrompts = [
    { label: strings.chatbot.pLastSingle, query: 'last number' },
    { label: strings.chatbot.pLastPair, query: 'last pair' },
    { label: strings.chatbot.pLastTriple, query: 'triple' },
    { label: strings.chatbot.pSummary, query: 'summary' },
  ];

  const renderBotCard = (msg: ChatMessage) => {
    if (!msg.intent) {
      return <p className="text-sm text-slate-200 leading-relaxed">{msg.text}</p>;
    }

    if (history.length === 0) {
      return (
        <p className="text-sm text-slate-300">
          {strings.markets[market]} — {strings.common.noData}
        </p>
      );
    }

    if (msg.intent.kind === 'single') {
      const r50 = analyzeSinglePattern(history, msg.intent.digit, 50);
      const r100 = analyzeSinglePattern(history, msg.intent.digit, 100);
      const h50 = getPredictionHint(r50.afterFreq);
      const h100 = getPredictionHint(r100.afterFreq);
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <DigitOrb digit={msg.intent.digit} size="md" />
              <div>
                <h4 className="text-sm font-bold text-slate-100">
                  {strings.nav.single} #{msg.intent.digit} · {strings.markets[market]}
                </h4>
                <p className="text-xs text-slate-400">
                  50: {r50.occurrences.length} · 100: {r100.occurrences.length} {strings.common.times}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onJumpSingle(msg.intent!.kind === 'single' ? msg.intent!.digit : 0, 50)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer whitespace-nowrap"
            >
              {strings.chatbot.viewDetails} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
            {[
              { label: strings.common.last50, res: r50, hint: h50, win: 50 as const },
              { label: strings.common.last100, res: r100, hint: h100, win: 100 as const },
            ].map((b) => (
              <div key={b.win} className="rounded-lg bg-[#070B14] border border-slate-800/70 p-3">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-semibold text-slate-300">{b.label}</span>
                  <span className="text-xs font-period text-sky-300 tabular-nums">
                    {b.res.occurrences.length} / {b.res.analyzedCount}
                  </span>
                </div>
                {b.hint.nextSize ? (
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {strings.common.after}: <strong className="text-amber-300">{localizeSize(b.hint.nextSize, strings)}</strong> ({b.hint.nextSizeRate}%) ·{' '}
                    <strong className={b.hint.nextColor === 'RED' ? 'text-rose-300' : 'text-emerald-300'}>
                      {localizeColor(b.hint.nextColor!, strings)}
                    </strong>{' '}
                    ({b.hint.nextColorRate}%)
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">{strings.common.noData}</p>
                )}
                {b.hint.topDigits.length > 0 && (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[11px] text-slate-400">{strings.common.after}:</span>
                    {b.hint.topDigits.map((td) => (
                      <span key={td.digit} className="inline-flex items-center gap-1 text-[11px] text-slate-200 tabular-nums">
                        <DigitOrb digit={td.digit} size="xs" /> ×{td.count}
                      </span>
                    ))}
                  </div>
                )}
                {b.res.occurrences.length > 0 && (
                  <p className="text-[11px] text-slate-400 mt-2 font-period tabular-nums">
                    {strings.common.period}: {b.res.occurrences.slice(0, 4).map((o) => shortPeriod(o.period, 4)).join(', ')}
                    {b.res.occurrences.length > 4 ? '...' : ''}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (msg.intent.kind === 'pair') {
      const { a, b } = msg.intent;
      const r50 = analyzeSequencePattern(history, [a, b], 50);
      const r100 = analyzeSequencePattern(history, [a, b], 100);
      const h100 = getPredictionHint(r100.afterFreq);
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <DigitOrb digit={a} size="sm" />
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              <DigitOrb digit={b} size="sm" />
              <div className="ml-1">
                <h4 className="text-sm font-bold text-slate-100">
                  {strings.nav.pair} ({a} → {b})
                </h4>
                <p className="text-xs text-slate-400">
                  50: {r50.occurrences.length} · 100: {r100.occurrences.length} {strings.common.matches}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onJumpPair(a, b, 50)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer whitespace-nowrap"
            >
              {strings.chatbot.viewDetails} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {r100.occurrences.length > 0 ? (
            <div className="rounded-lg bg-[#070B14] border border-slate-800/70 p-3 text-xs text-slate-300 space-y-1.5">
              <p>
                {strings.common.last100} {strings.common.after}:{' '}
                {h100.nextSize ? (
                  <>
                    <strong className="text-amber-300">{localizeSize(h100.nextSize, strings)}</strong> ({h100.nextSizeRate}%) ·{' '}
                    <strong className={h100.nextColor === 'RED' ? 'text-rose-300' : 'text-emerald-300'}>
                      {localizeColor(h100.nextColor!, strings)}
                    </strong>{' '}
                    ({h100.nextColorRate}%)
                  </>
                ) : (
                  strings.common.pending
                )}
              </p>
              <p className="font-period text-[11px] text-slate-400">
                {strings.sequence.periodRange}:{' '}
                {r100.occurrences
                  .slice(0, 3)
                  .map((o) => `${shortPeriod(o.sequence[0].period, 4)}→${shortPeriod(o.sequence[1].period, 4)}`)
                  .join(' · ')}
              </p>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              {strings.sequence.noMatch} ({r100.analyzedCount} {strings.common.periods})
            </p>
          )}
        </div>
      );
    }

    if (msg.intent.kind === 'triple') {
      const { a, b, c } = msg.intent;
      const r50 = analyzeSequencePattern(history, [a, b, c], 50);
      const r100 = analyzeSequencePattern(history, [a, b, c], 100);
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5">
              <DigitOrb digit={a} size="sm" />
              <ArrowRight className="w-3 h-3 text-slate-500" />
              <DigitOrb digit={b} size="sm" />
              <ArrowRight className="w-3 h-3 text-slate-500" />
              <DigitOrb digit={c} size="sm" />
              <div className="ml-1.5">
                <h4 className="text-sm font-bold text-slate-100">
                  {strings.nav.triple} ({a} → {b} → {c})
                </h4>
                <p className="text-xs text-slate-400">
                  50: {r50.occurrences.length} · 100: {r100.occurrences.length} {strings.common.matches}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onJumpTriple(a, b, c, 100)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer whitespace-nowrap"
            >
              {strings.chatbot.viewDetails} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {r100.occurrences.length > 0 ? (
            <div className="rounded-lg bg-[#070B14] border border-slate-800/70 p-3 text-xs text-slate-300 space-y-1">
              {r100.occurrences.slice(0, 3).map((o, idx) => (
                <div key={idx} className="flex flex-wrap items-center gap-2 font-period tabular-nums">
                  <span className="text-slate-400">
                    #{shortPeriod(o.sequence[0].period, 4)}–{shortPeriod(o.sequence[2].period, 4)}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span>{strings.common.before}: {o.before ? o.before.digit : '—'}</span>
                  <span className="text-slate-500">·</span>
                  <span>{strings.common.after}: {o.after ? o.after.digit : strings.common.pending}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              {strings.sequence.noMatch} ({r100.analyzedCount} {strings.common.periods})
            </p>
          )}
        </div>
      );
    }

    // Market Summary (50 & 100)
    const s50 = history.slice(0, 50);
    const big50 = s50.filter((d) => getWinGoSize(d.digit) === 'BIG').length;
    const red50 = s50.filter((d) => getWinGoColorSimple(d.digit) === 'RED').length;
    const counts = new Array(10).fill(0);
    history.slice(0, 100).forEach((d) => {
      counts[d.digit]++;
    });
    const ranked = counts.map((count, digit) => ({ digit, count })).sort((a, b) => b.count - a.count);
    const hot = ranked.slice(0, 3);
    const cold = ranked.slice(-3).reverse();

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h4 className="text-sm font-bold text-slate-100">
            {strings.markets[market]} · {strings.chatbot.pSummary}
          </h4>
          <span className="text-xs font-period text-slate-400 tabular-nums">
            {strings.common.total}: {history.length} {strings.common.periods}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg bg-[#070B14] border border-slate-800/70 p-3">
            <div className="text-slate-400 mb-1">{strings.common.last50}</div>
            <div className="text-sm font-bold tabular-nums">
              <span className="text-amber-300">{strings.common.big} {big50}</span>
              <span className="text-slate-600 mx-2">/</span>
              <span className="text-sky-300">{strings.common.small} {s50.length - big50}</span>
            </div>
          </div>
          <div className="rounded-lg bg-[#070B14] border border-slate-800/70 p-3">
            <div className="text-slate-400 mb-1">{strings.common.last50}</div>
            <div className="text-sm font-bold tabular-nums">
              <span className="text-rose-300">{strings.common.red} {red50}</span>
              <span className="text-slate-600 mx-2">/</span>
              <span className="text-emerald-300">{strings.common.green} {s50.length - red50}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800/70">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">{strings.dashboard.hotDigits}:</span>
            {hot.map((h) => (
              <span key={h.digit} className="inline-flex items-center gap-1 text-xs text-slate-200 tabular-nums">
                <DigitOrb digit={h.digit} size="xs" /> ×{h.count}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">{strings.dashboard.coldDigits}:</span>
            {cold.map((c) => (
              <span key={c.digit} className="inline-flex items-center gap-1 text-xs text-slate-200 tabular-nums">
                <DigitOrb digit={c.digit} size="xs" /> ×{c.count}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800/90 min-h-[148px] flex items-end p-4 sm:p-6">
        <img
          src={analyticsHeroBanner}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070B14] via-[#070B14]/84 to-[#070B14]/45" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 w-full">
          <div className="flex items-center gap-3.5">
            <img
              src={chatbotEmblem}
              alt="VORTEXIQ analyzer"
              referrerPolicy="no-referrer"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border border-slate-700/80 object-cover shrink-0"
            />
            <div>
              <h1 className="text-lg sm:text-2xl font-bold text-slate-50 leading-tight">
                {strings.chatbot.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {strings.markets[market]} · {history.length} {strings.common.periods}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('maker')}
            className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap self-start sm:self-auto transition-colors"
          >
            {strings.nav.maker}
          </button>
        </div>
      </div>

      <RecentDrawStrip history={history} strings={strings} />

      {/* Quick Shortcut Navigation */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { id: 'single' as StudioPageId, title: strings.nav.single, sub: `${strings.common.last50} / ${strings.common.last100}` },
          { id: 'pair' as StudioPageId, title: strings.nav.pair, sub: '2 Digits · Exact' },
          { id: 'triple' as StudioPageId, title: strings.nav.triple, sub: '3 Digits · Exact' },
          { id: 'history' as StudioPageId, title: strings.nav.history, sub: 'WIN / LOSS / P/L' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className="text-left rounded-xl border border-slate-800/90 bg-[#0D1422] hover:bg-[#131C2E] hover:border-slate-700 p-3.5 sm:p-4 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-slate-100 truncate">{item.title}</span>
              <ArrowRight className="w-4 h-4 text-sky-400 shrink-0" />
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-1">{item.sub}</p>
          </button>
        ))}
      </div>

      {/* Chatbot */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0D1422] flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-200">
            {strings.chatbot.askHeading} ({meta.shortLabel})
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp.label}
                type="button"
                onClick={() => sendQuery(qp.query)}
                className="px-2.5 py-1 rounded-md bg-slate-800/70 hover:bg-slate-700 text-[11px] font-medium text-slate-200 cursor-pointer whitespace-nowrap transition-colors"
              >
                {qp.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 space-y-4 max-h-[420px] overflow-y-auto studio-scroll">
          <div className="flex justify-start">
            <div className="max-w-[92%] sm:max-w-[82%] rounded-xl px-4 py-3 bg-[#111A2B] border border-slate-800/90 text-slate-200 text-sm leading-relaxed">
              {strings.chatbot.welcome}
            </div>
          </div>

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[95%] sm:max-w-[82%] rounded-xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-sky-500/20 border border-sky-400/35 text-sky-50 text-sm'
                    : 'bg-[#111A2B] border border-slate-800/90 text-slate-100 w-full sm:w-auto sm:min-w-[380px]'
                }`}
              >
                {msg.role === 'user' ? msg.text : renderBotCard(msg)}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuery(input);
          }}
          className="p-3 border-t border-slate-800/80 bg-[#090F1B] flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={strings.chatbot.placeholder}
            className="flex-1 min-w-0 rounded-lg border border-slate-700/80 bg-[#0D1422] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{strings.common.analyze}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

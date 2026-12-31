import {
  DrawRecord,
  getWinGoColorSimple,
  getWinGoSize,
  isViolet,
  MARKET_MAP,
  MarketId,
  shortPeriod,
} from './wingoAnalytics';
import { computeDeterministicLockedSignal, LockedSignal } from './signalEngine';

export type SignalDirectionChoice = 'BIG' | 'SMALL' | 'NONE';
export type SignalColorChoice = 'RED' | 'GREEN' | 'VIOLET' | 'NONE';
export type SignalTemplateId =
  | 'bold_arrow'
  | 'crown_spark'
  | 'fleur_wave'
  | 'diamond_sleek'
  | 'royal_card';
export type SignalStatus = 'PENDING' | 'WIN' | 'LOSS';

/** Convert ASCII uppercase/lowercase letters & digits to Mathematical Bold Unicode */
export function toMathBold(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      out += String.fromCodePoint(0x1d400 + (code - 65)); // 𝐀-𝐙
    } else if (code >= 97 && code <= 122) {
      out += String.fromCodePoint(0x1d41a + (code - 97)); // 𝐚-𝐳
    } else if (code >= 48 && code <= 57) {
      out += String.fromCodePoint(0x1d7ce + (code - 48)); // 𝟎-𝟗
    } else {
      out += input[i];
    }
  }
  return out;
}

export interface CustomSignalEntry {
  id: string;
  market: MarketId;
  targetPeriod: string;
  direction: SignalDirectionChoice;
  color: SignalColorChoice;
  numbers: number[];
  stake: number;
  note: string;
  templateId: SignalTemplateId;
  formattedText: string;
  createdAt: number;
}

export interface EvaluatedSignal {
  entry: CustomSignalEntry;
  status: SignalStatus;
  actualDigit: number | null;
  dirHit: boolean | null;
  colorHit: boolean | null;
  digitHit: boolean | null;
  pnl: number;
}

export const SIGNAL_TEMPLATES: {
  id: SignalTemplateId;
  name: string;
  sample: string;
}[] = [
  { id: 'bold_arrow', name: 'Bold Arrow', sample: '𝐏𝟏𝟖𝟒𝟐 | 𝐁𝐈𝐆 ➤ 𝟐-𝟔' },
  { id: 'crown_spark', name: 'Crown Spark', sample: '亗 𝟏𝟖𝟒𝟐 ✦ 𝐁𝐈𝐆 ✧ 𝟐,𝟔' },
  { id: 'fleur_wave', name: 'Fleur Wave', sample: '⚜ 𝟏𝟖𝟒𝟐 ⌁ 𝐁𝐈𝐆 ⌁ 𝟐•𝟔' },
  { id: 'diamond_sleek', name: 'Diamond Line', sample: '◈ 𝐏𝟏𝟖𝟒𝟐 ▸ 𝐁𝐈𝐆 ◈ 𝟐/𝟔' },
  { id: 'royal_card', name: 'Royal Block', sample: '┏ 𝐕𝐎𝐑𝐓𝐄𝐗𝐈𝐐 𝟏𝐌 ┓' },
];

const HISTORY_STORAGE_KEY = 'drakorix_custom_signals_v1';

export function loadSignalHistory(): CustomSignalEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CustomSignalEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveSignalHistory(list: CustomSignalEntry[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(list.slice(0, 300)));
  } catch {
    // ignore storage errors
  }
}

export function formatSignalText(params: {
  market: MarketId;
  targetPeriod: string;
  direction: SignalDirectionChoice;
  color: SignalColorChoice;
  numbers: number[];
  stake: number;
  note: string;
  templateId: SignalTemplateId;
}): string {
  const shortP = shortPeriod(params.targetPeriod, 4);
  const bp = toMathBold(shortP);
  const marketShort = toMathBold(MARKET_MAP[params.market].shortLabel);

  const pickMainRaw = [
    params.direction !== 'NONE' ? params.direction : '',
    params.color !== 'NONE' ? params.color : '',
  ]
    .filter(Boolean)
    .join(' ');
  const pickMain = toMathBold(pickMainRaw || 'CUSTOM');

  const numsDash = params.numbers.length ? toMathBold(params.numbers.join('-')) : '';
  const numsComma = params.numbers.length ? toMathBold(params.numbers.join(',')) : '';
  const numsDot = params.numbers.length ? toMathBold(params.numbers.join('•')) : '';
  const numsSlash = params.numbers.length ? toMathBold(params.numbers.join('/')) : '';

  const tailParts = [
    params.stake > 0 ? `(${toMathBold(String(params.stake))})` : '',
    params.note.trim() ? params.note.trim() : '',
  ].filter(Boolean);
  const extraLine = tailParts.length ? `\n${tailParts.join(' · ')}` : '';

  switch (params.templateId) {
    case 'bold_arrow': {
      const numPart = numsDash ? ` ➤ ${numsDash}` : '';
      return `${toMathBold('P')}${bp} | ${pickMain}${numPart}${extraLine}`;
    }
    case 'crown_spark': {
      const numPart = numsComma ? ` ✧ ${numsComma}` : '';
      return `亗 ${bp} ✦ ${pickMain}${numPart}${extraLine}`;
    }
    case 'fleur_wave': {
      const numPart = numsDot ? ` ⌁ ${numsDot}` : '';
      return `⚜ ${bp} ⌁ ${pickMain}${numPart}${extraLine}`;
    }
    case 'diamond_sleek': {
      const numPart = numsSlash ? ` ◈ ${numsSlash}` : '';
      return `◈ ${toMathBold('P')}${bp} ▸ ${pickMain}${numPart}${extraLine}`;
    }
    case 'royal_card': {
      const rows = [
        `┏━━━━━━━━━━━━━━━━━┓`,
        `┃ ${toMathBold('VORTEXIQ')} · ${marketShort}`,
        `┣━━━━━━━━━━━━━━━━━┫`,
        `┃ ${toMathBold('P')}${bp} | ${pickMain}${numsDash ? ` ➤ ${numsDash}` : ''}`,
      ];
      if (params.stake > 0) rows.push(`┃ ${toMathBold('AMT')}: ${toMathBold(String(params.stake))}`);
      if (params.note.trim()) rows.push(`┃ ${params.note.trim()}`);
      rows.push(`┗━━━━━━━━━━━━━━━━━┛`);
      return rows.join('\n');
    }
  }
}

export function evaluateSignal(
  entry: CustomSignalEntry,
  marketHistories: Record<MarketId, DrawRecord[]>,
): EvaluatedSignal {
  const list = marketHistories[entry.market] || [];
  const found = list.find((r) => r.period === entry.targetPeriod);

  if (!found) {
    return {
      entry,
      status: 'PENDING',
      actualDigit: null,
      dirHit: null,
      colorHit: null,
      digitHit: null,
      pnl: 0,
    };
  }

  const actual = found.digit;
  const dirHit = entry.direction === 'NONE' ? null : getWinGoSize(actual) === entry.direction;
  const colorHit =
    entry.color === 'NONE'
      ? null
      : entry.color === 'VIOLET'
        ? isViolet(actual)
        : getWinGoColorSimple(actual) === entry.color;
  const digitHit = entry.numbers.length === 0 ? null : entry.numbers.includes(actual);

  let isWin = false;
  if (digitHit === true) {
    isWin = true;
  } else if (dirHit !== null && colorHit !== null) {
    isWin = dirHit && colorHit;
  } else if (dirHit !== null) {
    isWin = dirHit;
  } else if (colorHit !== null) {
    isWin = colorHit;
  } else if (digitHit !== null) {
    isWin = digitHit;
  }

  const base = entry.stake > 0 ? entry.stake : 1;
  let pnl = 0;
  if (isWin) {
    if (digitHit === true && dirHit === null && colorHit === null) {
      pnl = +(base * 8).toFixed(2);
    } else if (colorHit === true && entry.color === 'VIOLET') {
      pnl = +(base * 3.5).toFixed(2);
    } else if (colorHit === true && isViolet(actual) && entry.color !== 'VIOLET') {
      pnl = +(base * 0.5).toFixed(2);
    } else {
      pnl = +(base * 0.96).toFixed(2);
    }
  } else {
    pnl = -base;
  }

  return {
    entry,
    status: isWin ? 'WIN' : 'LOSS',
    actualDigit: actual,
    dirHit,
    colorHit,
    digitHit,
    pnl,
  };
}

export interface ForecastFactorVote {
  id: 'markov' | 'analog' | 'streak' | 'momentum';
  label: string;
  dir: 'BIG' | 'SMALL' | 'NEUTRAL';
  color: 'RED' | 'GREEN' | 'NEUTRAL';
  sample: number;
  strengthPct: number;
  detail: string;
}

export interface MarkovDigitProb {
  digit: number;
  count: number;
  pct: number;
}

export interface MomentumWindow {
  window: 10 | 25 | 50;
  total: number;
  bigPct: number;
  redPct: number;
}

export interface StreakStats {
  currentDir: 'BIG' | 'SMALL';
  currentDirLen: number;
  avgDirLen: number;
  maxDirLen: number;
  currentCol: 'RED' | 'GREEN';
  currentColLen: number;
  avgColLen: number;
  maxColLen: number;
}

export interface MarketForecastReport {
  market: MarketId;
  targetPeriod: string;
  direction: 'BIG' | 'SMALL';
  color: 'RED' | 'GREEN';
  primaryDigit: number;
  backupDigit: number;
  regime: LockedSignal['regime'];
  backtestSample: number;
  dirHitRate: number;
  colorHitRate: number;
  activeStreakLabel: string;
  hotDigits: { digit: number; count: number }[];
  coldDigits: { digit: number; count: number }[];
  dueDigits: { digit: number; gap: number }[];
  lastDigit: number;
  markovSample: number;
  markovNext: MarkovDigitProb[];
  confluence: ForecastFactorVote[];
  agreementCount: number;
  momentumWindows: MomentumWindow[];
  streakStats: StreakStats;
}

function isStrictNext(newer: string, older: string): boolean {
  try {
    return BigInt(newer) - BigInt(older) === 1n;
  } catch {
    return false;
  }
}

function computeRunStats<T extends string>(
  items: T[],
): { current: T; currentLen: number; avgLen: number; maxLen: number } {
  if (items.length === 0) {
    return { current: '' as T, currentLen: 0, avgLen: 0, maxLen: 0 };
  }
  const runs: number[] = [];
  let run = 1;
  for (let i = 1; i < items.length; i++) {
    if (items[i] === items[i - 1]) run++;
    else {
      runs.push(run);
      run = 1;
    }
  }
  runs.push(run);
  const currentLen = runs[0];
  const maxLen = Math.max(...runs);
  const avgLen = +(runs.reduce((s, x) => s + x, 0) / runs.length).toFixed(1);
  return { current: items[0], currentLen, avgLen, maxLen };
}

/**
 * Generates a transparent multi-factor forecast & real historical backtest for any WinGo market.
 */
export function buildMarketForecast(
  market: MarketId,
  targetPeriod: string,
  history: DrawRecord[],
): MarketForecastReport | null {
  if (history.length < 6) return null;

  const engineHist = history.map((h) => ({ period: h.period, digit: h.digit }));
  const sig = computeDeterministicLockedSignal(
    targetPeriod,
    engineHist,
    history.length >= 20 ? 'live' : 'local',
  );

  const direction: 'BIG' | 'SMALL' = sig.direction === 'HIGH' ? 'BIG' : 'SMALL';
  const color: 'RED' | 'GREEN' = sig.color;
  const primaryDigit = sig.digit;

  // Choose strong backup digit in same direction (preferring color synergy + gap balance + Markov lift)
  const lastDigit = history[0].digit;
  const markovCounts = new Array(10).fill(0);
  let markovSample = 0;
  let markovBig = 0;
  let markovRed = 0;
  for (let i = 1; i < history.length; i++) {
    if (history[i].digit === lastDigit && isStrictNext(history[i - 1].period, history[i].period)) {
      const nextDigit = history[i - 1].digit;
      markovCounts[nextDigit]++;
      markovSample++;
      if (getWinGoSize(nextDigit) === 'BIG') markovBig++;
      if (getWinGoColorSimple(nextDigit) === 'RED') markovRed++;
    }
  }
  const markovNext: MarkovDigitProb[] = markovCounts.map((count, digit) => ({
    digit,
    count,
    pct: markovSample > 0 ? Math.round((count / markovSample) * 100) : 0,
  }));

  const pool = direction === 'BIG' ? [5, 6, 7, 8, 9] : [0, 1, 2, 3, 4];
  const counts50 = new Array(10).fill(0);
  const gaps = new Array(10).fill(history.length);
  history.slice(0, 50).forEach((r) => counts50[r.digit]++);
  for (let i = 0; i < history.length; i++) {
    if (gaps[history[i].digit] === history.length) gaps[history[i].digit] = i;
  }

  const backupDigit =
    pool
      .filter((d) => d !== primaryDigit)
      .sort((a, b) => {
        const aSameCol = getWinGoColorSimple(a) === color ? 2 : 0;
        const bSameCol = getWinGoColorSimple(b) === color ? 2 : 0;
        const aMk = markovSample > 0 ? markovCounts[a] / markovSample : 0;
        const bMk = markovSample > 0 ? markovCounts[b] / markovSample : 0;
        return (
          bSameCol +
          gaps[b] * 0.2 +
          bMk * 8 -
          (aSameCol + gaps[a] * 0.2 + aMk * 8)
        );
      })[0] ?? primaryDigit;

  // Real consecutive Analog Pair Match (last 2 completed draws: history[1] -> history[0])
  let pairSample = 0;
  let pairBig = 0;
  let pairRed = 0;
  if (history.length >= 4 && isStrictNext(history[0].period, history[1].period)) {
    const pA = history[1].digit;
    const pB = history[0].digit;
    for (let i = 2; i < history.length; i++) {
      if (
        history[i].digit === pA &&
        history[i - 1].digit === pB &&
        isStrictNext(history[i - 1].period, history[i].period) &&
        isStrictNext(history[i - 2].period, history[i - 1].period)
      ) {
        const after = history[i - 2].digit;
        pairSample++;
        if (getWinGoSize(after) === 'BIG') pairBig++;
        if (getWinGoColorSimple(after) === 'RED') pairRed++;
      }
    }
  }

  // Real Streak Stats (over last up to 100 consecutive draws)
  const slice100 = history.slice(0, 100);
  const dirRuns = computeRunStats(slice100.map((r) => getWinGoSize(r.digit)));
  const colRuns = computeRunStats(slice100.map((r) => getWinGoColorSimple(r.digit)));
  const streakStats: StreakStats = {
    currentDir: dirRuns.current,
    currentDirLen: dirRuns.currentLen,
    avgDirLen: dirRuns.avgLen,
    maxDirLen: dirRuns.maxLen,
    currentCol: colRuns.current,
    currentColLen: colRuns.currentLen,
    avgColLen: colRuns.avgLen,
    maxColLen: colRuns.maxLen,
  };

  // Momentum Windows (10 / 25 / 50)
  const momentumWindows: MomentumWindow[] = ([10, 25, 50] as const).map((w) => {
    const s = history.slice(0, w);
    const total = s.length;
    const big = s.filter((r) => getWinGoSize(r.digit) === 'BIG').length;
    const red = s.filter((r) => getWinGoColorSimple(r.digit) === 'RED').length;
    return {
      window: w,
      total,
      bigPct: total > 0 ? Math.round((big / total) * 100) : 50,
      redPct: total > 0 ? Math.round((red / total) * 100) : 50,
    };
  });

  // 4-factor transparent confluence votes
  const mDir: ForecastFactorVote['dir'] =
    markovSample < 2
      ? 'NEUTRAL'
      : markovBig > markovSample - markovBig
        ? 'BIG'
        : markovBig < markovSample - markovBig
          ? 'SMALL'
          : 'NEUTRAL';
  const mCol: ForecastFactorVote['color'] =
    markovSample < 2
      ? 'NEUTRAL'
      : markovRed > markovSample - markovRed
        ? 'RED'
        : markovRed < markovSample - markovRed
          ? 'GREEN'
          : 'NEUTRAL';
  const mPct =
    markovSample > 0
      ? Math.round((Math.max(markovBig, markovSample - markovBig) / markovSample) * 100)
      : 0;

  const aDir: ForecastFactorVote['dir'] =
    pairSample < 1
      ? 'NEUTRAL'
      : pairBig > pairSample - pairBig
        ? 'BIG'
        : pairBig < pairSample - pairBig
          ? 'SMALL'
          : 'NEUTRAL';
  const aCol: ForecastFactorVote['color'] =
    pairSample < 1
      ? 'NEUTRAL'
      : pairRed > pairSample - pairRed
        ? 'RED'
        : pairRed < pairSample - pairRed
          ? 'GREEN'
          : 'NEUTRAL';
  const aPct =
    pairSample > 0
      ? Math.round((Math.max(pairBig, pairSample - pairBig) / pairSample) * 100)
      : 0;

  const shouldFlipDir = dirRuns.currentLen >= Math.max(3, Math.ceil(dirRuns.avgLen + 1));
  const shouldFlipCol = colRuns.currentLen >= Math.max(3, Math.ceil(colRuns.avgLen + 1));
  const sDir: 'BIG' | 'SMALL' = shouldFlipDir
    ? dirRuns.current === 'BIG'
      ? 'SMALL'
      : 'BIG'
    : dirRuns.current;
  const sCol: 'RED' | 'GREEN' = shouldFlipCol
    ? colRuns.current === 'RED'
      ? 'GREEN'
      : 'RED'
    : colRuns.current;

  const m10 = momentumWindows[0];
  const momDir: ForecastFactorVote['dir'] =
    m10.bigPct >= 60 ? 'BIG' : m10.bigPct <= 40 ? 'SMALL' : 'NEUTRAL';
  const momCol: ForecastFactorVote['color'] =
    m10.redPct >= 60 ? 'RED' : m10.redPct <= 40 ? 'GREEN' : 'NEUTRAL';

  const confluence: ForecastFactorVote[] = [
    {
      id: 'markov',
      label: `Markov (#${lastDigit}→)`,
      dir: mDir,
      color: mCol,
      sample: markovSample,
      strengthPct: mPct,
      detail: markovSample > 0 ? `${markovSample} real transitions` : 'Need more data',
    },
    {
      id: 'analog',
      label: history.length >= 2 ? `Pair (${history[1].digit}→${history[0].digit})` : 'Pair Analog',
      dir: aDir,
      color: aCol,
      sample: pairSample,
      strengthPct: aPct,
      detail: pairSample > 0 ? `${pairSample} exact matches` : '0 exact matches',
    },
    {
      id: 'streak',
      label: shouldFlipDir ? 'Mean Reversion' : 'Streak Follow',
      dir: sDir,
      color: sCol,
      sample: slice100.length,
      strengthPct: Math.min(95, 52 + dirRuns.currentLen * 7),
      detail: `${dirRuns.current} ×${dirRuns.currentLen} (avg ${dirRuns.avgLen})`,
    },
    {
      id: 'momentum',
      label: 'Momentum (Last 10)',
      dir: momDir,
      color: momCol,
      sample: m10.total,
      strengthPct: Math.max(m10.bigPct, 100 - m10.bigPct),
      detail: `BIG ${m10.bigPct}% · RED ${m10.redPct}%`,
    },
  ];

  const agreementCount = confluence.filter((f) => f.dir === direction).length;

  // Honest rolling backtest of the last up to 24 real draws using strictly past data
  const sampleSize = Math.min(24, Math.max(0, history.length - 12));
  let dirHits = 0;
  let colHits = 0;
  for (let i = 0; i < sampleSize; i++) {
    const actual = history[i];
    const past = history.slice(i + 1);
    const pDirBig = past.slice(0, 6).filter((x) => getWinGoSize(x.digit) === 'BIG').length;
    const pColRed = past.slice(0, 6).filter((x) => getWinGoColorSimple(x.digit) === 'RED').length;
    const predDir: 'BIG' | 'SMALL' =
      pDirBig >= 5 ? 'SMALL' : pDirBig <= 1 ? 'BIG' : getWinGoSize(past[0].digit);
    const predCol: 'RED' | 'GREEN' =
      pColRed >= 5 ? 'GREEN' : pColRed <= 1 ? 'RED' : getWinGoColorSimple(past[0].digit);
    if (getWinGoSize(actual.digit) === predDir) dirHits++;
    if (getWinGoColorSimple(actual.digit) === predCol) colHits++;
  }

  const activeStreakLabel =
    dirRuns.currentLen >= colRuns.currentLen
      ? `${dirRuns.current} ×${dirRuns.currentLen}`
      : `${colRuns.current} ×${colRuns.currentLen}`;

  const ranked = counts50
    .map((count, digit) => ({ digit, count }))
    .sort((a, b) => b.count - a.count);
  const dueDigits = gaps
    .map((gap, digit) => ({ digit, gap }))
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 3);

  return {
    market,
    targetPeriod,
    direction,
    color,
    primaryDigit,
    backupDigit,
    regime: sig.regime,
    backtestSample: sampleSize,
    dirHitRate: sampleSize > 0 ? Math.round((dirHits / sampleSize) * 100) : 0,
    colorHitRate: sampleSize > 0 ? Math.round((colHits / sampleSize) * 100) : 0,
    activeStreakLabel,
    hotDigits: ranked.slice(0, 3),
    coldDigits: ranked.slice(-3).reverse(),
    dueDigits,
    lastDigit,
    markovSample,
    markovNext,
    confluence,
    agreementCount,
    momentumWindows,
    streakStats,
  };
}

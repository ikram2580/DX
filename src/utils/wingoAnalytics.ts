export type MarketId = '30S' | '1M' | '3M' | '5M';
export type WinGoColor = 'RED' | 'GREEN' | 'RED_VIOLET' | 'GREEN_VIOLET';
export type WinGoColorSimple = 'RED' | 'GREEN';
export type WinGoSize = 'BIG' | 'SMALL';

export interface MarketMeta {
  id: MarketId;
  shortLabel: string;
  labelBn: string;
  durationSec: number;
  timerUrl: string;
  arHistoryUrl: string;
  fullHistoryUrl: string | null;
  periodCode: string;
}

export const MARKETS: MarketMeta[] = [
  {
    id: '30S',
    shortLabel: '30S',
    labelBn: '৩০ সেকেন্ড',
    durationSec: 30,
    timerUrl: 'https://draw.ar-lottery01.com/WinGo/WinGo_30S.json',
    arHistoryUrl: 'https://draw.ar-lottery01.com/WinGo/WinGo_30S/GetHistoryIssuePage.json?pageSize=20&pageNo=1',
    fullHistoryUrl: 'https://sky-predictor-1012593186417.asia-southeast1.run.app/api/wingo-history-30s-500',
    periodCode: '10005',
  },
  {
    id: '1M',
    shortLabel: '1M',
    labelBn: '১ মিনিট',
    durationSec: 60,
    timerUrl: 'https://draw.ar-lottery01.com/WinGo/WinGo_1M.json',
    arHistoryUrl: 'https://draw.ar-lottery01.com/WinGo/WinGo_1M/GetHistoryIssuePage.json?pageSize=20&pageNo=1',
    fullHistoryUrl: 'https://sky-predictor-1012593186417.asia-southeast1.run.app/api/wingo-history-1m-500',
    periodCode: '10001',
  },
  {
    id: '3M',
    shortLabel: '3M',
    labelBn: '৩ মিনিট',
    durationSec: 180,
    timerUrl: 'https://draw.ar-lottery01.com/WinGo/WinGo_3M.json',
    arHistoryUrl: 'https://draw.ar-lottery01.com/WinGo/WinGo_3M/GetHistoryIssuePage.json?pageSize=20&pageNo=1',
    fullHistoryUrl: null,
    periodCode: '10002',
  },
  {
    id: '5M',
    shortLabel: '5M',
    labelBn: '৫ মিনিট',
    durationSec: 300,
    timerUrl: 'https://draw.ar-lottery01.com/WinGo/WinGo_5M.json',
    arHistoryUrl: 'https://draw.ar-lottery01.com/WinGo/WinGo_5M/GetHistoryIssuePage.json?pageSize=20&pageNo=1',
    fullHistoryUrl: null,
    periodCode: '10003',
  },
];

export const MARKET_MAP: Record<MarketId, MarketMeta> = MARKETS.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<MarketId, MarketMeta>,
);

export interface DrawRecord {
  period: string;
  digit: number;
  time?: string;
}

export interface MarketSnapshot {
  market: MarketId;
  currentIssue: string;
  endTime: number;
  history: DrawRecord[]; // newest first (index 0 = latest completed draw)
  source: 'live' | 'cached' | 'empty';
  lastUpdated: number;
}

const STORAGE_PREFIX = 'drakorix_wingo_hist_v1_';
const MAX_STORED = 500;

export function getWinGoColor(digit: number): WinGoColor {
  if (digit === 0) return 'RED_VIOLET';
  if (digit === 5) return 'GREEN_VIOLET';
  return digit % 2 === 0 ? 'RED' : 'GREEN';
}

export function getWinGoColorSimple(digit: number): WinGoColorSimple {
  return digit % 2 === 0 ? 'RED' : 'GREEN';
}

export function isViolet(digit: number): boolean {
  return digit === 0 || digit === 5;
}

export function getWinGoSize(digit: number): WinGoSize {
  return digit >= 5 ? 'BIG' : 'SMALL';
}

export function getColorLabelBn(color: WinGoColor | WinGoColorSimple | 'VIOLET'): string {
  switch (color) {
    case 'RED': return 'লাল';
    case 'GREEN': return 'সবুজ';
    case 'VIOLET': return 'বেগুনি';
    case 'RED_VIOLET': return 'লাল+বেগুনি';
    case 'GREEN_VIOLET': return 'সবুজ+বেগুনি';
  }
}

export function getSizeLabelBn(size: WinGoSize): string {
  return size === 'BIG' ? 'বড়' : 'ছোট';
}

export function toBnDigits(input: string | number): string {
  const map = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(input).replace(/\d/g, (d) => map[Number(d)] ?? d);
}

export function fromBnDigits(input: string): string {
  return input
    .replace(/০/g, '0')
    .replace(/১/g, '1')
    .replace(/২/g, '2')
    .replace(/৩/g, '3')
    .replace(/৪/g, '4')
    .replace(/৫/g, '5')
    .replace(/৬/g, '6')
    .replace(/৭/g, '7')
    .replace(/৮/g, '8')
    .replace(/৯/g, '9');
}

export function shortPeriod(period: string, digits = 5): string {
  if (!period) return '---';
  return period.length > digits ? period.slice(-digits) : period;
}

export function comparePeriods(a: string, b: string): number {
  try {
    const ba = BigInt(a);
    const bb = BigInt(b);
    return ba > bb ? 1 : ba < bb ? -1 : 0;
  } catch {
    return a.localeCompare(b);
  }
}

export function incrementPeriod(period: string): string {
  try {
    return (BigInt(period) + 1n).toString();
  } catch {
    return period;
  }
}

export function decrementPeriod(period: string): string {
  try {
    return (BigInt(period) - 1n).toString();
  } catch {
    return period;
  }
}

/** Strict chronological check: returns true only if newer === older + 1 */
export function isAdjacentPeriod(newer: string, older: string): boolean {
  try {
    return BigInt(newer) - BigInt(older) === 1n;
  } catch {
    return false;
  }
}

export function loadCachedHistory(market: MarketId): DrawRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + market);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (r): r is DrawRecord =>
          Boolean(r) &&
          typeof r === 'object' &&
          typeof (r as DrawRecord).period === 'string' &&
          Number.isInteger((r as DrawRecord).digit) &&
          (r as DrawRecord).digit >= 0 &&
          (r as DrawRecord).digit <= 9,
      )
      .slice(0, MAX_STORED);
  } catch {
    return [];
  }
}

export function saveCachedHistory(market: MarketId, list: DrawRecord[]): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + market, JSON.stringify(list.slice(0, MAX_STORED)));
  } catch {
    // ignore quota errors
  }
}

export function mergeDrawRecords(a: DrawRecord[], b: DrawRecord[]): DrawRecord[] {
  const map = new Map<string, DrawRecord>();
  for (const item of [...a, ...b]) {
    if (!item.period || !Number.isInteger(item.digit) || item.digit < 0 || item.digit > 9) continue;
    const prev = map.get(item.period);
    if (!prev || (!prev.time && item.time)) {
      map.set(item.period, item);
    }
  }
  return Array.from(map.values())
    .sort((x, y) => comparePeriods(y.period, x.period))
    .slice(0, MAX_STORED);
}

export function computeFallbackIssue(market: MarketId, nowMs = Date.now()): { issue: string; endTime: number } {
  const meta = MARKET_MAP[market];
  const durMs = meta.durationSec * 1000;
  const endTime = (Math.floor(nowMs / durMs) + 1) * durMs;
  const d = new Date(nowMs);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const secOfDay = d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds();
  const slot = Math.floor(secOfDay / meta.durationSec) + 1;
  const issue = `${yyyy}${mm}${dd}${meta.periodCode}${String(slot).padStart(4, '0')}`;
  return { issue, endTime };
}

function parseDigit(val: unknown): number | null {
  if (typeof val === 'number' && Number.isInteger(val) && val >= 0 && val <= 9) return val;
  if (typeof val === 'string' && /^[0-9]$/.test(val.trim())) return Number(val.trim());
  return null;
}

function parseApiList(payload: unknown): DrawRecord[] {
  if (!payload || typeof payload !== 'object') return [];
  const root = payload as Record<string, unknown>;
  const data = root.data && typeof root.data === 'object' ? (root.data as Record<string, unknown>) : null;
  const raw = Array.isArray(data?.list)
    ? data.list
    : Array.isArray(root.list)
      ? root.list
      : Array.isArray(payload)
        ? payload
        : [];
  const out: DrawRecord[] = [];
  for (const row of raw) {
    if (!row || typeof row !== 'object') continue;
    const rec = row as Record<string, unknown>;
    const period = String(rec.issueNumber ?? rec.issue ?? '').trim();
    const digit = parseDigit(rec.number ?? rec.num);
    const time = typeof rec.time === 'string' ? rec.time : undefined;
    if (period.length > 4 && digit !== null) {
      out.push({ period, digit, time });
    }
  }
  return out;
}

async function fetchJsonSafe(url: string, parentSignal?: AbortSignal): Promise<unknown> {
  const ctl = new AbortController();
  const timer = window.setTimeout(() => ctl.abort(), 5000);
  const onParent = () => ctl.abort();
  parentSignal?.addEventListener('abort', onParent, { once: true });
  try {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${sep}ts=${Date.now()}`, {
      cache: 'no-store',
      signal: ctl.signal,
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
    parentSignal?.removeEventListener('abort', onParent);
  }
}

export async function fetchMarketSnapshot(
  market: MarketId,
  parentSignal?: AbortSignal,
): Promise<MarketSnapshot> {
  const meta = MARKET_MAP[market];
  const cached = loadCachedHistory(market);
  const fb = computeFallbackIssue(market, Date.now());

  const tasks: Promise<unknown>[] = [
    fetchJsonSafe(meta.timerUrl, parentSignal),
    fetchJsonSafe(meta.arHistoryUrl, parentSignal),
  ];
  if (meta.fullHistoryUrl) {
    tasks.push(fetchJsonSafe(meta.fullHistoryUrl, parentSignal));
  }

  const [timerRes, arRes, fullRes] = await Promise.all(tasks);

  let currentIssue = fb.issue;
  let endTime = fb.endTime;
  if (timerRes && typeof timerRes === 'object') {
    const cur = (timerRes as Record<string, unknown>).current as Record<string, unknown> | undefined;
    if (cur?.issueNumber) {
      const s = String(cur.issueNumber).trim();
      if (s.length > 4) currentIssue = s;
    }
    const e = Number(cur?.endTime);
    if (Number.isFinite(e) && e > Date.now() - 2000) {
      endTime = e;
    }
  }

  const liveRows = mergeDrawRecords(parseApiList(arRes), parseApiList(fullRes));
  const merged = mergeDrawRecords(liveRows, cached);

  if (merged.length > 0) {
    saveCachedHistory(market, merged);
    if (comparePeriods(currentIssue, merged[0].period) <= 0) {
      currentIssue = incrementPeriod(merged[0].period);
    }
  }

  return {
    market,
    currentIssue,
    endTime,
    history: merged,
    source: liveRows.length > 0 ? 'live' : merged.length > 0 ? 'cached' : 'empty',
    lastUpdated: Date.now(),
  };
}

/** Allow user to paste history manually (especially useful for 3M/5M deeper history) */
export function parseImportedHistory(
  rawText: string,
  market: MarketId,
  existing: DrawRecord[],
): { added: number; merged: DrawRecord[] } {
  const cleaned = fromBnDigits(rawText).trim();
  if (!cleaned) return { added: 0, merged: existing };

  const lines = cleaned.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const imported: DrawRecord[] = [];
  let seqAnchor = existing[0]?.period ?? decrementPeriod(computeFallbackIssue(market).issue);

  for (const line of lines) {
    // Format: "20261231100020305 9" or "20261231100020305,9"
    const m = line.match(/^(\d{6,})\s*[,:\-\s]+\s*(\d)$/);
    if (m) {
      imported.push({ period: m[1], digit: Number(m[2]) });
      continue;
    }
    // Format: raw single digits separated by spaces/commas or packed "6106784"
    const digits = line.replace(/[^0-9]/g, '').split('').map(Number).filter((n) => n >= 0 && n <= 9);
    if (digits.length > 0 && digits.length <= 200) {
      // Assume entered newest-first if starting from anchor going backwards
      for (let i = 0; i < digits.length; i++) {
        imported.push({ period: seqAnchor, digit: digits[i] });
        seqAnchor = decrementPeriod(seqAnchor);
      }
    }
  }

  if (imported.length === 0) return { added: 0, merged: existing };
  const merged = mergeDrawRecords(existing, imported);
  saveCachedHistory(market, merged);
  return { added: Math.max(0, merged.length - existing.length), merged };
}

export interface FrequencySummary {
  total: number;
  digits: number[]; // length 10
  big: number;
  small: number;
  red: number;
  green: number;
  violet: number;
}

export function emptyFrequency(): FrequencySummary {
  return { total: 0, digits: new Array(10).fill(0), big: 0, small: 0, red: 0, green: 0, violet: 0 };
}

function addDigitToFreq(freq: FrequencySummary, digit: number): void {
  freq.total += 1;
  freq.digits[digit] += 1;
  if (getWinGoSize(digit) === 'BIG') freq.big += 1;
  else freq.small += 1;
  if (getWinGoColorSimple(digit) === 'RED') freq.red += 1;
  else freq.green += 1;
  if (isViolet(digit)) freq.violet += 1;
}

export interface SingleOccurrence {
  index: number; // 0 = newest inside window
  period: string;
  digit: number;
  before: DrawRecord | null; // older draw (came right before target)
  after: DrawRecord | null; // newer draw (came right after target)
  beforeAdjacent: boolean; // true only when period - before.period === 1
  afterAdjacent: boolean; // true only when after.period - period === 1
}

export interface SinglePatternResult {
  targetDigit: number;
  windowSize: number;
  analyzedCount: number;
  fromPeriod: string | null; // oldest period inside window
  toPeriod: string | null; // newest period inside window
  occurrences: SingleOccurrence[];
  beforeFreq: FrequencySummary;
  afterFreq: FrequencySummary;
  allDigitFreq: FrequencySummary;
  lastGap: number | null; // draws ago since last seen
  maxGap: number;
}

export function analyzeSinglePattern(
  history: DrawRecord[],
  targetDigit: number,
  windowSize: number,
): SinglePatternResult {
  const slice = history.slice(0, windowSize);
  const occurrences: SingleOccurrence[] = [];
  const beforeFreq = emptyFrequency();
  const afterFreq = emptyFrequency();
  const allDigitFreq = emptyFrequency();

  let lastGap: number | null = null;
  let maxGap = 0;
  let prevIdx = -1;

  for (let i = 0; i < slice.length; i++) {
    const cur = slice[i];
    addDigitToFreq(allDigitFreq, cur.digit);

    if (cur.digit === targetDigit) {
      if (lastGap === null) lastGap = i;
      if (prevIdx !== -1) {
        const g = i - prevIdx - 1;
        if (g > maxGap) maxGap = g;
      }
      prevIdx = i;

      // In newest-first array:
      // before (earlier chronologically) = history[i + 1]
      // after  (later chronologically)   = history[i - 1]
      const beforeCandidate = history[i + 1] ?? null;
      const afterCandidate = i > 0 ? (history[i - 1] ?? null) : null;
      const beforeAdjacent = beforeCandidate ? isAdjacentPeriod(cur.period, beforeCandidate.period) : false;
      const afterAdjacent = afterCandidate ? isAdjacentPeriod(afterCandidate.period, cur.period) : false;

      const before = beforeAdjacent ? beforeCandidate : null;
      const after = afterAdjacent ? afterCandidate : null;
      if (before) addDigitToFreq(beforeFreq, before.digit);
      if (after) addDigitToFreq(afterFreq, after.digit);

      occurrences.push({
        index: i,
        period: cur.period,
        digit: cur.digit,
        before,
        after,
        beforeAdjacent: !beforeCandidate || beforeAdjacent,
        afterAdjacent: !afterCandidate || afterAdjacent,
      });
    }
  }

  return {
    targetDigit,
    windowSize,
    analyzedCount: slice.length,
    fromPeriod: slice.length > 0 ? slice[slice.length - 1].period : null,
    toPeriod: slice.length > 0 ? slice[0].period : null,
    occurrences,
    beforeFreq,
    afterFreq,
    allDigitFreq,
    lastGap,
    maxGap,
  };
}

export interface SequenceOccurrence {
  sequence: DrawRecord[]; // chronological order: [oldest ... newest]
  before: DrawRecord | null;
  after: DrawRecord | null;
  beforeAdjacent: boolean;
  afterAdjacent: boolean;
}

export interface SequencePatternResult {
  pattern: number[]; // chronological order: [first, second] or [first, second, third]
  windowSize: number;
  analyzedCount: number;
  fromPeriod: string | null;
  toPeriod: string | null;
  occurrences: SequenceOccurrence[];
  beforeFreq: FrequencySummary;
  afterFreq: FrequencySummary;
}

export function analyzeSequencePattern(
  history: DrawRecord[],
  pattern: number[],
  windowSize: number,
): SequencePatternResult {
  const len = pattern.length;
  const slice = history.slice(0, windowSize);
  const occurrences: SequenceOccurrence[] = [];
  const beforeFreq = emptyFrequency();
  const afterFreq = emptyFrequency();

  // In newest-first slice:
  // Chronological sequence [p0, p1, ..., p_{len-1}] sits at:
  // slice[i + len - 1] === p0, ..., slice[i] === p_{len-1}
  for (let i = 0; i + len - 1 < slice.length; i++) {
    let match = true;
    for (let k = 0; k < len; k++) {
      const actual = slice[i + len - 1 - k];
      if (!actual || actual.digit !== pattern[k]) {
        match = false;
        break;
      }
      // Strictly verify consecutive periods between elements of the pattern
      if (k > 0) {
        const prev = slice[i + len - k];
        if (!prev || !isAdjacentPeriod(actual.period, prev.period)) {
          match = false;
          break;
        }
      }
    }
    if (match) {
      const sequence: DrawRecord[] = [];
      for (let k = 0; k < len; k++) {
        sequence.push(slice[i + len - 1 - k]);
      }
      const beforeCandidate = history[i + len] ?? null;
      const afterCandidate = i > 0 ? (history[i - 1] ?? null) : null;
      const firstInSeq = sequence[0];
      const lastInSeq = sequence[sequence.length - 1];
      const beforeAdjacent = beforeCandidate ? isAdjacentPeriod(firstInSeq.period, beforeCandidate.period) : false;
      const afterAdjacent = afterCandidate ? isAdjacentPeriod(afterCandidate.period, lastInSeq.period) : false;

      const before = beforeAdjacent ? beforeCandidate : null;
      const after = afterAdjacent ? afterCandidate : null;
      if (before) addDigitToFreq(beforeFreq, before.digit);
      if (after) addDigitToFreq(afterFreq, after.digit);
      occurrences.push({
        sequence,
        before,
        after,
        beforeAdjacent: !beforeCandidate || beforeAdjacent,
        afterAdjacent: !afterCandidate || afterAdjacent,
      });
    }
  }

  return {
    pattern,
    windowSize,
    analyzedCount: slice.length,
    fromPeriod: slice.length > 0 ? slice[slice.length - 1].period : null,
    toPeriod: slice.length > 0 ? slice[0].period : null,
    occurrences,
    beforeFreq,
    afterFreq,
  };
}

export interface TopPredictionHint {
  nextSize: WinGoSize | null;
  nextSizeRate: number;
  nextColor: WinGoColorSimple | null;
  nextColorRate: number;
  topDigits: { digit: number; count: number }[];
}

export function getPredictionHint(afterFreq: FrequencySummary): TopPredictionHint {
  if (afterFreq.total === 0) {
    return { nextSize: null, nextSizeRate: 0, nextColor: null, nextColorRate: 0, topDigits: [] };
  }
  const nextSize: WinGoSize = afterFreq.big >= afterFreq.small ? 'BIG' : 'SMALL';
  const nextSizeCount = Math.max(afterFreq.big, afterFreq.small);
  const nextColor: WinGoColorSimple = afterFreq.red >= afterFreq.green ? 'RED' : 'GREEN';
  const nextColorCount = Math.max(afterFreq.red, afterFreq.green);

  const topDigits = afterFreq.digits
    .map((count, digit) => ({ digit, count }))
    .filter((d) => d.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return {
    nextSize,
    nextSizeRate: Math.round((nextSizeCount / afterFreq.total) * 100),
    nextColor,
    nextColorRate: Math.round((nextColorCount / afterFreq.total) * 100),
    topDigits,
  };
}

export type ChatIntent =
  | { kind: 'single'; digit: number }
  | { kind: 'pair'; a: number; b: number }
  | { kind: 'triple'; a: number; b: number; c: number }
  | { kind: 'summary' };

export function parseChatbotQuery(rawQuery: string, history: DrawRecord[]): ChatIntent {
  const q = fromBnDigits(rawQuery).toLowerCase().trim();
  const digits = (q.match(/\d/g) || []).map(Number).filter((n) => n >= 0 && n <= 9);

  // Explicit 3-digit query
  if (
    digits.length >= 3 &&
    !q.includes('50') &&
    !q.includes('100')
  ) {
    return { kind: 'triple', a: digits[0], b: digits[1], c: digits[2] };
  }

  // Strip window indicators like "50" / "100" when looking for pattern digits
  const stripped = q.replace(/\b(30s|1m|3m|5m|50|100|30|1|3|5)\s*(m|s|মিনিট|সেকেন্ড|পিরিয়ড|period)?\b/gi, (m) => {
    if (/(50|100|30s|1m|3m|5m|মিনিট|সেকেন্ড|পিরিয়ড|period)/i.test(m)) return ' ';
    return m;
  });
  const patternDigits = (stripped.match(/\d/g) || []).map(Number).filter((n) => n >= 0 && n <= 9);

  if (patternDigits.length === 3) {
    return { kind: 'triple', a: patternDigits[0], b: patternDigits[1], c: patternDigits[2] };
  }
  if (patternDigits.length === 2) {
    return { kind: 'pair', a: patternDigits[0], b: patternDigits[1] };
  }
  if (patternDigits.length === 1) {
    return { kind: 'single', digit: patternDigits[0] };
  }

  if (/(তিন|triple|3টা|তিনটা)/.test(q) && history.length >= 3) {
    return { kind: 'triple', a: history[2].digit, b: history[1].digit, c: history[0].digit };
  }
  if (/(জোড়া|জোড়া|pair|দুই|২টা|2টা)/.test(q) && history.length >= 2) {
    return { kind: 'pair', a: history[1].digit, b: history[0].digit };
  }
  if (/(লাস্ট|শেষ|last|single|সিঙ্গেল|নাম্বার|number)/.test(q) && history.length >= 1) {
    return { kind: 'single', digit: history[0].digit };
  }

  return { kind: 'summary' };
}

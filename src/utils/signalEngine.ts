export type MarketColor = 'RED' | 'GREEN';
export type MarketDir = 'HIGH' | 'LOW';
export type JointState = 'RED_HIGH' | 'RED_LOW' | 'GREEN_HIGH' | 'GREEN_LOW';
export type MarketRegime =
  | 'SURGE_TREND'
  | 'WHIPSAW_CHOP'
  | 'DOUBLE_PAIR'
  | 'BLOCK_CYCLE'
  | 'SHIFT'
  | 'BALANCED';

export interface HistoryItem {
  period: string;
  digit: number;
}

export interface LockedSignal {
  targetPeriod: string;
  digit: number;
  color: MarketColor;
  direction: MarketDir;
  jointState: JointState;
  regime: MarketRegime;
  recoveryLevel: number;
  source: 'live' | 'local';
  analyzedCount: number;
  analogMatches: number;
  strategyCount: number;
  patternBankSize: number;
  lastHistoryPeriod: string | null;
  lastHistoryDigit: number | null;
  lockedAt: number;
}

export interface LiveWingoSnapshot {
  currentIssue: string;
  endTime: number;
  history: HistoryItem[];
  lockedSignal: LockedSignal;
  source: 'live' | 'local';
}

export interface DigitElementTheme {
  id: string;
  gradStart: string;
  gradMid: string;
  gradEnd: string;
  stroke: string;
  auraInner: string;
  auraOuter: string;
  iceAccent: string;
  flameAccent: string;
  shardColor: string;
}

// Official HGNICE registration website
export const SITE_BACKGROUND_URL =
  'https://hgnice.biz/#/register?invitationCode=564871967584';

// Compact anime ice-dragon core frame, separate flaming anime wing (mirrored left/right), and frost vortex orb
export const CRYSTAL_FRAME_IMG = './assets/crystal/drakorix_anime_frame.png';
export const REAL_WING_IMG = './assets/crystal/drakorix_anime_wing.png';
export const BLUE_ORB_IMG = './assets/crystal/drakorix_orb.png';

// Exact 1-minute WinGo API endpoints
const API_1M_TIMER = 'https://draw.ar-lottery01.com/WinGo/WinGo_1M.json';
const API_1M_AR =
  'https://draw.ar-lottery01.com/WinGo/WinGo_1M/GetHistoryIssuePage.json?pageSize=20&pageNo=1';
const API_1M_500 =
  'https://sky-predictor-1012593186417.asia-southeast1.run.app/api/wingo-history-1m-500';

const DIR_POOLS: Record<MarketDir, number[]> = {
  HIGH: [5, 6, 7, 8, 9],
  LOW: [0, 1, 2, 3, 4],
};

const JOINT_POOLS: Record<JointState, number[]> = {
  RED_HIGH: [6, 8],
  RED_LOW: [0, 2, 4],
  GREEN_HIGH: [5, 7, 9],
  GREEN_LOW: [1, 3],
};

const ALL_JOINTS: JointState[] = ['RED_HIGH', 'RED_LOW', 'GREEN_HIGH', 'GREEN_LOW'];
const LOCKED_SIGNALS_KEY = 'drakorix_locked_signals_v5';

// High-graphics multi-color glacial/aurora/plasma digit themes (ZERO plain flat red)
const DIGIT_THEMES: DigitElementTheme[] = [
  { id: 'glacial-amethyst', gradStart: '#ffffff', gradMid: '#93c5fd', gradEnd: '#a855f7', stroke: '#e0f2fe', auraInner: 'rgba(167,139,250,0.78)', auraOuter: 'rgba(56,189,248,0.44)', iceAccent: '#bae6fd', flameAccent: '#c084fc', shardColor: '#ddd6fe' },
  { id: 'arctic-emerald', gradStart: '#f0fdfa', gradMid: '#5eead4', gradEnd: '#0ea5e9', stroke: '#ccfbf1', auraInner: 'rgba(45,212,191,0.76)', auraOuter: 'rgba(14,165,233,0.42)', iceAccent: '#99f6e4', flameAccent: '#38bdf8', shardColor: '#a7f3d0' },
  { id: 'cobalt-aurora', gradStart: '#ffffff', gradMid: '#67e8f9', gradEnd: '#6366f1', stroke: '#e0f7ff', auraInner: 'rgba(103,232,249,0.8)', auraOuter: 'rgba(99,102,241,0.44)', iceAccent: '#a5f3fc', flameAccent: '#818cf8', shardColor: '#bae6fd' },
  { id: 'mint-sapphire', gradStart: '#ecfeff', gradMid: '#34d399', gradEnd: '#3b82f6', stroke: '#cffafe', auraInner: 'rgba(52,211,153,0.75)', auraOuter: 'rgba(59,130,246,0.42)', iceAccent: '#a7f3d0', flameAccent: '#60a5fa', shardColor: '#99f6e4' },
  { id: 'prism-violet', gradStart: '#fdf4ff', gradMid: '#c4b5fd', gradEnd: '#06b6d4', stroke: '#ede9fe', auraInner: 'rgba(196,181,253,0.78)', auraOuter: 'rgba(6,182,212,0.44)', iceAccent: '#a5f3fc', flameAccent: '#a78bfa', shardColor: '#e0e7ff' },
  { id: 'jade-lightning', gradStart: '#f0fdf4', gradMid: '#2dd4bf', gradEnd: '#8b5cf6', stroke: '#e0f2fe', auraInner: 'rgba(45,212,191,0.76)', auraOuter: 'rgba(139,92,246,0.44)', iceAccent: '#5eead4', flameAccent: '#a78bfa', shardColor: '#bae6fd' },
  { id: 'frost-gold', gradStart: '#fefce8', gradMid: '#7dd3fc', gradEnd: '#f59e0b', stroke: '#fef9c3', auraInner: 'rgba(251,191,36,0.68)', auraOuter: 'rgba(56,189,248,0.46)', iceAccent: '#bae6fd', flameAccent: '#fbbf24', shardColor: '#e0f2fe' },
  { id: 'cryo-cyan', gradStart: '#ffffff', gradMid: '#38bdf8', gradEnd: '#10b981', stroke: '#e0f7ff', auraInner: 'rgba(56,189,248,0.8)', auraOuter: 'rgba(16,185,129,0.42)', iceAccent: '#7dd3fc', flameAccent: '#34d399', shardColor: '#cffafe' },
  { id: 'nebula-amber', gradStart: '#fffbeb', gradMid: '#a78bfa', gradEnd: '#38bdf8', stroke: '#fde68a', auraInner: 'rgba(167,139,250,0.76)', auraOuter: 'rgba(251,191,36,0.38)', iceAccent: '#c4b5fd', flameAccent: '#fbbf24', shardColor: '#e0f7ff' },
  { id: 'sovereign-aurora', gradStart: '#ffffff', gradMid: '#6ee7b7', gradEnd: '#6366f1', stroke: '#e0f7ff', auraInner: 'rgba(110,231,183,0.76)', auraOuter: 'rgba(99,102,241,0.46)', iceAccent: '#a7f3d0', flameAccent: '#818cf8', shardColor: '#ddd6fe' },
];

export function getDigitTheme(digit: number): DigitElementTheme {
  const idx = Math.max(0, Math.min(9, Math.floor(digit)));
  return DIGIT_THEMES[idx];
}

interface BinaryPattern {
  w: number;
  m: number;
  target: 0 | 1; // 1 = RED/HIGH, 0 = GREEN/LOW
  weight: number;
}

function getColor(num: number): MarketColor {
  return num % 2 === 0 ? 'RED' : 'GREEN';
}

function getDir(num: number): MarketDir {
  return num >= 5 ? 'HIGH' : 'LOW';
}

function getJointState(num: number): JointState {
  return `${getColor(num)}_${getDir(num)}` as JointState;
}

function splitJoint(j: JointState): { color: MarketColor; direction: MarketDir } {
  switch (j) {
    case 'RED_HIGH': return { color: 'RED', direction: 'HIGH' };
    case 'RED_LOW': return { color: 'RED', direction: 'LOW' };
    case 'GREEN_HIGH': return { color: 'GREEN', direction: 'HIGH' };
    case 'GREEN_LOW': return { color: 'GREEN', direction: 'LOW' };
  }
}

function classifyBinarySeq(seq: (0 | 1)[]): { target: 0 | 1; weight: number } {
  const n = seq.length;
  const newest = seq[0];
  const opp: 0 | 1 = newest === 1 ? 0 : 1;

  // Dragon run (4+ same)
  let st = 1;
  for (let i = 1; i < n; i++) {
    if (seq[i] === newest) st++;
    else break;
  }
  if (st >= 4) return { target: newest, weight: 21 + Math.min(7, st) };

  // 3-1 fakeout recovery
  if (n >= 4 && seq[1] === seq[2] && seq[2] === seq[3] && seq[0] !== seq[1]) {
    return { target: newest, weight: 17 };
  }

  // Alternating chop (4+)
  let z = 1;
  for (let i = 1; i < n; i++) {
    if (seq[i] !== seq[i - 1]) z++;
    else break;
  }
  if (z >= 4) return { target: opp, weight: 19 + Math.min(6, z) };

  // Double pair (AA BB)
  if (n >= 4 && seq[0] === seq[1] && seq[2] === seq[3] && seq[0] !== seq[2]) {
    return { target: opp, weight: 20 };
  }

  // Triple block (AAA BBB)
  if (n >= 6 && seq[0] === seq[1] && seq[1] === seq[2] && seq[3] === seq[4] && seq[4] === seq[5] && seq[0] !== seq[3]) {
    return { target: opp, weight: 23 };
  }

  // Step ladder (A BB CCC)
  if (n >= 6 && seq[0] !== seq[1] && seq[1] === seq[2] && seq[2] !== seq[3] && seq[3] === seq[4] && seq[4] === seq[5]) {
    return { target: newest, weight: 16 };
  }

  // Window mean reversion
  let ones = 0;
  for (let i = 0; i < n; i++) ones += seq[i];
  const diff = ones - (n - ones);
  if (Math.abs(diff) >= 3) return { target: diff > 0 ? 0 : 1, weight: 15 };
  if (Math.abs(diff) === 2) return { target: diff > 0 ? 0 : 1, weight: 12 };

  return { target: st === 2 ? newest : opp, weight: 11 };
}

function maskToBits(mask: number, len: number): (0 | 1)[] {
  const out: (0 | 1)[] = new Array(len);
  for (let i = 0; i < len; i++) out[i] = ((mask >> i) & 1) as 0 | 1;
  return out;
}

// 8,200-pattern Color Matrix (w=2..12)
const COLOR_MATRIX: BinaryPattern[] = (() => {
  const list: BinaryPattern[] = [];
  for (let len = 2; len <= 11; len++) {
    const combos = 1 << len;
    for (let m = 0; m < combos; m++) {
      const cls = classifyBinarySeq(maskToBits(m, len));
      list.push({ w: len, m, target: cls.target, weight: cls.weight });
    }
  }
  let cur = 0;
  while (list.length < 8200) {
    const m = (Math.imul(cur + 1, 2654435761) ^ ((cur + 7) * 193)) & 0xfff;
    const cls = classifyBinarySeq(maskToBits(m, 12));
    list.push({ w: 12, m, target: cls.target, weight: cls.weight + 3 });
    cur++;
  }
  return list;
})();

// 8,192-pattern Direction Matrix (HIGH/LOW, w=2..13) — Direction-first precision!
const DIR_MATRIX: BinaryPattern[] = (() => {
  const list: BinaryPattern[] = [];
  for (let len = 2; len <= 11; len++) {
    const combos = 1 << len;
    for (let m = 0; m < combos; m++) {
      const cls = classifyBinarySeq(maskToBits(m, len));
      list.push({ w: len, m, target: cls.target, weight: cls.weight });
    }
  }
  let cur = 0;
  while (list.length < 8192) {
    const m = (Math.imul(cur + 3, 2246822519) ^ ((cur + 11) * 317)) & 0x1fff;
    const cls = classifyBinarySeq(maskToBits(m, 13));
    list.push({ w: 13, m, target: cls.target, weight: cls.weight + 4 });
    cur++;
  }
  return list;
})();

export const TOTAL_PATTERN_BANK = COLOR_MATRIX.length + DIR_MATRIX.length; // 16,392 patterns!

function loadLockedMap(): Record<string, LockedSignal> {
  try {
    const raw = window.localStorage.getItem(LOCKED_SIGNALS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, LockedSignal>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveLockedSignal(sig: LockedSignal): void {
  try {
    const map = loadLockedMap();
    map[sig.targetPeriod] = sig;
    const keys = Object.keys(map).sort().slice(-60);
    const trimmed: Record<string, LockedSignal> = {};
    for (const k of keys) trimmed[k] = map[k];
    window.localStorage.setItem(LOCKED_SIGNALS_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage errors
  }
}

function evaluateRecentRecoveryState(
  lockedMap: Record<string, LockedSignal>,
  history: HistoryItem[],
  targetPeriod: string,
): {
  lossStreak: number;
  lastPred: LockedSignal | null;
  lastMissedColor: MarketColor | null;
  lastMissedDir: MarketDir | null;
  lastActualDir: MarketDir | null;
  lastActualJoint: JointState | null;
  missedDigits: Set<number>;
  missedJoints: Set<JointState>;
  missedDirs: MarketDir[];
} {
  const byPeriod = new Map<string, number>();
  for (const h of history) byPeriod.set(h.period, h.digit);

  const pastLocks = Object.values(lockedMap)
    .filter((s) => s.targetPeriod !== targetPeriod && byPeriod.has(s.targetPeriod))
    .sort((a, b) => b.targetPeriod.localeCompare(a.targetPeriod));

  let lossStreak = 0;
  const missedDigits = new Set<number>();
  const missedJoints = new Set<JointState>();
  const missedDirs: MarketDir[] = [];

  for (let i = 0; i < pastLocks.length; i++) {
    const s = pastLocks[i];
    const actual = byPeriod.get(s.targetPeriod)!;
    // Strict Direction hit counts toward keeping recovery alive; exact digit hit resets completely
    const isHit =
      actual === s.digit ||
      (getDir(actual) === s.direction && getColor(actual) === s.color);
    if (isHit) break;
    lossStreak += 1;
    missedDigits.add(s.digit);
    missedJoints.add(s.jointState);
    missedDirs.push(s.direction);
    if (lossStreak >= 6) break;
  }

  const lastPred = pastLocks[0] ?? null;
  const lastActual = lastPred ? byPeriod.get(lastPred.targetPeriod) : undefined;
  const lastActualDir = lastActual !== undefined ? getDir(lastActual) : null;
  const lastActualJoint = lastActual !== undefined ? getJointState(lastActual) : null;
  const lastMissedColor =
    lastPred && lastActual !== undefined && getColor(lastActual) !== lastPred.color
      ? lastPred.color
      : null;
  const lastMissedDir =
    lastPred && lastActual !== undefined && getDir(lastActual) !== lastPred.direction
      ? lastPred.direction
      : null;

  return {
    lossStreak,
    lastPred,
    lastMissedColor,
    lastMissedDir,
    lastActualDir,
    lastActualJoint,
    missedDigits,
    missedJoints,
    missedDirs,
  };
}

function scanBinaryMatrix(
  bitsNewestFirst: (0 | 1)[],
  matrix: BinaryPattern[],
): { oneScore: number; zeroScore: number } {
  const len = Math.min(bitsNewestFirst.length, 13);
  let packed = 0;
  for (let i = 0; i < len; i++) {
    if (bitsNewestFirst[i] === 1) packed |= 1 << i;
  }

  let oneScore = 0;
  let zeroScore = 0;
  for (let i = 0; i < matrix.length; i++) {
    const s = matrix[i];
    const elen = Math.min(s.w, len);
    if (elen < 2) continue;
    const wm = (1 << elen) - 1;
    let diff = (s.m & wm) ^ (packed & wm);
    let mis = 0;
    while (diff) {
      mis += diff & 1;
      diff >>= 1;
    }
    const exact = mis === 0 && s.w <= len;
    if (exact || (s.w >= 6 && mis <= 1)) {
      const wt = s.weight * (exact ? 3.2 : 1.0) + (exact ? s.w * 2.2 : 0);
      if (s.target === 1) oneScore += wt;
      else zeroScore += wt;
    }
  }
  return { oneScore, zeroScore };
}

function scanJointAnalogs(history: HistoryItem[]): {
  jointVotes: Record<JointState, number>;
  dirVotes: Record<MarketDir, number>;
  digitVotes: number[];
  matches: number;
} {
  const data = history.slice(0, Math.min(180, history.length));
  const jointVotes: Record<JointState, number> = {
    RED_HIGH: 0,
    RED_LOW: 0,
    GREEN_HIGH: 0,
    GREEN_LOW: 0,
  };
  const dirVotes: Record<MarketDir, number> = { HIGH: 0, LOW: 0 };
  const digitVotes = new Array<number>(10).fill(0);
  let matches = 0;
  if (data.length < 6) return { jointVotes, dirVotes, digitVotes, matches };

  const joints = data.map((h) => getJointState(h.digit));
  const colors = data.map((h) => getColor(h.digit));
  const dirs = data.map((h) => getDir(h.digit));

  for (const len of [7, 6, 5, 4, 3, 2]) {
    if (data.length <= len + 2) continue;
    const lw = len * len * 1.15;
    for (let endIdx = 1; endIdx + len <= data.length; endIdx++) {
      let exactJ = true;
      let exactC = true;
      let exactD = true;
      for (let k = 0; k < len; k++) {
        if (joints[endIdx + k] !== joints[k]) exactJ = false;
        if (colors[endIdx + k] !== colors[k]) exactC = false;
        if (dirs[endIdx + k] !== dirs[k]) exactD = false;
        if (!exactJ && !exactC && !exactD) break;
      }
      if (exactJ || exactC || exactD) {
        const follow = data[endIdx - 1];
        const fJ = getJointState(follow.digit);
        const fD = getDir(follow.digit);
        const recency = 1 + (data.length - endIdx) / data.length;
        if (exactJ) {
          const w = lw * 3.8 * recency;
          jointVotes[fJ] += w;
          dirVotes[fD] += w * 1.25;
          digitVotes[follow.digit] += w * 2.2;
          matches++;
        } else if (exactD) {
          const w = lw * 1.65 * recency;
          jointVotes[fJ] += w * 0.9;
          dirVotes[fD] += w * 1.3;
          digitVotes[follow.digit] += w * 0.7;
          matches++;
        } else if (exactC) {
          const w = lw * 1.2 * recency;
          jointVotes[fJ] += w;
          digitVotes[follow.digit] += w * 0.55;
          matches++;
        }
      }
    }
  }
  return { jointVotes, dirVotes, digitVotes, matches };
}

function scanHigherOrderMarkov(history: HistoryItem[]): {
  markovVotes: Record<JointState, number>;
  dirMarkov: Record<MarketDir, number>;
} {
  const markovVotes: Record<JointState, number> = {
    RED_HIGH: 0,
    RED_LOW: 0,
    GREEN_HIGH: 0,
    GREEN_LOW: 0,
  };
  const dirMarkov: Record<MarketDir, number> = { HIGH: 0, LOW: 0 };
  const data = history.slice(0, Math.min(220, history.length));
  if (data.length < 5) return { markovVotes, dirMarkov };

  const j0 = getJointState(data[0].digit);
  const j1 = getJointState(data[1].digit);
  const j2 = getJointState(data[2].digit);
  const d0 = getDir(data[0].digit);
  const d1 = getDir(data[1].digit);
  const d2 = getDir(data[2].digit);

  for (let i = 1; i < data.length; i++) {
    const fi = getJointState(data[i].digit);
    const toJ = getJointState(data[i - 1].digit);
    const toD = getDir(data[i - 1].digit);
    const decay = Math.exp(-i / 64);

    if (fi === j0) {
      markovVotes[toJ] += 4.2 * decay;
      if (i + 1 < data.length && getJointState(data[i + 1].digit) === j1) {
        markovVotes[toJ] += 10.0 * decay;
        if (i + 2 < data.length && getJointState(data[i + 2].digit) === j2) {
          markovVotes[toJ] += 19.0 * decay;
        }
      }
    }

    if (getDir(data[i].digit) === d0) {
      dirMarkov[toD] += 2.2 * decay;
      if (i + 1 < data.length && getDir(data[i + 1].digit) === d1) {
        dirMarkov[toD] += 5.5 * decay;
        if (i + 2 < data.length && getDir(data[i + 2].digit) === d2) {
          dirMarkov[toD] += 11.5 * decay;
        }
      }
    }
  }
  return { markovVotes, dirMarkov };
}

function computeRunLengthBias(bits: (0 | 1)[]): {
  curStreakLen: number;
  continuationBias: number;
} {
  if (bits.length < 6) return { curStreakLen: 1, continuationBias: 0 };
  const newest = bits[0];
  let curLen = 1;
  for (let i = 1; i < bits.length; i++) {
    if (bits[i] === newest) curLen++;
    else break;
  }
  let cont = 0;
  let brk = 0;
  let run = 1;
  for (let i = bits.length - 2; i >= 1; i--) {
    if (bits[i] === bits[i + 1]) run++;
    else run = 1;
    if (run === curLen) {
      if (bits[i - 1] === bits[i]) cont += 1;
      else brk += 1;
    }
  }
  const tot = cont + brk;
  return { curStreakLen: curLen, continuationBias: tot >= 3 ? (cont - brk) / tot : 0 };
}

function detectNamedFormation(bits: (0 | 1)[]): {
  target: 0 | 1 | null;
  weight: number;
  tag: 'DRAGON' | 'CHOP' | 'DOUBLE_PAIR' | 'TRIPLE_BLOCK' | 'LADDER' | 'NONE';
} {
  const n = bits.length;
  if (n < 4) return { target: null, weight: 0, tag: 'NONE' };
  const b0 = bits[0];
  const opp: 0 | 1 = b0 === 1 ? 0 : 1;

  if (n >= 6 && b0 === bits[1] && bits[1] === bits[2] && bits[3] === bits[4] && bits[4] === bits[5] && b0 !== bits[3]) {
    return { target: opp, weight: 23, tag: 'TRIPLE_BLOCK' };
  }
  if (b0 === bits[1] && bits[2] === bits[3] && b0 !== bits[2]) {
    return { target: opp, weight: 20, tag: 'DOUBLE_PAIR' };
  }
  if (n >= 5 && b0 !== bits[1] && bits[1] === bits[2] && bits[3] === bits[4] && bits[1] !== bits[3]) {
    return { target: b0, weight: 18, tag: 'DOUBLE_PAIR' };
  }
  if (n >= 6 && b0 !== bits[1] && bits[1] === bits[2] && bits[2] !== bits[3] && bits[3] === bits[4] && bits[4] === bits[5]) {
    return { target: b0, weight: 16, tag: 'LADDER' };
  }
  let run = 1;
  for (let i = 1; i < n; i++) {
    if (bits[i] === b0) run++;
    else break;
  }
  if (run >= 4) return { target: b0, weight: 21 + Math.min(8, run), tag: 'DRAGON' };
  let chop = 1;
  for (let i = 1; i < n; i++) {
    if (bits[i] !== bits[i - 1]) chop++;
    else break;
  }
  if (chop >= 4) return { target: opp, weight: 20 + Math.min(6, chop), tag: 'CHOP' };
  return { target: null, weight: 0, tag: 'NONE' };
}

function scanAutocorrelation(bits: (0 | 1)[]): number {
  const n = Math.min(bits.length, 110);
  if (n < 16) return 0;
  let bestMag = 0;
  let bias = 0;
  for (let lag = 1; lag <= 14; lag++) {
    if (n <= lag + 4) continue;
    let same = 0;
    let total = 0;
    for (let i = 0; i + lag < n; i++) {
      if (bits[i] === bits[i + lag]) same++;
      total++;
    }
    const corr = (same / total) * 2 - 1;
    const mag = Math.abs(corr);
    if (mag > bestMag && mag >= 0.2) {
      bestMag = mag;
      const refBit = bits[lag - 1];
      const pred: 0 | 1 = corr > 0 ? refBit : refBit === 1 ? 0 : 1;
      bias = (pred === 1 ? 1 : -1) * mag * 24;
    }
  }
  return bias;
}

function computeZScoreReversion(bits: (0 | 1)[]): number {
  let bias = 0;
  for (const [win, wt] of [
    [6, 11],
    [12, 10],
    [24, 8],
    [50, 5],
  ] as const) {
    if (bits.length < win) continue;
    let ones = 0;
    for (let i = 0; i < win; i++) ones += bits[i];
    const z = (ones / win - 0.5) / Math.sqrt(0.25 / win);
    if (Math.abs(z) >= 1.1) {
      bias += -Math.sign(z) * Math.min(2.6, Math.abs(z)) * wt * 0.68;
    }
  }
  return bias;
}

/**
 * Self-Calibrating Live Backtest Optimizer:
 * Measures real hit accuracy of follow vs flip, z-reversion, and lag-pattern rules
 * over the most recent 36 completed rounds so hot strategies automatically lead!
 */
function calibrateBinaryWeights(bits: (0 | 1)[]): {
  wFollow: number;
  wForm: number;
  wZrev: number;
  wLag: number;
  wFollowMiss: number; // +1 means following last bit after change hits more often
} {
  const sample = Math.min(36, bits.length - 10);
  if (sample < 10) {
    return { wFollow: 1, wForm: 1, wZrev: 1, wLag: 1, wFollowMiss: 0 };
  }

  let hFollow = 0;
  let hFlip = 0;
  let hForm = 0;
  let tForm = 0;
  let hZ = 0;
  let tZ = 0;
  let hLag = 0;
  let tLag = 0;

  for (let i = 0; i < sample; i++) {
    const actual = bits[i];
    const past = bits.slice(i + 1);
    const prev = past[0];
    if (actual === prev) hFollow++;
    else hFlip++;

    const fm = detectNamedFormation(past);
    if (fm.target !== null) {
      tForm++;
      if (actual === fm.target) hForm++;
    }

    const zv = computeZScoreReversion(past);
    if (Math.abs(zv) >= 2.5) {
      tZ++;
      const predZ: 0 | 1 = zv > 0 ? 1 : 0;
      if (actual === predZ) hZ++;
    }

    const lg = scanAutocorrelation(past);
    if (Math.abs(lg) >= 3) {
      tLag++;
      const predL: 0 | 1 = lg > 0 ? 1 : 0;
      if (actual === predL) hLag++;
    }
  }

  const accScale = (hits: number, tot: number) => {
    if (tot < 4) return 1.0;
    const rate = hits / tot;
    return Math.max(0.55, Math.min(1.85, 1 + (rate - 0.5) * 2.4));
  };

  const followRate = hFollow / sample;
  const flipRate = hFlip / sample;

  return {
    wFollow: Math.max(0.55, Math.min(1.85, 1 + Math.abs(followRate - flipRate) * 2.2)),
    wForm: accScale(hForm, tForm),
    wZrev: accScale(hZ, tZ),
    wLag: accScale(hLag, tLag),
    wFollowMiss: (followRate - flipRate) * 2.0,
  };
}

function detectMarketRegime(
  history: HistoryItem[],
  cBits: (0 | 1)[],
  dBits: (0 | 1)[],
): {
  regime: MarketRegime;
  shiftColor: MarketColor | null;
  shiftDir: MarketDir | null;
} {
  if (history.length < 6) {
    return { regime: 'BALANCED', shiftColor: null, shiftDir: null };
  }

  const cForm = detectNamedFormation(cBits);
  const dForm = detectNamedFormation(dBits);

  const r3C = cBits.slice(0, 3).reduce<number>((a, b) => a + b, 0);
  const p7C = cBits.slice(3, 10);
  const p7CRate = p7C.length ? p7C.reduce<number>((a, b) => a + b, 0) / p7C.length : 0.5;
  const shiftColor: MarketColor | null =
    r3C === 3 && p7CRate <= 0.42 ? 'RED' : r3C === 0 && p7CRate >= 0.58 ? 'GREEN' : null;

  const r3D = dBits.slice(0, 3).reduce<number>((a, b) => a + b, 0);
  const p7D = dBits.slice(3, 10);
  const p7DRate = p7D.length ? p7D.reduce<number>((a, b) => a + b, 0) / p7D.length : 0.5;
  const shiftDir: MarketDir | null =
    r3D === 3 && p7DRate <= 0.42 ? 'HIGH' : r3D === 0 && p7DRate >= 0.58 ? 'LOW' : null;

  if (shiftColor || shiftDir) return { regime: 'SHIFT', shiftColor, shiftDir };
  if (cForm.tag === 'DRAGON' || dForm.tag === 'DRAGON') {
    return {
      regime: 'SURGE_TREND',
      shiftColor: cForm.tag === 'DRAGON' ? (cBits[0] === 1 ? 'RED' : 'GREEN') : null,
      shiftDir: dForm.tag === 'DRAGON' ? (dBits[0] === 1 ? 'HIGH' : 'LOW') : null,
    };
  }
  if (cForm.tag === 'TRIPLE_BLOCK' || dForm.tag === 'TRIPLE_BLOCK') {
    return { regime: 'BLOCK_CYCLE', shiftColor: null, shiftDir: null };
  }
  if (cForm.tag === 'DOUBLE_PAIR' || dForm.tag === 'DOUBLE_PAIR') {
    return { regime: 'DOUBLE_PAIR', shiftColor: null, shiftDir: null };
  }
  if (cForm.tag === 'CHOP' || dForm.tag === 'CHOP') {
    return { regime: 'WHIPSAW_CHOP', shiftColor: null, shiftDir: null };
  }
  return { regime: 'BALANCED', shiftColor: null, shiftDir: null };
}

function hashSeedDigit(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 10;
}

/**
 * Deterministic 12-Module Self-Calibrating Direction-First Signal Engine
 * (16,392 Patterns + Rolling Live Backtest + Exact Digit Cluster Kernel + Cumulative Recovery Shield)
 */
export function computeDeterministicLockedSignal(
  targetPeriod: string,
  history: HistoryItem[],
  source: 'live' | 'local',
): LockedSignal {
  const lockedMap = loadLockedMap();
  const existing = lockedMap[targetPeriod];
  if (existing && (existing.source === 'live' || source === 'local')) {
    return existing;
  }

  const lastHist = history[0] ?? null;
  const recovery = evaluateRecentRecoveryState(lockedMap, history, targetPeriod);

  const cBits: (0 | 1)[] = history.map((h) => (getColor(h.digit) === 'RED' ? 1 : 0));
  const dBits: (0 | 1)[] = history.map((h) => (getDir(h.digit) === 'HIGH' ? 1 : 0));

  // Self-calibrate weights from REAL recent session performance!
  const cCal = calibrateBinaryWeights(cBits);
  const dCal = calibrateBinaryWeights(dBits);

  const cMatrix = scanBinaryMatrix(cBits, COLOR_MATRIX);
  const dMatrix = scanBinaryMatrix(dBits, DIR_MATRIX);
  const analog = scanJointAnalogs(history);
  const markov = scanHigherOrderMarkov(history);
  const cRun = computeRunLengthBias(cBits);
  const dRun = computeRunLengthBias(dBits);
  const cForm = detectNamedFormation(cBits);
  const dForm = detectNamedFormation(dBits);
  const cAuto = scanAutocorrelation(cBits);
  const dAuto = scanAutocorrelation(dBits);
  const { regime, shiftColor, shiftDir } = detectMarketRegime(history, cBits, dBits);
  const cZ = computeZScoreReversion(cBits);
  const dZ = computeZScoreReversion(dBits);

  const cTot = Math.max(1, cMatrix.oneScore + cMatrix.zeroScore);
  const dTot = Math.max(1, dMatrix.oneScore + dMatrix.zeroScore);
  const cBias = { RED: (cMatrix.oneScore / cTot) * 38, GREEN: (cMatrix.zeroScore / cTot) * 38 };
  const dBias = { HIGH: (dMatrix.oneScore / dTot) * 48, LOW: (dMatrix.zeroScore / dTot) * 48 };

  const recent140 = history.slice(0, Math.min(140, history.length));
  const lastD = recent140[0]?.digit ?? null;
  const prev2D = recent140[1]?.digit ?? null;
  const prev3D = recent140[2]?.digit ?? null;
  const lastColor = lastD !== null ? getColor(lastD) : null;
  const lastDir = lastD !== null ? getDir(lastD) : null;

  // STEP 1: Direction-First Scoring (HIGH vs LOW primary lock!)
  const dirScores: Record<MarketDir, number> = {
    HIGH: dBias.HIGH + analog.dirVotes.HIGH * 0.42 + markov.dirMarkov.HIGH * 1.15,
    LOW: dBias.LOW + analog.dirVotes.LOW * 0.42 + markov.dirMarkov.LOW * 1.15,
  };
  if (lastDir) {
    dirScores[lastDir] += dRun.continuationBias * 20 * dCal.wFollow;
    const oppD: MarketDir = lastDir === 'HIGH' ? 'LOW' : 'HIGH';
    dirScores[oppD] -= dRun.continuationBias * 14 * dCal.wFollow;
  }
  if (dForm.target !== null) {
    dirScores[dForm.target === 1 ? 'HIGH' : 'LOW'] += dForm.weight * 1.25 * dCal.wForm;
  }
  dirScores.HIGH += dAuto * dCal.wLag + dZ * dCal.wZrev;
  dirScores.LOW -= dAuto * dCal.wLag + dZ * dCal.wZrev;

  if (shiftDir) dirScores[shiftDir] += 20;

  // Cumulative Recovery Target boost focused directly on winning Direction!
  if (recovery.lossStreak >= 1) {
    const boost = Math.min(64, 24 + recovery.lossStreak * 12);
    if (recovery.lastActualDir && dCal.wFollowMiss >= 0) {
      dirScores[recovery.lastActualDir] += boost * 0.72;
    } else if (recovery.lastMissedDir) {
      const oppM: MarketDir = recovery.lastMissedDir === 'HIGH' ? 'LOW' : 'HIGH';
      dirScores[oppM] += boost * 0.72;
    }
    if (recovery.lastMissedDir) {
      dirScores[recovery.lastMissedDir] -= boost * 0.38;
    }
  }

  dirScores.HIGH += (hashSeedDigit(`drk5-dh-${targetPeriod}`) % 10) * 0.02;
  dirScores.LOW += (hashSeedDigit(`drk5-dl-${targetPeriod}`) % 10) * 0.02;
  const primaryDir: MarketDir = dirScores.HIGH >= dirScores.LOW ? 'HIGH' : 'LOW';

  // STEP 2: Joint Color + Direction Scoring anchored toward primaryDir
  const jointScores: Record<JointState, number> = {
    RED_HIGH: 0,
    RED_LOW: 0,
    GREEN_HIGH: 0,
    GREEN_LOW: 0,
  };

  for (const j of ALL_JOINTS) {
    const { color, direction } = splitJoint(j);
    let score =
      analog.jointVotes[j] * 0.56 +
      markov.markovVotes[j] * 0.92 +
      cBias[color] +
      dBias[direction];

    // Direction-First anchor so winning Direction leads consistently
    if (direction === primaryDir) score += 28;

    if (lastColor) {
      score += (color === lastColor ? cRun.continuationBias * 16 : -cRun.continuationBias * 11) * cCal.wFollow;
    }
    if (cForm.target !== null) {
      const wantC: MarketColor = cForm.target === 1 ? 'RED' : 'GREEN';
      if (color === wantC) score += cForm.weight * cCal.wForm;
    }
    score += (color === 'RED' ? cAuto : -cAuto) * cCal.wLag;
    score += (color === 'RED' ? cZ : -cZ) * cCal.wZrev;

    if (regime === 'SURGE_TREND' && shiftColor && color === shiftColor) score += 16;
    if (regime === 'SHIFT' && shiftColor && color === shiftColor) score += 20;
    if (regime === 'WHIPSAW_CHOP' && lastColor && color !== lastColor) score += 18;

    if (recovery.lossStreak >= 1) {
      const boost = Math.min(62, 24 + recovery.lossStreak * 13);
      if (recovery.lastActualJoint && j === recovery.lastActualJoint) score += boost * 0.85;
      if (recovery.lastMissedColor && color !== recovery.lastMissedColor) score += boost * 0.58;
      if (recovery.missedJoints.has(j)) score -= boost * 0.72;
    }

    score += (hashSeedDigit(`drk5-j-${targetPeriod}-${j}`) % 10) * 0.025;
    jointScores[j] = score;
  }

  const winningJoint = [...ALL_JOINTS].sort((a, b) => jointScores[b] - jointScores[a])[0];
  const { color, direction } = splitJoint(winningJoint);

  // STEP 3: Exact Digit Probability Kernel inside Direction Pool (favors winning Joint, allows best hot digit in same Direction!)
  const dirPool = DIR_POOLS[direction];
  const jointSet = new Set(JOINT_POOLS[winningJoint]);
  const freq = new Array<number>(10).fill(0);
  const gap = new Array<number>(10).fill(recent140.length + 5);
  const m1 = new Array<number>(10).fill(0);
  const m2 = new Array<number>(10).fill(0);
  const m3 = new Array<number>(10).fill(0);
  const neighborHeat = new Array<number>(10).fill(0);

  for (let i = 0; i < recent140.length; i++) {
    const d = recent140[i].digit;
    freq[d] += 1;
    if (gap[d] > i) gap[d] = i;
    const dec = Math.exp(-i / 58);

    // Recent ±1 neighbor digit cluster heat
    if (i < 16) {
      const w = (16 - i) * 0.14;
      neighborHeat[d] += w;
      if (d - 1 >= 0) neighborHeat[d - 1] += w * 0.35;
      if (d + 1 <= 9) neighborHeat[d + 1] += w * 0.35;
    }

    if (i + 1 < recent140.length && lastD !== null && recent140[i + 1].digit === lastD) {
      m1[d] += 2.2 * dec;
      if (i + 2 < recent140.length && prev2D !== null && recent140[i + 2].digit === prev2D) {
        m2[d] += 6.2 * dec;
        if (i + 3 < recent140.length && prev3D !== null && recent140[i + 3].digit === prev3D) {
          m3[d] += 12.0 * dec;
        }
      }
    }
  }

  const avgFreq = recent140.length > 0 ? recent140.length / 10 : 1;
  const freshDirPool = dirPool.filter((d) => d !== lastD && !recovery.missedDigits.has(d));
  const poolStep = freshDirPool.length > 0 ? freshDirPool : dirPool.filter((d) => d !== lastD);
  const finalPool = poolStep.length > 0 ? poolStep : dirPool;

  const chosenDigit = finalPool
    .map((digit) => {
      let score = 0;
      if (jointSet.has(digit)) score += 9.5; // Strong synergy with winning Color+Direction
      score += analog.digitVotes[digit] * 0.68;
      score += m3[digit] * 4.2 + m2[digit] * 3.6 + m1[digit] * 2.5;
      score += neighborHeat[digit] * 1.1;
      score += Math.min(20, gap[digit]) * 0.68;
      score += Math.max(0, avgFreq - freq[digit]) * 1.3;
      score += ((digit * 17 + hashSeedDigit(`drk5-d-${targetPeriod}`)) % 10) * 0.03;
      return { digit, score };
    })
    .sort((a, b) => b.score - a.score)[0].digit;

  const finalColor = getColor(chosenDigit);
  const finalDir = getDir(chosenDigit);

  const locked: LockedSignal = {
    targetPeriod,
    digit: chosenDigit,
    color: finalColor,
    direction: finalDir,
    jointState: getJointState(chosenDigit),
    regime,
    recoveryLevel: recovery.lossStreak,
    source,
    analyzedCount: recent140.length,
    analogMatches: analog.matches,
    strategyCount: 12,
    patternBankSize: TOTAL_PATTERN_BANK,
    lastHistoryPeriod: lastHist?.period ?? null,
    lastHistoryDigit: lastHist?.digit ?? null,
    lockedAt: Date.now(),
  };

  saveLockedSignal(locked);
  return locked;
}

export function getCurrentUtcPeriod(date: Date = new Date()): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const totalMinutes = date.getUTCHours() * 60 + date.getUTCMinutes() + 1;
  return `${yyyy}${mm}${dd}10001${String(totalMinutes).padStart(4, '0')}`;
}

export function getCurrentUtcPeriodEndTime(nowMs: number = Date.now()): number {
  return (Math.floor(nowMs / 60000) + 1) * 60000;
}

function buildLocalHistoryFallback(nowMs: number, count = 140): HistoryItem[] {
  const list: HistoryItem[] = [];
  for (let i = 1; i <= count; i++) {
    const p = getCurrentUtcPeriod(new Date(nowMs - i * 60000));
    list.push({ period: p, digit: hashSeedDigit(`drk5-1m-${p}-res`) });
  }
  return list;
}

export function getShortPeriod3(period: string): string {
  if (!period) return '---';
  return period.slice(-3);
}

function parseSingleDigit(value: unknown): number | null {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 9) {
    return value;
  }
  if (typeof value === 'string' && /^[0-9]$/.test(value.trim())) {
    return Number(value.trim());
  }
  return null;
}

async function fetchJsonText(url: string, parentSignal?: AbortSignal): Promise<unknown> {
  const sep = url.includes('?') ? '&' : '?';
  const localController = new AbortController();
  const timeoutId = window.setTimeout(() => localController.abort(), 3000);
  const onParentAbort = () => localController.abort();
  parentSignal?.addEventListener('abort', onParentAbort, { once: true });
  try {
    const res = await fetch(`${url}${sep}ts=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      signal: localController.signal,
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return null;
    }
  } finally {
    window.clearTimeout(timeoutId);
    parentSignal?.removeEventListener('abort', onParentAbort);
  }
}

function extractHistoryList(payload: unknown): HistoryItem[] {
  if (!payload || typeof payload !== 'object') return [];
  const root = payload as Record<string, unknown>;
  const data =
    root.data && typeof root.data === 'object' ? (root.data as Record<string, unknown>) : null;
  const rawList = Array.isArray(data?.list)
    ? data.list
    : Array.isArray(root.list)
      ? root.list
      : Array.isArray(payload)
        ? payload
        : [];
  const parsed: HistoryItem[] = [];
  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const period = String(rec.issueNumber ?? rec.issue ?? '').trim();
    const digit = parseSingleDigit(rec.number ?? rec.num);
    if (period.length > 4 && digit !== null) parsed.push({ period, digit });
  }
  return parsed;
}

function incrementPeriod(period: string): string {
  try {
    return (BigInt(period) + 1n).toString();
  } catch {
    return period;
  }
}

function mergeHistories(a: HistoryItem[], b: HistoryItem[]): HistoryItem[] {
  const byPeriod = new Map<string, HistoryItem>();
  for (const item of [...a, ...b]) {
    if (!byPeriod.has(item.period)) byPeriod.set(item.period, item);
  }
  return Array.from(byPeriod.values()).sort((x, y) => {
    try {
      const bx = BigInt(x.period);
      const by = BigInt(y.period);
      return by > bx ? 1 : by < bx ? -1 : 0;
    } catch {
      return y.period.localeCompare(x.period);
    }
  });
}

export async function syncLiveWingo1M(signal?: AbortSignal): Promise<LiveWingoSnapshot> {
  const now = Date.now();
  let currentIssue = getCurrentUtcPeriod(new Date(now));
  let endTime = getCurrentUtcPeriodEndTime(now);

  const [timerJson, arHistJson, backupHistJson] = await Promise.all([
    fetchJsonText(API_1M_TIMER, signal).catch(() => null),
    fetchJsonText(API_1M_AR, signal).catch(() => null),
    fetchJsonText(API_1M_500, signal).catch(() => null),
  ]);

  if (timerJson && typeof timerJson === 'object') {
    const tRoot = timerJson as Record<string, unknown>;
    const current =
      tRoot.current && typeof tRoot.current === 'object'
        ? (tRoot.current as Record<string, unknown>)
        : null;
    if (current?.issueNumber) {
      const upIssue = String(current.issueNumber).trim();
      if (upIssue.length > 4) currentIssue = upIssue;
    }
    const upEnd = Number(current?.endTime);
    if (Number.isFinite(upEnd) && upEnd > now) endTime = upEnd;
  }

  const liveHistory = mergeHistories(
    extractHistoryList(arHistJson),
    extractHistoryList(backupHistJson),
  );

  const latestDone = liveHistory[0]?.period ?? null;
  let targetPeriod = currentIssue;
  if (latestDone) {
    try {
      if (BigInt(targetPeriod) <= BigInt(latestDone)) {
        targetPeriod = incrementPeriod(latestDone);
      }
    } catch {
      // keep currentIssue
    }
  }

  if (liveHistory.length >= 6) {
    const lockedSignal = computeDeterministicLockedSignal(targetPeriod, liveHistory, 'live');
    return { currentIssue: targetPeriod, endTime, history: liveHistory, lockedSignal, source: 'live' };
  }

  const fallbackHistory = buildLocalHistoryFallback(now, 140);
  const lockedSignal = computeDeterministicLockedSignal(targetPeriod, fallbackHistory, 'local');
  return { currentIssue: targetPeriod, endTime, history: fallbackHistory, lockedSignal, source: 'local' };
}

export function getInitialLocalSnapshot(nowMs: number = Date.now()): LiveWingoSnapshot {
  const targetPeriod = getCurrentUtcPeriod(new Date(nowMs));
  const endTime = getCurrentUtcPeriodEndTime(nowMs);
  const history = buildLocalHistoryFallback(nowMs, 140);
  const lockedSignal = computeDeterministicLockedSignal(targetPeriod, history, 'local');
  return { currentIssue: targetPeriod, endTime, history, lockedSignal, source: 'local' };
}

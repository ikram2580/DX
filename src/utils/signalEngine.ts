export interface LiveMarketResult {
  period: string;
  digit: number;
}

export interface LiveWingoSnapshot {
  currentIssue: string;
  endTime: number;
  latestResult: LiveMarketResult | null;
}

export const SIGNAL_VIDEO_URL = './assets/aistudio/ssstik.io_1797952413983_0dd8dfc2.mp4';
export const SITE_BACKGROUND_URL = 'https://neoxclub12.com/register?inviteCode=YJBB5BN';

// Exact 1-minute WinGo API endpoints
const API_1M_TIMER = 'https://draw.ar-lottery01.com/WinGo/WinGo_1M.json';
const API_1M_AR = 'https://draw.ar-lottery01.com/WinGo/WinGo_1M/GetHistoryIssuePage.json';
const API_1M_500 =
  'https://sky-predictor-1012593186417.asia-southeast1.run.app/api/wingo-history-1m-500';

export function getCurrentUtcPeriod(date: Date = new Date()): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const totalMinutes = date.getUTCHours() * 60 + date.getUTCMinutes() + 1;
  const periodSuffix = 10000 + totalMinutes;
  const hashCode = String(periodSuffix).padStart(6, '0');
  return `${yyyy}${mm}${dd}100${hashCode}`;
}

export function getCurrentUtcPeriodEndTime(nowMs: number = Date.now()): number {
  const step = 60000;
  return (Math.floor(nowMs / step) + 1) * step;
}

export function getDigitBallSrc(digit: number): string {
  const clamped = Math.max(0, Math.min(9, Math.floor(digit)));
  return `./assets/nexo/ball_${clamped}.svg`;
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
  const timeoutId = window.setTimeout(() => localController.abort(), 2500);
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

function extractLatestFromHistoryPayload(payload: unknown): LiveMarketResult | null {
  if (!payload || typeof payload !== 'object') return null;
  const root = payload as Record<string, unknown>;
  const data =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : null;

  const list = Array.isArray(data?.list)
    ? data.list
    : Array.isArray(root.list)
      ? root.list
      : Array.isArray(payload)
        ? payload
        : null;

  if (!list || list.length === 0) return null;

  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const period = String(rec.issueNumber ?? rec.issue ?? '').trim();
    const digit = parseSingleDigit(rec.number ?? rec.num);
    if (period.length > 4 && digit !== null) {
      return { period, digit };
    }
  }
  return null;
}

function pickNewestResult(
  a: LiveMarketResult | null,
  b: LiveMarketResult | null,
): LiveMarketResult | null {
  if (!a) return b;
  if (!b) return a;
  try {
    return BigInt(b.period) > BigInt(a.period) ? b : a;
  } catch {
    return b.period > a.period ? b : a;
  }
}

export async function syncLiveWingo1M(signal?: AbortSignal): Promise<LiveWingoSnapshot> {
  const now = Date.now();
  let currentIssue = getCurrentUtcPeriod(new Date(now));
  let endTime = getCurrentUtcPeriodEndTime(now);

  // Race timer and both 1-minute history APIs in parallel for lowest latency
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
    if (Number.isFinite(upEnd) && upEnd > now) {
      endTime = upEnd;
    }
  }

  const latestResult = pickNewestResult(
    extractLatestFromHistoryPayload(arHistJson),
    extractLatestFromHistoryPayload(backupHistJson),
  );

  return {
    currentIssue,
    endTime,
    latestResult,
  };
}

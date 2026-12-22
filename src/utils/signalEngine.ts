export type SignalPrediction = 'BIG' | 'SMALL';

export interface SignalResult {
  hashCode: string;
  periodSuffix: number;
  pred: SignalPrediction;
  singleNum: number;
}

export interface SignalHistoryEntry {
  id: string;
  fullPeriod: string;
  shortPeriod: string;
  digit: number;
  pred: SignalPrediction;
  colorName: 'Green' | 'Red' | 'Violet';
  timestamp: number;
}

export interface DigitColorMeta {
  name: 'Green' | 'Red' | 'Violet';
  textClass: string;
  dotColor: string;
}

const B_POOL = [5, 6, 7, 8, 9] as const;
const S_POOL = [0, 1, 2, 3, 4] as const;

export function getPeriodAndResult(date: Date = new Date()): SignalResult {
  const utcHours = date.getUTCHours();
  const utcMinutes = date.getUTCMinutes() + 1;
  const totalMinutes = utcHours * 60 + utcMinutes;
  const periodSuffix = 10000 + totalMinutes;
  const hashCode = String(periodSuffix).padStart(6, '0');
  const seed = periodSuffix * 9301 + 49297;
  const rnd = (seed % 233280) / 233280;
  const pred: SignalPrediction = rnd < 0.5 ? 'BIG' : 'SMALL';
  const pool = pred === 'BIG' ? B_POOL : S_POOL;
  const singleNum = pool[(periodSuffix * 13) % pool.length];
  return { hashCode, periodSuffix, pred, singleNum };
}

export function formatFullPeriod(hashCode: string, date: Date = new Date()): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  return `${yyyy}${mm}${dd}100${hashCode}`;
}

export function getDigitBallSrc(digit: number): string {
  const clamped = Math.max(0, Math.min(9, Math.floor(digit)));
  return `./assets/nexo/ball_${clamped}.svg`;
}

export function getDigitColorMeta(digit: number): DigitColorMeta {
  if (digit === 0 || digit === 5) {
    return {
      name: 'Violet',
      textClass: 'text-[#c984ff]',
      dotColor: '#a838ff',
    };
  }
  if (digit === 1 || digit === 3 || digit === 7 || digit === 9) {
    return {
      name: 'Green',
      textClass: 'text-[#39e59c]',
      dotColor: '#1bc97a',
    };
  }
  return {
    name: 'Red',
    textClass: 'text-[#ff3b3b]',
    dotColor: '#ff1a24',
  };
}

export const SIGNAL_VIDEO_URL = './assets/aistudio/ssstik.io_1797952413983_0dd8dfc2.mp4';
export const SITE_BACKGROUND_URL = 'https://neoxclub12.com/register?inviteCode=YJBB5BN';

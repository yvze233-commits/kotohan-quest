// SM-2 风格间隔重复。只用于假名与单词卡片。

export type SrsGrade = 1 | 2 | 3 | 4; // 1=忘了 2=模糊 3=记得 4=简单

export interface SrsRecord {
  id: string;
  reps: number;
  lapses: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: number;
  lastReviewedAt: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_MS = 60 * 1000;

/** 间隔 ≥ 7 天视为「已掌握」：至少隔了一周还能记住 */
export const MASTERED_INTERVAL = 7;

export function nextInterval(prev: SrsRecord | undefined, grade: SrsGrade): number {
  if (grade === 1) return 10 / (24 * 60); // 10 分钟
  const reps = (prev?.reps ?? 0) + 1;
  const ef = prev?.easeFactor ?? 2.5;
  if (reps === 1) return grade === 4 ? 4 : grade === 3 ? 1 : 0.25;
  if (reps === 2) return grade === 4 ? 8 : grade === 3 ? 3 : 1;
  const base = Math.max(1, prev?.intervalDays ?? 1);
  const mult = grade === 4 ? ef * 1.3 : grade === 3 ? ef : 1.2;
  return Math.round(base * mult * 10) / 10;
}

export function reviewRecord(prev: SrsRecord | undefined, id: string, grade: SrsGrade, now = Date.now()): SrsRecord {
  const ef = prev?.easeFactor ?? 2.5;
  const interval = nextInterval(prev, grade);
  if (grade === 1) {
    return {
      id,
      reps: 0,
      lapses: (prev?.lapses ?? 0) + 1,
      intervalDays: interval,
      easeFactor: Math.max(1.3, ef - 0.2),
      nextReviewAt: now + 10 * MIN_MS,
      lastReviewedAt: now,
    };
  }
  const efDelta = grade === 4 ? 0.15 : grade === 3 ? 0 : -0.15;
  return {
    id,
    reps: (prev?.reps ?? 0) + 1,
    lapses: prev?.lapses ?? 0,
    intervalDays: interval,
    easeFactor: Math.min(3, Math.max(1.3, ef + efDelta)),
    nextReviewAt: now + interval * DAY_MS,
    lastReviewedAt: now,
  };
}

export const isDue = (r: SrsRecord, now = Date.now()) => r.nextReviewAt <= now;
export const isMastered = (r?: SrsRecord) => !!r && r.intervalDays >= MASTERED_INTERVAL;

export function formatInterval(days: number): string {
  if (days < 1 / 24) return `${Math.max(1, Math.round(days * 24 * 60))} 分钟`;
  if (days < 1) return `${Math.round(days * 24)} 小时`;
  if (days < 30) return `${Math.round(days)} 天`;
  if (days < 365) return `${Math.round(days / 30)} 个月`;
  return `${(days / 365).toFixed(1)} 年`;
}

export function formatUntil(ts: number, now = Date.now()): string {
  const diff = ts - now;
  if (diff <= 0) return "现在";
  return `${formatInterval(diff / DAY_MS)}后`;
}

// Genuine SM-2 / FSRS-inspired Spaced Repetition Engine for Kana, N5 Vocab & Grammar

export type SrsGrade = 1 | 2 | 3 | 4; // 1=Again(忘), 2=Hard(模糊), 3=Good(记得), 4=Easy(秒答)

export interface SrsRecord {
  id: string;
  kind: "kana" | "word" | "grammar";
  reps: number;
  lapses: number;
  intervalDays: number;
  easeFactor: number;
  mastery: number; // 0..100
  nextReviewAt: number; // epoch ms
  lastReviewedAt: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function createInitialRecord(id: string, kind: SrsRecord["kind"]): SrsRecord {
  return {
    id,
    kind,
    reps: 0,
    lapses: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    mastery: 0,
    nextReviewAt: Date.now(),
    lastReviewedAt: Date.now(),
  };
}

export function reviewRecord(
  prev: SrsRecord | undefined,
  id: string,
  kind: SrsRecord["kind"],
  grade: SrsGrade
): SrsRecord {
  const base = prev ? { ...prev } : createInitialRecord(id, kind);
  const now = Date.now();

  if (grade === 1) {
    // Again: reset short review in 10 minutes & increment lapses
    return {
      ...base,
      reps: 0,
      lapses: base.lapses + 1,
      intervalDays: 0.007,
      easeFactor: Math.max(1.3, base.easeFactor - 0.2),
      mastery: Math.max(10, base.mastery - 22),
      nextReviewAt: now + 10 * 60 * 1000,
      lastReviewedAt: now,
    };
  }

  const nextReps = base.reps + 1;
  let nextInterval = 1;
  if (nextReps === 1) {
    nextInterval = grade === 4 ? 3 : grade === 3 ? 1 : 0.5;
  } else if (nextReps === 2) {
    nextInterval = grade === 4 ? 7 : grade === 3 ? 4 : 2;
  } else {
    const mult = grade === 4 ? base.easeFactor * 1.3 : grade === 3 ? base.easeFactor : 1.2;
    nextInterval = Math.round(Math.max(1, base.intervalDays * mult) * 10) / 10;
  }

  const efDelta = grade === 4 ? 0.15 : grade === 3 ? 0.04 : -0.12;
  const masteryGain = grade === 4 ? 34 : grade === 3 ? 24 : 12;

  return {
    ...base,
    reps: nextReps,
    intervalDays: nextInterval,
    easeFactor: Math.max(1.3, Math.min(3.0, base.easeFactor + efDelta)),
    mastery: Math.min(100, base.mastery + masteryGain),
    nextReviewAt: now + nextInterval * DAY_MS,
    lastReviewedAt: now,
  };
}

export function isDue(rec: SrsRecord, now = Date.now()): boolean {
  return rec.nextReviewAt <= now;
}

export function formatNextInterval(days: number): string {
  if (days < 0.05) return "10 分钟后";
  if (days < 1) return `${Math.round(days * 24)} 小时后`;
  if (days < 30) return `${Math.round(days)} 天后`;
  return `${Math.round(days / 30)} 个月后`;
}

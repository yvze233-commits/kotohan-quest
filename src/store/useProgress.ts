"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { reviewRecord, SrsGrade, SrsRecord } from "@/lib/srs";

export interface DayLog {
  lessons: number;
  reviews: number;
  xp: number;
}

export type KaraokeStyle = "halo" | "capsule" | "apple";

export interface LessonResult {
  completedAt: number;
  accuracy: number; // 0..1
  times: number;
}

interface ProgressState {
  records: Record<string, SrsRecord>;
  lessons: Record<string, LessonResult>;
  days: Record<string, DayLog>;
  soundEnabled: boolean;
  slowSpeech: boolean;
  dailyGoalXp: number;
  karaokeStyle: KaraokeStyle;

  /** 完成一节课：写入课程结果，并把条目放进复习队列 */
  completeLesson: (lessonId: string, accuracy: number, itemGrades: Record<string, SrsGrade>, xp: number) => void;
  /** 复习一张卡 */
  review: (itemId: string, grade: SrsGrade) => void;
  toggleSound: () => void;
  toggleSlowSpeech: () => void;
  setDailyGoal: (xp: number) => void;
  setKaraokeStyle: (style: KaraokeStyle) => void;
  resetAll: () => void;
}

export function dayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function bump(days: Record<string, DayLog>, patch: Partial<DayLog>): Record<string, DayLog> {
  const k = dayKey();
  const cur = days[k] ?? { lessons: 0, reviews: 0, xp: 0 };
  return {
    ...days,
    [k]: {
      lessons: cur.lessons + (patch.lessons ?? 0),
      reviews: cur.reviews + (patch.reviews ?? 0),
      xp: cur.xp + (patch.xp ?? 0),
    },
  };
}

const initial = {
  records: {} as Record<string, SrsRecord>,
  lessons: {} as Record<string, LessonResult>,
  days: {} as Record<string, DayLog>,
  soundEnabled: true,
  slowSpeech: false,
  dailyGoalXp: 30,
  karaokeStyle: "halo" as KaraokeStyle,
};

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      ...initial,

      completeLesson: (lessonId, accuracy, itemGrades, xp) =>
        set((s) => {
          const now = Date.now();
          const records = { ...s.records };
          for (const [id, grade] of Object.entries(itemGrades)) {
            // 已在复习队列中的条目不重置进度，只在首次学习时入库
            if (!records[id]) records[id] = reviewRecord(undefined, id, grade, now);
          }
          const prev = s.lessons[lessonId];
          return {
            records,
            lessons: {
              ...s.lessons,
              [lessonId]: {
                completedAt: now,
                accuracy: Math.max(accuracy, prev?.accuracy ?? 0),
                times: (prev?.times ?? 0) + 1,
              },
            },
            days: bump(s.days, { lessons: 1, xp }),
          };
        }),

      review: (itemId, grade) =>
        set((s) => ({
          records: { ...s.records, [itemId]: reviewRecord(s.records[itemId], itemId, grade) },
          days: bump(s.days, { reviews: 1, xp: grade === 1 ? 1 : 2 }),
        })),

      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
      toggleSlowSpeech: () => set((s) => ({ slowSpeech: !s.slowSpeech })),
      setDailyGoal: (dailyGoalXp) => set({ dailyGoalXp }),
      setKaraokeStyle: (karaokeStyle) => set({ karaokeStyle }),
      resetAll: () => set({ ...initial }),
    }),
    { name: "kujira-progress-v2", version: 1 }
  )
);

/** 连续学习天数：从今天（今天还没学则从昨天）往前数 */
export function computeStreak(days: Record<string, DayLog>): number {
  const active = (k: string) => (days[k]?.xp ?? 0) > 0;
  const d = new Date();
  if (!active(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (active(dayKey(d))) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** localStorage 在服务端不可用：挂载后再渲染依赖进度的内容，避免水合不一致 */
export function useHydrated(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(true), []);
  return ok;
}

"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { reviewRecord, SrsGrade, SrsRecord } from "@/lib/srs";

export type StudioPanel =
  | null
  | "kana-dojo"
  | "curriculum"
  | "sentence-lab"
  | "srs-review"
  | "reading-story";

interface LearningState {
  activeStudio: StudioPanel;
  kanaInitialTab: "practice" | "table";
  soundEnabled: boolean;
  slowSpeech: boolean;
  xp: number;
  todayReviewed: number;
  streakDays: number;
  bestWpm: number;
  records: Record<string, SrsRecord>;
  whaleJp: string;
  whaleZh: string;

  openStudio: (panel: StudioPanel, opts?: { kanaTab?: "practice" | "table" }) => void;
  toggleSound: () => void;
  toggleSlowSpeech: () => void;
  recordReview: (id: string, kind: SrsRecord["kind"], grade: SrsGrade, xpGain?: number) => void;
  updateBestWpm: (wpm: number) => void;
  setWhale: (jp: string, zh: string) => void;
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      activeStudio: null,
      kanaInitialTab: "practice",
      soundEnabled: true,
      slowSpeech: false,
      xp: 0,
      todayReviewed: 0,
      streakDays: 1,
      bestWpm: 0,
      records: {},
      whaleJp: "いっしょに N5 を せいふくしよう！",
      whaleZh: "从 104 音打字、N5 词库语法、句子听力到科学 SRS 复习，今天想先打开哪个工坊？",

      openStudio: (activeStudio, opts) =>
        set((s) => ({
          activeStudio,
          kanaInitialTab: opts?.kanaTab ?? (activeStudio === "kana-dojo" ? "practice" : s.kanaInitialTab),
        })),
      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
      toggleSlowSpeech: () => set((s) => ({ slowSpeech: !s.slowSpeech })),

      recordReview: (id, kind, grade, xpGain = 10) =>
        set((s) => {
          const updated = reviewRecord(s.records[id], id, kind, grade);
          return {
            records: { ...s.records, [id]: updated },
            xp: s.xp + (grade === 1 ? 2 : xpGain),
            todayReviewed: s.todayReviewed + 1,
          };
        }),

      updateBestWpm: (wpm) =>
        set((s) => ({ bestWpm: Math.max(s.bestWpm, wpm) })),

      setWhale: (whaleJp, whaleZh) => set({ whaleJp, whaleZh }),
    }),
    {
      name: "kujira-n5-srs-v1",
      partialize: (s) => ({
        soundEnabled: s.soundEnabled,
        slowSpeech: s.slowSpeech,
        xp: s.xp,
        todayReviewed: s.todayReviewed,
        streakDays: s.streakDays,
        bestWpm: s.bestWpm,
        records: s.records,
      }),
    }
  )
);

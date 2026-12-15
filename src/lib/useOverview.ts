"use client";

import { useMemo } from "react";
import { ALL_LESSONS, getItem, Lesson, STAGES } from "@/data/course";
import { isDue, isMastered } from "@/lib/srs";
import { computeStreak, dayKey, useProgress } from "@/store/useProgress";

export function useOverview() {
  const records = useProgress((s) => s.records);
  const lessons = useProgress((s) => s.lessons);
  const days = useProgress((s) => s.days);
  const dailyGoalXp = useProgress((s) => s.dailyGoalXp);

  return useMemo(() => {
    const now = Date.now();
    const recs = Object.values(records).filter((r) => getItem(r.id));
    const due = recs.filter((r) => isDue(r, now)).sort((a, b) => a.nextReviewAt - b.nextReviewAt);
    const upcoming = recs.filter((r) => !isDue(r, now)).sort((a, b) => a.nextReviewAt - b.nextReviewAt)[0];

    const count = (kind: string) => {
      const list = recs.filter((r) => getItem(r.id)?.kind === kind);
      return { learned: list.length, mastered: list.filter(isMastered).length };
    };

    const nextLesson: Lesson | undefined = ALL_LESSONS.find((l) => !lessons[l.id]);
    const doneCount = ALL_LESSONS.filter((l) => lessons[l.id]).length;
    const today = days[dayKey()] ?? { lessons: 0, reviews: 0, xp: 0 };

    const stageProgress = STAGES.map((s) => {
      const playable = s.lessons.filter((l) => l.type !== "planned");
      return {
        id: s.id,
        done: playable.filter((l) => lessons[l.id]).length,
        total: playable.length,
        planned: s.lessons.length - playable.length,
      };
    });

    return {
      due,
      dueCount: due.length,
      upcoming,
      hira: count("hira"),
      kata: count("kata"),
      word: count("word"),
      nextLesson,
      doneCount,
      totalLessons: ALL_LESSONS.length,
      isNewUser: doneCount === 0 && recs.length === 0,
      today,
      goalXp: dailyGoalXp,
      streak: computeStreak(days),
      stageProgress,
    };
  }, [records, lessons, days, dailyGoalXp]);
}

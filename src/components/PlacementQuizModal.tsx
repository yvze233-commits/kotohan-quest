"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Sparkles, Target, X } from "lucide-react";
import { PLACEMENT_QUESTIONS } from "@/data/grammarLabData";
import { sfxComplete, sfxCorrect, sfxWrong } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import { useProgress } from "@/store/useProgress";

export interface PlacementResult {
  volume: "zero" | "bridge" | "n5" | "n4" | "n3";
  lessonId: string;
  badgeZh: string;
  badgeEn: string;
  descZh: string;
  descEn: string;
  score: number;
}

function evaluatePlacement(correctByTier: Record<string, number>, totalScore: number): PlacementResult {
  if (totalScore >= 7 && (correctByTier.n3 ?? 0) >= 1) {
    return {
      volume: "n3",
      lessonId: "n3-05",
      badgeZh: "JLPT N3 进阶玩家",
      badgeEn: "JLPT N3 Advanced",
      descZh: "你的基础与 N4 核心变形非常扎实！推荐直接从 N3 实战语法与长难句起步，同步刷 N3 真题道场。",
      descEn: "Solid foundation through N4! Jump straight into N3 real-talk grammar and JLPT N3 Exam Dojo.",
      score: totalScore,
    };
  }
  if (totalScore >= 5 && (correctByTier.n4 ?? 0) >= 1) {
    return {
      volume: "n4",
      lessonId: "n4-01",
      badgeZh: "JLPT N4 口语起飞段",
      badgeEn: "JLPT N4 Spoken Fluency",
      descZh: "假名与 N5 基础已经过关！建议直接切入 N4 进阶路线，重点攻克て形口语、可能态、条件与被动使役。",
      descEn: "Kana & N5 basics are solid! Jump straight into N4 for spoken contractions, conditionals, passive & causative.",
      score: totalScore,
    };
  }
  if (totalScore >= 3) {
    return {
      volume: "n5",
      lessonId: (correctByTier.n5 ?? 0) >= 2 ? "n5-19" : "n5-01",
      badgeZh: (correctByTier.n5 ?? 0) >= 2 ? "N5 语法桥梁强化段" : "JLPT N5 日常会话起航",
      badgeEn: (correctByTier.n5 ?? 0) >= 2 ? "N5 Grammar Bridge" : "JLPT N5 Core Start",
      descZh:
        (correctByTier.n5 ?? 0) >= 2
          ? "日常词句不错，但形容词变形与动词て形/简体还需打牢！推荐直达「N5 核心语法桥梁（第 19 课）」无缝通 N4。"
          : "假名拼读已熟悉，推荐直接进入 JLPT N5 海街日常会话第 1 课，开始真实场景开口！",
      descEn:
        (correctByTier.n5 ?? 0) >= 2
          ? "Great basics — jump into the N5 Core Grammar Bridge (L.19) to master adjectives, te-form & plain forms!"
          : "You know Kana! Jump directly into JLPT N5 Everyday Conversation Lesson 1.",
      score: totalScore,
    };
  }
  if (totalScore >= 1) {
    return {
      volume: "bridge",
      lessonId: "pre-01",
      badgeZh: "Pre-N5 入门过渡桥",
      badgeEn: "Pre-N5 Smooth Bridge",
      descZh: "认得部分假名但还不够熟练，推荐从「入门过渡桥 Pre-N5」开始，用零压力 2 拍拼读丝滑衔接 N5！",
      descEn: "You recognize some kana — start with the Pre-N5 Bridge to blend real words effortlessly!",
      score: totalScore,
    };
  }
  return {
    volume: "zero",
    lessonId: "hira-1",
    badgeZh: "零基础 · 海街启程",
    badgeEn: "Zero Start · Kana Journey",
    descZh: "从零起步完全没问题！跟着汐和菲比从「平假名 あ行・か行」开始，看插画听动漫台词轻松入门。",
    descEn: "Zero experience is totally welcome! Start from Hiragana A & K rows with anime art and quotes.",
    score: totalScore,
  };
}

export function PlacementQuizModal({
  open,
  onClose,
  onApplyVolume,
}: {
  open: boolean;
  onClose: () => void;
  onApplyVolume: (vol: "zero" | "bridge" | "n5" | "n4" | "n3") => void;
}) {
  const { isEn, pick } = useI18n();
  const sound = useProgress((s) => s.soundEnabled);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [tierHits, setTierHits] = useState<Record<string, number>>({});
  const [result, setResult] = useState<PlacementResult | null>(null);
  const answerTimerRef = useRef<number | null>(null);

  const clearAnswerTimer = () => {
    if (answerTimerRef.current !== null) {
      window.clearTimeout(answerTimerRef.current);
      answerTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) clearAnswerTimer();
    return clearAnswerTimer;
  }, [open]);

  if (!open) return null;

  const q = PLACEMENT_QUESTIONS[step];

  const handleReset = () => {
    clearAnswerTimer();
    setStep(0);
    setPicked(null);
    setScore(0);
    setTierHits({});
    setResult(null);
  };

  const handleChoose = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    const ok = optIdx === q.answer;
    const nextScore = ok ? score + 1 : score;
    const nextTierHits = ok ? { ...tierHits, [q.tier]: (tierHits[q.tier] ?? 0) + 1 } : tierHits;
    if (ok) sfxCorrect(sound);
    else sfxWrong(sound);

    answerTimerRef.current = window.setTimeout(() => {
      answerTimerRef.current = null;
      setScore(nextScore);
      setTierHits(nextTierHits);
      if (step + 1 >= PLACEMENT_QUESTIONS.length) {
        sfxComplete(sound);
        setResult(evaluatePlacement(nextTierHits, nextScore));
      } else {
        setStep((s) => s + 1);
        setPicked(null);
      }
    }, 420);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={handleClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#040814]/82 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop w-full max-w-lg overflow-hidden border-2 border-[#ffe135] bg-[#071127]/98 p-6 text-white shadow-[8px_8px_0_#050a18]"
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-[#ffe135]" />
            <h2 className="text-base font-black sm:text-lg">
              {pick("1 分钟日语水平智能定级", "1-Minute Adaptive Placement Check")}
            </h2>
          </div>
          <button
            type="button"
              onClick={handleClose}
            aria-label={pick("关闭定级测试", "Close placement check")}
            className="grid h-8 w-8 cursor-pointer place-items-center border border-white/30 bg-white/10 text-white hover:bg-white hover:text-[#050a18]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {result ? (
          <div className="mt-5 text-center">
            <span className="inline-flex items-center gap-1.5 bg-[#ffe135] px-3 py-1 text-xs font-black text-[#050a18]">
              <Sparkles className="h-3.5 w-3.5" /> {pick(`定级得分 ${result.score} / 8`, `SCORE ${result.score} / 8`)}
            </span>
            <h3 className="mt-3 text-2xl font-black text-white">
              {isEn ? result.badgeEn : result.badgeZh}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/78">
              {isEn ? result.descEn : result.descZh}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onApplyVolume(result.volume);
                  handleReset();
                  onClose();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#050a18] bg-[#ffe135] px-4 py-2 text-xs font-black text-[#050a18] hover:bg-white"
              >
                <Check className="h-4 w-4" /> {pick("切到推荐卷轴看课表", "Switch to Recommended Stage")}
              </button>
              <Link
                href={`/lesson/${result.lessonId}`}
                onClick={() => {
                  handleReset();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 border border-[#00d4ff] bg-[#00d4ff]/20 px-4 py-2 text-xs font-black text-[#7dd3fc] hover:bg-[#00d4ff] hover:text-[#050a18]"
              >
                {pick("直接开始推荐第一课", "Start Recommended Lesson")} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-bold text-white/65">
              <span>
                Q{step + 1} / {PLACEMENT_QUESTIONS.length} ·{" "}
                <span className="text-[#7dd3fc]">{q.tierLabel}</span>
              </span>
              <div className="h-1.5 w-32 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full bg-[#ffe135] transition-all"
                  style={{ width: `${((step + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }}
                />
              </div>
            </div>

            <p className="mt-3 text-base font-black text-white">
              {isEn ? q.questionEn : q.questionZh}
            </p>
            {q.promptJp && (
              <div className="jp mt-2 border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-base font-black text-[#ffe135]" lang="ja">
                {q.promptJp}
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {q.options.map((opt, oi) => {
                const isSel = picked === oi;
                const isRight = oi === q.answer;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleChoose(oi)}
                    className={`jp cursor-pointer border-2 px-3.5 py-3 text-left text-sm font-black transition-all ${
                      picked === null
                        ? "border-white/25 bg-[#0c1a38] text-white hover:border-[#ffe135]"
                        : isRight
                        ? "border-ok bg-ok/25 text-[#86efac]"
                        : isSel
                        ? "border-bad bg-bad/25 text-[#fda4af]"
                        : "border-white/10 bg-white/[0.03] text-white/40"
                    }`}
                    lang="ja"
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

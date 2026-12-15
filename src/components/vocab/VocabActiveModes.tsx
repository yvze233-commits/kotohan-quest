"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import {
  Check,
  Flame,
  Headphones,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import {
  ALL_DAILY_VOCAB,
  type DailyVocabPack,
  type DailyVocabWord,
} from "@/data/dailyVocabPacks";
import { sfxComplete, sfxCorrect, sfxTap, sfxWrong, speakRoleLine, stopJapanese } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import KaraokeSentence from "@/components/KaraokeSentence";
import { PitchBadge } from "@/components/story/VocabContextDock";

/* ============================================================================
 * 方案 1：🎙️「3 分钟沉浸带学流」（零点击自动旁白带读：单词 → 例句① → 例句② → 跟读节拍 + 每3词突袭微考）
 * ============================================================================ */

type FlowPhase = "word" | "ex1" | "ex2" | "shadow" | "popquiz" | "done";

interface PopQuizState {
  target: DailyVocabWord;
  options: DailyVocabWord[];
  answerIdx: number;
  picked: number | null;
}

export function VocabGuidedFlow({
  pack,
  mastered,
  slow,
  sound,
  isVocal,
  onMarkMastered,
  onExit,
}: {
  pack: DailyVocabPack;
  mastered: Record<string, boolean>;
  slow: boolean;
  sound: boolean;
  isVocal: boolean;
  onMarkMastered: (id: string) => void;
  onExit: () => void;
}) {
  const { isEn, pick } = useI18n();

  // 自动优先挑选本场景未掌握的 6 个词组成 3 分钟心流；若都掌握了就随机抽 6 个复习
  const [sessionWords, setSessionWords] = useState<DailyVocabWord[]>(() => {
    const unmastered = pack.words.filter((w) => !mastered[w.id]);
    const pool = unmastered.length >= 6 ? unmastered : pack.words;
    return pool.slice(0, 6);
  });

  const [wordIdx, setWordIdx] = useState(0);
  const [phase, setPhase] = useState<FlowPhase>("word");
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const [shadowPct, setShadowPct] = useState(0);
  const [popQuiz, setPopQuiz] = useState<PopQuizState | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizTotalCount, setQuizTotalCount] = useState(0);

  const runIdRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      clearTimers();
      stopJapanese();
    };
  }, [clearTimers]);

  const curWord = sessionWords[wordIdx] ?? sessionWords[0];

  const triggerPopQuiz = useCallback(
    (recentWords: DailyVocabWord[]) => {
      const target = recentWords[Math.floor(Math.random() * recentWords.length)];
      const distractors = ALL_DAILY_VOCAB.filter((w) => w.id !== target.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const opts = [target, ...distractors].sort(() => Math.random() - 0.5);
      setPopQuiz({
        target,
        options: opts,
        answerIdx: opts.findIndex((o) => o.id === target.id),
        picked: null,
      });
      setPhase("popquiz");
      const myRun = ++runIdRef.current;
      // 突袭微考先用旁白单独读单词，再读旁白例句①
      speakRoleLine("narrator", target.jp, slow, () => {
        if (runIdRef.current !== myRun) return;
        timerRef.current = window.setTimeout(() => {
          if (runIdRef.current === myRun) {
            speakRoleLine("narrator", target.shioLine.jp, slow);
          }
        }, 340);
      });
    },
    [slow]
  );

  const advanceAfterWord = useCallback(
    (justFinishedIdx: number) => {
      const nextIdx = justFinishedIdx + 1;
      // 每带完 3 个词或最后一词，立刻触发一道「突袭微考」检验记忆！
      if ((justFinishedIdx + 1) % 3 === 0 || nextIdx >= sessionWords.length) {
        const start = Math.max(0, justFinishedIdx - 2);
        triggerPopQuiz(sessionWords.slice(start, justFinishedIdx + 1));
        return;
      }
      setWordIdx(nextIdx);
      setPhase("word");
    },
    [sessionWords, triggerPopQuiz]
  );

  // 核心 4 拍旁白心流引擎：word(旁白读词) -> ex1(旁白例句①) -> ex2(旁白例句②) -> shadow(2.2s跟读条)
  useEffect(() => {
    if (!started || paused || !curWord || phase === "popquiz" || phase === "done") return;

    const myRun = ++runIdRef.current;
    clearTimers();

    if (phase === "word") {
      speakRoleLine("narrator", curWord.jp, slow, () => {
        if (runIdRef.current !== myRun) return;
        timerRef.current = window.setTimeout(() => {
          if (runIdRef.current === myRun) setPhase("ex1");
        }, 420);
      });
    } else if (phase === "ex1") {
      speakRoleLine("narrator", curWord.shioLine.jp, slow, () => {
        if (runIdRef.current !== myRun) return;
        timerRef.current = window.setTimeout(() => {
          if (runIdRef.current === myRun) setPhase("ex2");
        }, 450);
      });
    } else if (phase === "ex2") {
      speakRoleLine("narrator", curWord.phoebeLine.jp, slow, () => {
        if (runIdRef.current !== myRun) return;
        timerRef.current = window.setTimeout(() => {
          if (runIdRef.current === myRun) setPhase("shadow");
        }, 350);
      });
    } else if (phase === "shadow") {
      setShadowPct(0);
      const totalMs = 2200;
      const t0 = performance.now();
      intervalRef.current = window.setInterval(() => {
        if (runIdRef.current !== myRun) return;
        const pct = Math.min(100, Math.round(((performance.now() - t0) / totalMs) * 100));
        setShadowPct(pct);
        if (pct >= 100) {
          clearTimers();
          advanceAfterWord(wordIdx);
        }
      }, 40);
    }

    return () => {
      clearTimers();
    };
  }, [started, paused, phase, wordIdx, curWord, slow, clearTimers, advanceAfterWord]);

  const handlePopQuizAnswer = useCallback(
    (optIdx: number) => {
      if (!popQuiz || popQuiz.picked !== null) return;
      const ok = optIdx === popQuiz.answerIdx;
      setPopQuiz({ ...popQuiz, picked: optIdx });
      setQuizTotalCount((n) => n + 1);
      if (ok) {
        sfxCorrect(sound);
        setQuizCorrectCount((n) => n + 1);
        onMarkMastered(popQuiz.target.id);
        speakRoleLine("narrator", popQuiz.target.phoebeLine.jp, slow);
      } else {
        sfxWrong(sound);
        speakRoleLine("narrator", popQuiz.target.jp, true);
      }
      timerRef.current = window.setTimeout(() => {
        const nextIdx = wordIdx + 1;
        setPopQuiz(null);
        if (nextIdx >= sessionWords.length) {
          sfxComplete(sound);
          confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
          setPhase("done");
        } else {
          setWordIdx(nextIdx);
          setPhase("word");
        }
      }, ok ? 1600 : 2300);
    },
    [popQuiz, sound, slow, onMarkMastered, wordIdx, sessionWords.length]
  );

  // 突袭微考支持键盘 1~4 快答
  useEffect(() => {
    if (phase !== "popquiz" || !popQuiz || popQuiz.picked !== null) return;
    const onKey = (e: KeyboardEvent) => {
      const idx = ["1", "2", "3", "4"].indexOf(e.key);
      if (idx >= 0 && idx < popQuiz.options.length) {
        e.preventDefault();
        handlePopQuizAnswer(idx);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, popQuiz, handlePopQuizAnswer]);

  const restartNewBatch = () => {
    runIdRef.current += 1;
    clearTimers();
    stopJapanese();
    const unmastered = pack.words.filter((w) => !mastered[w.id]);
    const pool = unmastered.length >= 6 ? unmastered : pack.words;
    const nextBatch = [...pool].sort(() => Math.random() - 0.5).slice(0, 6);
    setSessionWords(nextBatch);
    setWordIdx(0);
    setPhase("word");
    setPaused(false);
    setPopQuiz(null);
    setQuizCorrectCount(0);
    setQuizTotalCount(0);
    setStarted(true);
  };

  if (!started) {
    return (
      <div
        className={`mx-auto mt-6 max-w-3xl border-2 p-6 text-center backdrop-blur-xl sm:p-8 ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
            : "p5-shadow-lg border-white bg-[#060d1f]/96"
        }`}
      >
        <div className="flex justify-center gap-4">
          <img src="/art/chibi-welcome.webp" alt="Shio" className="h-20 w-20 rounded-full border-2 border-[#00d4ff] bg-white object-cover object-top" />
          <img src="/art/galgame/phoebe-happy.webp" alt="Phoebe" className="h-20 w-20 rounded-full border-2 border-[#c084fc] bg-white object-cover object-top" />
        </div>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#ffe135]/20 px-3 py-1 text-xs font-black text-[#ffe135]">
          <Headphones className="h-3.5 w-3.5" /> {pick("零点击 · 旁白标准 3 分钟沉浸带学流", "ZERO-CLICK · NARRATOR 3-MIN GUIDED FLOW")}
        </span>
        <h2 className="mt-3 text-2xl font-black text-white sm:text-3xl">
          {isEn ? `${pack.titleEn} · 6-Word Guided Audio` : `《${pack.titleZh}》6 词旁白私教带学`}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-white/75">
          {pick(
            "不用再自己找词点按钮！点击开始后，系统将自动按标准节奏推进：旁白独立读词 → 旁白例句 ①（日常口语）→ 旁白例句 ②（礼貌实战）→ 2 秒跟读留白，每 3 词自动插入 1 道突袭小考！",
            "Hands-free active flow: Narrator standalone word → Narrator Example 1 (casual) → Narrator Example 2 (polite) → 2s shadow beat, plus surprise checks every 3 words!"
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              sfxTap(sound);
              setStarted(true);
            }}
            className="inline-flex cursor-pointer items-center gap-2 border-2 border-[#050a18] bg-[#ffe135] px-7 py-3 text-sm font-black text-[#050a18] shadow-[4px_4px_0_#ff2e5b] transition-transform hover:-translate-y-0.5 hover:bg-white"
          >
            <Play className="h-4 w-4 fill-current" />
            {pick("▶ 开启 3 分钟沉浸带学", "▶ Start 3-Min Guided Flow")}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="cursor-pointer border border-white/30 bg-white/10 px-4 py-3 text-xs font-black text-white hover:border-white"
          >
            {pick("切换其他模式", "Switch Mode")}
          </button>
        </div>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div
        className={`mx-auto mt-6 max-w-2xl border-2 p-8 text-center backdrop-blur-xl ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
            : "p5-shadow-lg border-white bg-[#060d1f]/96"
        }`}
      >
        <div className="flex justify-center gap-4">
          <img src="/art/reactions/shio-combo.gif" alt="Shio" className="h-24 w-24 object-contain" />
          <img src="/art/reactions/phoebe-combo.gif" alt="Phoebe" className="h-24 w-24 object-contain" />
        </div>
        <h2 className="mt-3 text-3xl font-black text-[#ffe135]">
          {pick("🎉 3 分钟沉浸带学通关！", "🎉 3-Min Guided Flow Clear!")}
        </h2>
        <p className="mt-2 text-sm text-white/80">
          {pick(
            `本轮自动带学 ${sessionWords.length} 个高频词，突袭微考答对 ${quizCorrectCount} / ${quizTotalCount} 题！`,
            `Completed ${sessionWords.length} guided words · Surprise quizzes: ${quizCorrectCount} / ${quizTotalCount}`
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={restartNewBatch}
            className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#050a18] bg-[#ffe135] px-5 py-2.5 text-sm font-black text-[#050a18]"
          >
            <RotateCcw className="h-4 w-4" /> {pick("再来下一组 6 词", "Next 6-Word Flow")}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="cursor-pointer border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-black text-white"
          >
            {pick("返回场景词场", "Back to Pack")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`mx-auto mt-0 max-w-4xl border-2 p-3 backdrop-blur-xl sm:mt-5 sm:p-6 ${
        isVocal
          ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
          : "p5-shadow-lg border-white bg-[#060d1f]/96"
      }`}
    >
      {/* 顶部进度节拍条 + 暂停/跳过控制 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2 sm:gap-3 sm:pb-3">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="bg-[#ff2e5b] px-2 py-0.5 font-mono text-[11px] font-black text-white sm:px-2.5 sm:text-xs">
            LIVE FLOW · {wordIdx + 1} / {sessionWords.length}
          </span>
          <div className="flex items-center gap-1">
            {(["word", "ex1", "ex2", "shadow"] as const).map((p) => (
              <span
                key={p}
                className={`h-1.5 w-4 rounded-full transition-all sm:h-2 sm:w-6 ${
                  phase === p ? "bg-[#ffe135] shadow-[0_0_10px_#ffe135]" : "bg-white/15"
                }`}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              if (!paused) {
                stopJapanese();
                clearTimers();
              }
              setPaused((v) => !v);
            }}
            className="inline-flex cursor-pointer items-center gap-1 border border-white/30 bg-white/10 px-2.5 py-1 text-[11px] font-black text-white hover:border-[#ffe135] sm:px-3 sm:text-xs"
          >
            {paused ? <Play className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> : <Pause className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
            {paused ? pick("继续", "Resume") : pick("暂停", "Pause")}
          </button>
          {phase !== "popquiz" && (
            <button
              type="button"
              onClick={() => {
                stopJapanese();
                clearTimers();
                advanceAfterWord(wordIdx);
              }}
              className="inline-flex cursor-pointer items-center gap-1 border border-white/30 bg-white/10 px-2.5 py-1 text-[11px] font-black text-white hover:border-[#00d4ff] sm:px-3 sm:text-xs"
            >
              <SkipForward className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> {pick("下一词", "Skip")}
            </button>
          )}
        </div>
      </div>

      {/* 突袭微考拦截界面（含独立旁白读词 + 双旁白例句） */}
      {phase === "popquiz" && popQuiz ? (
        <div className="animate-pop py-4">
          <div className="flex items-center justify-center gap-2">
            <img src="/art/chibi-welcome.webp" alt="Shio" className="h-11 w-11 rounded-full border-2 border-[#ffe135] bg-white object-cover object-top" />
            <div className="border border-[#ffe135] bg-[#ffe135]/15 px-3.5 py-1.5 text-xs font-black text-[#ffe135]">
              ⚡ {pick("突袭微考！刚才听到的这个词是什么意思？（按 1~4 快答）", "SURPRISE CHECK! What did this word mean? (Press 1–4)")}
            </div>
          </div>

          <div className="mx-auto mt-4 max-w-2xl border-2 border-[#00d4ff]/60 bg-[#091834] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
              <div className="flex items-baseline gap-2.5">
                <div className="jp text-3xl font-black text-white" lang="ja">
                  {popQuiz.target.jp}
                </div>
                <span className="jp text-sm font-bold text-[#7dd3fc]" lang="ja">
                  {popQuiz.target.kana}
                </span>
              </div>
              <button
                type="button"
                onClick={() => speakRoleLine("narrator", popQuiz.target.jp, slow)}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[#ffe135] bg-[#ffe135]/15 px-3 py-1 text-xs font-black text-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                {pick("旁白读词", "Word Audio")}
              </button>
            </div>
            <div className="mt-3 space-y-2 text-left">
              <button
                type="button"
                onClick={() => speakRoleLine("narrator", popQuiz.target.shioLine.jp, slow)}
                className="flex w-full cursor-pointer items-start justify-between gap-2 border border-white/15 bg-white/[0.04] px-3 py-2 text-left hover:border-[#00d4ff]"
              >
                <div>
                  <span className="text-[10px] font-black text-[#7dd3fc]">{pick("旁白例句 ①", "Narrator Ex.1")}</span>
                  <div className="jp text-sm font-bold text-white" lang="ja">
                    <KaraokeSentence text={popQuiz.target.shioLine.jp} role="narrator" />
                  </div>
                </div>
                <Volume2 className="mt-1 h-4 w-4 shrink-0 text-[#7dd3fc]" />
              </button>
              <button
                type="button"
                onClick={() => speakRoleLine("narrator", popQuiz.target.phoebeLine.jp, slow)}
                className="flex w-full cursor-pointer items-start justify-between gap-2 border border-white/15 bg-white/[0.04] px-3 py-2 text-left hover:border-[#c084fc]"
              >
                <div>
                  <span className="text-[10px] font-black text-[#e9d5ff]">{pick("旁白例句 ②", "Narrator Ex.2")}</span>
                  <div className="jp text-sm font-bold text-white" lang="ja">
                    <KaraokeSentence text={popQuiz.target.phoebeLine.jp} role="narrator" />
                  </div>
                </div>
                <Volume2 className="mt-1 h-4 w-4 shrink-0 text-[#e9d5ff]" />
              </button>
            </div>
          </div>

          <div className="mx-auto mt-4 grid max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
            {popQuiz.options.map((opt, oi) => {
              const isPicked = popQuiz.picked === oi;
              const isAns = oi === popQuiz.answerIdx;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePopQuizAnswer(oi)}
                  className={`flex cursor-pointer items-center gap-2.5 border-2 px-4 py-3 text-left text-sm font-black transition-all ${
                    popQuiz.picked === null
                      ? "border-white/25 bg-[#081228] text-white hover:-translate-y-0.5 hover:border-[#ffe135]"
                      : isAns
                      ? "border-ok bg-ok/25 text-[#86efac]"
                      : isPicked
                      ? "border-bad bg-bad/25 text-[#fda4af]"
                      : "border-white/10 bg-white/[0.03] text-white/40"
                  }`}
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center bg-white/15 font-mono text-xs">{oi + 1}</span>
                  <span>{isEn ? opt.en : opt.zh}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* 自动 4 拍舞台：旁白读词 → 旁白例句① → 旁白例句② → 跟读（手机端紧凑横幅，首尾全部完整可见） */
        <div
          className={`mt-2.5 grid items-start gap-2.5 sm:mt-5 sm:gap-5 ${
            curWord.image.startsWith("/art/words/") ? "sm:grid-cols-[220px_1fr]" : "sm:grid-cols-[260px_1fr]"
          }`}
        >
          <div
            className={`relative h-36 w-full overflow-hidden border-2 border-white/60 bg-ink sm:h-auto ${
              curWord.image.startsWith("/art/words/") ? "sm:aspect-square" : "sm:aspect-[16/10]"
            }`}
          >
            <img src={curWord.image} alt={curWord.jp} className="h-full w-full object-cover object-center" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/92 via-ink/35 to-transparent p-2 sm:p-2.5">
              <span className="rounded bg-[#ffe135] px-2 py-0.5 font-mono text-[10px] font-black text-[#050a18]">
                {phase === "word"
                  ? pick("① 旁白领读单词", "① NARRATOR WORD")
                  : phase === "ex1"
                  ? pick("② 旁白例句 ①（口语）", "② NARRATOR EX.1")
                  : phase === "ex2"
                  ? pick("③ 旁白例句 ②（礼貌）", "③ NARRATOR EX.2")
                  : pick("④ 轮到你跟读！", "④ YOUR TURN!")}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-2 sm:gap-3">
            {/* ① 独立旁白单词朗读区 */}
            <div
              onClick={() => speakRoleLine("narrator", curWord.jp, slow)}
              className={`cursor-pointer border-2 p-2.5 transition-all sm:p-3 ${
                phase === "word"
                  ? "border-[#ffe135] bg-[#ffe135]/14 shadow-[0_0_24px_rgba(255,225,53,0.28)]"
                  : "border-white/20 bg-white/[0.04] hover:border-[#ffe135]/70"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PitchBadge pitch={curWord.pitch} />
                  <span className="font-mono text-[11px] text-white/55 sm:text-xs">{curWord.romaji}</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] font-black sm:gap-1.5 sm:px-2.5 sm:text-[11px] ${
                    phase === "word"
                      ? "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                      : "border-[#00d4ff]/50 bg-[#00d4ff]/15 text-[#7dd3fc]"
                  }`}
                >
                  <Volume2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  {pick("① 旁白读词", "① Narrator Word")}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-baseline gap-2 sm:mt-1.5 sm:gap-3">
                <h2 className="jp text-2xl font-black text-white sm:text-4xl" lang="ja">
                  {curWord.jp}
                </h2>
                <span className="jp text-xs font-bold text-[#7dd3fc] sm:text-sm" lang="ja">
                  {curWord.kana}
                </span>
              </div>
              <div className="mt-0.5 text-base font-black text-[#ffe135] sm:mt-1 sm:text-xl">{isEn ? curWord.en : curWord.zh}</div>
            </div>

            {/* ② & ③ 双旁白例句（均支持旁白标准音 + 逐词卡拉 OK 高亮） */}
            <div className="space-y-2 sm:space-y-2.5">
              <div
                onClick={() => speakRoleLine("narrator", curWord.shioLine.jp, slow)}
                className={`cursor-pointer border-2 p-2.5 transition-all sm:p-3 ${
                  phase === "ex1"
                    ? "border-[#00d4ff] bg-[#00d4ff]/18 shadow-[0_0_24px_rgba(0,212,255,0.3)]"
                    : "border-white/15 bg-white/[0.04] opacity-85 hover:opacity-100"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black text-[#7dd3fc] sm:text-[11px]">
                    🎙️ {pick("② 旁白例句 ① · 日常口语", "② Narrator Ex.1 · Casual")}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakRoleLine("shio", curWord.shioLine.jp, slow);
                      }}
                      className="cursor-pointer rounded border border-white/20 bg-white/8 px-2 py-0.5 text-[10px] font-bold text-white/70 hover:border-[#00d4ff] hover:text-white"
                    >
                      {pick("汐声优版", "Shio")}
                    </button>
                    <Volume2 className="h-3.5 w-3.5 text-[#7dd3fc] sm:h-4 sm:w-4" />
                  </div>
                </div>
                <div className="jp mt-1 text-sm font-black text-white sm:text-base" lang="ja">
                  <KaraokeSentence text={curWord.shioLine.jp} role="narrator" />
                </div>
                <div className="mt-0.5 text-[11px] text-white/75 sm:text-xs">{isEn ? curWord.shioLine.en : curWord.shioLine.zh}</div>
              </div>

              <div
                onClick={() => speakRoleLine("narrator", curWord.phoebeLine.jp, slow)}
                className={`cursor-pointer border-2 p-2.5 transition-all sm:p-3 ${
                  phase === "ex2"
                    ? "border-[#c084fc] bg-[#c084fc]/18 shadow-[0_0_24px_rgba(192,132,252,0.3)]"
                    : "border-white/15 bg-white/[0.04] opacity-85 hover:opacity-100"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black text-[#e9d5ff] sm:text-[11px]">
                    🎙️ {pick("③ 旁白例句 ② · 礼貌实战", "③ Narrator Ex.2 · Polite")}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakRoleLine("phoebe", curWord.phoebeLine.jp, slow);
                      }}
                      className="cursor-pointer rounded border border-white/20 bg-white/8 px-2 py-0.5 text-[10px] font-bold text-white/70 hover:border-[#c084fc] hover:text-white"
                    >
                      {pick("菲比声优版", "Phoebe")}
                    </button>
                    <Volume2 className="h-3.5 w-3.5 text-[#e9d5ff] sm:h-4 sm:w-4" />
                  </div>
                </div>
                <div className="jp mt-1 text-sm font-black text-white sm:text-base" lang="ja">
                  <KaraokeSentence text={curWord.phoebeLine.jp} role="narrator" />
                </div>
                <div className="mt-0.5 text-[11px] text-white/75 sm:text-xs">{isEn ? curWord.phoebeLine.en : curWord.phoebeLine.zh}</div>
              </div>
            </div>

            {/* 第 4 拍跟读倒计时呼吸节拍条 */}
            <div
              className={`border px-3.5 py-2 transition-all ${
                phase === "shadow"
                  ? "border-[#ffe135] bg-[#ffe135]/15"
                  : "border-white/10 bg-white/[0.03]"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-black">
                <span className={phase === "shadow" ? "text-[#ffe135]" : "text-white/55"}>
                  {phase === "shadow"
                    ? pick("🎤 轮到你小声跟读一遍！即将自动切下一词…", "🎤 Shadow aloud now! Auto-advancing...")
                    : pick("💡 正在旁白标准带读（词 → 例句① → 例句②），稍后留 2 秒给你跟读", "💡 Narrator leading (Word → Ex.1 → Ex.2), 2s shadowing follows")}
                </span>
                {phase === "shadow" && <span className="font-mono text-[#ffe135]">{shadowPct}%</span>}
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00d4ff] to-[#ffe135] transition-all duration-75"
                  style={{ width: phase === "shadow" ? `${shadowPct}%` : "0%" }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 方案 2：🔥「刷一刷 · 盲听切词流」（旁白独立读词 → 旁白双例句 + 1.8s 翻牌 + 左右键斩词 / 回马枪）
 * ============================================================================ */

interface SwipeDeckCard {
  word: DailyVocabWord;
  leadExample: 1 | 2;
  isBoomerang?: boolean;
}

export function VocabSwipeFlow({
  pack,
  slow,
  sound,
  isVocal,
  onMarkMastered,
}: {
  pack: DailyVocabPack;
  slow: boolean;
  sound: boolean;
  isVocal: boolean;
  onMarkMastered: (id: string) => void;
}) {
  const { isEn, pick } = useI18n();
  const [deck, setDeck] = useState<SwipeDeckCard[]>(() =>
    [...pack.words]
      .sort(() => Math.random() - 0.5)
      .slice(0, 15)
      .map((w) => ({ word: w, leadExample: 1 as const }))
  );
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [playingPart, setPlayingPart] = useState<"word" | "ex1" | "ex2" | null>(null);
  const [combo, setCombo] = useState(0);
  const [slashed, setSlashed] = useState(0);
  const [requeued, setRequeued] = useState(0);
  const [burstText, setBurstText] = useState<string | null>(null);
  const [exitDir, setExitDir] = useState<"left" | "right" | null>(null);
  const [slashFlash, setSlashFlash] = useState(false);
  const [cardKey, setCardKey] = useState(0);

  const runIdRef = useRef(0);
  const cur = deck[idx];
  const finished = idx >= deck.length;

  // 新卡一入场：先用旁白单独朗读单词，停顿 340ms 后再用旁白朗读例句①（回马枪卡片优先播例句②换语境检验！）
  useEffect(() => {
    if (!cur) return;
    const myRun = ++runIdRef.current;
    setRevealed(false);
    setPlayingPart("word");
    let seqTimer: number | null = null;

    speakRoleLine("narrator", cur.word.jp, slow, () => {
      if (runIdRef.current !== myRun) return;
      seqTimer = window.setTimeout(() => {
        if (runIdRef.current !== myRun) return;
        const firstEx = cur.leadExample === 2 ? cur.word.phoebeLine : cur.word.shioLine;
        setPlayingPart(cur.leadExample === 2 ? "ex2" : "ex1");
        speakRoleLine("narrator", firstEx.jp, slow, () => {
          if (runIdRef.current === myRun) setPlayingPart(null);
        });
      }, 340);
    });

    const revealTimer = window.setTimeout(() => setRevealed(true), 1800);
    return () => {
      runIdRef.current += 1;
      if (seqTimer !== null) window.clearTimeout(seqTimer);
      window.clearTimeout(revealTimer);
      stopJapanese();
    };
  }, [idx, cardKey, cur, slow]);

  const playNarratorWord = useCallback(() => {
    if (!cur) return;
    runIdRef.current += 1;
    const myRun = runIdRef.current;
    setPlayingPart("word");
    speakRoleLine("narrator", cur.word.jp, slow, () => {
      if (runIdRef.current === myRun) setPlayingPart(null);
    });
  }, [cur, slow]);

  const playNarratorEx = useCallback(
    (which: 1 | 2) => {
      if (!cur) return;
      runIdRef.current += 1;
      const myRun = runIdRef.current;
      const line = which === 1 ? cur.word.shioLine : cur.word.phoebeLine;
      setPlayingPart(which === 1 ? "ex1" : "ex2");
      speakRoleLine("narrator", line.jp, slow, () => {
        if (runIdRef.current === myRun) setPlayingPart(null);
      });
    },
    [cur, slow]
  );

  const handleSlashKnow = useCallback(() => {
    if (!cur || exitDir) return;
    runIdRef.current += 1;
    stopJapanese();
    sfxCorrect(sound);
    onMarkMastered(cur.word.id);
    setCombo((c) => c + 1);
    setSlashed((s) => s + 1);
    setExitDir("right");
    setSlashFlash(true);
    setBurstText(pick("⚡ 秒懂斩！+1", "⚡ SLASHED! +1"));
    window.setTimeout(() => {
      setExitDir(null);
      setSlashFlash(false);
      setIdx((i) => i + 1);
      setCardKey((k) => k + 1);
    }, 230);
    window.setTimeout(() => setBurstText(null), 700);
  }, [cur, exitDir, sound, onMarkMastered, pick]);

  const handleRequeue = useCallback(() => {
    if (!cur || exitDir) return;
    runIdRef.current += 1;
    stopJapanese();
    sfxTap(sound);
    setCombo(0);
    setRequeued((r) => r + 1);
    setExitDir("left");
    setBurstText(pick("🪃 3 词后换例句杀回来！", "🪃 Returns in 3 cards!"));
    window.setTimeout(() => {
      setDeck((prev) => {
        const next = [...prev];
        const insertAt = Math.min(next.length, idx + 4);
        next.splice(insertAt, 0, {
          word: cur.word,
          leadExample: cur.leadExample === 1 ? 2 : 1,
          isBoomerang: true,
        });
        return next;
      });
      setExitDir(null);
      setIdx((i) => i + 1);
      setCardKey((k) => k + 1);
    }, 230);
    window.setTimeout(() => setBurstText(null), 720);
  }, [cur, exitDir, idx, sound, pick]);

  const toggleExampleAudio = useCallback(() => {
    if (!cur) return;
    setRevealed(true);
    const nextWhich: 1 | 2 = playingPart === "ex1" ? 2 : 1;
    playNarratorEx(nextWhich);
  }, [cur, playingPart, playNarratorEx]);

  // 键盘快捷键：→ / D 秒懂，← / A 回马枪，R 旁白重读单词，Space 切听旁白例句①/②
  useEffect(() => {
    if (finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        e.preventDefault();
        handleSlashKnow();
      } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        e.preventDefault();
        handleRequeue();
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        playNarratorWord();
      } else if (e.key === " ") {
        e.preventDefault();
        toggleExampleAudio();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finished, handleSlashKnow, handleRequeue, playNarratorWord, toggleExampleAudio]);

  if (finished) {
    return (
      <div
        className={`mx-auto mt-6 max-w-xl border-2 p-8 text-center backdrop-blur-xl ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
            : "p5-shadow-lg border-white bg-[#060d1f]/96"
        }`}
      >
        <div className="text-4xl">🔥</div>
        <h2 className="mt-2 text-2xl font-black text-[#ffe135]">
          {pick(`刷一刷完成！共斩掉 ${slashed} 词`, `SWIPE CLEAR! ${slashed} Words Slashed`)}
        </h2>
        <p className="mt-1.5 text-xs text-white/75">
          {pick(`其中触发回马枪复刷 ${requeued} 次，全部已记入掌握进度！`, `${requeued} boomerang reviews conquered!`)}
        </p>
        <button
          type="button"
          onClick={() => {
            setDeck(
              [...pack.words]
                .sort(() => Math.random() - 0.5)
                .slice(0, 15)
                .map((w) => ({ word: w, leadExample: 1 as const }))
            );
            setIdx(0);
            setCombo(0);
            setSlashed(0);
            setRequeued(0);
            setCardKey((k) => k + 1);
          }}
          className="mt-5 inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#050a18] bg-[#ffe135] px-5 py-2.5 text-sm font-black text-[#050a18]"
        >
          <RotateCcw className="h-4 w-4" /> {pick("再来 15 词极速刷一刷", "Swipe 15 More Cards")}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-5 max-w-2xl">
      <div className="mb-2.5 flex items-center justify-between text-xs font-black">
        <span className="font-mono text-[#7dd3fc]">
          SWIPE {idx + 1} / {deck.length} · {isEn ? pack.titleEn : pack.titleZh}
        </span>
        <div className="flex items-center gap-3">
          {burstText && <span className="animate-bounce text-[#ffe135]">{burstText}</span>}
          <span className="inline-flex items-center gap-1 text-[#ffe135]">
            <Flame className="h-4 w-4" /> {pick(`${combo} 连斩`, `${combo} STREAK`)}
          </span>
        </div>
      </div>

      <div
        key={cardKey}
        className={`relative overflow-hidden border-2 backdrop-blur-xl ${
          exitDir === "right"
            ? "animate-swipe-right"
            : exitDir === "left"
            ? "animate-swipe-left"
            : "animate-pop"
        } ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
            : "p5-shadow-lg border-white bg-[#060d1f]/96"
        }`}
      >
        {slashFlash && (
          <div
            aria-hidden
            className="animate-slash-beam pointer-events-none absolute inset-y-0 left-0 z-30 w-44 bg-gradient-to-r from-transparent via-[#ffe135]/85 to-transparent"
          />
        )}
        {burstText && (
          <div className="animate-combo-float pointer-events-none absolute left-1/2 top-6 z-30 -skew-x-12 border-2 border-[#050a18] bg-[#ffe135] px-4 py-1 text-sm font-black text-[#050a18] shadow-[4px_4px_0_#ff2e5b]">
            <span className="inline-block skew-x-12">{burstText}</span>
          </div>
        )}

        {/* 电影感场景底图 + 原生比例词图展示框（正方形 1:1 / 宽屏 16:9 自适应零裁切） */}
        <div className="relative overflow-hidden bg-ink px-4 pb-4 pt-3.5 sm:px-5 sm:pb-5 sm:pt-4">
          <img
            src={pack.cover}
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-35 blur-[2px]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060d1f] via-[#060d1f]/70 to-[#060d1f]/45" />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="bg-[#060d1f]/85 px-2.5 py-1 text-[11px] font-black text-[#7dd3fc]">
              {playingPart === "word"
                ? pick("🎙️ 旁白正在单独读词…", "🎙️ Narrator reading word...")
                : pick("🎙️ 旁白标准音 · 单词 + 双例句", "🎙️ Narrator Voice · Word + 2 Examples")}
            </span>
            {cur.isBoomerang && (
              <span className="bg-[#ff2e5b] px-2.5 py-1 text-[11px] font-black text-white">
                🪃 {pick("回马枪复考！换例句检验", "BOOMERANG CHECK!")}
              </span>
            )}
          </div>

          <div className="relative z-10 mt-3.5 flex flex-col gap-4 sm:flex-row sm:items-end">
            <div
              className={`relative shrink-0 overflow-hidden border-2 border-white/65 bg-ink shadow-[0_12px_30px_rgba(0,0,0,0.55)] ${
                cur.word.image.startsWith("/art/words/")
                  ? "h-36 w-36 aspect-square sm:h-40 sm:w-40"
                  : "h-32 w-full aspect-video sm:h-36 sm:w-60"
              }`}
            >
              <img
                src={cur.word.image}
                alt={cur.word.jp}
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-wrap items-end justify-between gap-3">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <PitchBadge pitch={cur.word.pitch} />
                  <span className="font-mono text-[11px] text-white/70">{cur.word.romaji}</span>
                </div>
                <div className="flex flex-wrap items-baseline gap-3">
                  <h2 className="jp text-3xl font-black text-white sm:text-4xl" lang="ja">
                    {cur.word.jp}
                  </h2>
                  <span className="jp text-sm font-bold text-[#7dd3fc]" lang="ja">
                    {cur.word.kana}
                  </span>
                </div>
              </div>
              {/* 独立旁白朗读单词按钮 */}
              <button
                type="button"
                onClick={playNarratorWord}
                className={`inline-flex cursor-pointer items-center gap-1.5 border-2 px-3.5 py-2 text-xs font-black transition-all ${
                  playingPart === "word"
                    ? "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[0_0_20px_rgba(255,225,53,0.65)]"
                    : "border-[#00d4ff] bg-[#060d1f]/90 text-[#7dd3fc] hover:bg-[#00d4ff] hover:text-[#050a18]"
                }`}
              >
                <Volume2 className="h-4 w-4" />
                <span>{pick("旁白读词 (R)", "Word (R)")}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 盲听释义区 + 双旁白逐词高亮例句 */}
        <div className="p-5">
          {/* 释义揭晓区（盲听 1.8s 自动翻牌，或点此立即看中文） */}
          <div className="min-h-[58px] border border-white/15 bg-white/[0.04] px-4 py-3 transition-all">
            {revealed ? (
              <div className="animate-pop flex flex-wrap items-baseline justify-between gap-2">
                <div className="text-xl font-black text-[#ffe135]">{isEn ? cur.word.en : cur.word.zh}</div>
                <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] font-black text-white/70">
                  {cur.word.level} · {isEn ? cur.word.posEn : cur.word.posZh}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 py-0.5 text-xs font-black text-[#7dd3fc]"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="h-4 w-4 animate-pulse text-[#ffe135]" />
                  {pick("🎧 盲听反应中…（自动揭晓释义，或点此立即查看）", "🎧 Blind listening... (tap to peek meaning)")}
                </span>
                <span className="h-1 w-48 overflow-hidden rounded-full bg-white/15">
                  <span className="animate-blind-bar block h-full rounded-full bg-gradient-to-r from-[#00d4ff] to-[#ffe135]" />
                </span>
              </button>
            )}
          </div>

          {/* 两条旁白标准例句（均支持点击用旁白重听 + 逐词卡拉 OK 高亮） */}
          <div className="mt-3 space-y-2.5">
            <div
              onClick={() => playNarratorEx(1)}
              className={`cursor-pointer border p-3.5 transition-all ${
                playingPart === "ex1"
                  ? "border-[#00d4ff] bg-[#00d4ff]/15 shadow-[0_0_20px_rgba(0,212,255,0.25)]"
                  : "border-white/18 bg-white/[0.04] hover:border-[#00d4ff]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black text-[#7dd3fc]">
                  🎙️ {pick("旁白例句 ① · 日常口语", "Narrator Ex.1 · Casual")}
                </span>
                <Volume2 className="h-4 w-4 shrink-0 text-[#7dd3fc]" />
              </div>
              <div className="jp mt-1 text-base font-black leading-relaxed text-white" lang="ja">
                <KaraokeSentence text={cur.word.shioLine.jp} role="narrator" />
              </div>
              {revealed && (
                <div className="animate-pop mt-1 text-xs font-semibold text-white/75">
                  {isEn ? cur.word.shioLine.en : cur.word.shioLine.zh}
                </div>
              )}
            </div>

            <div
              onClick={() => playNarratorEx(2)}
              className={`cursor-pointer border p-3.5 transition-all ${
                playingPart === "ex2"
                  ? "border-[#c084fc] bg-[#c084fc]/15 shadow-[0_0_20px_rgba(192,132,252,0.25)]"
                  : "border-white/18 bg-white/[0.04] hover:border-[#c084fc]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black text-[#e9d5ff]">
                  🎙️ {pick("旁白例句 ② · 礼貌实战", "Narrator Ex.2 · Polite")}
                </span>
                <Volume2 className="h-4 w-4 shrink-0 text-[#e9d5ff]" />
              </div>
              <div className="jp mt-1 text-base font-black leading-relaxed text-white" lang="ja">
                <KaraokeSentence text={cur.word.phoebeLine.jp} role="narrator" />
              </div>
              {revealed && (
                <div className="animate-pop mt-1 text-xs font-semibold text-white/75">
                  {isEn ? cur.word.phoebeLine.en : cur.word.phoebeLine.zh}
                </div>
              )}
            </div>
          </div>

          {/* 极速左右斩击控制栏 */}
          <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
            <button
              type="button"
              onClick={handleRequeue}
              className="flex cursor-pointer items-center justify-center gap-1.5 border-2 border-[#ff2e5b]/70 bg-[#ff2e5b]/15 px-4 py-3 text-xs font-black text-[#fda4af] transition-all hover:bg-[#ff2e5b] hover:text-white sm:text-sm"
            >
              <X className="h-4 w-4" />
              <span>{pick("← 不熟 · 回马枪", "← Retry Later")}</span>
            </button>

            <button
              type="button"
              onClick={toggleExampleAudio}
              title={pick("空格：切换旁白朗读例句①/例句②", "Space: Toggle Narrator Ex.1 / Ex.2")}
              className="cursor-pointer border border-white/30 bg-white/10 px-3 py-3 text-xs font-black text-white hover:border-[#00d4ff]"
            >
              {pick("空格·听例句①/②", "Space·Ex.1/2")}
            </button>

            <button
              type="button"
              onClick={handleSlashKnow}
              className="flex cursor-pointer items-center justify-center gap-1.5 border-2 border-[#050a18] bg-[#ffe135] px-4 py-3 text-xs font-black text-[#050a18] shadow-[3px_3px_0_#10b981] transition-all hover:-translate-y-0.5 hover:bg-[#34d399] sm:text-sm"
            >
              <Check className="h-4 w-4 stroke-[3]" />
              <span>{pick("秒懂！斩 →", "Got It! →")}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 方案 4：🎬「3 分钟场景生存接龙」（每轮旁白单独读词 + 旁白双例句实战接招，5 轮通关！）
 * ============================================================================ */

interface SurvivalTurn {
  word: DailyVocabWord;
  options: DailyVocabWord[];
  answerIdx: number;
}

function buildSurvivalMission(pack: DailyVocabPack): SurvivalTurn[] {
  const chosen = [...pack.words].sort(() => Math.random() - 0.5).slice(0, 5);
  return chosen.map((w) => {
    const distractors = pack.words
      .filter((x) => x.id !== w.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    const options = [w, ...distractors].sort(() => Math.random() - 0.5);
    return {
      word: w,
      options,
      answerIdx: options.findIndex((o) => o.id === w.id),
    };
  });
}

export function VocabSurvivalRoleplay({
  pack,
  slow,
  sound,
  isVocal,
  onMarkMastered,
}: {
  pack: DailyVocabPack;
  slow: boolean;
  sound: boolean;
  isVocal: boolean;
  onMarkMastered: (id: string) => void;
}) {
  const { isEn, pick } = useI18n();
  const [turns, setTurns] = useState<SurvivalTurn[]>(() => buildSurvivalMission(pack));
  const [turnIdx, setTurnIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [hp, setHp] = useState(3);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const runIdRef = useRef(0);

  // 切换场景包时自动重置 5 轮生存剧本
  useEffect(() => {
    setTurns(buildSurvivalMission(pack));
    setTurnIdx(0);
    setPicked(null);
    setHp(3);
    setScore(0);
    setDone(false);
  }, [pack]);

  const cur = turns[turnIdx];

  // 每轮自动先用旁白单独朗读关键词，再读旁白例句 ①！
  useEffect(() => {
    if (!cur || done) return;
    const myRun = ++runIdRef.current;
    let seqTimer: number | null = null;
    const startTimer = window.setTimeout(() => {
      if (runIdRef.current !== myRun) return;
      speakRoleLine("narrator", cur.word.jp, slow, () => {
        if (runIdRef.current !== myRun) return;
        seqTimer = window.setTimeout(() => {
          if (runIdRef.current === myRun) {
            speakRoleLine("narrator", cur.word.shioLine.jp, slow);
          }
        }, 320);
      });
    }, 200);
    return () => {
      runIdRef.current += 1;
      window.clearTimeout(startTimer);
      if (seqTimer !== null) window.clearTimeout(seqTimer);
      stopJapanese();
    };
  }, [cur, done, slow]);

  const handleReply = (optIdx: number) => {
    if (picked !== null || !cur) return;
    runIdRef.current += 1;
    setPicked(optIdx);
    const ok = optIdx === cur.answerIdx;
    if (ok) {
      sfxCorrect(sound);
      setScore((s) => s + 1);
      onMarkMastered(cur.word.id);
    } else {
      sfxWrong(sound);
      setHp((h) => Math.max(0, h - 1));
    }
    // 接招后自动用旁白朗读例句 ②（礼貌实战版），吃透完整双例句！
    speakRoleLine("narrator", cur.word.phoebeLine.jp, slow);
  };

  const nextTurn = () => {
    stopJapanese();
    if (turnIdx + 1 >= turns.length || hp <= 0) {
      if (hp > 0) {
        sfxComplete(sound);
        confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });
      }
      setDone(true);
    } else {
      setTurnIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setTurns(buildSurvivalMission(pack));
    setTurnIdx(0);
    setPicked(null);
    setHp(3);
    setScore(0);
    setDone(false);
  };

  if (done) {
    const survived = hp > 0;
    return (
      <div
        className={`mx-auto mt-6 max-w-2xl border-2 p-8 text-center backdrop-blur-xl ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
            : "p5-shadow-lg border-white bg-[#060d1f]/96"
        }`}
      >
        <div className="text-4xl">{survived ? "🏆" : "💪"}</div>
        <h2 className="mt-2 text-2xl font-black text-[#ffe135]">
          {survived
            ? pick(`《${pack.titleZh}》5 轮实景生存通关！`, `${pack.titleEn} Survival Cleared!`)
            : pick("体力耗尽啦！再来挑战一次！", "Out of hearts — try again!")}
        </h2>
        <p className="mt-1.5 text-sm text-white/80">
          {pick(`成功接招 ${score} / ${turns.length} 轮 · 剩余心心 ${"❤️".repeat(hp) || "0"}`, `Answered ${score} / ${turns.length} · Hearts left: ${hp}`)}
        </p>
        <button
          type="button"
          onClick={restart}
          className="mt-5 inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#050a18] bg-[#ffe135] px-5 py-2.5 text-sm font-black text-[#050a18]"
        >
          <RotateCcw className="h-4 w-4" /> {pick("换 5 轮新剧情再战", "Play 5 Fresh Rounds")}
        </button>
      </div>
    );
  }

  if (!cur) return null;

  return (
    <div
      className={`mx-auto mt-0 max-w-3xl overflow-hidden border-2 backdrop-blur-xl sm:mt-5 ${
        isVocal
          ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
          : "p5-shadow-lg border-white bg-[#060d1f]/96"
      }`}
    >
      {/* 场景剧照横幅 + 回合与生命值 */}
      <div className="relative h-32 overflow-hidden bg-ink sm:h-40">
        <img src={pack.cover} alt={pack.titleZh} className="h-full w-full object-cover opacity-75" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-[#060d1f]/50 to-[#060d1f]/25" />
        <div className="absolute inset-x-4 top-3 flex items-center justify-between text-xs font-black">
          <span className="bg-[#ffe135] px-2.5 py-0.5 font-mono text-[#050a18]">
            SURVIVAL · ROUND {turnIdx + 1} / {turns.length}
          </span>
          <span className="rounded bg-[#060d1f]/80 px-2.5 py-0.5 text-sm">
            {"❤️".repeat(hp)}
            {"🖤".repeat(Math.max(0, 3 - hp))}
          </span>
        </div>
        <div className="absolute inset-x-5 bottom-3">
          <div className="text-xs font-black text-[#7dd3fc]">
            🎬 {pick(`日本实景生存挑战 · ${pack.titleZh}`, `Japan Survival · ${pack.titleEn}`)}
          </div>
          <div className="mt-0.5 text-sm font-bold text-white/90">
            {pick("先听旁白单独读核心词 + 双例句语境，立刻选出你的接招理解！", "Listen to the Narrator read the keyword & both examples, then pick the meaning!")}
          </div>
        </div>
      </div>

      <div className="p-5">
        {/* 独立旁白读词栏 */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border border-[#ffe135]/45 bg-[#ffe135]/10 px-4 py-2.5">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <span className="font-mono text-[10px] font-black uppercase tracking-widest text-[#ffe135]">
              {pick("核心词", "KEYWORD")}
            </span>
            <span className="jp text-xl font-black text-white" lang="ja">
              {cur.word.jp}
            </span>
            <span className="jp text-xs font-bold text-[#7dd3fc]" lang="ja">
              {cur.word.kana}
            </span>
          </div>
          <button
            type="button"
            onClick={() => speakRoleLine("narrator", cur.word.jp, slow)}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[#ffe135] bg-[#ffe135] px-3 py-1 text-xs font-black text-[#050a18] hover:bg-white"
          >
            <Volume2 className="h-3.5 w-3.5" />
            {pick("旁白单独读词", "Narrator Word")}
          </button>
        </div>

        {/* 旁白例句 ① 主动开场气泡 */}
        <div
          onClick={() => speakRoleLine("narrator", cur.word.shioLine.jp, slow)}
          className="flex cursor-pointer items-start gap-3 border-2 border-[#00d4ff]/55 bg-[#091834]/95 p-4 transition-colors hover:border-[#ffe135]"
        >
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[#00d4ff] bg-[#00d4ff]/15 text-[#7dd3fc]">
            <Volume2 className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-black text-[#7dd3fc]">
                <MessageCircle className="h-3.5 w-3.5" />
                {pick("🎙️ 旁白例句 ① · 实景口语：", "🎙️ Narrator Ex.1 · Casual:")}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white/65">
                {pick("点此重听", "Replay")}
              </span>
            </div>
            <p className="jp mt-1.5 text-lg font-black leading-relaxed text-white sm:text-xl" lang="ja">
              <KaraokeSentence text={cur.word.shioLine.jp} role="narrator" />
            </p>
            {picked !== null && (
              <p className="mt-1 text-xs font-bold text-[#ffe135]">
                {isEn ? cur.word.shioLine.en : cur.word.shioLine.zh}
              </p>
            )}
          </div>
        </div>

        {/* 3 选 1 快速接招 */}
        <div className="mt-4">
          <div className="mb-2 text-xs font-black text-white/75">
            {pick(`👆 对话中提到的关键词「${cur.word.jp}」是什么意思？选出你的接招理解：`, `👆 What does 「${cur.word.jp}」 mean here?`)}
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {cur.options.map((opt, oi) => {
              const isSel = picked === oi;
              const isAns = oi === cur.answerIdx;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleReply(oi)}
                  className={`cursor-pointer border-2 p-3.5 text-left transition-all ${
                    picked === null
                      ? "border-white/25 bg-[#081228] text-white hover:-translate-y-0.5 hover:border-[#ffe135]"
                      : isAns
                      ? "border-ok bg-ok/25 text-[#86efac]"
                      : isSel
                      ? "border-bad bg-bad/25 text-[#fda4af]"
                      : "border-white/10 bg-white/[0.03] text-white/40"
                  }`}
                >
                  <div className="text-sm font-black">{isEn ? opt.en : opt.zh}</div>
                  {picked !== null && (
                    <div className="jp mt-1 text-[11px] opacity-80" lang="ja">
                      {opt.jp} ({opt.kana})
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 接招后立刻展开旁白例句 ②（礼貌实战版）+ 下一轮 */}
        {picked !== null && (
          <div className="animate-pop mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#c084fc]/45 bg-[#121332]/85 p-4">
            <div
              onClick={() => speakRoleLine("narrator", cur.word.phoebeLine.jp, slow)}
              className="min-w-0 flex-1 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[#e9d5ff]">
                <Volume2 className="h-3.5 w-3.5" />
                {pick("🎙️ 旁白例句 ② · 礼貌实战（点此重听）：", "🎙️ Narrator Ex.2 · Polite (tap to replay):")}
              </div>
              <div className="jp mt-1 text-base font-black text-white" lang="ja">
                <KaraokeSentence text={cur.word.phoebeLine.jp} role="narrator" />
              </div>
              <div className="mt-0.5 text-xs text-white/75">{isEn ? cur.word.phoebeLine.en : cur.word.phoebeLine.zh}</div>
            </div>
            <button
              type="button"
              onClick={nextTurn}
              className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#050a18] bg-[#ffe135] px-5 py-2.5 text-xs font-black text-[#050a18]"
            >
              <Zap className="h-4 w-4" />
              {turnIdx + 1 >= turns.length ? pick("结算通关徽章", "Finish Mission") : pick("进入下一轮 →", "Next Round →")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

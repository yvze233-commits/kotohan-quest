"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Repeat, CheckCircle2, RotateCcw, Sparkles, ArrowRight } from "lucide-react";
import SpotlightCard from "@/components/SpotlightCard";
import { SENTENCE_LESSONS, SentenceToken } from "@/data/n5Curriculum";
import { useLearningStore } from "@/store/useLearningStore";
import {
  playDiscoveryChime,
  playSoftOops,
  playWaterDrop,
  speakJapanese,
} from "@/lib/audio";
import { burstMiniConfetti } from "@/lib/confetti";

type LabMode = "shadow" | "particle" | "builder";

export function SentenceWorkshopStudio() {
  const { soundEnabled, slowSpeech, recordReview, setWhale } = useLearningStore();

  const [lessonIdx, setLessonIdx] = useState(0);
  const [mode, setMode] = useState<LabMode>("shadow");
  const [inspected, setInspected] = useState<SentenceToken | null>(null);
  const [looping, setLooping] = useState(false);

  const [pickedParticle, setPickedParticle] = useState<string | null>(null);
  const [builtIndices, setBuiltIndices] = useState<number[]>([]);
  const [builderSolved, setBuilderSolved] = useState(false);

  const lesson = SENTENCE_LESSONS[lessonIdx % SENTENCE_LESSONS.length];
  const targetToken = lesson.tokens[lesson.targetTokenIdx];

  const particleOptions = useMemo(() => {
    const opts = [targetToken.surface, ...lesson.distractors];
    return opts.sort((a, b) => a.localeCompare(b));
  }, [lesson, targetToken.surface]);

  const shuffledTokenIndices = useMemo(() => {
    const arr = lesson.tokens.map((_, i) => i);
    return arr.sort((a, b) => ((a * 7 + lessonIdx * 3) % 11) - ((b * 7 + lessonIdx * 3) % 11));
  }, [lesson, lessonIdx]);

  useEffect(() => {
    setInspected(null);
    setPickedParticle(null);
    setBuiltIndices([]);
    setBuilderSolved(false);
    setLooping(false);
  }, [lessonIdx, mode]);

  useEffect(() => {
    if (!looping) return;
    speakJapanese(lesson.fullJp, slowSpeech, soundEnabled);
    const id = setInterval(() => {
      speakJapanese(lesson.fullJp, slowSpeech, soundEnabled);
    }, slowSpeech ? 4600 : 3400);
    return () => clearInterval(id);
  }, [looping, lesson.fullJp, slowSpeech, soundEnabled]);

  const handleParticlePick = (opt: string) => {
    setPickedParticle(opt);
    if (opt === targetToken.surface) {
      playDiscoveryChime(soundEnabled);
      burstMiniConfetti("tokyo", 0.5, 0.5);
      speakJapanese(lesson.fullJp, slowSpeech, soundEnabled);
      recordReview(lesson.id, "grammar", 4, 20);
      setWhale(lesson.fullJp, `助词「${opt}」完全正确！${lesson.grammarNote}`);
    } else {
      playSoftOops(soundEnabled);
    }
  };

  const handleAddBuildToken = (origIdx: number) => {
    if (builtIndices.includes(origIdx) || builderSolved) return;
    const next = [...builtIndices, origIdx];
    setBuiltIndices(next);
    playWaterDrop(next.length, soundEnabled);
    speakJapanese(lesson.tokens[origIdx].surface, slowSpeech, soundEnabled);

    if (next.length === lesson.tokens.length) {
      const isOrderRight = next.every((val, i) => val === i);
      if (isOrderRight) {
        setBuilderSolved(true);
        playDiscoveryChime(soundEnabled);
        burstMiniConfetti("tokyo", 0.5, 0.5);
        setTimeout(() => speakJapanese(lesson.fullJp, slowSpeech, soundEnabled), 250);
        recordReview(lesson.id, "grammar", 4, 25);
        setWhale(lesson.fullJp, `语序完美！记住日语“动词压轴”的黄金规律！`);
      } else {
        playSoftOops(soundEnabled);
        setTimeout(() => setBuiltIndices([]), 600);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Bar + Sentence Picker */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-[#2f293a] bg-[#16121d] p-1 text-xs font-bold">
          {(
            [
              ["shadow", "① 拆解与影子跟读"],
              ["particle", "② 助词精准填空"],
              ["builder", "③ 日语语序拼装"],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 transition ${
                mode === m ? "bg-white text-[#120f17]" : "text-[#a1a1aa] hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {SENTENCE_LESSONS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setLessonIdx(i)}
              className={`font-mono-idx h-8 w-8 cursor-pointer rounded-xl border text-xs font-bold transition ${
                i === lessonIdx
                  ? "border-white bg-white text-[#120f17]"
                  : "border-[#2f293a] bg-[#14111a] text-[#a1a1aa] hover:border-sky-400/50 hover:text-white"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Main Sentence Card — Official React Bits SpotlightCard */}
      <SpotlightCard
        theme="dark"
        spotlightColor="#34d399"
        intensity={0.12}
        className="space-y-6 rounded-3xl border border-[#2f293a] p-6 sm:p-8"
        style={{ backgroundColor: "#14111a" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <div className="font-mono-idx text-[11px] font-semibold uppercase tracking-widest text-sky-400">
              SENTENCE 0{lessonIdx + 1} · {lesson.unitId.toUpperCase()}
            </div>
            <div className="mt-0.5 text-base font-bold text-white">{lesson.zh}</div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakJapanese(lesson.fullJp, slowSpeech, soundEnabled)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#120f17] transition hover:bg-[#f4f4f5]"
            >
              <Volume2 className="h-4 w-4" />
              朗读整句
            </button>

            <button
              type="button"
              onClick={() => setLooping((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                looping
                  ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                  : "border-[#2f293a] bg-[#1d1826] text-[#d4d4d8] hover:border-white/25"
              }`}
              title="开启循环播放进行影子跟读（Shadowing）"
            >
              <Repeat className={`h-3.5 w-3.5 ${looping ? "animate-spin" : ""}`} />
              {looping ? "跟读循环中" : "影子跟读循环"}
            </button>
          </div>
        </div>

        {/* MODE 1: Token Breakdown & Shadowing */}
        {mode === "shadow" && (
          <div className="space-y-5">
            <div className="text-xs text-[#a1a1aa]">
              点击句子里任意一个词块，查看假名读音、罗马音、词义与语法成分：
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {lesson.tokens.map((tok, i) => {
                const active = inspected === tok;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      playWaterDrop(i, soundEnabled);
                      setInspected(tok);
                      speakJapanese(tok.surface, slowSpeech, soundEnabled);
                    }}
                    className={`cursor-pointer rounded-2xl border px-4 py-2.5 text-left transition ${
                      active
                        ? "-translate-y-0.5 border-sky-400 bg-sky-500 text-[#0d0b10] shadow-md"
                        : "border-[#2f293a] bg-[#1b1724] text-white hover:border-sky-400/50"
                    }`}
                  >
                    <div className="font-jp text-xl font-black leading-none sm:text-2xl">
                      {tok.surface}
                    </div>
                    <div
                      className={`font-jp mt-1 text-[11px] ${
                        active ? "text-[#0d0b10]/80" : "text-[#a1a1aa]"
                      }`}
                    >
                      {tok.reading}
                    </div>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {inspected && (
                <motion.div
                  key={inspected.surface}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-400/35 bg-sky-500/10 p-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-jp text-lg font-black text-white">
                        {inspected.surface}
                      </span>
                      <span className="font-mono-idx text-xs text-sky-300">
                        /{inspected.romaji}/
                      </span>
                      <span className="rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[11px] font-bold text-white">
                        {inspected.role}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#e4e4e7]">含义：{inspected.zh}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(inspected.surface, slowSpeech, soundEnabled)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-sky-500 text-[#0d0b10]"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-[#a1a1aa]">
              <strong className="text-white">💡 语法要点：</strong>
              {lesson.grammarNote}
            </div>
          </div>
        )}

        {/* MODE 2: Particle Precision Drill */}
        {mode === "particle" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-[#0d0b10] p-5">
              {lesson.tokens.map((tok, i) => {
                if (i === lesson.targetTokenIdx) {
                  const isCorrect = pickedParticle === targetToken.surface;
                  return (
                    <span
                      key={i}
                      className={`font-jp rounded-xl border-2 border-dashed px-4 py-1.5 text-2xl font-black ${
                        isCorrect
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                          : pickedParticle
                          ? "border-rose-400 bg-rose-500/20 text-rose-300"
                          : "border-sky-400 bg-sky-500/10 text-sky-300"
                      }`}
                    >
                      {pickedParticle || "？"}
                    </span>
                  );
                }
                return (
                  <span key={i} className="font-jp text-2xl font-black text-white">
                    {tok.surface}
                  </span>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {particleOptions.map((opt) => {
                const chosen = pickedParticle === opt;
                const correct = opt === targetToken.surface;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleParticlePick(opt)}
                    className={`font-jp cursor-pointer rounded-2xl border py-4 text-2xl font-black transition ${
                      chosen && correct
                        ? "border-emerald-400 bg-emerald-500 text-[#0d0b10]"
                        : chosen && !correct
                        ? "border-rose-400/50 bg-rose-500/15 text-rose-300"
                        : "border-[#2f293a] bg-[#1b1724] text-white hover:border-sky-400/60"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {pickedParticle === targetToken.surface && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4">
                <div className="text-xs text-emerald-200">
                  <strong className="mb-0.5 block text-sm text-white">
                    ✓ 精准命中！「{targetToken.surface}」({targetToken.role})
                  </strong>
                  {lesson.grammarNote}
                </div>
                <button
                  type="button"
                  onClick={() => setLessonIdx((i) => (i + 1) % SENTENCE_LESSONS.length)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#120f17]"
                >
                  下一句 <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* MODE 3: SOV Word-Order Sentence Builder */}
        {mode === "builder" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#a1a1aa]">
                按自然日语语序（主语 → 修饰/地点/宾语 → 动词压轴）依次点击词块拼出整句：
              </span>
              <button
                type="button"
                onClick={() => {
                  setBuiltIndices([]);
                  setBuilderSolved(false);
                }}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#a1a1aa] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> 清空重拼
              </button>
            </div>

            <div
              className={`flex min-h-[76px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-4 transition ${
                builderSolved
                  ? "border-emerald-400/60 bg-emerald-500/10"
                  : "border-[#2f293a] bg-[#0d0b10]"
              }`}
            >
              {builtIndices.length === 0 && (
                <span className="text-xs text-[#71717a]">点击下方词块开始组句...</span>
              )}
              {builtIndices.map((origIdx, i) => (
                <motion.span
                  key={`${origIdx}-${i}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="font-jp rounded-xl bg-sky-500 px-3.5 py-2 text-lg font-black text-[#0d0b10]"
                >
                  {lesson.tokens[origIdx].surface}
                </motion.span>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5">
              {shuffledTokenIndices.map((origIdx) => {
                const used = builtIndices.includes(origIdx);
                const tok = lesson.tokens[origIdx];
                return (
                  <button
                    key={origIdx}
                    type="button"
                    disabled={used}
                    onClick={() => handleAddBuildToken(origIdx)}
                    className={`rounded-2xl border px-4 py-2.5 text-left transition ${
                      used
                        ? "cursor-default border-white/5 bg-white/[0.02] text-white/20"
                        : "cursor-pointer border-[#2f293a] bg-[#1b1724] text-white hover:border-sky-400/60"
                    }`}
                  >
                    <div className="font-jp text-lg font-black leading-none">{tok.surface}</div>
                    <div className="mt-1 text-[10px] text-[#a1a1aa]">{tok.zh}</div>
                  </button>
                );
              })}
            </div>

            {builderSolved && (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-200">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  语序完美！{lesson.fullJp}
                </div>
                <button
                  type="button"
                  onClick={() => setLessonIdx((i) => (i + 1) % SENTENCE_LESSONS.length)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#120f17]"
                >
                  <Sparkles className="h-3.5 w-3.5" /> 下一句
                </button>
              </div>
            )}
          </div>
        )}
      </SpotlightCard>
    </div>
  );
}

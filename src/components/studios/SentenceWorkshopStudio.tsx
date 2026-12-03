"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Repeat, CheckCircle2, RotateCcw, Sparkles, ArrowRight } from "lucide-react";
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

  // Particle fill state
  const [pickedParticle, setPickedParticle] = useState<string | null>(null);

  // Sentence order builder state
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
    // Deterministic shuffle per lesson so UI never flickers
    return arr.sort((a, b) => ((a * 7 + lessonIdx * 3) % 11) - ((b * 7 + lessonIdx * 3) % 11));
  }, [lesson, lessonIdx]);

  useEffect(() => {
    setInspected(null);
    setPickedParticle(null);
    setBuiltIndices([]);
    setBuilderSolved(false);
    setLooping(false);
  }, [lessonIdx, mode]);

  // Loop shadowing timer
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
        <div className="inline-flex p-1 rounded-2xl bg-slate-200/70 text-xs font-bold">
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
              className={`px-3.5 py-2 rounded-xl transition cursor-pointer ${
                mode === m ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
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
              className={`w-8 h-8 rounded-xl font-mono-idx text-xs font-bold border transition cursor-pointer ${
                i === lessonIdx
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:border-blue-400"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Main Sentence Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="font-mono-idx text-[11px] uppercase tracking-widest text-blue-600 font-semibold">
              SENTENCE 0{lessonIdx + 1} · {lesson.unitId.toUpperCase()}
            </div>
            <div className="text-base font-bold text-slate-900 mt-0.5">{lesson.zh}</div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakJapanese(lesson.fullJp, slowSpeech, soundEnabled)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <Volume2 className="w-4 h-4" />
              朗读整句
            </button>

            <button
              type="button"
              onClick={() => setLooping((v) => !v)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                looping
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
              title="开启循环播放进行影子跟读（Shadowing）"
            >
              <Repeat className={`w-3.5 h-3.5 ${looping ? "animate-spin" : ""}`} />
              {looping ? "跟读循环中" : "影子跟读循环"}
            </button>
          </div>
        </div>

        {/* MODE 1: Token Breakdown & Shadowing */}
        {mode === "shadow" && (
          <div className="space-y-5">
            <div className="text-xs text-slate-400">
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
                    className={`px-4 py-2.5 rounded-2xl border-2 text-left transition cursor-pointer ${
                      active
                        ? "bg-blue-600 text-white border-blue-600 shadow-md -translate-y-0.5"
                        : "bg-slate-50 hover:bg-blue-50/70 text-slate-900 border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    <div className="font-jp text-xl sm:text-2xl font-black leading-none">
                      {tok.surface}
                    </div>
                    <div
                      className={`font-jp text-[11px] mt-1 ${
                        active ? "text-blue-100" : "text-slate-400"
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
                  className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-jp text-lg font-black text-slate-900">
                        {inspected.surface}
                      </span>
                      <span className="font-mono-idx text-xs text-blue-700">
                        /{inspected.romaji}/
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-white text-blue-700 text-[11px] font-bold">
                        {inspected.role}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-700">含义：{inspected.zh}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(inspected.surface, slowSpeech, soundEnabled)}
                    className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">💡 语法要点：</strong>
              {lesson.grammarNote}
            </div>
          </div>
        )}

        {/* MODE 2: Particle Precision Drill */}
        {mode === "particle" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2 p-5 rounded-2xl bg-slate-50 border border-slate-200">
              {lesson.tokens.map((tok, i) => {
                if (i === lesson.targetTokenIdx) {
                  const isCorrect = pickedParticle === targetToken.surface;
                  return (
                    <span
                      key={i}
                      className={`px-4 py-1.5 rounded-xl font-jp text-2xl font-black border-2 border-dashed ${
                        isCorrect
                          ? "bg-emerald-100 border-emerald-500 text-emerald-800"
                          : pickedParticle
                          ? "bg-rose-100 border-rose-400 text-rose-700"
                          : "bg-white border-blue-400 text-blue-500"
                      }`}
                    >
                      {pickedParticle || "？"}
                    </span>
                  );
                }
                return (
                  <span key={i} className="font-jp text-2xl font-black text-slate-900">
                    {tok.surface}
                  </span>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {particleOptions.map((opt) => {
                const chosen = pickedParticle === opt;
                const correct = opt === targetToken.surface;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleParticlePick(opt)}
                    className={`py-4 rounded-2xl border-2 font-jp text-2xl font-black transition cursor-pointer ${
                      chosen && correct
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : chosen && !correct
                        ? "bg-rose-50 text-rose-600 border-rose-300"
                        : "bg-white text-slate-900 border-slate-200 hover:border-blue-500 hover:bg-blue-50/40"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {pickedParticle === targetToken.surface && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-emerald-900">
                  <strong className="text-sm block mb-0.5">
                    ✓ 精准命中！「{targetToken.surface}」({targetToken.role})
                  </strong>
                  {lesson.grammarNote}
                </div>
                <button
                  type="button"
                  onClick={() => setLessonIdx((i) => (i + 1) % SENTENCE_LESSONS.length)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  下一句 <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* MODE 3: SOV Word-Order Sentence Builder */}
        {mode === "builder" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">
                按自然日语语序（主语 → 修饰/地点/宾语 → 动词压轴）依次点击词块拼出整句：
              </span>
              <button
                type="button"
                onClick={() => {
                  setBuiltIndices([]);
                  setBuilderSolved(false);
                }}
                className="text-xs font-bold text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> 清空重拼
              </button>
            </div>

            {/* Drop Slot */}
            <div
              className={`min-h-[76px] p-4 rounded-2xl border-2 border-dashed flex flex-wrap items-center gap-2 transition ${
                builderSolved
                  ? "bg-emerald-50 border-emerald-400"
                  : "bg-slate-50 border-slate-300"
              }`}
            >
              {builtIndices.length === 0 && (
                <span className="text-xs text-slate-400">点击下方词块开始组句...</span>
              )}
              {builtIndices.map((origIdx, i) => (
                <motion.span
                  key={`${origIdx}-${i}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 text-white font-jp text-lg font-black"
                >
                  {lesson.tokens[origIdx].surface}
                </motion.span>
              ))}
            </div>

            {/* Shuffled Word Bank */}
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
                    className={`px-4 py-2.5 rounded-2xl border-2 text-left transition ${
                      used
                        ? "bg-slate-100 border-slate-100 text-slate-300 cursor-default"
                        : "bg-white border-slate-200 hover:border-blue-500 text-slate-900 cursor-pointer shadow-xs"
                    }`}
                  >
                    <div className="font-jp text-lg font-black leading-none">{tok.surface}</div>
                    <div className="text-[10px] text-slate-400 mt-1">{tok.zh}</div>
                  </button>
                );
              })}
            </div>

            {builderSolved && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  语序完美！{lesson.fullJp}
                </div>
                <button
                  type="button"
                  onClick={() => setLessonIdx((i) => (i + 1) % SENTENCE_LESSONS.length)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> 下一句
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, RotateCcw, CheckCircle2, Shuffle, Sparkles } from "lucide-react";
import {
  composeHangul,
  FINAL_ROMAN,
  getSyllableRomanization,
  INITIAL_ROMAN,
  VOWEL_ROMAN,
} from "@/lib/hangul";
import {
  HANGUL_MISSIONS,
  STARTER_FINALS,
  STARTER_INITIALS,
  STARTER_VOWELS,
} from "@/data/hangulData";
import { playCorrect, playSnap, playTap, speakNative } from "@/lib/audio";
import { burstMiniConfetti } from "@/lib/confetti";
import { useQuestStore } from "@/store/useQuestStore";
import { SpotlightCard } from "@/components/reactbits/SpotlightCard";

export function HangulBlocksGame() {
  const {
    city,
    soundEnabled,
    slowSpeech,
    addXp,
    incrementCombo,
    setMascot,
    unlockStamp,
  } = useQuestStore();

  const [mode, setMode] = useState<"mission" | "sandbox">("mission");
  const [missionIdx, setMissionIdx] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const [initial, setInitial] = useState("ㅎ");
  const [vowel, setVowel] = useState("ㅏ");
  const [finalCons, setFinalCons] = useState("");
  const [justSolved, setJustSolved] = useState(false);

  const mission = HANGUL_MISSIONS[missionIdx];
  const composed = composeHangul(initial, vowel, finalCons);
  const roman = getSyllableRomanization(initial, vowel, finalCons);

  const checkMission = (nextI: string, nextV: string, nextF: string) => {
    const result = composeHangul(nextI, nextV, nextF);
    if (mode === "mission" && result === mission.targetChar && !justSolved) {
      setJustSolved(true);
      playCorrect(completedIds.length + 1, soundEnabled);
      burstMiniConfetti(city, 0.4, 0.55);
      speakNative(result, "ko-KR", slowSpeech, soundEnabled);
      addXp(25, `kr:${result}`);
      incrementCombo();

      const nextCompleted = completedIds.includes(mission.id)
        ? completedIds
        : [...completedIds, mission.id];
      setCompletedIds(nextCompleted);

      setMascot(
        "happy",
        `合成成功「${result} (${roman})」— ${mission.wordExample} (${mission.wordMeaning})`
      );

      if (nextCompleted.length === 3) {
        setTimeout(() => unlockStamp("stamp-hangul-builder"), 650);
      }
    }
  };

  const pickInitial = (ch: string) => {
    setInitial(ch);
    setJustSolved(false);
    playSnap(soundEnabled);
    speakNative(composeHangul(ch, vowel, finalCons), "ko-KR", slowSpeech, soundEnabled);
    checkMission(ch, vowel, finalCons);
  };

  const pickVowel = (ch: string) => {
    setVowel(ch);
    setJustSolved(false);
    playSnap(soundEnabled);
    speakNative(composeHangul(initial, ch, finalCons), "ko-KR", slowSpeech, soundEnabled);
    checkMission(initial, ch, finalCons);
  };

  const pickFinal = (ch: string) => {
    setFinalCons(ch);
    setJustSolved(false);
    playSnap(soundEnabled);
    speakNative(composeHangul(initial, vowel, ch), "ko-KR", slowSpeech, soundEnabled);
    checkMission(initial, vowel, ch);
  };

  const handleNextMission = () => {
    playTap(soundEnabled);
    const next = (missionIdx + 1) % HANGUL_MISSIONS.length;
    setMissionIdx(next);
    setJustSolved(false);
    setInitial("ㅇ");
    setVowel("ㅏ");
    setFinalCons("");
  };

  const handleRandomize = () => {
    const rI = STARTER_INITIALS[Math.floor(Math.random() * STARTER_INITIALS.length)];
    const rV = STARTER_VOWELS[Math.floor(Math.random() * STARTER_VOWELS.length)];
    const rF = STARTER_FINALS[Math.floor(Math.random() * STARTER_FINALS.length)];
    setInitial(rI);
    setVowel(rV);
    setFinalCons(rF);
    playSnap(soundEnabled);
    speakNative(composeHangul(rI, rV, rF), "ko-KR", slowSpeech, soundEnabled);
  };

  const progressPct = Math.min(100, Math.round((completedIds.length / 3) * 100));

  return (
    <div className="space-y-5">
      {/* Mode & Progress Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setMode("mission");
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === "mission"
                ? "bg-white text-[#09080f]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            闯关模式 ({completedIds.length}/3)
          </button>
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setMode("sandbox");
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === "sandbox"
                ? "bg-white text-[#09080f]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            自由拼字实验室
          </button>
        </div>

        <div className="flex items-center gap-3 flex-1 max-w-xs">
          <div className="flex-1 h-2 rounded-full bg-white/[0.06] overflow-hidden">
            <motion.div
              animate={{ width: `${Math.max(progressPct, 6)}%` }}
              className="h-full bg-gradient-to-r from-[#39C5BB] to-[#A855F7] rounded-full"
            />
          </div>
          <span className="font-mono-code text-xs text-zinc-400">{progressPct}%</span>
        </div>
      </div>

      {/* Mission Bar */}
      {mode === "mission" && (
        <motion.div
          key={mission.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rb-well p-4 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#39C5BB]/14 border border-[#39C5BB]/45 flex items-center justify-center text-3xl font-kr font-black text-[#7BF1EA]">
              {mission.targetChar}
            </div>
            <div>
              <span className="font-mono-code text-[10px] uppercase tracking-widest text-[var(--accent)]">
                MISSION 0{missionIdx + 1} / 0{HANGUL_MISSIONS.length}
              </span>
              <div className="text-base font-bold text-white">
                {mission.emoji} 请组装「{mission.targetChar}」— {mission.meaning}
              </div>
              <div className="text-xs text-zinc-400 mt-0.5">{mission.hint}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakNative(mission.targetChar, "ko-KR", slowSpeech, soundEnabled)}
              className="rb-btn-ghost px-3.5 py-2 text-xs"
            >
              <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" />
              听读音
            </button>
            <button
              type="button"
              onClick={handleNextMission}
              className="rb-btn-primary px-4 py-2 text-xs"
            >
              换一题 →
            </button>
          </div>
        </motion.div>
      )}

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <SpotlightCard className="lg:col-span-5 p-6 flex flex-col items-center justify-between">
          <div className="flex items-center gap-2 font-mono-code">
            <span className="px-3 py-1 rounded-lg bg-[#39C5BB]/15 border border-[#39C5BB]/40 text-[#7BF1EA] font-kr text-base font-bold">
              {initial}
            </span>
            <span className="text-zinc-600">+</span>
            <span className="px-3 py-1 rounded-lg bg-purple-500/15 border border-purple-400/40 text-purple-300 font-kr text-base font-bold">
              {vowel}
            </span>
            {finalCons && (
              <>
                <span className="text-zinc-600">+</span>
                <span className="px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 font-kr text-base font-bold">
                  {finalCons}
                </span>
              </>
            )}
          </div>

          <motion.button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              speakNative(composed, "ko-KR", slowSpeech, soundEnabled);
            }}
            key={composed}
            initial={{ scale: 0.78, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 460, damping: 20 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className={`w-44 h-44 my-6 rounded-2xl border flex flex-col items-center justify-center cursor-pointer transition ${
              justSolved
                ? "bg-emerald-500/15 border-emerald-400/60 shadow-[0_0_45px_rgba(34,211,166,0.28)]"
                : "bg-[#0b0912] border-[#39C5BB]/45 shadow-[0_0_45px_rgba(57,197,187,0.18)]"
            }`}
          >
            <span className="font-kr text-8xl font-black leading-none text-white select-none">
              {composed}
            </span>
            <span className="mt-2 font-mono-code text-xs text-[var(--accent)]">/{roman}/</span>
          </motion.button>

          <div className="w-full p-3.5 rounded-xl bg-[#0b0912] border border-white/[0.06] text-xs space-y-1.5 text-zinc-400">
            <div>
              <span className="text-[#7BF1EA] font-semibold">辅音 {initial}：</span>
              {INITIAL_ROMAN[initial]?.zhHint} · {INITIAL_ROMAN[initial]?.tip}
            </div>
            <div>
              <span className="text-purple-300 font-semibold">元音 {vowel}：</span>
              近似「{VOWEL_ROMAN[vowel]?.zhHint}」
            </div>
            <div>
              <span className="text-amber-300 font-semibold">收音 {finalCons || "无"}：</span>
              {FINAL_ROMAN[finalCons]?.zhHint}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 w-full">
            <button
              type="button"
              onClick={() => speakNative(composed, "ko-KR", slowSpeech, soundEnabled)}
              className="rb-btn-primary flex-1 py-2.5 text-xs"
            >
              <Volume2 className="w-3.5 h-3.5" />
              朗读发音
            </button>
            <button
              type="button"
              onClick={handleRandomize}
              className="rb-btn-ghost px-3.5 py-2.5 text-xs"
            >
              <Shuffle className="w-3.5 h-3.5" />
              随机
            </button>
            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setFinalCons("");
              }}
              className="rb-btn-ghost px-3 py-2.5 text-xs"
              title="清除收音"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </SpotlightCard>

        {/* Right: Obsidian Tactile Synthesizers */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rb-well p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono-code text-[11px] uppercase tracking-widest text-[#7BF1EA]">
                01 · Initial Consonants / 辅音
              </span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {STARTER_INITIALS.map((ch) => {
                const active = initial === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => pickInitial(ch)}
                    className={`py-2.5 rounded-xl border transition cursor-pointer flex flex-col items-center ${
                      active
                        ? "bg-[#39C5BB] text-[#09080f] border-[#7BF1EA] shadow-[0_0_20px_rgba(57,197,187,0.35)]"
                        : "bg-[#0b0912] text-zinc-200 border-white/[0.07] hover:border-white/25 hover:bg-white/[0.04]"
                    }`}
                  >
                    <span className="font-kr text-xl font-black leading-none">{ch}</span>
                    <span className={`font-mono-code text-[10px] mt-1 ${active ? "text-[#09080f]/80 font-bold" : "text-zinc-500"}`}>
                      {INITIAL_ROMAN[ch]?.rom || "∅"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rb-well p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono-code text-[11px] uppercase tracking-widest text-purple-300">
                02 · Vowels / 元音
              </span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {STARTER_VOWELS.map((ch) => {
                const active = vowel === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => pickVowel(ch)}
                    className={`py-2.5 rounded-xl border transition cursor-pointer flex flex-col items-center ${
                      active
                        ? "bg-purple-500 text-white border-purple-300 shadow-[0_0_20px_rgba(168,85,247,0.4)]"
                        : "bg-[#0b0912] text-zinc-200 border-white/[0.07] hover:border-white/25 hover:bg-white/[0.04]"
                    }`}
                  >
                    <span className="font-kr text-xl font-black leading-none">{ch}</span>
                    <span className={`font-mono-code text-[10px] mt-1 ${active ? "text-white/90" : "text-zinc-500"}`}>
                      {VOWEL_ROMAN[ch]?.rom}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rb-well p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono-code text-[11px] uppercase tracking-widest text-amber-300">
                03 · Batchim / 收音底座（可选）
              </span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {STARTER_FINALS.map((ch) => {
                const active = finalCons === ch;
                return (
                  <button
                    key={ch || "none"}
                    type="button"
                    onClick={() => pickFinal(ch)}
                    className={`py-2.5 rounded-xl border transition cursor-pointer flex flex-col items-center ${
                      active
                        ? "bg-amber-400 text-[#09080f] border-amber-200 shadow-[0_0_20px_rgba(245,183,41,0.35)]"
                        : "bg-[#0b0912] text-zinc-200 border-white/[0.07] hover:border-white/25 hover:bg-white/[0.04]"
                    }`}
                  >
                    <span className="font-kr text-lg font-black leading-none">{ch || "∅"}</span>
                    <span className={`font-mono-code text-[10px] mt-1 ${active ? "text-[#09080f]/80 font-bold" : "text-zinc-500"}`}>
                      {ch ? `-${FINAL_ROMAN[ch]?.rom}` : "none"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Solved Banner */}
      <AnimatePresence>
        {justSolved && mode === "mission" && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="p-4 rounded-2xl bg-emerald-500/12 border border-emerald-400/40 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <div>
                <div className="font-bold text-sm text-white">
                  成功拼出「{mission.targetChar}」(+25 XP)
                </div>
                <div className="text-xs text-emerald-200/80">
                  例词：{mission.wordExample} ＝ {mission.wordMeaning}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleNextMission}
              className="rb-btn-primary px-5 py-2.5 text-xs"
            >
              继续下一题 →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

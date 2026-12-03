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
        `咔哒！拼出「${result} (${roman})」啦！常用词：${mission.wordExample} = ${mission.wordMeaning}`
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setMode("mission");
            }}
            className={`btn-3d px-4 py-2 text-xs ${
              mode === "mission" ? "btn-3d-brand" : "btn-3d-white"
            }`}
          >
            🎯 闯关模式 ({completedIds.length}/3)
          </button>
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setMode("sandbox");
            }}
            className={`btn-3d px-4 py-2 text-xs ${
              mode === "sandbox" ? "btn-3d-sky" : "btn-3d-white"
            }`}
          >
            🧪 自由拼字实验室
          </button>
        </div>

        <div className="flex items-center gap-2.5 flex-1 max-w-xs">
          <div className="flex-1 h-3.5 rounded-full bg-white border border-[var(--border-subtle)] overflow-hidden">
            <motion.div
              animate={{ width: `${Math.max(progressPct, 8)}%` }}
              className="h-full bg-[var(--mint)] shimmer-bar rounded-full"
            />
          </div>
          <span className="text-xs font-black text-[var(--ink-muted)]">{progressPct}%</span>
        </div>
      </div>

      {/* Mission Banner */}
      {mode === "mission" && (
        <motion.div
          key={mission.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="clay-card p-5 bg-[var(--bg-soft)] flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white shadow-[0_4px_0_rgba(36,34,48,0.08)] flex items-center justify-center text-4xl font-kr font-black text-[var(--brand-lip)]">
              {mission.targetChar}
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-[var(--brand)]">
                拼字挑战 {missionIdx + 1} / {HANGUL_MISSIONS.length}
              </span>
              <div className="text-lg font-black">
                {mission.emoji} 请组装出「{mission.targetChar}」—— {mission.meaning}
              </div>
              <div className="text-xs font-bold text-[var(--ink-muted)] mt-0.5">
                💡 拆解线索：{mission.hint}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakNative(mission.targetChar, "ko-KR", slowSpeech, soundEnabled)}
              className="btn-3d btn-3d-white px-4 py-2 text-xs gap-1.5"
            >
              <Volume2 className="w-4 h-4 text-[var(--brand)]" />
              听读音
            </button>
            <button
              type="button"
              onClick={handleNextMission}
              className="btn-3d btn-3d-gold px-4 py-2 text-xs"
            >
              换一题 →
            </button>
          </div>
        </motion.div>
      )}

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Magnetic Synthesizer */}
        <div className="lg:col-span-5 clay-card p-6 flex flex-col items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1 rounded-xl bg-[#FFE3EC] text-[#D6336C] font-kr font-black text-lg">
              {initial}
            </span>
            <span className="font-black text-slate-300">+</span>
            <span className="px-3.5 py-1 rounded-xl bg-[#DFF7F4] text-[#138779] font-kr font-black text-lg">
              {vowel}
            </span>
            {finalCons && (
              <>
                <span className="font-black text-slate-300">+</span>
                <span className="px-3.5 py-1 rounded-xl bg-[#FFF5DB] text-[#C97E0A] font-kr font-black text-lg">
                  {finalCons}
                </span>
              </>
            )}
          </div>

          {/* Giant 3D Tactile Composed Block */}
          <motion.button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              speakNative(composed, "ko-KR", slowSpeech, soundEnabled);
            }}
            key={composed}
            initial={{ scale: 0.68, rotate: -6 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 520, damping: 18 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            style={{
              boxShadow: justSolved
                ? "0 9px 0 #1C9664, 0 18px 30px -10px rgba(46,196,134,0.4)"
                : "0 9px 0 var(--brand-lip), 0 18px 30px -10px rgba(214,51,108,0.28)",
              background: justSolved
                ? "linear-gradient(180deg, #38D393 0%, #2EC486 100%)"
                : "linear-gradient(180deg, var(--hero-grad-from) 0%, var(--hero-grad-to) 100%)",
            }}
            className="w-48 h-48 my-5 rounded-[2rem] text-white flex flex-col items-center justify-center cursor-pointer relative overflow-hidden"
          >
            <div className="pointer-events-none absolute top-2 left-6 right-6 h-8 rounded-full bg-white/25" />
            <span className="font-kr text-8xl font-black leading-none select-none drop-shadow-xs">
              {composed}
            </span>
            <span className="mt-2 px-3 py-0.5 rounded-full bg-black/15 text-xs font-black tracking-wider">
              /{roman}/
            </span>
          </motion.button>

          {/* Phonetic Hints */}
          <div className="w-full p-3.5 rounded-2xl bg-[var(--bg-canvas)] text-xs font-bold space-y-1.5">
            <div>
              <span className="text-[#D6336C] font-black">辅音 {initial}：</span>
              {INITIAL_ROMAN[initial]?.zhHint} · {INITIAL_ROMAN[initial]?.tip}
            </div>
            <div>
              <span className="text-[#138779] font-black">元音 {vowel}：</span>
              近似「{VOWEL_ROMAN[vowel]?.zhHint}」
            </div>
            <div>
              <span className="text-[#C97E0A] font-black">收音 {finalCons || "无"}：</span>
              {FINAL_ROMAN[finalCons]?.zhHint}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 mt-4 w-full">
            <button
              type="button"
              onClick={() => speakNative(composed, "ko-KR", slowSpeech, soundEnabled)}
              className="btn-3d btn-3d-brand flex-1 py-2.5 text-xs gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              朗读
            </button>
            <button
              type="button"
              onClick={handleRandomize}
              className="btn-3d btn-3d-white px-3.5 py-2.5 text-xs gap-1"
            >
              <Shuffle className="w-3.5 h-3.5" />
              盲盒
            </button>
            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setFinalCons("");
              }}
              className="btn-3d btn-3d-white px-3 py-2.5 text-xs"
              title="清除收音"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: 3D Tactile Keyboard Blocks */}
        <div className="lg:col-span-7 space-y-4">
          {/* Initials */}
          <div className="clay-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-[#D6336C]">
                ① 辅音积木 · CHOSEONG
              </span>
              <span className="text-[11px] font-bold text-[var(--ink-muted)]">点选弹性吸附</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
              {STARTER_INITIALS.map((ch) => {
                const active = initial === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => pickInitial(ch)}
                    style={
                      active
                        ? {
                            background: "#FF5D8F",
                            color: "#fff",
                            boxShadow: "0 4px 0 #D6336C",
                          }
                        : {
                            background: "#FFF2F6",
                            color: "var(--ink)",
                            boxShadow: "0 4px 0 #F5CBD8",
                          }
                    }
                    className="btn-3d py-2.5 flex-col !rounded-2xl"
                  >
                    <span className="font-kr text-2xl font-black leading-none">{ch}</span>
                    <span className={`text-[10px] font-bold mt-1 ${active ? "text-white/90" : "text-[var(--ink-muted)]"}`}>
                      {INITIAL_ROMAN[ch]?.rom || "静音"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vowels */}
          <div className="clay-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-[#138779]">
                ② 元音积木 · JUNGSEONG
              </span>
              <span className="text-[11px] font-bold text-[var(--ink-muted)]">决定方块排版方向</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
              {STARTER_VOWELS.map((ch) => {
                const active = vowel === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => pickVowel(ch)}
                    style={
                      active
                        ? {
                            background: "#1FB5A3",
                            color: "#fff",
                            boxShadow: "0 4px 0 #138779",
                          }
                        : {
                            background: "#E8F8F6",
                            color: "var(--ink)",
                            boxShadow: "0 4px 0 #BCE8E2",
                          }
                    }
                    className="btn-3d py-2.5 flex-col !rounded-2xl"
                  >
                    <span className="font-kr text-2xl font-black leading-none">{ch}</span>
                    <span className={`text-[10px] font-bold mt-1 ${active ? "text-white/90" : "text-[var(--ink-muted)]"}`}>
                      {VOWEL_ROMAN[ch]?.rom}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Finals */}
          <div className="clay-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-[#C97E0A]">
                ③ 收音底座 · BATCHIM（可选）
              </span>
              <span className="text-[11px] font-bold text-[var(--ink-muted)] inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> 托在最下方
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {STARTER_FINALS.map((ch) => {
                const active = finalCons === ch;
                return (
                  <button
                    key={ch || "none"}
                    type="button"
                    onClick={() => pickFinal(ch)}
                    style={
                      active
                        ? {
                            background: "#F5A623",
                            color: "#2C1E05",
                            boxShadow: "0 4px 0 #C97E0A",
                          }
                        : {
                            background: "#FFF9E8",
                            color: "var(--ink)",
                            boxShadow: "0 4px 0 #F0DFAF",
                          }
                    }
                    className="btn-3d py-2.5 flex-col !rounded-2xl"
                  >
                    <span className="font-kr text-xl font-black leading-none">{ch || "∅"}</span>
                    <span className="text-[10px] font-bold mt-1 opacity-75">
                      {ch ? `-${FINAL_ROMAN[ch]?.rom}` : "无收音"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Duolingo-style Bottom Celebration Feedback Drawer */}
      <AnimatePresence>
        {justSolved && mode === "mission" && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="p-5 rounded-3xl bg-[var(--mint-soft)] border-2 border-[var(--mint)] flex flex-wrap items-center justify-between gap-4 shadow-lg"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[var(--mint)] text-white flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="font-black text-base text-emerald-900">
                  太赞了！成功拼出「{mission.targetChar}」(+25 XP)
                </div>
                <div className="text-xs font-bold text-emerald-800">
                  地道例词：{mission.wordExample} ＝ {mission.wordMeaning}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleNextMission}
              className="btn-3d btn-3d-mint px-7 py-3 text-sm"
            >
              继续下一题 →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

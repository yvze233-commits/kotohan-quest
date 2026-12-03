"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Sparkles, RotateCcw, CheckCircle2, Shuffle } from "lucide-react";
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
import { useQuestStore } from "@/store/useQuestStore";

export function HangulBlocksGame() {
  const {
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
    const nextChar = composeHangul(ch, vowel, finalCons);
    speakNative(nextChar, "ko-KR", slowSpeech, soundEnabled);
    checkMission(ch, vowel, finalCons);
  };

  const pickVowel = (ch: string) => {
    setVowel(ch);
    setJustSolved(false);
    playSnap(soundEnabled);
    const nextChar = composeHangul(initial, ch, finalCons);
    speakNative(nextChar, "ko-KR", slowSpeech, soundEnabled);
    checkMission(initial, ch, finalCons);
  };

  const pickFinal = (ch: string) => {
    setFinalCons(ch);
    setJustSolved(false);
    playSnap(soundEnabled);
    const nextChar = composeHangul(initial, vowel, ch);
    speakNative(nextChar, "ko-KR", slowSpeech, soundEnabled);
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
    setMascot("idle", `新任务来啦！试试拼出「${HANGUL_MISSIONS[next].targetChar}」吧～`);
  };

  const handleRandomize = () => {
    const rI = STARTER_INITIALS[Math.floor(Math.random() * STARTER_INITIALS.length)];
    const rV = STARTER_VOWELS[Math.floor(Math.random() * STARTER_VOWELS.length)];
    const rF = STARTER_FINALS[Math.floor(Math.random() * STARTER_FINALS.length)];
    setInitial(rI);
    setVowel(rV);
    setFinalCons(rF);
    playSnap(soundEnabled);
    const res = composeHangul(rI, rV, rF);
    speakNative(res, "ko-KR", slowSpeech, soundEnabled);
    setMascot("happy", `随机盲盒拼出「${res} (${getSyllableRomanization(rI, rV, rF)})」！`);
  };

  return (
    <div className="space-y-5">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <span>🧱</span> 韩文磁吸积木工坊
          </h2>
          <p className="text-sm font-bold text-[var(--ink-muted)]">
            韩文就像拼乐高：辅音 + 元音 + 收音（可选）= 一个完整方块字！
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setMode("mission");
            }}
            className={`sticker-btn px-4 py-1.5 text-xs font-black ${
              mode === "mission" ? "bg-[var(--accent)] text-white" : "bg-white text-[var(--ink)]"
            }`}
          >
            🎯 闯关模式 ({completedIds.length}/3 集印章)
          </button>
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setMode("sandbox");
            }}
            className={`sticker-btn px-4 py-1.5 text-xs font-black ${
              mode === "sandbox" ? "bg-[var(--secondary)] text-white" : "bg-white text-[var(--ink)]"
            }`}
          >
            🧪 自由拼字实验室
          </button>
        </div>
      </div>

      {/* Mission Banner */}
      {mode === "mission" && (
        <motion.div
          key={mission.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticker-card p-4 bg-[var(--bg-tint)] flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-white border-2 border-[var(--ink)] flex items-center justify-center text-3xl font-kr font-black shadow-[0_3px_0_var(--ink-shadow)]">
              {mission.targetChar}
            </div>
            <div>
              <div className="text-xs font-black text-[var(--accent-deep)] uppercase">
                当前拼字任务 {missionIdx + 1} / {HANGUL_MISSIONS.length}
              </div>
              <div className="text-base font-black">
                {mission.emoji} 请拼出「{mission.targetChar}」—— {mission.meaning}
              </div>
              <div className="text-xs font-bold text-[var(--ink-muted)] mt-0.5">
                💡 小提示：{mission.hint}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakNative(mission.targetChar, "ko-KR", slowSpeech, soundEnabled)}
              className="sticker-btn px-3.5 py-2 bg-white text-xs font-black inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4 text-[var(--accent-deep)]" />
              听目标读音
            </button>
            <button
              type="button"
              onClick={handleNextMission}
              className="sticker-btn px-4 py-2 bg-[var(--gold)] text-xs font-black"
            >
              换一题 →
            </button>
          </div>
        </motion.div>
      )}

      {/* Main Assembly Stage + Block Palette */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Magnetic Assembly Stage */}
        <div className="lg:col-span-5 sticker-card p-6 flex flex-col items-center justify-between bg-white relative overflow-hidden">
          <div className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">
            磁吸合成台 · TAP TO SPEAK
          </div>

          {/* Formula Pills */}
          <div className="flex items-center gap-2 my-3">
            <span className="px-3 py-1 rounded-xl bg-[#FFE2E9] border-2 border-[var(--ink)] font-kr font-black text-lg">
              {initial}
            </span>
            <span className="font-black text-[var(--ink-muted)]">+</span>
            <span className="px-3 py-1 rounded-xl bg-[#DFF4F1] border-2 border-[var(--ink)] font-kr font-black text-lg">
              {vowel}
            </span>
            {finalCons && (
              <>
                <span className="font-black text-[var(--ink-muted)]">+</span>
                <span className="px-3 py-1 rounded-xl bg-[#FFF3D6] border-2 border-[var(--ink)] font-kr font-black text-lg">
                  {finalCons}
                </span>
              </>
            )}
          </div>

          {/* Big Animated Composed Hangul Block */}
          <motion.button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              speakNative(composed, "ko-KR", slowSpeech, soundEnabled);
            }}
            key={composed}
            initial={{ scale: 0.65, rotate: -6 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 480, damping: 18 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            className={`w-44 h-44 rounded-3xl border-3 border-[var(--ink)] flex flex-col items-center justify-center cursor-pointer shadow-[0_7px_0_var(--ink)] transition-colors ${
              justSolved ? "bg-[var(--mint-soft)]" : "bg-[var(--bg-paper)]"
            }`}
          >
            <span className="font-kr text-8xl font-black leading-none select-none">{composed}</span>
            <span className="mt-2 px-3 py-0.5 rounded-full bg-white border border-[var(--ink)]/25 text-xs font-black tracking-wide">
              /{roman}/
            </span>
          </motion.button>

          {/* Phonetic Breakdown */}
          <div className="w-full mt-4 p-3 rounded-2xl bg-[var(--bg-paper)] border-2 border-dashed border-[var(--ink)]/20 text-xs font-bold space-y-1">
            <div>
              <span className="text-[var(--accent-deep)] font-black">辅音 {initial}：</span>
              {INITIAL_ROMAN[initial]?.zhHint} · {INITIAL_ROMAN[initial]?.tip}
            </div>
            <div>
              <span className="text-[var(--secondary)] font-black">元音 {vowel}：</span>
              近似「{VOWEL_ROMAN[vowel]?.zhHint}」
            </div>
            <div>
              <span className="text-amber-700 font-black">收音 {finalCons || "无"}：</span>
              {FINAL_ROMAN[finalCons]?.zhHint}
            </div>
          </div>

          {/* Celebration strip on mission solved */}
          <AnimatePresence>
            {justSolved && mode === "mission" && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="w-full mt-3 p-3 rounded-2xl bg-[var(--mint-soft)] border-2 border-[var(--ink)] flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 text-xs font-black">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    完美拼出！例词：{mission.wordExample}（{mission.wordMeaning}）
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleNextMission}
                  className="px-3 py-1 rounded-full bg-[var(--ink)] text-white text-xs font-black cursor-pointer shrink-0"
                >
                  下一关
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sandbox helper buttons */}
          <div className="flex items-center gap-2 mt-4">
            <button
              type="button"
              onClick={() => speakNative(composed, "ko-KR", slowSpeech, soundEnabled)}
              className="sticker-btn px-4 py-1.5 bg-[var(--accent)] text-white text-xs font-black inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-3.5 h-3.5" />
              朗读发音
            </button>
            <button
              type="button"
              onClick={handleRandomize}
              className="sticker-btn px-3.5 py-1.5 bg-white text-xs font-black inline-flex items-center gap-1"
            >
              <Shuffle className="w-3.5 h-3.5" />
              随机盲盒
            </button>
            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setFinalCons("");
              }}
              className="sticker-btn px-3 py-1.5 bg-white text-xs font-black inline-flex items-center gap-1"
              title="清除收音"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              去收音
            </button>
          </div>
        </div>

        {/* Right: Color-Coded Magnetic Block Trays */}
        <div className="lg:col-span-7 space-y-4">
          {/* 1. Initial Consonants */}
          <div className="sticker-card p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-sm font-black flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#FF6B8B] inline-block border border-[var(--ink)]" />
                ① 辅音积木（声母 · Choseong）
              </span>
              <span className="text-xs font-bold text-[var(--ink-muted)]">点选即吸附</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {STARTER_INITIALS.map((ch) => {
                const active = initial === ch;
                return (
                  <motion.button
                    key={ch}
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => pickInitial(ch)}
                    className={`py-2 px-1 rounded-2xl border-2 border-[var(--ink)] text-center cursor-pointer transition ${
                      active
                        ? "bg-[#FF6B8B] text-white shadow-[0_3px_0_var(--ink)] -translate-y-0.5"
                        : "bg-[#FFF2F5] hover:bg-[#FFE2E9]"
                    }`}
                  >
                    <div className="font-kr text-2xl font-black leading-none">{ch}</div>
                    <div className={`text-[10px] font-bold mt-1 ${active ? "text-white/90" : "text-[var(--ink-muted)]"}`}>
                      {INITIAL_ROMAN[ch]?.rom || "静音"}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* 2. Vowels */}
          <div className="sticker-card p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-sm font-black flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#2A9D8F] inline-block border border-[var(--ink)]" />
                ② 元音积木（韵母 · Jungseong）
              </span>
              <span className="text-xs font-bold text-[var(--ink-muted)]">决定方块左右/上下结构</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {STARTER_VOWELS.map((ch) => {
                const active = vowel === ch;
                return (
                  <motion.button
                    key={ch}
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => pickVowel(ch)}
                    className={`py-2 px-1 rounded-2xl border-2 border-[var(--ink)] text-center cursor-pointer transition ${
                      active
                        ? "bg-[#2A9D8F] text-white shadow-[0_3px_0_var(--ink)] -translate-y-0.5"
                        : "bg-[#EAF7F5] hover:bg-[#D4F0EC]"
                    }`}
                  >
                    <div className="font-kr text-2xl font-black leading-none">{ch}</div>
                    <div className={`text-[10px] font-bold mt-1 ${active ? "text-white/90" : "text-[var(--ink-muted)]"}`}>
                      {VOWEL_ROMAN[ch]?.rom}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* 3. Final Consonants (Batchim) */}
          <div className="sticker-card p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-sm font-black flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#F4B942] inline-block border border-[var(--ink)]" />
                ③ 收音底座（韵尾 · Batchim，可选）
              </span>
              <span className="text-xs font-bold text-[var(--ink-muted)]">
                <Sparkles className="w-3.5 h-3.5 inline mr-0.5 text-amber-600" />
                托在方块最下方
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {STARTER_FINALS.map((ch) => {
                const active = finalCons === ch;
                return (
                  <motion.button
                    key={ch || "none"}
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => pickFinal(ch)}
                    className={`py-2 px-1 rounded-2xl border-2 border-[var(--ink)] text-center cursor-pointer transition ${
                      active
                        ? "bg-[#F4B942] text-[var(--ink)] shadow-[0_3px_0_var(--ink)] -translate-y-0.5"
                        : "bg-[#FFF9E8] hover:bg-[#FFF0C7]"
                    }`}
                  >
                    <div className="font-kr text-xl font-black leading-none">
                      {ch || "∅"}
                    </div>
                    <div className="text-[10px] font-bold mt-1 text-[var(--ink-muted)]">
                      {ch ? `-${FINAL_ROMAN[ch]?.rom}` : "无收音"}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

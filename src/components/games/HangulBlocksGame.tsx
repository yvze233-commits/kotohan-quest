"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, RotateCcw, CheckCircle2, Shuffle } from "lucide-react";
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
        `拼出「${result} (${roman})」了！常用词：${mission.wordExample}（${mission.wordMeaning}）`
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
    <div className="space-y-6">
      {/* Mode Switch + Minimal Progress */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--rule)]">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setMode("mission");
            }}
            className={`text-sm font-bold pb-1 border-b-2 transition cursor-pointer ${
              mode === "mission"
                ? "border-[var(--cobalt)] text-[var(--cobalt)]"
                : "border-transparent text-[var(--ink-muted)] hover:text-[#111827]"
            }`}
          >
            闯关任务（{completedIds.length}/3 集印）
          </button>
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setMode("sandbox");
            }}
            className={`text-sm font-bold pb-1 border-b-2 transition cursor-pointer ${
              mode === "sandbox"
                ? "border-[var(--cobalt)] text-[var(--cobalt)]"
                : "border-transparent text-[var(--ink-muted)] hover:text-[#111827]"
            }`}
          >
            自由拼字实验室
          </button>
        </div>

        <div className="flex items-center gap-3 w-48">
          <div className="flex-1 h-1.5 bg-[#111827]/10 overflow-hidden">
            <motion.div
              animate={{ width: `${Math.max(progressPct, 6)}%` }}
              className="h-full bg-[var(--cobalt)]"
            />
          </div>
          <span className="font-mono-idx text-xs text-[var(--ink-faint)]">{progressPct}%</span>
        </div>
      </div>

      {/* Mission Bar */}
      {mode === "mission" && (
        <motion.div
          key={mission.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 bg-[var(--cobalt-soft)] border border-[var(--cobalt)]/20 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white border border-[var(--cobalt)]/30 flex items-center justify-center text-3xl font-kr font-black text-[var(--cobalt)]">
              {mission.targetChar}
            </div>
            <div>
              <span className="font-mono-idx text-[10px] uppercase tracking-widest text-[var(--cobalt)] font-semibold">
                TASK 0{missionIdx + 1} / 0{HANGUL_MISSIONS.length}
              </span>
              <div className="text-base font-bold text-[#111827]">
                请拼出「{mission.targetChar}」— {mission.meaning}
              </div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">{mission.hint}</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => speakNative(mission.targetChar, "ko-KR", slowSpeech, soundEnabled)}
              className="ed-btn-outline px-3.5 py-2 text-xs bg-white"
            >
              <Volume2 className="w-3.5 h-3.5" />
              听读音
            </button>
            <button
              type="button"
              onClick={handleNextMission}
              className="ed-btn-ink px-4 py-2 text-xs"
            >
              下一题 →
            </button>
          </div>
        </motion.div>
      )}

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Specimen Synthesis Plate */}
        <div className="lg:col-span-5 p-6 bg-white border border-[var(--rule)] flex flex-col items-center justify-between">
          <div className="flex items-center gap-2 font-mono-idx text-sm">
            <span className="px-2.5 py-1 bg-[var(--cobalt-soft)] text-[var(--cobalt)] font-kr font-bold">
              {initial}
            </span>
            <span className="text-[var(--ink-faint)]">+</span>
            <span className="px-2.5 py-1 bg-[#E7F9F7] text-[#0D9488] font-kr font-bold">
              {vowel}
            </span>
            {finalCons && (
              <>
                <span className="text-[var(--ink-faint)]">+</span>
                <span className="px-2.5 py-1 bg-[#FEF3C7] text-[#B45309] font-kr font-bold">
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
            initial={{ scale: 0.85, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 460, damping: 22 }}
            className={`w-48 h-48 my-6 border flex flex-col items-center justify-center cursor-pointer transition ${
              justSolved
                ? "bg-[var(--sea-mint-soft)] border-[var(--sea-mint)]"
                : "bg-[#FBFBF9] border-[var(--rule-strong)] hover:border-[var(--cobalt)]"
            }`}
          >
            <span className="font-kr text-8xl font-black leading-none text-[#111827] select-none">
              {composed}
            </span>
            <span className="mt-2 font-mono-idx text-xs text-[var(--cobalt)] font-semibold">
              /{roman}/
            </span>
          </motion.button>

          <div className="w-full p-3.5 bg-[var(--paper-subtle)] text-xs space-y-1.5 text-[var(--ink-muted)]">
            <div>
              <span className="text-[var(--cobalt)] font-bold">辅音 {initial}：</span>
              {INITIAL_ROMAN[initial]?.zhHint} · {INITIAL_ROMAN[initial]?.tip}
            </div>
            <div>
              <span className="text-[#0D9488] font-bold">元音 {vowel}：</span>
              近似「{VOWEL_ROMAN[vowel]?.zhHint}」
            </div>
            <div>
              <span className="text-[#B45309] font-bold">收音 {finalCons || "无"}：</span>
              {FINAL_ROMAN[finalCons]?.zhHint}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 w-full">
            <button
              type="button"
              onClick={() => speakNative(composed, "ko-KR", slowSpeech, soundEnabled)}
              className="ed-btn-cobalt flex-1 py-2.5 text-xs"
            >
              <Volume2 className="w-3.5 h-3.5" />
              朗读发音
            </button>
            <button
              type="button"
              onClick={handleRandomize}
              className="ed-btn-outline px-3.5 py-2.5 text-xs"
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
              className="ed-btn-outline px-3 py-2.5 text-xs"
              title="清除收音"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Clean Keycap Matrices */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 bg-white border border-[var(--rule)]">
            <div className="font-mono-idx text-[11px] uppercase tracking-widest text-[var(--cobalt)] font-semibold mb-3">
              01 · 辅音声母 / CHOSEONG
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {STARTER_INITIALS.map((ch) => {
                const active = initial === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => pickInitial(ch)}
                    className={`py-2.5 border transition cursor-pointer flex flex-col items-center ${
                      active
                        ? "bg-[var(--cobalt)] text-white border-[var(--cobalt)]"
                        : "bg-[#FBFBF9] text-[#111827] border-[var(--rule)] hover:border-[var(--cobalt)]"
                    }`}
                  >
                    <span className="font-kr text-xl font-black leading-none">{ch}</span>
                    <span className={`font-mono-idx text-[10px] mt-1 ${active ? "text-white/85" : "text-[var(--ink-faint)]"}`}>
                      {INITIAL_ROMAN[ch]?.rom || "∅"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-5 bg-white border border-[var(--rule)]">
            <div className="font-mono-idx text-[11px] uppercase tracking-widest text-[#0D9488] font-semibold mb-3">
              02 · 元音韵母 / JUNGSEONG
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {STARTER_VOWELS.map((ch) => {
                const active = vowel === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => pickVowel(ch)}
                    className={`py-2.5 border transition cursor-pointer flex flex-col items-center ${
                      active
                        ? "bg-[#0D9488] text-white border-[#0D9488]"
                        : "bg-[#FBFBF9] text-[#111827] border-[var(--rule)] hover:border-[#0D9488]"
                    }`}
                  >
                    <span className="font-kr text-xl font-black leading-none">{ch}</span>
                    <span className={`font-mono-idx text-[10px] mt-1 ${active ? "text-white/85" : "text-[var(--ink-faint)]"}`}>
                      {VOWEL_ROMAN[ch]?.rom}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-5 bg-white border border-[var(--rule)]">
            <div className="font-mono-idx text-[11px] uppercase tracking-widest text-[#B45309] font-semibold mb-3">
              03 · 收音底座 / BATCHIM（可选）
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {STARTER_FINALS.map((ch) => {
                const active = finalCons === ch;
                return (
                  <button
                    key={ch || "none"}
                    type="button"
                    onClick={() => pickFinal(ch)}
                    className={`py-2.5 border transition cursor-pointer flex flex-col items-center ${
                      active
                        ? "bg-[#111827] text-white border-[#111827]"
                        : "bg-[#FBFBF9] text-[#111827] border-[var(--rule)] hover:border-[#111827]"
                    }`}
                  >
                    <span className="font-kr text-lg font-black leading-none">{ch || "∅"}</span>
                    <span className={`font-mono-idx text-[10px] mt-1 ${active ? "text-white/85" : "text-[var(--ink-faint)]"}`}>
                      {ch ? `-${FINAL_ROMAN[ch]?.rom}` : "无收音"}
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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 bg-[var(--sea-mint-soft)] border border-[var(--sea-mint)] flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[var(--sea-mint)] shrink-0" />
              <div>
                <div className="font-bold text-sm text-[#111827]">
                  成功拼出「{mission.targetChar}」(+25 XP)
                </div>
                <div className="text-xs text-[var(--ink-muted)]">
                  例词：{mission.wordExample} ＝ {mission.wordMeaning}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleNextMission}
              className="ed-btn-ink px-5 py-2.5 text-xs"
            >
              继续下一题 →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

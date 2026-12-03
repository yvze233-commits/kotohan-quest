"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuestStore } from "@/store/useQuestStore";
import { playStamp, speakNative } from "@/lib/audio";

const CONFETTI = [
  { x: -130, y: -90, r: -45, emoji: "🌸" },
  { x: 135, y: -80, r: 40, emoji: "✨" },
  { x: -110, y: 85, r: -25, emoji: "🎉" },
  { x: 120, y: 90, r: 30, emoji: "⭐" },
  { x: 0, y: -135, r: 12, emoji: "🏮" },
  { x: -155, y: 5, r: -60, emoji: "🍡" },
  { x: 155, y: 10, r: 55, emoji: "☕" },
];

export function StampCelebration() {
  const { celebrationStamp, closeCelebration, soundEnabled, slowSpeech } = useQuestStore();

  useEffect(() => {
    if (!celebrationStamp) return;
    playStamp(soundEnabled);
    const lang = celebrationStamp.city === "tokyo" ? "ja-JP" : "ko-KR";
    const timer = setTimeout(() => {
      speakNative(celebrationStamp.nativeText, lang, slowSpeech, soundEnabled);
    }, 320);
    return () => clearTimeout(timer);
  }, [celebrationStamp, soundEnabled, slowSpeech]);

  return (
    <AnimatePresence>
      {celebrationStamp && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeCelebration}
        >
          <motion.div
            initial={{ scale: 0.85, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="sticker-card washi-tape max-w-md w-full p-7 text-center relative bg-[var(--bg-paper)]"
          >
            {/* Burst confetti */}
            {CONFETTI.map((c, idx) => (
              <motion.span
                key={idx}
                initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                animate={{ x: c.x, y: c.y, scale: [0, 1.3, 1], opacity: [0, 1, 0.9], rotate: c.r }}
                transition={{ duration: 0.65, delay: 0.14 + idx * 0.03, ease: "easeOut" }}
                className="pointer-events-none absolute left-1/2 top-1/2 text-2xl"
              >
                {c.emoji}
              </motion.span>
            ))}

            <div className="text-xs font-black uppercase tracking-widest text-[var(--accent-deep)] mb-3">
              ✦ 旅途盖章纪念 · STAMP UNLOCKED ✦
            </div>

            {/* Slamming Vermilion Ink Stamp */}
            <motion.div
              initial={{ scale: 2.6, rotate: -26, opacity: 0 }}
              animate={{ scale: 1, rotate: -7, opacity: 1 }}
              transition={{ type: "spring", stiffness: 460, damping: 18, delay: 0.1 }}
              className="stamp-badge w-40 h-40 mx-auto rounded-full flex flex-col items-center justify-center p-3 bg-[var(--bg-surface)]/80 my-3"
            >
              <span className="text-4xl mb-1">{celebrationStamp.emoji}</span>
              <span className="font-black text-base leading-tight">
                {celebrationStamp.nativeText}
              </span>
              <span className="text-[11px] font-bold opacity-80 mt-0.5">
                {celebrationStamp.title}
              </span>
            </motion.div>

            <h3 className="text-xl font-black mt-4">{celebrationStamp.title}</h3>
            <p className="text-sm font-bold text-[var(--ink-muted)] mt-1">
              {celebrationStamp.subtitle}
            </p>

            <div className="mt-4 p-3 rounded-2xl bg-[var(--gold-soft)] border-2 border-dashed border-[var(--ink)]/30 text-sm font-black">
              🎁 解锁小店收藏道具：{celebrationStamp.rewardItem}
            </div>

            <button
              type="button"
              onClick={closeCelebration}
              className="sticker-btn mt-5 px-7 py-2.5 bg-[var(--accent)] text-white font-black text-sm"
            >
              收进旅行手账！
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

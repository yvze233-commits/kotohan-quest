"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuestStore } from "@/store/useQuestStore";
import { playStamp, speakNative } from "@/lib/audio";
import { fireStampCannon } from "@/lib/confetti";

export function StampCelebration() {
  const { celebrationStamp, closeCelebration, soundEnabled, slowSpeech } = useQuestStore();

  useEffect(() => {
    if (!celebrationStamp) return;
    playStamp(soundEnabled);
    fireStampCannon(celebrationStamp.city);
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
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          onClick={closeCelebration}
        >
          <motion.div
            initial={{ scale: 0.86, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="rb-well-solid max-w-md w-full p-8 text-center relative shadow-[0_30px_80px_rgba(0,0,0,0.85)]"
          >
            <div className="font-mono-code text-[11px] uppercase tracking-widest text-[var(--accent)] mb-4">
              ✦ STAGE CLEARED · STAMP UNLOCKED ✦
            </div>

            <motion.div
              initial={{ scale: 2.2, rotate: -18, opacity: 0 }}
              animate={{ scale: 1, rotate: -6, opacity: 1 }}
              transition={{ type: "spring", stiffness: 440, damping: 18, delay: 0.08 }}
              className="w-36 h-36 mx-auto rounded-full border-2 border-[#39C5BB] bg-[#39C5BB]/12 shadow-[0_0_40px_rgba(57,197,187,0.3)] flex flex-col items-center justify-center p-3 my-3"
            >
              <span className="text-4xl mb-1">{celebrationStamp.emoji}</span>
              <span className="font-bold text-sm text-[#7BF1EA] leading-tight">
                {celebrationStamp.nativeText}
              </span>
            </motion.div>

            <h3 className="font-display text-2xl font-bold text-white mt-4">
              {celebrationStamp.title}
            </h3>
            <p className="text-sm text-zinc-400 mt-1">{celebrationStamp.subtitle}</p>

            <div className="mt-5 p-3.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-zinc-200">
              🎁 解锁收藏藏品：<span className="text-[var(--accent)] font-bold">{celebrationStamp.rewardItem}</span>
            </div>

            <button
              type="button"
              onClick={closeCelebration}
              className="rb-btn-primary mt-6 px-6 py-3 text-sm w-full"
            >
              收进旅行手账
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

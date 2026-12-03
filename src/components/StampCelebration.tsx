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
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeCelebration}
        >
          <motion.div
            initial={{ scale: 0.78, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            className="clay-card max-w-md w-full p-8 text-center relative bg-white"
          >
            <div className="text-xs font-black uppercase tracking-widest text-[var(--brand)] mb-3">
              ✦ 旅途盖章纪念 · STAMP UNLOCKED ✦
            </div>

            {/* Slamming Vermilion Ink Stamp */}
            <motion.div
              initial={{ scale: 2.8, rotate: -26, opacity: 0 }}
              animate={{ scale: 1, rotate: -7, opacity: 1 }}
              transition={{ type: "spring", stiffness: 480, damping: 17, delay: 0.08 }}
              className="stamp-badge w-40 h-40 mx-auto rounded-full flex flex-col items-center justify-center p-3 bg-[var(--bg-soft)] my-3"
            >
              <span className="text-4xl mb-1">{celebrationStamp.emoji}</span>
              <span className="font-black text-base leading-tight">
                {celebrationStamp.nativeText}
              </span>
              <span className="text-[11px] font-bold opacity-80 mt-0.5">
                {celebrationStamp.title}
              </span>
            </motion.div>

            <h3 className="text-2xl font-black mt-4">{celebrationStamp.title}</h3>
            <p className="text-sm font-bold text-[var(--ink-muted)] mt-1">
              {celebrationStamp.subtitle}
            </p>

            <div className="mt-5 p-3.5 rounded-2xl bg-[var(--gold-soft)] text-amber-900 text-sm font-black">
              🎁 解锁小店收藏道具：{celebrationStamp.rewardItem}
            </div>

            <button
              type="button"
              onClick={closeCelebration}
              className="btn-3d btn-3d-brand mt-6 px-8 py-3 text-sm w-full"
            >
              收进旅行手账！
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

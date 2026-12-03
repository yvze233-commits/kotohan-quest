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
          className="fixed inset-0 z-50 bg-[#111827]/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeCelebration}
        >
          <motion.div
            initial={{ scale: 0.9, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full p-8 text-center bg-[#FBFBF9] border border-[#111827]/20 shadow-2xl"
          >
            <div className="font-mono-idx text-[11px] uppercase tracking-[0.2em] text-[var(--cobalt)] mb-4">
              STAMP COLLECTED · 朱红纪念印
            </div>

            <motion.div
              initial={{ scale: 2.3, rotate: -20, opacity: 0 }}
              animate={{ scale: 1, rotate: -7, opacity: 1 }}
              transition={{ type: "spring", stiffness: 460, damping: 18, delay: 0.08 }}
              className="hanko-seal w-36 h-36 mx-auto rounded-full flex flex-col items-center justify-center p-3 bg-[#FEF1EF]/60 my-4"
            >
              <span className="font-serif-jp font-extrabold text-xl leading-tight">
                {celebrationStamp.nativeText}
              </span>
              <span className="text-[11px] font-bold mt-1 opacity-85">
                {celebrationStamp.title}
              </span>
            </motion.div>

            <h3 className="font-serif-jp text-2xl font-extrabold text-[#111827] mt-4">
              {celebrationStamp.title}
            </h3>
            <p className="text-sm text-[var(--ink-muted)] mt-1">
              {celebrationStamp.subtitle}
            </p>

            <div className="mt-5 p-3.5 bg-[var(--cobalt-soft)] text-xs font-semibold text-[#111827]">
              已收录纪念藏品：<span className="text-[var(--cobalt)] font-bold">{celebrationStamp.rewardItem}</span>
            </div>

            <button
              type="button"
              onClick={closeCelebration}
              className="ed-btn-ink mt-6 px-6 py-3 text-sm w-full"
            >
              收入旅行手账
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

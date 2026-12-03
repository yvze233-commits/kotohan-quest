"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { ALL_STAMPS, useQuestStore } from "@/store/useQuestStore";
import { playTap } from "@/lib/audio";

export function PassportDrawer() {
  const {
    passportOpen,
    setPassportOpen,
    stamps,
    shopItems,
    masteredWords,
    xp,
    maxCombo,
    soundEnabled,
  } = useQuestStore();

  const level = Math.floor(xp / 100) + 1;
  const progress = xp % 100;

  return (
    <AnimatePresence>
      {passportOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#111827]/35 backdrop-blur-xs flex justify-end"
          onClick={() => setPassportOpen(false)}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#FBFBF9] border-l border-[var(--rule-strong)] p-7 overflow-y-auto flex flex-col gap-7 text-[#111827] shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[var(--rule)] pb-4">
              <div>
                <span className="font-mono-idx text-[10px] uppercase tracking-[0.2em] text-[var(--cobalt)] font-semibold">
                  KUJIRA PASSPORT
                </span>
                <h2 className="font-serif-jp text-2xl font-extrabold mt-0.5">海街旅行手账</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTap(soundEnabled);
                  setPassportOpen(false);
                }}
                className="p-2 text-[var(--ink-muted)] hover:text-[#111827] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Level Summary */}
            <div className="p-5 bg-[var(--paper-subtle)] border border-[var(--rule)] space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="font-serif-jp font-bold text-base">LV.{level} 海街旅人</span>
                <span className="font-mono-idx text-xs text-[var(--cobalt)] font-semibold">
                  {xp} XP
                </span>
              </div>
              <div className="h-1.5 bg-[#111827]/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(progress, 8)}%` }}
                  className="h-full bg-[var(--cobalt)]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 text-center border-t border-[var(--rule)]">
                <div>
                  <div className="font-mono-idx text-lg font-bold">{stamps.length}</div>
                  <div className="text-[11px] text-[var(--ink-muted)]">已集印章</div>
                </div>
                <div>
                  <div className="font-mono-idx text-lg font-bold">{masteredWords.length}</div>
                  <div className="text-[11px] text-[var(--ink-muted)]">打卡词条</div>
                </div>
                <div>
                  <div className="font-mono-idx text-lg font-bold">{maxCombo}x</div>
                  <div className="text-[11px] text-[var(--ink-muted)]">最高连击</div>
                </div>
              </div>
            </div>

            {/* Stamps */}
            <div>
              <h3 className="font-mono-idx text-[11px] uppercase tracking-[0.16em] text-[var(--ink-faint)] mb-3">
                HANKO COLLECTION · 纪念朱印
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {ALL_STAMPS.map((s) => {
                  const unlocked = stamps.includes(s.id);
                  return (
                    <div
                      key={s.id}
                      className={`p-4 border text-center transition ${
                        unlocked
                          ? "bg-white border-[var(--rule-strong)]"
                          : "bg-transparent border-dashed border-[var(--rule)] opacity-55"
                      }`}
                    >
                      <div
                        className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center font-serif-jp font-bold text-sm mb-2.5 ${
                          unlocked
                            ? "hanko-seal -rotate-6 bg-[#FEF1EF]"
                            : "border border-dashed border-[#111827]/25 text-[var(--ink-faint)]"
                        }`}
                      >
                        {unlocked ? "済" : "未"}
                      </div>
                      <div className="text-xs font-bold text-[#111827]">{s.title}</div>
                      <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 leading-snug">
                        {unlocked ? s.nativeText : s.subtitle}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Collectibles */}
            <div>
              <h3 className="font-mono-idx text-[11px] uppercase tracking-[0.16em] text-[var(--ink-faint)] mb-3">
                KEEPSAKES · 旅途藏品
              </h3>
              <div className="flex flex-wrap gap-2">
                {shopItems.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1.5 bg-white border border-[var(--rule)] text-xs font-medium text-[#111827]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

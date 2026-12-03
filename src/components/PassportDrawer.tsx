"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Award, Store } from "lucide-react";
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
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex justify-end"
          onClick={() => setPassportOpen(false)}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#0e0c16] border-l border-white/[0.09] p-6 overflow-y-auto flex flex-col gap-6 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono-code text-[10px] uppercase tracking-widest text-[var(--accent)]">
                  KOTOHAN PASSPORT
                </span>
                <h2 className="font-display text-2xl font-bold">双城旅行手账</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTap(soundEnabled);
                  setPassportOpen(false);
                }}
                className="rb-btn-ghost w-9 h-9"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl p-5 bg-gradient-to-br from-[#39C5BB]/18 via-[#171424] to-[#A855F7]/18 border border-white/[0.1]">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                  <span>LV.{level} 双城旅人</span>
                </div>
                <span className="font-mono-code text-xs text-zinc-300">{xp} XP</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(progress, 8)}%` }}
                  className="h-full bg-gradient-to-r from-[#39C5BB] to-[#A855F7] rounded-full"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div className="rounded-xl bg-black/30 border border-white/[0.06] p-2.5">
                  <div className="font-mono-code text-lg font-bold">{stamps.length}</div>
                  <div className="text-[11px] text-zinc-400">已集印章</div>
                </div>
                <div className="rounded-xl bg-black/30 border border-white/[0.06] p-2.5">
                  <div className="font-mono-code text-lg font-bold">{masteredWords.length}</div>
                  <div className="text-[11px] text-zinc-400">打卡词条</div>
                </div>
                <div className="rounded-xl bg-black/30 border border-white/[0.06] p-2.5">
                  <div className="font-mono-code text-lg font-bold">{maxCombo}x</div>
                  <div className="text-[11px] text-zinc-400">最高连击</div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display font-bold text-sm flex items-center gap-2 mb-3 text-zinc-200">
                <Award className="w-4 h-4 text-[var(--accent)]" />
                纪念印章册
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {ALL_STAMPS.map((s) => {
                  const unlocked = stamps.includes(s.id);
                  return (
                    <div
                      key={s.id}
                      className={`p-3.5 rounded-xl border text-center transition ${
                        unlocked
                          ? "bg-[#151221] border-[#39C5BB]/40"
                          : "bg-white/[0.02] border-dashed border-white/[0.08] opacity-50"
                      }`}
                    >
                      <div
                        className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center text-2xl mb-2 ${
                          unlocked
                            ? "bg-[#39C5BB]/15 border border-[#39C5BB]/60"
                            : "bg-white/[0.03] border border-white/10 grayscale"
                        }`}
                      >
                        {s.emoji}
                      </div>
                      <div className="text-xs font-bold text-white">{s.title}</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                        {unlocked ? s.nativeText : s.subtitle}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="font-display font-bold text-sm flex items-center gap-2 mb-3 text-zinc-200">
                <Store className="w-4 h-4 text-purple-400" />
                已解锁藏品
              </h3>
              <div className="flex flex-wrap gap-2">
                {shopItems.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.09] text-xs font-medium text-zinc-200"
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

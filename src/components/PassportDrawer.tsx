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
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs flex justify-end"
          onClick={() => setPassportOpen(false)}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[var(--bg-paper)] border-l-3 border-[var(--ink)] p-6 overflow-y-auto flex flex-col gap-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[var(--accent-deep)]">
                  TOKYO × SEOUL PASSPORT
                </span>
                <h2 className="text-2xl font-black">我的双城旅行手账</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTap(soundEnabled);
                  setPassportOpen(false);
                }}
                className="w-10 h-10 rounded-full border-2 border-[var(--ink)] bg-[var(--bg-surface)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Traveler Level Card */}
            <div className="sticker-card p-4 bg-[var(--gold-soft)]">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 font-black">
                  <Sparkles className="w-5 h-5 text-amber-600" />
                  <span>Lv.{level} 双城慢旅达人</span>
                </div>
                <span className="text-sm font-black">{xp} XP</span>
              </div>
              <div className="h-3 rounded-full bg-white border-2 border-[var(--ink)] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-[var(--accent)]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                <div className="rounded-xl bg-white/80 p-2 border border-[var(--ink)]/15">
                  <div className="text-lg font-black">{stamps.length}</div>
                  <div className="text-[11px] font-bold text-[var(--ink-muted)]">已集印章</div>
                </div>
                <div className="rounded-xl bg-white/80 p-2 border border-[var(--ink)]/15">
                  <div className="text-lg font-black">{masteredWords.length}</div>
                  <div className="text-[11px] font-bold text-[var(--ink-muted)]">打卡词条</div>
                </div>
                <div className="rounded-xl bg-white/80 p-2 border border-[var(--ink)]/15">
                  <div className="text-lg font-black">{maxCombo}🔥</div>
                  <div className="text-[11px] font-bold text-[var(--ink-muted)]">最高连击</div>
                </div>
              </div>
            </div>

            {/* Stamp Collection Grid */}
            <div>
              <h3 className="font-black text-base flex items-center gap-2 mb-3">
                <Award className="w-5 h-5 text-[var(--stamp-red)]" />
                旅行纪念印章册
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {ALL_STAMPS.map((s) => {
                  const unlocked = stamps.includes(s.id);
                  return (
                    <div
                      key={s.id}
                      className={`p-3 rounded-2xl border-2 text-center transition ${
                        unlocked
                          ? "bg-white border-[var(--ink)] shadow-[0_3px_0_var(--ink-shadow)]"
                          : "bg-white/40 border-dashed border-[var(--ink)]/25 opacity-65"
                      }`}
                    >
                      <div
                        className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl mb-2 ${
                          unlocked
                            ? "stamp-badge -rotate-6 bg-[var(--bg-tint)]"
                            : "border-2 border-dashed border-[var(--ink)]/30 grayscale"
                        }`}
                      >
                        {s.emoji}
                      </div>
                      <div className="text-xs font-black">{s.title}</div>
                      <div className="text-[11px] font-bold text-[var(--ink-muted)] mt-0.5 leading-snug">
                        {unlocked ? s.nativeText : s.subtitle}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cozy Shop Collectibles */}
            <div>
              <h3 className="font-black text-base flex items-center gap-2 mb-3">
                <Store className="w-5 h-5 text-[var(--secondary)]" />
                我的街角小店陈列架
              </h3>
              <div className="flex flex-wrap gap-2">
                {shopItems.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1.5 rounded-full bg-white border-2 border-[var(--ink)] text-xs font-black shadow-[0_2px_0_var(--ink-shadow)]"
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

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
            className="w-full max-w-md h-full bg-[var(--bg-canvas)] border-l-2 border-[var(--border-subtle)] p-6 overflow-y-auto flex flex-col gap-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[var(--brand)]">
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
                className="btn-3d btn-3d-white w-10 h-10 !rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Traveler Level Card */}
            <div
              style={{
                background:
                  "linear-gradient(135deg, var(--hero-grad-from) 0%, var(--hero-grad-to) 100%)",
              }}
              className="rounded-3xl p-5 text-white shadow-[0_6px_0_var(--brand-lip)]"
            >
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2 font-black">
                  <Sparkles className="w-5 h-5" />
                  <span>Lv.{level} 双城慢旅达人</span>
                </div>
                <span className="text-sm font-black">{xp} XP</span>
              </div>
              <div className="h-3 rounded-full bg-white/25 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(progress, 8)}%` }}
                  className="h-full bg-white shimmer-bar rounded-full"
                />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div className="rounded-2xl bg-white/18 p-2.5">
                  <div className="text-lg font-black">{stamps.length}</div>
                  <div className="text-[11px] font-bold text-white/85">已集印章</div>
                </div>
                <div className="rounded-2xl bg-white/18 p-2.5">
                  <div className="text-lg font-black">{masteredWords.length}</div>
                  <div className="text-[11px] font-bold text-white/85">打卡词条</div>
                </div>
                <div className="rounded-2xl bg-white/18 p-2.5">
                  <div className="text-lg font-black">{maxCombo}🔥</div>
                  <div className="text-[11px] font-bold text-white/85">最高连击</div>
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
                      className={`p-3.5 rounded-2xl border-2 text-center transition ${
                        unlocked
                          ? "bg-white border-[var(--border-subtle)] shadow-sm"
                          : "bg-white/50 border-dashed border-[var(--border-subtle)] opacity-65"
                      }`}
                    >
                      <div
                        className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl mb-2 ${
                          unlocked
                            ? "stamp-badge -rotate-6 bg-[var(--bg-soft)]"
                            : "border-2 border-dashed border-slate-300 grayscale"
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
                <Store className="w-5 h-5 text-[var(--sky)]" />
                我的街角小店陈列架
              </h3>
              <div className="flex flex-wrap gap-2">
                {shopItems.map((item) => (
                  <span
                    key={item}
                    className="px-3.5 py-2 rounded-2xl bg-white border-2 border-[var(--border-subtle)] text-xs font-black shadow-xs"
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

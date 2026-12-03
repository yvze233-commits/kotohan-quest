"use client";

import { motion } from "framer-motion";
import { BookHeart, Flame, Sparkles, Turtle, Volume2, VolumeX, ArrowLeft } from "lucide-react";
import { ALL_STAMPS, useQuestStore } from "@/store/useQuestStore";
import { playSwitchCity, playTap } from "@/lib/audio";

export function CityHeader() {
  const {
    city,
    activeGame,
    xp,
    streak,
    stamps,
    soundEnabled,
    slowSpeech,
    setCity,
    setActiveGame,
    toggleSound,
    toggleSlowSpeech,
    setPassportOpen,
  } = useQuestStore();

  const level = Math.floor(xp / 100) + 1;

  const handleSwitchCity = (nextCity: "tokyo" | "seoul") => {
    if (nextCity === city) return;
    playSwitchCity(nextCity, soundEnabled);
    setCity(nextCity);
  };

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-[var(--bg-paper)]/85 border-b-2 border-[var(--ink)]/10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand / Back to Hub */}
        <div className="flex items-center gap-2.5">
          {activeGame !== "hub" && (
            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setActiveGame("hub");
              }}
              className="sticker-btn px-3 py-1.5 bg-[var(--bg-surface)] text-sm font-black inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              回街区
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setActiveGame("hub");
            }}
            className="flex items-center gap-2 text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent)] border-2 border-[var(--ink)] shadow-[0_3px_0_var(--ink)] flex items-center justify-center text-xl group-hover:-rotate-6 transition-transform">
              {city === "tokyo" ? "🌸" : "🍊"}
            </div>
            <div>
              <div className="font-black text-base md:text-lg leading-none tracking-tight">
                KotoHan <span className="text-[var(--accent-deep)]">Quest</span>
              </div>
              <div className="text-[11px] font-bold text-[var(--ink-muted)] mt-0.5">
                {city === "tokyo" ? "东京下北泽 · 日语手账站" : "首尔圣水洞 · 韩语手账站"}
              </div>
            </div>
          </button>
        </div>

        {/* Center: Animated Tokyo ↔ Seoul Dual-City Switcher */}
        <div className="p-1 rounded-full bg-[var(--bg-surface)] border-2 border-[var(--ink)] shadow-[0_3px_0_var(--ink-shadow)] flex items-center gap-1">
          {(["tokyo", "seoul"] as const).map((target) => {
            const active = city === target;
            return (
              <button
                key={target}
                type="button"
                onClick={() => handleSwitchCity(target)}
                className={`relative px-3.5 py-1.5 rounded-full text-xs md:text-sm font-black transition-colors cursor-pointer ${
                  active ? "text-white" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="cityPill"
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-[var(--accent)] border-2 border-[var(--ink)]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <span>{target === "tokyo" ? "🇯🇵 东京站" : "🇰🇷 首尔站"}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Stats + Controls */}
        <div className="flex items-center gap-2">
          <div
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--gold-soft)] border-2 border-[var(--ink)] text-xs font-black"
            title="当前旅行等级与经验值"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Lv.{level}</span>
            <span className="text-[var(--ink-muted)]">· {xp} XP</span>
          </div>

          <div
            className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--accent-soft)] border-2 border-[var(--ink)] text-xs font-black"
            title="连续打卡天数"
          >
            <Flame className="w-3.5 h-3.5 text-[var(--accent-deep)]" />
            <span>{streak}天</span>
          </div>

          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setPassportOpen(true);
            }}
            className="sticker-btn px-3 py-1.5 bg-[var(--secondary-soft)] text-xs font-black inline-flex items-center gap-1.5"
            title="打开双城旅行手账与印章册"
          >
            <BookHeart className="w-4 h-4 text-[var(--secondary)]" />
            <span>
              手账 {stamps.length}/{ALL_STAMPS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              toggleSlowSpeech();
            }}
            className={`w-9 h-9 rounded-full border-2 border-[var(--ink)] flex items-center justify-center transition cursor-pointer ${
              slowSpeech ? "bg-[var(--mint-soft)] text-emerald-700" : "bg-[var(--bg-surface)] text-[var(--ink-muted)]"
            }`}
            title={slowSpeech ? "当前：慢速清晰朗读（点击切回正常语速）" : "当前：正常语速（点击开启龟速跟读）"}
          >
            <Turtle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleSound}
            className="w-9 h-9 rounded-full border-2 border-[var(--ink)] bg-[var(--bg-surface)] flex items-center justify-center cursor-pointer"
            title={soundEnabled ? "点击静音" : "点击开启音效与发音"}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[var(--ink)]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[var(--ink-muted)]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

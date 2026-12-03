"use client";

import { motion } from "framer-motion";
import {
  Map,
  Zap,
  BookHeart,
  Volume2,
  VolumeX,
  Turtle,
  Sparkles,
} from "lucide-react";
import { ALL_STAMPS, useQuestStore } from "@/store/useQuestStore";
import { playSwitchCity, playTap } from "@/lib/audio";

export function AppSidebar() {
  const {
    city,
    activeGame,
    stamps,
    soundEnabled,
    slowSpeech,
    setCity,
    setActiveGame,
    setPassportOpen,
    toggleSound,
    toggleSlowSpeech,
  } = useQuestStore();

  const handleCitySwitch = (next: "tokyo" | "seoul") => {
    if (next === city) return;
    playSwitchCity(next, soundEnabled);
    setCity(next);
  };

  return (
    <>
      {/* Desktop Left Fixed Rail */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-white/92 backdrop-blur-md border-r-2 border-[var(--border-subtle)] z-30 flex-col justify-between p-5">
        <div className="space-y-6">
          {/* Brand Crest */}
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setActiveGame("hub");
            }}
            className="flex items-center gap-3 text-left group cursor-pointer w-full"
          >
            <div className="w-11 h-11 rounded-2xl btn-3d-brand flex items-center justify-center text-xl shrink-0 group-hover:rotate-[-6deg] transition-transform">
              {city === "tokyo" ? "🌸" : "🍊"}
            </div>
            <div>
              <div className="font-black text-xl tracking-tight leading-none">
                KotoHan
              </div>
              <div className="text-[11px] font-extrabold text-[var(--brand)] mt-1 tracking-wide">
                TOKYO × SEOUL QUEST
              </div>
            </div>
          </button>

          {/* Dual-City Ticket Switcher */}
          <div className="p-1.5 rounded-2xl bg-[var(--bg-canvas)] border-2 border-[var(--border-subtle)] grid grid-cols-2 gap-1.5">
            {(["tokyo", "seoul"] as const).map((target) => {
              const active = city === target;
              return (
                <button
                  key={target}
                  type="button"
                  onClick={() => handleCitySwitch(target)}
                  className={`relative py-2.5 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                    active ? "text-white" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebarCityPill"
                      transition={{ type: "spring", stiffness: 420, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-[var(--brand)] shadow-[0_3px_0_var(--brand-lip)]"
                    />
                  )}
                  <span className="relative z-10">
                    {target === "tokyo" ? "🇯🇵 东京站" : "🇰🇷 首尔站"}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Main Navigation */}
          <nav className="space-y-2">
            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setActiveGame("hub");
              }}
              className={`w-full px-4 py-3 rounded-2xl flex items-center gap-3 font-black text-sm transition cursor-pointer ${
                activeGame === "hub"
                  ? "bg-[var(--brand-soft)] text-[var(--brand-lip)] border-2 border-[var(--brand)]/40 shadow-[0_3px_0_rgba(214,51,108,0.12)]"
                  : "text-[var(--ink-muted)] hover:bg-[var(--bg-canvas)] border-2 border-transparent"
              }`}
            >
              <Map className="w-5 h-5" />
              <span>双城冒险地图</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setActiveGame("conveyor-rush");
              }}
              className={`w-full px-4 py-3 rounded-2xl flex items-center gap-3 font-black text-sm transition cursor-pointer ${
                activeGame === "conveyor-rush"
                  ? "bg-[var(--gold-soft)] text-amber-800 border-2 border-[var(--gold)]/50"
                  : "text-[var(--ink-muted)] hover:bg-[var(--bg-canvas)] border-2 border-transparent"
              }`}
            >
              <Zap className="w-5 h-5 text-amber-500" />
              <span>极速听音街机</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setActiveGame("cognate-match");
              }}
              className={`w-full px-4 py-3 rounded-2xl flex items-center gap-3 font-black text-sm transition cursor-pointer ${
                activeGame === "cognate-match"
                  ? "bg-[var(--sky-soft)] text-[var(--sky-lip)] border-2 border-[var(--sky)]/40"
                  : "text-[var(--ink-muted)] hover:bg-[var(--bg-canvas)] border-2 border-transparent"
              }`}
            >
              <Sparkles className="w-5 h-5 text-[var(--sky)]" />
              <span>中日韩三消道场</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setPassportOpen(true);
              }}
              className="w-full px-4 py-3 rounded-2xl flex items-center justify-between font-black text-sm text-[var(--ink-muted)] hover:bg-[var(--bg-canvas)] border-2 border-transparent transition cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <BookHeart className="w-5 h-5 text-[var(--brand)]" />
                <span>旅行印章手账</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand-lip)] text-[11px] font-black">
                {stamps.length}/{ALL_STAMPS.length}
              </span>
            </button>
          </nav>
        </div>

        {/* Bottom Audio Settings */}
        <div className="pt-4 border-t-2 border-[var(--border-subtle)] space-y-2">
          <div className="text-[11px] font-extrabold text-[var(--ink-muted)] uppercase tracking-wider px-1">
            听觉与跟读辅助
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                toggleSlowSpeech();
              }}
              className={`btn-3d py-2 px-2 text-xs gap-1.5 ${
                slowSpeech ? "btn-3d-mint" : "btn-3d-white"
              }`}
            >
              <Turtle className="w-4 h-4" />
              <span>{slowSpeech ? "龟速开" : "正常速"}</span>
            </button>
            <button
              type="button"
              onClick={toggleSound}
              className={`btn-3d py-2 px-2 text-xs gap-1.5 ${
                soundEnabled ? "btn-3d-white" : "bg-slate-200 text-slate-500"
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{soundEnabled ? "音效开" : "静音"}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar + Bottom Nav */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b-2 border-[var(--border-subtle)] px-4 py-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setActiveGame("hub")}
          className="font-black text-base flex items-center gap-2 cursor-pointer"
        >
          <span className="w-8 h-8 rounded-xl btn-3d-brand flex items-center justify-center text-sm">
            {city === "tokyo" ? "🌸" : "🍊"}
          </span>
          <span>KotoHan</span>
        </button>

        <div className="flex items-center gap-1.5 bg-[var(--bg-canvas)] p-1 rounded-xl border border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => handleCitySwitch("tokyo")}
            className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer ${
              city === "tokyo" ? "bg-[var(--brand)] text-white" : "text-[var(--ink-muted)]"
            }`}
          >
            🇯🇵 东京
          </button>
          <button
            type="button"
            onClick={() => handleCitySwitch("seoul")}
            className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer ${
              city === "seoul" ? "bg-[var(--brand)] text-white" : "text-[var(--ink-muted)]"
            }`}
          >
            🇰🇷 首尔
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPassportOpen(true)}
          className="px-2.5 py-1.5 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-lip)] text-xs font-black cursor-pointer"
        >
          📓 {stamps.length}/{ALL_STAMPS.length}
        </button>
      </header>
    </>
  );
}

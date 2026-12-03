"use client";

import { ReactNode, useMemo } from "react";
import { motion } from "framer-motion";
import {
  LayoutGrid,
  Keyboard,
  BookOpen,
  Headphones,
  Brain,
  BookText,
  Volume2,
  VolumeX,
  Turtle,
} from "lucide-react";
import { ALL_KANA } from "@/data/gojuonFull";
import { N5_WORDS } from "@/data/n5Curriculum";
import { isDue } from "@/lib/srs";
import { StudioPanel, useLearningStore } from "@/store/useLearningStore";
import { playWaterDrop } from "@/lib/audio";

interface NavEntry {
  id: StudioPanel;
  label: string;
  shortLabel: string;
  Icon: typeof LayoutGrid;
  badge?: string;
  badgeAmber?: boolean;
}

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const {
    activeStudio,
    records,
    xp,
    soundEnabled,
    slowSpeech,
    openStudio,
    toggleSound,
    toggleSlowSpeech,
  } = useLearningStore();

  const stats = useMemo(() => {
    const kanaMastered = ALL_KANA.filter((k) => (records[k.id]?.mastery ?? 0) >= 60).length;
    const wordMastered = N5_WORDS.filter((w) => (records[w.id]?.mastery ?? 0) >= 60).length;
    const dueCount = Object.values(records).filter((r) => isDue(r)).length;
    return { kanaMastered, wordMastered, dueCount };
  }, [records]);

  const navItems: NavEntry[] = [
    { id: null, label: "学习总览", shortLabel: "总览", Icon: LayoutGrid },
    {
      id: "kana-dojo",
      label: "01 五十音打字",
      shortLabel: "五十音",
      Icon: Keyboard,
      badge: `${stats.kanaMastered}/104`,
    },
    {
      id: "curriculum",
      label: "02 N5 课程词库",
      shortLabel: "N5词库",
      Icon: BookOpen,
      badge: `${stats.wordMastered}/${N5_WORDS.length}`,
    },
    {
      id: "sentence-lab",
      label: "03 句子与跟读",
      shortLabel: "句子",
      Icon: Headphones,
    },
    {
      id: "srs-review",
      label: "04 SRS 复习本",
      shortLabel: "复习",
      Icon: Brain,
      badge: stats.dueCount > 0 ? `${stats.dueCount} 待复习` : undefined,
      badgeAmber: stats.dueCount > 0,
    },
    {
      id: "reading-story",
      label: "05 情景阅读",
      shortLabel: "阅读",
      Icon: BookText,
    },
  ];

  const level = Math.floor(xp / 120) + 1;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F6F8FC] text-[#0F172A]">
      {/* Desktop Clean Left Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-[#E6EBF4] flex-col justify-between p-5 z-30">
        <div className="space-y-6">
          {/* Brand with Chibi Whale Girl Avatar */}
          <button
            type="button"
            onClick={() => {
              playWaterDrop(0, soundEnabled);
              openStudio(null);
            }}
            className="flex items-center gap-3 text-left w-full group cursor-pointer"
          >
            <div className="w-11 h-11 rounded-2xl overflow-hidden border border-blue-100 bg-blue-50/40 shrink-0">
              <img
                src="/art/chibi-welcome.png"
                alt="Q版鲸鱼娘"
                className="w-full h-full object-cover object-top mix-blend-multiply group-hover:scale-105 transition-transform"
              />
            </div>
            <div>
              <div className="font-serif-jp font-extrabold text-lg text-slate-900 leading-none">
                鯨語 · N5
              </div>
              <div className="font-mono-idx text-[10px] text-slate-400 tracking-wider mt-1">
                LV.{level} · {xp} XP
              </div>
            </div>
          </button>

          {/* Navigation Menu */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = activeStudio === item.id;
              const Icon = item.Icon;
              return (
                <button
                  key={item.id ?? "overview"}
                  type="button"
                  onClick={() => {
                    playWaterDrop(1, soundEnabled);
                    openStudio(item.id);
                  }}
                  className={`relative w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 text-sm font-bold transition-colors cursor-pointer ${
                    active
                      ? "text-blue-700"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebarActivePill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-blue-50 border border-blue-200/70"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5 truncate">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? "text-blue-600" : "text-slate-400"}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`relative z-10 font-mono-idx text-[10px] px-2 py-0.5 rounded-full shrink-0 ${
                        item.badgeAmber
                          ? "bg-amber-100 text-amber-800 font-bold"
                          : active
                          ? "bg-white text-blue-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Voice & Speed Controls */}
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <div className="font-mono-idx text-[10px] uppercase tracking-wider text-slate-400 px-1">
            语音辅助设置
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                playWaterDrop(1, soundEnabled);
                toggleSlowSpeech();
              }}
              className={`py-2 px-2.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                slowSpeech
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <Turtle className="w-3.5 h-3.5" />
              <span>{slowSpeech ? "0.7x 慢速" : "1.0x 常速"}</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className={`py-2 px-2.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                soundEnabled
                  ? "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  : "bg-slate-100 text-slate-400 border-slate-200"
              }`}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{soundEnabled ? "声音开" : "静音"}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header & Horizontal Nav */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => openStudio(null)}
            className="flex items-center gap-2 font-serif-jp font-extrabold text-base cursor-pointer"
          >
            <img
              src="/art/chibi-welcome.png"
              alt="鲸语"
              className="w-8 h-8 rounded-lg object-cover mix-blend-multiply"
            />
            <span>鯨語 · N5</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleSlowSpeech}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold ${
                slowSpeech ? "bg-blue-600 text-white border-blue-600" : "bg-slate-50 text-slate-600 border-slate-200"
              }`}
            >
              🐢 {slowSpeech ? "0.7x" : "1.0x"}
            </button>
            <button
              type="button"
              onClick={toggleSound}
              className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="px-3 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const active = activeStudio === item.id;
            return (
              <button
                key={item.id ?? "overview"}
                type="button"
                onClick={() => openStudio(item.id)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  active ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 lg:pl-64 min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-7 pb-16">{children}</div>
      </main>
    </div>
  );
}

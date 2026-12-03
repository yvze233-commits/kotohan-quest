"use client";

import { useMemo } from "react";
import { ArrowLeft, Turtle, Volume2, VolumeX } from "lucide-react";
import PillNav, { type PillNavItem } from "@/components/PillNav";
import { ALL_KANA } from "@/data/gojuonFull";
import { N5_WORDS } from "@/data/n5Curriculum";
import { isDue } from "@/lib/srs";
import { StudioPanel, useLearningStore } from "@/store/useLearningStore";
import { playWaterDrop } from "@/lib/audio";
import { OverviewDashboard } from "@/components/OverviewDashboard";
import { KanaTypingDojo } from "@/components/studios/KanaTypingDojo";
import { N5CurriculumStudio } from "@/components/studios/N5CurriculumStudio";
import { SentenceWorkshopStudio } from "@/components/studios/SentenceWorkshopStudio";
import { SrsReviewStudio } from "@/components/studios/SrsReviewStudio";
import { ReadingStoryStudio } from "@/components/studios/ReadingStoryStudio";

const NAV_ITEMS: { id: StudioPanel; label: string; href: string; title: string; subtitle: string }[] = [
  {
    id: null,
    label: "总览",
    href: "#overview",
    title: "学习总览",
    subtitle: "零基础到 JLPT N5 日语系统学习台",
  },
  {
    id: "kana-dojo",
    label: "01 五十音",
    href: "#kana-dojo",
    title: "01 · 五十音键盘打字道场",
    subtitle: "清音 46 / 浊音 25 / 拗音 33 / 易混音专项 + 听音盲打",
  },
  {
    id: "curriculum",
    label: "02 N5词库",
    href: "#curriculum",
    title: "02 · JLPT N5 系统词库与核心语法",
    subtitle: "6 大主题进阶单元 · 90 核心高频词 · 12 语法公式",
  },
  {
    id: "sentence-lab",
    label: "03 句子跟读",
    href: "#sentence-lab",
    title: "03 · 语境句子工坊 & 影子跟读",
    subtitle: "点词语法拆解 · 助词精准填空 · SOV 语序拼装 · 0.7x 慢速跟读",
  },
  {
    id: "srs-review",
    label: "04 复习本",
    href: "#srs-review",
    title: "04 · 科学 SRS 抗遗忘复习中心",
    subtitle: "SM-2 间隔重复算法 · 3D 翻面主动回忆卡片",
  },
  {
    id: "reading-story",
    label: "05 情景阅读",
    href: "#reading-story",
    title: "05 · 海街情景阅读剧场",
    subtitle: "镰仓海边电车 & 拉面屋实景日语对话 · 点词查义",
  },
];

export function WorkspaceShell() {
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

  const level = Math.floor(xp / 180) + 1;
  const activeMeta = NAV_ITEMS.find((n) => n.id === activeStudio) ?? NAV_ITEMS[0];

  const pillItems: PillNavItem[] = useMemo(
    () =>
      NAV_ITEMS.map((item) => ({
        label:
          item.id === "srs-review" && stats.dueCount > 0
            ? `${item.label} (${stats.dueCount})`
            : item.label,
        href: item.href,
      })),
    [stats.dueCount]
  );

  const handleSelectStudio = (id: StudioPanel) => {
    playWaterDrop(2, soundEnabled);
    openStudio(id);
  };

  return (
    <div className="min-h-screen bg-[#0d0b10] text-[#f4f4f5]">
      {/* Official React Bits Style Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#2f293a] bg-[#0d0b10]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1220px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Left: Brand + Q-version Chibi Whale Girl */}
          <button
            type="button"
            onClick={() => handleSelectStudio(null)}
            className="flex shrink-0 cursor-pointer items-center gap-2.5 text-left transition-opacity hover:opacity-90"
          >
            <div className="h-9 w-9 overflow-hidden rounded-full border border-sky-400/45 bg-[#1b1724] shadow-sm">
              <img
                src="/art/card-kana-chart.png"
                alt="Q版鲸鱼娘"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="hidden sm:block">
              <div className="text-[14px] font-bold tracking-tight text-white">
                鯨語 · KUJIRA N5
              </div>
              <div className="font-mono-idx text-[10px] text-[#a1a1aa]">
                LV.{level} · {xp} XP
              </div>
            </div>
          </button>

          {/* Center: Official React Bits PillNav */}
          <div className="flex min-w-0 flex-1 justify-center">
            <PillNav
              items={pillItems}
              activeHref={activeMeta.href}
              theme="dark"
              surface="glass"
              layout="joined"
              size="sm"
              itemStyle="pill"
              hoverEffect="fill"
              indicator="dot"
              collapse="auto"
              onItemClick={(_item, index, event) => {
                event.preventDefault();
                const target = NAV_ITEMS[index];
                if (target) handleSelectStudio(target.id);
              }}
            />
          </div>

          {/* Right: Compact Learning Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-[#2f293a] bg-[#16121d] px-3 py-1.5 font-mono-idx text-[11px] text-[#a1a1aa] xl:flex">
              <span>
                假名 <strong className="text-white">{stats.kanaMastered}</strong>/104
              </span>
              <span className="text-[#2f293a]">|</span>
              <span>
                N5 <strong className="text-white">{stats.wordMastered}</strong>/{N5_WORDS.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                toggleSlowSpeech();
                playWaterDrop(1, soundEnabled);
              }}
              title="切换慢速/常速日语朗读"
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                slowSpeech
                  ? "border-sky-400/50 bg-sky-500/15 text-sky-300"
                  : "border-[#2f293a] bg-[#16121d] text-[#a1a1aa] hover:border-white/20 hover:text-white"
              }`}
            >
              <Turtle className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{slowSpeech ? "0.7x" : "1.0x"}</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              title={soundEnabled ? "关闭提示音" : "开启提示音"}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#2f293a] bg-[#16121d] text-[#a1a1aa] transition-colors hover:border-white/20 hover:text-white"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="mx-auto max-w-[1220px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {activeStudio === null ? (
          <OverviewDashboard />
        ) : (
          <div className="space-y-5">
            {/* Studio Breadcrumb Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2f293a] bg-[#14111a] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSelectStudio(null)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#2f293a] bg-[#1d1826] px-3 py-1.5 text-xs font-medium text-[#f4f4f5] transition-colors hover:border-sky-400/40 hover:bg-[#251f31]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>返回卡片总览</span>
                </button>
                <div>
                  <h1 className="text-sm font-bold text-white sm:text-base">{activeMeta.title}</h1>
                  <p className="hidden text-xs text-[#a1a1aa] sm:block">{activeMeta.subtitle}</p>
                </div>
              </div>
              <span className="font-mono-idx rounded-full border border-sky-400/25 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-300">
                JLPT N5 · 纯日语模式
              </span>
            </div>

            {/* Active Learning Studio inside React Bits Stage Frame */}
            <div className="rb-stage-frame p-4 sm:p-6">
              {activeStudio === "kana-dojo" && <KanaTypingDojo />}
              {activeStudio === "curriculum" && <N5CurriculumStudio />}
              {activeStudio === "sentence-lab" && <SentenceWorkshopStudio />}
              {activeStudio === "srs-review" && <SrsReviewStudio />}
              {activeStudio === "reading-story" && <ReadingStoryStudio />}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

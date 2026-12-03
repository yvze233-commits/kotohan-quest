"use client";

import { useMemo } from "react";
import { ArrowRight, Volume2 } from "lucide-react";
import BorderGlow from "@/components/BorderGlow";
import ChromaGrid, { type ChromaItem } from "@/components/ChromaGrid";
import Counter from "@/components/Counter";
import { ALL_KANA } from "@/data/gojuonFull";
import { N5_GRAMMAR, N5_WORDS } from "@/data/n5Curriculum";
import { isDue } from "@/lib/srs";
import { useLearningStore } from "@/store/useLearningStore";
import { playWaterDrop, speakJapanese } from "@/lib/audio";

export function OverviewDashboard() {
  const {
    records,
    todayReviewed,
    bestWpm,
    soundEnabled,
    slowSpeech,
    whaleJp,
    whaleZh,
    openStudio,
  } = useLearningStore();

  const stats = useMemo(() => {
    const kanaMastered = ALL_KANA.filter((k) => (records[k.id]?.mastery ?? 0) >= 60).length;
    const wordMastered = N5_WORDS.filter((w) => (records[w.id]?.mastery ?? 0) >= 60).length;
    const grammarMastered = N5_GRAMMAR.filter((g) => (records[g.id]?.mastery ?? 0) >= 60).length;
    const dueCount = Object.values(records).filter((r) => isDue(r)).length;
    return { kanaMastered, wordMastered, grammarMastered, dueCount };
  }, [records]);

  const primaryAction = useMemo(() => {
    if (stats.dueCount > 0) {
      return {
        label: `开始今日 ${stats.dueCount} 条 SRS 复习`,
        action: () => openStudio("srs-review"),
      };
    }
    if (stats.kanaMastered < 20) {
      return {
        label: "进入 01 五十音键盘打字道场",
        action: () => openStudio("kana-dojo", { kanaTab: "practice" }),
      };
    }
    return {
      label: "继续 02 JLPT N5 核心词库",
      action: () => openStudio("curriculum"),
    };
  }, [stats.dueCount, stats.kanaMastered, openStudio]);

  const chromaItems: ChromaItem[] = useMemo(
    () => [
      {
        image: "/art/card-kana-typing.png",
        title: "01 · 五十音键盘打字道场",
        subtitle: `清音 46 / 浊音 25 / 拗音 33 · 已掌握 ${stats.kanaMastered}/104${bestWpm ? ` · ${bestWpm}字/分` : ""}`,
        badge: `01 · 假名 ${stats.kanaMastered}/104`,
        accent: "#38bdf8",
        onClick: () => {
          playWaterDrop(0, soundEnabled);
          openStudio("kana-dojo", { kanaTab: "practice" });
        },
      },
      {
        image: "/art/card-n5-vocab.png",
        title: "02 · JLPT N5 系统词库与语法",
        subtitle: `6 大主题单元 · 词汇 ${stats.wordMastered}/${N5_WORDS.length} · 语法 ${stats.grammarMastered}/${N5_GRAMMAR.length}`,
        badge: `02 · 词汇 ${stats.wordMastered}/${N5_WORDS.length}`,
        accent: "#60a5fa",
        onClick: () => {
          playWaterDrop(1, soundEnabled);
          openStudio("curriculum");
        },
      },
      {
        image: "/art/card-sentence-lab.png",
        title: "03 · 语境句子工坊 & 影子跟读",
        subtitle: "点词拆解日语成分 · 助词精准填空 · SOV 造句 · 0.7x 循环跟读",
        badge: "03 · 听拆填拼",
        accent: "#34d399",
        onClick: () => {
          playWaterDrop(2, soundEnabled);
          openStudio("sentence-lab");
        },
      },
      {
        image: "/art/card-srs-review.png",
        title: "04 · 科学 SRS 抗遗忘复习本",
        subtitle:
          stats.dueCount > 0
            ? `当前有 ${stats.dueCount} 条记忆到期 · 3D 翻面主动回忆强化`
            : `SM-2 遗忘曲线 · 今日已完成 ${todayReviewed} 次主动回忆`,
        badge: stats.dueCount > 0 ? `⚡ ${stats.dueCount} 条到期` : "04 · SM-2 复习",
        accent: "#fbbf24",
        onClick: () => {
          playWaterDrop(3, soundEnabled);
          openStudio("srs-review");
        },
      },
      {
        image: "/art/card-reading-story.png",
        title: "05 · 海街情景阅读剧场",
        subtitle: "镰仓电车与拉面屋实景对话 · 点词查义 · 可隐藏中文沉浸读",
        badge: "05 · 实景阅读",
        accent: "#f472b6",
        onClick: () => {
          playWaterDrop(4, soundEnabled);
          openStudio("reading-story");
        },
      },
      {
        image: "/art/card-kana-chart.png",
        title: "06 · 104 假名热力全表与易混音",
        subtitle: "清音 / 浊音 / 拗音一屏总览 · 实时掌握度热力图 · 点击发声",
        badge: "104 音图鉴",
        accent: "#a78bfa",
        onClick: () => {
          playWaterDrop(5, soundEnabled);
          openStudio("kana-dojo", { kanaTab: "table" });
        },
      },
    ],
    [
      stats.kanaMastered,
      stats.wordMastered,
      stats.grammarMastered,
      stats.dueCount,
      bestWpm,
      todayReviewed,
      soundEnabled,
      openStudio,
    ]
  );

  return (
    <div className="space-y-6">
      {/* Top Companion & Live Odometer Banner — Official React Bits BorderGlow + Counter */}
      <BorderGlow
        backgroundColor="#14111a"
        borderRadius={20}
        glowColor="204 90 62"
        colors={["#38bdf8", "#60a5fa", "#a78bfa"]}
        glowIntensity={0.85}
        fillOpacity={0.35}
        className="w-full"
      >
        <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Chibi Whale Girl Companion + Voice Greeting + Primary CTA */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-sky-400/35 bg-[#1b1724] shadow-lg">
              <img
                src="/art/card-kana-chart.png"
                alt="Q版鲸鱼娘"
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-idx rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
                  JLPT N5 · 日语系统课程
                </span>
                <button
                  type="button"
                  onClick={() => speakJapanese(whaleJp, slowSpeech)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-jp text-xs font-medium text-white/90 transition-colors hover:border-sky-400/40 hover:bg-white/10"
                >
                  <Volume2 className="h-3.5 w-3.5 text-sky-400" />
                  <span>{whaleJp}</span>
                </button>
              </div>

              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                零基础到 JLPT N5 · 全部 6 大学习卡片一屏直达
              </h1>
              <p className="max-w-xl text-xs leading-relaxed text-[#a1a1aa] sm:text-sm">
                {whaleZh}
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playWaterDrop(3, soundEnabled);
                    primaryAction.action();
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-bold text-[#120f17] shadow-sm transition-transform hover:scale-[1.02] hover:bg-[#f4f4f5] active:scale-[0.98] sm:text-sm"
                >
                  <span>{primaryAction.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: 4 Official React Bits Rolling Odometer Counters */}
          <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-[#1b1724] px-3.5 py-3">
              <div className="text-[11px] font-medium text-[#a1a1aa]">五十音掌握</div>
              <div className="mt-1 flex items-baseline gap-1">
                <Counter
                  value={stats.kanaMastered}
                  fontSize={22}
                  fontWeight={700}
                  textColor="#ffffff"
                />
                <span className="font-mono-idx text-xs text-[#71717a]">/104</span>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#1b1724] px-3.5 py-3">
              <div className="text-[11px] font-medium text-[#a1a1aa]">N5 核心词</div>
              <div className="mt-1 flex items-baseline gap-1">
                <Counter
                  value={stats.wordMastered}
                  fontSize={22}
                  fontWeight={700}
                  textColor="#38bdf8"
                />
                <span className="font-mono-idx text-xs text-[#71717a]">/{N5_WORDS.length}</span>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#1b1724] px-3.5 py-3">
              <div className="text-[11px] font-medium text-[#a1a1aa]">N5 语法点</div>
              <div className="mt-1 flex items-baseline gap-1">
                <Counter
                  value={stats.grammarMastered}
                  fontSize={22}
                  fontWeight={700}
                  textColor="#a78bfa"
                />
                <span className="font-mono-idx text-xs text-[#71717a]">/{N5_GRAMMAR.length}</span>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#1b1724] px-3.5 py-3">
              <div className="text-[11px] font-medium text-[#a1a1aa]">到期复习</div>
              <div className="mt-1 flex items-baseline gap-1">
                <Counter
                  value={stats.dueCount}
                  fontSize={22}
                  fontWeight={700}
                  textColor={stats.dueCount > 0 ? "#fbbf24" : "#34d399"}
                />
                <span className="font-mono-idx text-xs text-[#71717a]">条</span>
              </div>
            </div>
          </div>
        </div>
      </BorderGlow>

      {/* Main 6-Card All-Visible Grid — Official React Bits ChromaGrid (3x2, zero hidden cards) */}
      <section className="space-y-3">
        <div className="flex items-end justify-between px-1">
          <div>
            <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">
              全部学习工坊卡片
            </h2>
            <p className="text-xs text-[#a1a1aa]">
              6 张核心学习卡片全部平铺可见，移动鼠标聚焦光效，点击任意卡片直接进入训练
            </p>
          </div>
          <span className="font-mono-idx hidden text-xs text-[#71717a] sm:inline">
            CHROMA GRID · 6 MODULES
          </span>
        </div>

        <ChromaGrid
          items={chromaItems}
          columns={3}
          gap={16}
          cardRadius={16}
          aspectRatio="3 / 2"
          grayscale={0.14}
          dim={0.08}
          glow={0.95}
          borderGlow={1}
          reveal="spotlight"
          radius={360}
          frame={true}
          theme="dark"
        />
      </section>
    </div>
  );
}

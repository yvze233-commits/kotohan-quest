"use client";

import { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Keyboard,
  BookOpen,
  Headphones,
  Brain,
  BookText,
  Volume2,
  VolumeX,
  Turtle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Iridescence from "@/components/Iridescence";
import CardSwap, { Card, type CardSwapHandle } from "@/components/CardSwap";
import GooeyNav from "@/components/GooeyNav";
import BlurText from "@/components/BlurText";
import Magnet from "@/components/Magnet";
import GlareHover from "@/components/GlareHover";
import { ALL_KANA } from "@/data/gojuonFull";
import { N5_GRAMMAR, N5_WORDS } from "@/data/n5Curriculum";
import { isDue } from "@/lib/srs";
import { StudioPanel, useLearningStore } from "@/store/useLearningStore";
import { playWaterDrop, speakJapanese } from "@/lib/audio";

interface StudioDeckCard {
  id: Exclude<StudioPanel, null>;
  num: string;
  title: string;
  jp: string;
  summary: string;
  statLabel: string;
  bgImage: string;
  accent: string;
  Icon: typeof Keyboard;
}

export function GameHomeLobby() {
  const {
    activeStudio,
    records,
    xp,
    todayReviewed,
    bestWpm,
    soundEnabled,
    slowSpeech,
    whaleJp,
    whaleZh,
    openStudio,
    toggleSound,
    toggleSlowSpeech,
    setWhale,
  } = useLearningStore();

  const swapRef = useRef<CardSwapHandle | null>(null);
  const [frontIndex, setFrontIndex] = useState(0);

  const stats = useMemo(() => {
    const kanaMastered = ALL_KANA.filter((k) => (records[k.id]?.mastery ?? 0) >= 60).length;
    const wordMastered = N5_WORDS.filter((w) => (records[w.id]?.mastery ?? 0) >= 60).length;
    const grammarMastered = N5_GRAMMAR.filter((g) => (records[g.id]?.mastery ?? 0) >= 60).length;
    const dueCount = Object.values(records).filter((r) => isDue(r)).length;
    return { kanaMastered, wordMastered, grammarMastered, dueCount };
  }, [records]);

  const deckCards: StudioDeckCard[] = useMemo(
    () => [
      {
        id: "kana-dojo",
        num: "01",
        title: "五十音键盘打字道场",
        jp: "かなタイピング · 104 音全表",
        summary: "清音 46 / 浊音 25 / 拗音 33 / 易混音专项 + 听音盲打，零延迟键盘肌肉记忆训练。",
        statLabel: `已掌握 ${stats.kanaMastered}/104${bestWpm ? ` · 极速 ${bestWpm}/分` : ""}`,
        bgImage: "/art/scene-coastal-tokyo.png",
        accent: "#38BDF8",
        Icon: Keyboard,
      },
      {
        id: "curriculum",
        num: "02",
        title: "JLPT N5 系统课程与词库",
        jp: "N5 単語 90 · 核心语法 12",
        summary: "6 大主题进阶单元，涵盖高频核心词、词性例句、语法公式与一键入库复习。",
        statLabel: `词汇 ${stats.wordMastered}/${N5_WORDS.length} · 语法 ${stats.grammarMastered}/${N5_GRAMMAR.length}`,
        bgImage: "/art/scene-cafe-seoul.png",
        accent: "#60A5FA",
        Icon: BookOpen,
      },
      {
        id: "sentence-lab",
        num: "03",
        title: "语境句子工坊 & 影子跟读",
        jp: "構文解析 · シャドーイング",
        summary: "点词拆解日语语法成分、核心助词精准填空、SOV 语序拼装与 0.7x 循环跟读。",
        statLabel: "听 · 拆 · 填 · 拼 四位一体",
        bgImage: "/art/scene-coastal-tokyo.png",
        accent: "#34D399",
        Icon: Headphones,
      },
      {
        id: "srs-review",
        num: "04",
        title: "科学 SRS 抗遗忘复习中心",
        jp: "SM-2 間隔反復レビュー",
        summary: "真实间隔重复记忆曲线，自动调度今日到期复习与薄弱易错项主动回忆强化。",
        statLabel:
          stats.dueCount > 0
            ? `⚡ 当前有 ${stats.dueCount} 条到期复习`
            : `今日已练 ${todayReviewed} 次 · 持续巩固`,
        bgImage: "/art/scene-cafe-seoul.png",
        accent: "#FBBF24",
        Icon: Brain,
      },
      {
        id: "reading-story",
        num: "05",
        title: "海街实景阅读与情景对话",
        jp: "実景リーディング劇場",
        summary: "用刚学到的 N5 词汇语法读懂完整日文对话，支持无中文沉浸模式与任意词点查。",
        statLabel: "海边拉面屋 & 镰仓电车实景篇",
        bgImage: "/art/scene-cafe-seoul.png",
        accent: "#C084FC",
        Icon: BookText,
      },
    ],
    [stats, bestWpm, todayReviewed]
  );

  const navItems = useMemo(
    () => [
      { label: "舞台大厅", href: "#home" },
      { label: "01 打字", href: "#kana" },
      { label: "02 N5词库", href: "#n5" },
      { label: "03 句子", href: "#sentence" },
      { label: "04 复习", href: "#srs" },
      { label: "05 阅读", href: "#read" },
    ],
    []
  );

  const navActiveIndex = useMemo(() => {
    if (!activeStudio) return 0;
    const idx = deckCards.findIndex((c) => c.id === activeStudio);
    return idx >= 0 ? idx + 1 : 0;
  }, [activeStudio, deckCards]);

  const handleNavChange = (idx: number) => {
    playWaterDrop(idx, soundEnabled);
    if (idx === 0) {
      openStudio(null);
    } else {
      const target = deckCards[idx - 1];
      if (target) openStudio(target.id);
    }
  };

  const handlePokeWhale = () => {
    playWaterDrop(2, soundEnabled);
    const jp =
      stats.dueCount > 0
        ? `きょうは ${stats.dueCount} こ ふくしゅう が あるよ！`
        : "カード を クリック して はじめよう！";
    const zh =
      stats.dueCount > 0
        ? `记忆曲线提醒：当前有 ${stats.dueCount} 条到期复习，点卡片或顶部导航即可开始！`
        : "拖一拖右侧的 3D 卡片栈切关卡，点最前面的卡片直接进入学习工坊！";
    setWhale(jp, zh);
    speakJapanese(jp, slowSpeech, soundEnabled);
  };

  const currentFront = deckCards[frontIndex % deckCards.length];
  const level = Math.floor(xp / 120) + 1;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050c18] text-white">
      {/* Official React Bits WebGL2 Iridescence Shader Background (Ocean Cobalt Theme) */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Iridescence
          color="#3b82f6"
          speed={0.55}
          amplitude={0.14}
          mouseReact={true}
          clickSwirl={true}
          brightness={0.68}
          saturation={0.95}
          contrast={1.1}
          sheen={0.4}
          grain={0.05}
        />
        {/* Deep cinematic ocean vignette for crisp legibility */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#040c1a]/78 via-[#071830]/52 to-[#040c1a]/82" />
      </div>

      {/* Top Bar featuring Official React Bits GooeyNav */}
      <header className="relative z-30 max-w-7xl mx-auto px-4 sm:px-8 pt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#38BDF8] to-[#2563EB] flex items-center justify-center font-serif-jp font-black text-sm text-white shadow-[0_0_20px_rgba(56,189,248,0.45)]">
            鯨
          </div>
          <div className="hidden sm:block">
            <div className="font-serif-jp font-extrabold text-sm tracking-wide leading-none">
              鯨語 · KUJIRA N5
            </div>
            <div className="font-mono-idx text-[10px] text-sky-300/75 tracking-widest mt-0.5">
              LV.{level} · {xp} XP
            </div>
          </div>
        </div>

        {/* Official React Bits Liquid GooeyNav */}
        <div className="hidden lg:block">
          <GooeyNav
            items={navItems}
            activeIndex={navActiveIndex}
            onChange={handleNavChange}
            theme="dark"
            color="#38bdf8"
            activeTextColor="#061322"
            size="sm"
            frame={true}
            particleCount={12}
          />
        </div>

        {/* Audio & Progress Telemetry */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden xl:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/[0.06] backdrop-blur-md border border-white/15 font-mono-idx text-[11px] text-sky-100">
            <span>假名 {stats.kanaMastered}/104</span>
            <span className="opacity-30">|</span>
            <span>N5 {stats.wordMastered}/{N5_WORDS.length}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              playWaterDrop(1, soundEnabled);
              toggleSlowSpeech();
            }}
            className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition cursor-pointer ${
              slowSpeech
                ? "bg-[#38BDF8] text-[#061322] border-sky-200"
                : "bg-white/[0.07] text-white/85 border-white/15 hover:bg-white/15"
            }`}
            title={slowSpeech ? "当前：慢速 0.7x" : "开启慢速日语跟读"}
          >
            <Turtle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleSound}
            className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/15 backdrop-blur-md border border-white/15 text-white/85 flex items-center justify-center transition cursor-pointer"
            title={soundEnabled ? "静音" : "开启音效"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-50" />}
          </button>
        </div>
      </header>

      {/* Main Immersive Stage: Left Whale Girl + BlurText + Magnet CTA | Right Official 3D CardSwap */}
      <main className="relative z-20 h-[calc(100vh-80px)] max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left 5 Cols: Whale Girl GlareHover Portrait + BlurText + Magnet Launch Button */}
        <div className="lg:col-span-5 flex flex-col items-start gap-5">
          <div className="flex items-center gap-4">
            <GlareHover
              width="108px"
              height="108px"
              background="#FBFBF9"
              borderRadius="24px"
              borderColor="rgba(125,211,252,0.55)"
              glareColor="#38bdf8"
              glareOpacity={0.42}
              variant="twin"
              rimGlint={true}
              className="shrink-0 shadow-[0_16px_40px_rgba(0,0,0,0.45)] cursor-pointer"
            >
              <button
                type="button"
                onClick={handlePokeWhale}
                className="w-full h-full block cursor-pointer"
                title="点击听鲸鱼娘日语打招呼"
              >
                <img
                  src="/art/whale-girl-tokyo.png"
                  alt="鲸鱼娘 汐"
                  className="w-full h-full object-cover object-top"
                />
              </button>
            </GlareHover>

            <div className="space-y-1.5 min-w-0">
              <button
                type="button"
                onClick={() => speakJapanese(whaleJp, slowSpeech, soundEnabled)}
                className="font-jp text-xs font-bold text-sky-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition text-left"
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                <span>{whaleJp}</span>
              </button>
              <AnimatePresence mode="wait">
                <motion.p
                  key={whaleZh}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-white/80 leading-relaxed max-w-xs"
                >
                  {whaleZh}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          {/* Official React Bits BlurText Kinetic Title reflecting active front 3D card */}
          <div className="space-y-2.5">
            <div className="font-mono-idx text-xs uppercase tracking-[0.2em] text-sky-300 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                STAGE {currentFront.num} · {currentFront.jp}
              </span>
            </div>

            <BlurText
              key={currentFront.id}
              text={currentFront.title}
              animateBy="letters"
              delay={35}
              direction="bottom"
              className="font-serif-jp text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-white leading-tight"
            />

            <p className="text-sm text-sky-100/75 leading-relaxed max-w-md">
              {currentFront.summary}
            </p>
          </div>

          {/* Official React Bits Magnet Physics CTA + CardSwap Prev/Next Controls */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Magnet padding={48} magnetStrength={2.8} tilt={8} scale={1.04}>
              <button
                type="button"
                onClick={() => {
                  playWaterDrop(3, soundEnabled);
                  openStudio(currentFront.id);
                }}
                className="px-6 py-3.5 rounded-2xl bg-white text-[#061322] hover:bg-sky-100 font-black text-sm inline-flex items-center gap-2 shadow-[0_14px_34px_rgba(56,189,248,0.35)] cursor-pointer transition"
              >
                <span>进入「{currentFront.title}」</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </Magnet>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  playWaterDrop(0, soundEnabled);
                  swapRef.current?.prev();
                }}
                className="w-11 h-11 rounded-2xl bg-white/[0.08] hover:bg-white/18 border border-white/15 flex items-center justify-center cursor-pointer transition"
                title="上一张 3D 卡片"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  playWaterDrop(1, soundEnabled);
                  swapRef.current?.next();
                }}
                className="w-11 h-11 rounded-2xl bg-white/[0.08] hover:bg-white/18 border border-white/15 flex items-center justify-center cursor-pointer transition"
                title="下一张 3D 卡片"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Studio Pills for narrow viewports */}
          <div className="flex lg:hidden flex-wrap gap-1.5 pt-2">
            {deckCards.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => openStudio(c.id)}
                className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold"
              >
                {c.num} {c.title}
              </button>
            ))}
          </div>
        </div>

        {/* Right 7 Cols: Official React Bits 3D Draggable CardSwap Deck */}
        <div className="lg:col-span-7 h-[420px] sm:h-[490px] w-full flex items-center justify-center relative">
          <CardSwap
            ref={swapRef}
            width={460}
            height={330}
            cardDistance={46}
            verticalDistance={42}
            depth={60}
            skewAmount={4}
            visibleCards={5}
            autoplay={false}
            pauseOnHover={true}
            draggable={true}
            parallax={0.9}
            hoverSpread={1.15}
            cardRadius={24}
            theme="dark"
            onChange={(idx) => setFrontIndex(idx)}
            onCardClick={(idx) => {
              const target = deckCards[idx];
              if (target) {
                playWaterDrop(idx, soundEnabled);
                openStudio(target.id);
              }
            }}
          >
            {deckCards.map((card) => {
              const Icon = card.Icon;
              return (
                <Card
                  key={card.id}
                  customClass="overflow-hidden border border-white/25 bg-[#081629] shadow-[0_24px_60px_rgba(0,0,0,0.55)] cursor-pointer select-none"
                >
                  {/* Card Artwork Background */}
                  <img
                    src={card.bgImage}
                    alt={card.title}
                    draggable={false}
                    className="absolute inset-0 w-full h-full object-cover opacity-60"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05101f] via-[#061529]/55 to-[#061529]/30" />

                  <div className="relative z-10 h-full p-6 flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between">
                      <span
                        style={{
                          backgroundColor: `${card.accent}25`,
                          borderColor: `${card.accent}66`,
                          color: card.accent,
                        }}
                        className="px-3 py-1 rounded-full border font-mono-idx text-xs font-bold inline-flex items-center gap-1.5 backdrop-blur-md"
                      >
                        <Icon className="w-3.5 h-3.5" />
                        STAGE {card.num}
                      </span>

                      <span className="font-mono-idx text-[11px] text-white/75 bg-black/35 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15">
                        拖拽切卡 · 点击进入
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="font-jp text-xs font-bold text-sky-300">{card.jp}</div>
                      <div className="font-serif-jp text-2xl sm:text-3xl font-extrabold leading-tight">
                        {card.title}
                      </div>
                      <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs font-semibold text-sky-100/90">
                        <span>{card.statLabel}</span>
                        <span className="text-sky-300 font-bold">OPEN →</span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </CardSwap>
        </div>
      </main>
    </div>
  );
}

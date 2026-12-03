"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Volume2,
  VolumeX,
  Turtle,
  BookHeart,
  Sparkles,
  Check,
  RotateCw,
  ArrowUpRight,
  Music2,
  Blocks,
  PenTool,
  Utensils,
  Zap,
  Store,
  Home,
} from "lucide-react";
import { ALL_STAMPS, GameMode, useQuestStore } from "@/store/useQuestStore";
import { playSwitchCity, playTap, speakNative } from "@/lib/audio";
import { AuroraCanvas } from "@/components/reactbits/AuroraCanvas";
import { SplitText } from "@/components/reactbits/SplitText";
import { SpotlightCard } from "@/components/reactbits/SpotlightCard";
import { TiltedCard } from "@/components/reactbits/TiltedCard";
import { MagneticDock } from "@/components/reactbits/MagneticDock";

interface StageCardItem {
  id: Exclude<GameMode, "hub">;
  code: string;
  title: string;
  category: string;
  desc: string;
  spotlight: string;
  accent: string;
  stampId: string;
  spanClass: string;
  recommendCity?: "tokyo" | "seoul";
}

const STAGE_CARDS: StageCardItem[] = [
  {
    id: "hangul-blocks",
    code: "01",
    title: "韩文磁吸积木工坊",
    category: "KOREAN · UNICODE SYNTH",
    desc: "辅音、元音与收音实时组合发声，用交互直觉秒懂韩文造字逻辑。",
    spotlight: "rgba(57, 197, 187, 0.24)",
    accent: "#39C5BB",
    stampId: "stamp-hangul-builder",
    spanClass: "md:col-span-3",
    recommendCity: "seoul",
  },
  {
    id: "kana-dojo",
    code: "02",
    title: "日文五十音手写道场",
    category: "JAPANESE · STROKE TRACE",
    desc: "动态发光笔顺指引 + 流畅画板描红 + 汉字源流与画面记忆口诀。",
    spotlight: "rgba(255, 62, 157, 0.22)",
    accent: "#FF3E9D",
    stampId: "stamp-kana-master",
    spanClass: "md:col-span-3",
    recommendCity: "tokyo",
  },
  {
    id: "conveyor-rush",
    code: "03",
    title: "双城听音传送带",
    category: "ARCADE · LISTENING",
    desc: "听原生发音抢抓美食盘子，盲听挑战与连击加速。",
    spotlight: "rgba(255, 120, 87, 0.22)",
    accent: "#FF7857",
    stampId: "stamp-conveyor-chef",
    spanClass: "md:col-span-2",
  },
  {
    id: "cognate-match",
    code: "04",
    title: "中日韩同源词三消",
    category: "BILINGUAL · COGNATES",
    desc: "开启中文母语者优势，三语同源汉字词联动配对。",
    spotlight: "rgba(168, 85, 247, 0.22)",
    accent: "#A855F7",
    stampId: "stamp-cognate-genius",
    spanClass: "md:col-span-2",
  },
  {
    id: "street-theatre",
    code: "05",
    title: "街角小店情景剧场",
    category: "STORY · VISUAL NOVEL",
    desc: "下北泽拉面屋与圣水洞咖啡馆实景对话，点词即查。",
    spotlight: "rgba(57, 197, 187, 0.22)",
    accent: "#39C5BB",
    stampId: "stamp-street-traveler",
    spanClass: "md:col-span-2",
  },
];

const DAILY_PHRASES = {
  tokyo: [
    { native: "たのしい！", reading: "tanoshii", meaning: "好开心！真好玩！" },
    { native: "ありがとう！", reading: "arigatou", meaning: "谢谢你！" },
    { native: "いっしょに あそぼう！", reading: "issho ni asobou", meaning: "一起玩吧！" },
  ],
  seoul: [
    { native: "대박이에요!", reading: "daebagieyo", meaning: "太厉害了！绝了！" },
    { native: "반가워요!", reading: "bangawoyo", meaning: "很高兴见到你！" },
    { native: "파이팅!", reading: "hwaiting", meaning: "加油！" },
  ],
};

function StagePreviewWell({ id, city }: { id: StageCardItem["id"]; city: "tokyo" | "seoul" }) {
  if (id === "hangul-blocks") {
    return (
      <div className="h-36 rounded-xl bg-[#0b0912] border border-white/[0.06] flex items-center justify-center gap-3 px-4 overflow-hidden relative">
        <div className="px-3 py-2 rounded-lg bg-[#39C5BB]/12 border border-[#39C5BB]/35 font-kr text-xl font-black text-[#7BF1EA]">
          ㅎ
        </div>
        <span className="text-zinc-600 font-mono-code text-xs">+</span>
        <div className="px-3 py-2 rounded-lg bg-[#A855F7]/12 border border-[#A855F7]/35 font-kr text-xl font-black text-purple-300">
          ㅏ
        </div>
        <span className="text-zinc-600 font-mono-code text-xs">+</span>
        <div className="px-3 py-2 rounded-lg bg-amber-500/12 border border-amber-400/35 font-kr text-xl font-black text-amber-300">
          ㄴ
        </div>
        <span className="text-zinc-500 font-mono-code text-xs">→</span>
        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#39C5BB]/30 to-[#39C5BB]/10 border border-[#39C5BB]/60 flex items-center justify-center font-kr text-4xl font-black text-white shadow-[0_0_28px_rgba(57,197,187,0.28)]">
          한
        </div>
      </div>
    );
  }

  if (id === "kana-dojo") {
    return (
      <div className="h-36 rounded-xl bg-[#0b0912] border border-white/[0.06] flex items-center justify-center gap-6 px-4 relative overflow-hidden">
        <div className="w-24 h-24 rounded-xl border border-dashed border-white/15 flex items-center justify-center relative">
          <span className="font-jp text-6xl font-black text-white/12">あ</span>
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
            <path
              d="M 24 30 Q 52 26 76 26 M 50 14 Q 44 50 48 82 M 66 44 Q 56 80 30 76 Q 20 66 36 52 Q 66 40 78 62"
              fill="none"
              stroke="#FF3E9D"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeOpacity="0.88"
            />
          </svg>
        </div>
        <div className="space-y-1.5 font-mono-code">
          <div className="text-xs text-pink-300 font-semibold">/a/ · hiragana</div>
          <div className="text-lg font-jp font-black text-white">ありがとう</div>
          <div className="text-[11px] text-zinc-500">origin: 安 → あ</div>
        </div>
      </div>
    );
  }

  if (id === "conveyor-rush") {
    return (
      <div className="h-28 rounded-xl bg-[#0b0912] border border-white/[0.06] flex flex-col justify-center gap-2 px-4 overflow-hidden relative">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 font-jp text-xs font-bold text-white">
            🍣 すし
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#FF7857]/20 border border-[#FF7857]/50 font-kr text-xs font-bold text-orange-200">
            🍙 김밥
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 font-jp text-xs font-bold text-zinc-300">
            🍜 ラーメン
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
          <div className="w-2/3 h-full rounded-full bg-gradient-to-r from-[#FF7857] to-[#39C5BB]" />
        </div>
      </div>
    );
  }

  if (id === "cognate-match") {
    return (
      <div className="h-28 rounded-xl bg-[#0b0912] border border-white/[0.06] flex items-center justify-center gap-2 px-3">
        <span className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-xs font-bold text-zinc-200">
          图书馆
        </span>
        <span className="text-purple-400 text-xs">↔</span>
        <span className="px-2.5 py-1.5 rounded-lg bg-purple-500/15 border border-purple-400/40 font-jp text-xs font-bold text-purple-200">
          図書館
        </span>
        <span className="text-purple-400 text-xs">↔</span>
        <span className="px-2.5 py-1.5 rounded-lg bg-[#39C5BB]/15 border border-[#39C5BB]/40 font-kr text-xs font-bold text-[#7BF1EA]">
          도서관
        </span>
      </div>
    );
  }

  return (
    <div className="h-28 rounded-xl bg-[#0b0912] border border-white/[0.06] overflow-hidden relative">
      <img
        src="/art/banner-stage.jpg"
        alt="Visual Novel Stage"
        style={{
          filter: city === "seoul" ? "hue-rotate(-14deg) saturate(1.1)" : undefined,
        }}
        className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0912] via-[#0b0912]/35 to-transparent" />
      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-mono-code text-zinc-200">
        <span>「ラーメンをください」</span>
        <span className="text-[#39C5BB]">LIVE</span>
      </div>
    </div>
  );
}

export function MikuGameLobby() {
  const {
    city,
    xp,
    stamps,
    soundEnabled,
    slowSpeech,
    mascotMessage,
    setCity,
    setActiveGame,
    setPassportOpen,
    toggleSound,
    toggleSlowSpeech,
    setMascot,
  } = useQuestStore();

  const [phraseIdx, setPhraseIdx] = useState(0);
  const level = Math.floor(xp / 100) + 1;
  const phrases = DAILY_PHRASES[city];
  const currentPhrase = phrases[phraseIdx % phrases.length];

  const handleSwitchCity = (next: "tokyo" | "seoul") => {
    if (next === city) return;
    playSwitchCity(next, soundEnabled);
    setCity(next);
  };

  const handleOpenStage = (stage: StageCardItem) => {
    playTap(soundEnabled);
    if (stage.recommendCity && stage.recommendCity !== city) {
      setCity(stage.recommendCity);
    }
    setActiveGame(stage.id);
  };

  const handlePokeIdol = () => {
    playTap(soundEnabled);
    const pick = phrases[Math.floor(Math.random() * phrases.length)];
    setMascot("happy", `${pick.native} (${pick.reading}) — ${pick.meaning}`);
    speakNative(pick.native, city === "tokyo" ? "ja-JP" : "ko-KR", slowSpeech, soundEnabled);
  };

  const dockItems = [
    {
      id: "home",
      label: "首页大厅",
      icon: <Home className="w-5 h-5" />,
      active: true,
      onClick: () => playTap(soundEnabled),
    },
    {
      id: "hangul",
      label: "韩文磁吸积木",
      icon: <Blocks className="w-5 h-5" />,
      onClick: () => handleOpenStage(STAGE_CARDS[0]),
    },
    {
      id: "kana",
      label: "五十音手写道场",
      icon: <PenTool className="w-5 h-5" />,
      onClick: () => handleOpenStage(STAGE_CARDS[1]),
    },
    {
      id: "conveyor",
      label: "听音美食传送带",
      icon: <Utensils className="w-5 h-5" />,
      onClick: () => handleOpenStage(STAGE_CARDS[2]),
    },
    {
      id: "cognate",
      label: "同源词三消",
      icon: <Zap className="w-5 h-5" />,
      onClick: () => handleOpenStage(STAGE_CARDS[3]),
    },
    {
      id: "story",
      label: "街角情景剧场",
      icon: <Store className="w-5 h-5" />,
      onClick: () => handleOpenStage(STAGE_CARDS[4]),
    },
    {
      id: "passport",
      label: "旅行印章手账",
      icon: <BookHeart className="w-5 h-5" />,
      badge: `${stamps.length}`,
      onClick: () => {
        playTap(soundEnabled);
        setPassportOpen(true);
      },
    },
  ];

  return (
    <div className="min-h-screen relative bg-[#09080f] text-white pb-28">
      {/* React Bits-Grade Real-Time Aurora + DotGrid Canvas */}
      <AuroraCanvas city={city} />

      {/* Floating Minimalist Glass Pill Navbar (React Bits style) */}
      <header className="sticky top-4 z-30 px-4">
        <div className="max-w-5xl mx-auto h-14 px-4 rounded-2xl bg-[#110f1a]/76 backdrop-blur-xl border border-white/[0.09] shadow-[0_12px_36px_rgba(0,0,0,0.45)] flex items-center justify-between gap-3">
          {/* Left: Minimal Brand + Segmented Tokyo/Seoul */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#39C5BB] to-[#A855F7] flex items-center justify-center text-[#09080f] font-black text-xs">
                K
              </div>
              <span className="font-display font-bold text-[15px] tracking-tight text-white">
                KotoHan
              </span>
              <span className="hidden sm:inline text-zinc-600 font-light">/</span>
              <span className="hidden sm:inline text-xs font-medium text-zinc-400">
                JP·KR Studio
              </span>
            </div>

            <div className="flex items-center p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.08]">
              {(["tokyo", "seoul"] as const).map((target) => {
                const active = city === target;
                return (
                  <button
                    key={target}
                    type="button"
                    onClick={() => handleSwitchCity(target)}
                    className={`relative px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                      active ? "text-[#09080f]" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="rbCitySwitch"
                        transition={{ type: "spring", stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-md"
                        style={{
                          background: target === "tokyo" ? "#39C5BB" : "#FF7857",
                        }}
                      />
                    )}
                    <span className="relative z-10">
                      {target === "tokyo" ? "Tokyo · 日语" : "Seoul · 韩语"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Hairline Status Pills + Controls */}
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] font-mono-code text-xs text-zinc-300">
              <span className="w-1.5 h-1.5 rounded-full bg-[#39C5BB]" />
              <span>LV.{level}</span>
              <span className="text-zinc-600">·</span>
              <span className="text-white font-semibold">{xp} XP</span>
            </div>

            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setPassportOpen(true);
              }}
              className="rb-btn-ghost px-3 py-1.5 text-xs"
            >
              <BookHeart className="w-3.5 h-3.5 text-[var(--accent)]" />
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
              className={`w-8 h-8 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                slowSpeech
                  ? "bg-[var(--accent)]/20 border-[var(--accent)]/60 text-[var(--accent)]"
                  : "bg-white/[0.04] border-white/[0.08] text-zinc-400 hover:text-white"
              }`}
              title={slowSpeech ? "龟速跟读：开" : "开启龟速跟读"}
            >
              <Turtle className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              title={soundEnabled ? "静音" : "开启音效"}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Editorial Container (React Bits rhythm) */}
      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 space-y-16">
        {/* HERO: Editorial Left + 3D Tilted Anime Idol Right */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            {/* React Bits Announcement Pill with ShinyText */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.1] backdrop-blur-md">
              <span
                style={{ backgroundColor: "var(--accent)" }}
                className="px-2 py-0.5 rounded-full text-[10px] font-black text-[#09080f] uppercase tracking-wider"
              >
                New
              </span>
              <span className="rb-shiny-text text-xs font-semibold tracking-wide">
                {city === "tokyo"
                  ? "初音青赛博伴学 · Tokyo Interactive Stage"
                  : "首尔霓虹舞台 · Seoul Interactive Stage"}
              </span>
            </div>

            {/* Tight-Tracked Bricolage Grotesque SplitText Headline */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.08] tracking-[-0.035em] text-white">
              <SplitText
                key={city}
                text={city === "tokyo" ? "像逛赛博游乐场一样，" : "用音乐与交互节奏，"}
              />
              <br />
              <span className="bg-gradient-to-r from-[#39C5BB] via-[#A5F3FC] to-[#C084FC] bg-clip-text text-transparent">
                {city === "tokyo" ? "玩着学会日语与韩语。" : "沉浸掌握韩语与日语。"}
              </span>
            </h1>

            <p className="text-zinc-400 text-base sm:text-[17px] leading-relaxed max-w-xl font-normal">
              告别枯燥背词表。用磁吸积木拼装韩文方块、在发光画板描红五十音、听原生语音闯关回转传送带，在丝滑交互与虚拟歌姬的陪伴下自然习得双语。
            </p>

            {/* React Bits Signature Dual CTAs (Solid White Primary + Dark Ghost Secondary) */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleOpenStage(STAGE_CARDS[city === "tokyo" ? 1 : 0])}
                className="rb-btn-primary px-6 py-3 text-sm"
              >
                <span>立即开始体验</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handlePokeIdol}
                className="rb-btn-ghost px-5 py-3 text-sm"
              >
                <Volume2 className="w-4 h-4 text-[var(--accent)]" />
                <span>听 MIRA 语音打招呼</span>
              </button>
            </div>

            {/* Minimal Code-Style Live Phrase Strip */}
            <div className="pt-2">
              <div className="inline-flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-xl bg-[#110f1a]/90 border border-white/[0.08] font-mono-code text-xs">
                <span className="text-zinc-500">$</span>
                <button
                  type="button"
                  onClick={() => {
                    playTap(soundEnabled);
                    speakNative(
                      currentPhrase.native,
                      city === "tokyo" ? "ja-JP" : "ko-KR",
                      slowSpeech,
                      soundEnabled
                    );
                  }}
                  className="text-white hover:text-[var(--accent)] transition font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span className={city === "tokyo" ? "font-jp" : "font-kr"}>
                    {currentPhrase.native}
                  </span>
                  <span className="text-zinc-500">/{currentPhrase.reading}/</span>
                  <span className="text-[var(--accent)]">→ {currentPhrase.meaning}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTap(soundEnabled);
                    setPhraseIdx((i) => i + 1);
                  }}
                  className="text-zinc-500 hover:text-white transition cursor-pointer ml-1"
                  title="切换每日一句"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Authentic React Bits 3D TiltedCard showcasing AI-generated Miku Idol */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end gap-3.5">
            <TiltedCard
              imageSrc={city === "tokyo" ? "/art/idol-tokyo.jpg" : "/art/idol-seoul.jpg"}
              altText="MIRA Vocaloid Idol Companion"
              onClick={handlePokeIdol}
              className="w-full max-w-[340px] aspect-square"
              overlayContent={
                <div className="w-full h-full flex flex-col justify-between p-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-lg bg-[#09080f]/75 backdrop-blur-md border border-white/15 font-mono-code text-[10px] font-semibold text-zinc-200 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#39C5BB] animate-pulse" />
                      {city === "tokyo" ? "MIRA · TOKYO" : "MIRA · SEOUL"}
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-[#09080f]/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-[#39C5BB]">
                      <Volume2 className="w-4 h-4" />
                    </span>
                  </div>

                  <div className="rounded-xl bg-[#09080f]/82 backdrop-blur-md border border-white/12 px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono-code text-[var(--accent)] flex items-center gap-1">
                        <Music2 className="w-3 h-3" /> INTERACTIVE COMPANION
                      </div>
                      <AnimatePresence mode="wait">
                        <motion.p
                          key={mascotMessage}
                          initial={{ opacity: 0, y: 3 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -3 }}
                          className="text-xs font-medium text-zinc-100 truncate mt-0.5"
                        >
                          {mascotMessage}
                        </motion.p>
                      </AnimatePresence>
                    </div>
                    <div className="flex items-end gap-[2.5px] h-4 shrink-0">
                      {[0, 0.16, 0.32, 0.1].map((d, i) => (
                        <span
                          key={i}
                          style={{ animationDelay: `${d}s` }}
                          className="eq-bar w-[3px] h-full rounded-full bg-[#39C5BB]"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              }
            />
          </div>
        </section>

        {/* BENTO GALLERY: React Bits SpotlightCard Interactive Modules */}
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div>
              <div className="font-mono-code text-[11px] uppercase tracking-widest text-[var(--accent)] mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Interactive Modules
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                探索五大互动学习舞台
              </h2>
            </div>
            <span className="font-mono-code text-xs text-zinc-500">
              {stamps.length} / {ALL_STAMPS.length} CLEARED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            {STAGE_CARDS.map((card) => {
              const cleared = stamps.includes(card.stampId);
              return (
                <SpotlightCard
                  key={card.id}
                  spotlightColor={card.spotlight}
                  onClick={() => handleOpenStage(card)}
                  onMouseEnter={() => setMascot("idle", `${card.title} — ${card.desc}`)}
                  className={`${card.spanClass} p-4 cursor-pointer group`}
                >
                  <div className="flex flex-col justify-between h-full gap-4">
                    {/* Nested Dark Media Preview Well (exact React Bits browse-card-well feel) */}
                    <StagePreviewWell id={card.id} city={city} />

                    <div className="space-y-1.5 px-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-code text-[10px] tracking-widest uppercase text-zinc-500">
                          {card.code} · {card.category}
                        </span>
                        {cleared ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-mono-code font-semibold text-emerald-300">
                            <Check className="w-3 h-3" /> CLEAR
                          </span>
                        ) : (
                          <ArrowUpRight className="w-4 h-4 text-zinc-600 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                        )}
                      </div>

                      <h3 className="font-display text-lg font-bold text-white group-hover:text-[var(--accent)] transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-xs text-zinc-400 leading-relaxed">{card.desc}</p>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </section>
      </main>

      {/* Authentic React Bits Floating Magnification Dock */}
      <MagneticDock items={dockItems} />
    </div>
  );
}

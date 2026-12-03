"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Sparkles, CheckCircle2, ArrowUpRight } from "lucide-react";
import { GameMode, useQuestStore } from "@/store/useQuestStore";
import { playTap, speakNative } from "@/lib/audio";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { CityHeader } from "@/components/CityHeader";
import { MascotCompanion } from "@/components/MascotCompanion";
import { StampCelebration } from "@/components/StampCelebration";
import { PassportDrawer } from "@/components/PassportDrawer";
import { HangulBlocksGame } from "@/components/games/HangulBlocksGame";
import { KanaDojoGame } from "@/components/games/KanaDojoGame";
import { ConveyorRushGame } from "@/components/games/ConveyorRushGame";
import { CognateMatchGame } from "@/components/games/CognateMatchGame";
import { StreetCafeTheatre } from "@/components/games/StreetCafeTheatre";

interface BoothCard {
  id: Exclude<GameMode, "hub">;
  title: string;
  subtitle: string;
  tag: string;
  emoji: string;
  stampId: string;
  accentBg: string;
  recommendCity?: "tokyo" | "seoul";
}

const BOOTHS: BoothCard[] = [
  {
    id: "hangul-blocks",
    title: "韩文磁吸积木工坊",
    subtitle: "把辅音、元音和收音像乐高一样拼装成方块字，一秒听懂韩文造字逻辑！",
    tag: "🇰🇷 韩语核心 · 物理拼字",
    emoji: "🧱",
    stampId: "stamp-hangul-builder",
    accentBg: "#FFF1E6",
    recommendCity: "seoul",
  },
  {
    id: "kana-dojo",
    title: "日文五十音手写道场",
    subtitle: "趣味象形口诀 + 发光笔顺指引 + 和纸毛笔描红，零门槛爱上平片假名。",
    tag: "🇯🇵 日语核心 · 描红笔顺",
    emoji: "🖌️",
    stampId: "stamp-kana-master",
    accentBg: "#FFEBF0",
    recommendCity: "tokyo",
  },
  {
    id: "conveyor-rush",
    title: "双城回转美食传送带",
    subtitle: "听原生发音抢抓寿司与首尔小食盘子，连击进入 Fever 燃态！",
    tag: "🇯🇵×🇰🇷 听音街机 · 反应挑战",
    emoji: "🍣",
    stampId: "stamp-conveyor-chef",
    accentBg: "#FFF7DF",
  },
  {
    id: "cognate-match",
    title: "中日韩同源词连连看",
    subtitle: "开启中文母语者外挂！图书馆/准备/音乐三语联动消除，成就感爆棚。",
    tag: "⚡ 双语联动 · 三消记忆",
    emoji: "⚡",
    stampId: "stamp-cognate-genius",
    accentBg: "#E8F7F4",
  },
  {
    id: "street-theatre",
    title: "街角小店情景小剧场",
    subtitle: "走进下北泽拉面屋与圣水洞咖啡馆实战点单，点词即查还有彩蛋对话！",
    tag: "🍜 沉浸对话 · 实用口语",
    emoji: "🍜",
    stampId: "stamp-street-traveler",
    accentBg: "#EEF3FF",
  },
];

export default function HomePage() {
  const {
    city,
    activeGame,
    stamps,
    soundEnabled,
    slowSpeech,
    setActiveGame,
    setCity,
  } = useQuestStore();

  useEffect(() => {
    document.documentElement.setAttribute("data-city", city);
  }, [city]);

  const openBooth = (booth: BoothCard) => {
    playTap(soundEnabled);
    if (booth.recommendCity && booth.recommendCity !== city) {
      setCity(booth.recommendCity);
    }
    setActiveGame(booth.id);
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      <AmbientBackdrop />
      <CityHeader />

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 py-6 space-y-6 pb-20">
        {/* Live Mascot Companion Bar */}
        <MascotCompanion />

        {/* Dynamic Main Stage */}
        <AnimatePresence mode="wait">
          {activeGame === "hub" ? (
            <motion.div
              key="hub"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.24 }}
              className="space-y-6"
            >
              {/* Hero Welcome Postcard */}
              <section className="sticker-card washi-tape p-6 md:p-8 bg-white relative overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-7 space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--ink)]/20 text-xs font-black text-[var(--accent-deep)]">
                      <Sparkles className="w-3.5 h-3.5" />
                      {city === "tokyo"
                        ? "当前停靠：东京下北泽 · 樱花漫游模式"
                        : "当前停靠：首尔圣水洞 · 暖橘咖啡模式"}
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
                      把学日语和韩语，变成一场
                      <span className="text-[var(--accent-deep)]"> 逛吃集章的跨海慢旅</span>
                    </h1>
                    <p className="text-sm md:text-base font-bold text-[var(--ink-muted)] leading-relaxed">
                      拒绝枯燥背词表！在这里你可以像拼乐高一样组装韩文、在和纸上描红五十音、在回转寿司传送带抢答听音、还能走进拉面屋和咖啡馆跟店员搞笑互动。
                    </p>
                  </div>

                  {/* Daily Dual-Language Postcard */}
                  <div className="md:col-span-5 p-4 rounded-3xl bg-[var(--bg-paper)] border-2 border-dashed border-[var(--ink)]/30 space-y-3">
                    <div className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] flex items-center justify-between">
                      <span>📮 今日双城问候明信片</span>
                      <span>点击听原生发音</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playTap(soundEnabled);
                        speakNative("こんにちは！はじめまして！", "ja-JP", slowSpeech, soundEnabled);
                      }}
                      className="w-full p-3 rounded-2xl bg-[#FFF2F5] border-2 border-[var(--ink)] flex items-center justify-between hover:-translate-y-0.5 transition cursor-pointer text-left"
                    >
                      <div>
                        <div className="font-jp font-black text-base">
                          🇯🇵 こんにちは！はじめまして
                        </div>
                        <div className="text-xs font-bold text-[var(--ink-muted)]">
                          konnichiwa! hajimemashite · 你好！初次见面
                        </div>
                      </div>
                      <Volume2 className="w-4 h-4 text-[#E0486C] shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playTap(soundEnabled);
                        speakNative("안녕하세요! 반가워요!", "ko-KR", slowSpeech, soundEnabled);
                      }}
                      className="w-full p-3 rounded-2xl bg-[#EAF7F5] border-2 border-[var(--ink)] flex items-center justify-between hover:-translate-y-0.5 transition cursor-pointer text-left"
                    >
                      <div>
                        <div className="font-kr font-black text-base">
                          🇰🇷 안녕하세요! 반가워요
                        </div>
                        <div className="text-xs font-bold text-[var(--ink-muted)]">
                          annyeonghaseyo! bangawoyo · 您好！很高兴认识你
                        </div>
                      </div>
                      <Volume2 className="w-4 h-4 text-[#2A9D8F] shrink-0" />
                    </button>
                  </div>
                </div>
              </section>

              {/* Street Booths Grid */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-black">🗺️ 选择街角游乐小摊 · 开始边玩边学</h2>
                  <span className="text-xs font-bold text-[var(--ink-muted)]">
                    通关任意小摊即可盖下专属朱红印章！
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {BOOTHS.map((booth, index) => {
                    const stamped = stamps.includes(booth.stampId);
                    return (
                      <motion.button
                        key={booth.id}
                        type="button"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.06, type: "spring", stiffness: 320, damping: 24 }}
                        onClick={() => openBooth(booth)}
                        className="sticker-card sticker-card-interactive p-5 text-left flex flex-col justify-between gap-4 cursor-pointer group"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div
                              style={{ backgroundColor: booth.accentBg }}
                              className="w-14 h-14 rounded-2xl border-2 border-[var(--ink)] flex items-center justify-center text-3xl group-hover:scale-110 group-hover:-rotate-6 transition-transform"
                            >
                              {booth.emoji}
                            </div>

                            {stamped ? (
                              <span className="px-2.5 py-1 rounded-full bg-[var(--mint-soft)] border border-[var(--ink)] text-[11px] font-black inline-flex items-center gap-1 text-emerald-800">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                已盖章
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full bg-[var(--bg-paper)] border border-dashed border-[var(--ink)]/30 text-[11px] font-bold text-[var(--ink-muted)]">
                                待打卡
                              </span>
                            )}
                          </div>

                          <div>
                            <div className="text-[11px] font-black text-[var(--accent-deep)]">
                              {booth.tag}
                            </div>
                            <h3 className="text-lg font-black mt-0.5 flex items-center justify-between">
                              <span>{booth.title}</span>
                              <ArrowUpRight className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                            </h3>
                            <p className="text-xs font-bold text-[var(--ink-muted)] mt-1.5 leading-relaxed">
                              {booth.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-dashed border-[var(--ink)]/15 flex items-center justify-between text-xs font-black text-[var(--ink)]">
                          <span>点击进店游玩</span>
                          <span className="text-[var(--accent-deep)]">Play →</span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </section>
            </motion.div>
          ) : (
            <motion.div
              key={activeGame}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >
              {activeGame === "hangul-blocks" && <HangulBlocksGame />}
              {activeGame === "kana-dojo" && <KanaDojoGame />}
              {activeGame === "conveyor-rush" && <ConveyorRushGame />}
              {activeGame === "cognate-match" && <CognateMatchGame />}
              {activeGame === "street-theatre" && <StreetCafeTheatre />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <StampCelebration />
      <PassportDrawer />
    </div>
  );
}

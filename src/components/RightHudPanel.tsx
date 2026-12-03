"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Flame, Gem, Award, Volume2, RotateCw, Gift } from "lucide-react";
import { ALL_STAMPS, useQuestStore } from "@/store/useQuestStore";
import { playTap, speakNative } from "@/lib/audio";

const DAILY_CARDS = [
  {
    city: "tokyo" as const,
    native: "たのしい！",
    reading: "ta-no-shi-i",
    meaning: "好开心！真好玩！",
    tip: "在东京逛街、玩小游戏时最常脱口而出的元气形容词～",
    emoji: "🎡",
  },
  {
    city: "tokyo" as const,
    native: "おいしい！",
    reading: "o-i-shi-i",
    meaning: "太好吃啦！",
    tip: "吃拉面和寿司时眼睛发亮地说一句 おいしい，店长会超开心！",
    emoji: "🍜",
  },
  {
    city: "seoul" as const,
    native: "대박이에요!",
    reading: "dae-bak-i-e-yo",
    meaning: "太厉害了！绝了！",
    tip: "韩剧和综艺里高频出现的感叹词，夸朋友超好用！",
    emoji: "🌟",
  },
  {
    city: "seoul" as const,
    native: "반가워요!",
    reading: "ban-ga-wo-yo",
    meaning: "很高兴见到你！",
    tip: "和刚认识的韩国朋友打招呼必备，亲切又礼貌～",
    emoji: "☕",
  },
];

export function RightHudPanel() {
  const {
    city,
    xp,
    streak,
    stamps,
    masteredWords,
    maxCombo,
    soundEnabled,
    slowSpeech,
    setPassportOpen,
  } = useQuestStore();

  const cityCards = DAILY_CARDS.filter((c) => c.city === city);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cityCards[cardIdx % cityCards.length];
  const level = Math.floor(xp / 100) + 1;

  const quests = [
    {
      title: "打卡 3 个日/韩词条",
      current: Math.min(masteredWords.length, 3),
      target: 3,
      color: "bg-[var(--brand)]",
    },
    {
      title: "达成 3 连击燃态",
      current: Math.min(maxCombo, 3),
      target: 3,
      color: "bg-[var(--gold)]",
    },
    {
      title: "收集 1 枚双城印章",
      current: Math.min(stamps.length, 1),
      target: 1,
      color: "bg-[var(--mint)]",
    },
  ];

  return (
    <aside className="hidden xl:flex flex-col gap-5 w-80 shrink-0 sticky top-6 self-start">
      {/* Top Game Stats Bar */}
      <div className="clay-card p-3.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-black text-sm text-orange-500">
          <Flame className="w-5 h-5 fill-orange-400 text-orange-500" />
          <span>{streak}</span>
        </div>
        <div className="flex items-center gap-1.5 font-black text-sm text-[var(--sky)]">
          <Gem className="w-5 h-5 fill-sky-300" />
          <span>{xp} XP</span>
        </div>
        <button
          type="button"
          onClick={() => {
            playTap(soundEnabled);
            setPassportOpen(true);
          }}
          className="flex items-center gap-1.5 font-black text-sm text-[var(--brand)] hover:scale-105 transition cursor-pointer"
        >
          <Award className="w-5 h-5" />
          <span>
            {stamps.length}/{ALL_STAMPS.length}
          </span>
        </button>
      </div>

      {/* 3D Interactive Daily Flip Card */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-black text-[var(--ink-muted)] uppercase tracking-wider">
            今日 3D 词卡 · 点击翻转
          </span>
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setFlipped(false);
              setCardIdx((i) => i + 1);
            }}
            className="text-xs font-black text-[var(--brand)] hover:underline cursor-pointer"
          >
            换一张 →
          </button>
        </div>

        <div
          className="perspective-1000 h-44 cursor-pointer"
          onClick={() => {
            playTap(soundEnabled);
            setFlipped((f) => !f);
          }}
        >
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="relative w-full h-full preserve-3d"
          >
            {/* Front Face */}
            <div
              style={{
                background:
                  "linear-gradient(135deg, var(--hero-grad-from) 0%, var(--hero-grad-to) 100%)",
              }}
              className="absolute inset-0 backface-hidden rounded-3xl p-5 text-white shadow-[0_6px_0_var(--brand-lip)] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black px-2.5 py-1 rounded-full bg-white/22 backdrop-blur-xs">
                  {city === "tokyo" ? "🇯🇵 东京热词" : "🇰🇷 首尔热词"}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakNative(
                      card.native,
                      city === "tokyo" ? "ja-JP" : "ko-KR",
                      slowSpeech,
                      soundEnabled
                    );
                  }}
                  className="w-9 h-9 rounded-full bg-white/25 hover:bg-white/35 flex items-center justify-center transition cursor-pointer"
                  title="听原生发音"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <div>
                <div
                  className={`text-3xl font-black tracking-tight ${
                    city === "tokyo" ? "font-jp" : "font-kr"
                  }`}
                >
                  {card.emoji} {card.native}
                </div>
                <div className="text-xs font-bold text-white/85 mt-1">
                  /{card.reading}/
                </div>
              </div>

              <div className="flex items-center justify-end text-[11px] font-bold text-white/80 gap-1">
                <RotateCw className="w-3 h-3" /> 点卡片翻看释义
              </div>
            </div>

            {/* Back Face */}
            <div
              style={{ transform: "rotateY(180deg)" }}
              className="absolute inset-0 backface-hidden clay-card p-5 flex flex-col justify-between bg-white"
            >
              <div className="text-xs font-black text-[var(--brand)]">
                中文意思 & 场景用法
              </div>
              <div>
                <div className="text-xl font-black text-[var(--ink)]">{card.meaning}</div>
                <p className="text-xs font-bold text-[var(--ink-muted)] mt-2 leading-relaxed">
                  {card.tip}
                </p>
              </div>
              <div className="text-[11px] font-bold text-[var(--ink-muted)] text-right">
                再次点击翻回正面 ↺
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Daily Quests Widget */}
      <div className="clay-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-black text-base flex items-center gap-2">
            <Gift className="w-5 h-5 text-[var(--gold)]" />
            今日冒险任务
          </h3>
          <span className="text-xs font-black px-2 py-0.5 rounded-full bg-[var(--gold-soft)] text-amber-800">
            Lv.{level}
          </span>
        </div>

        <div className="space-y-3.5">
          {quests.map((q) => {
            const pct = Math.round((q.current / q.target) * 100);
            return (
              <div key={q.title} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span>{q.title}</span>
                  <span className="text-[var(--ink-muted)]">
                    {q.current}/{q.target}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[var(--bg-canvas)] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(pct, 6)}%` }}
                    transition={{ type: "spring", stiffness: 220, damping: 24 }}
                    className={`h-full rounded-full shimmer-bar ${q.color}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

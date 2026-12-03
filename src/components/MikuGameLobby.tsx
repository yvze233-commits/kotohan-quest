"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import {
  Volume2,
  VolumeX,
  Turtle,
  BookHeart,
  Flame,
  Gem,
  ChevronRight,
  Check,
  Music2,
  RotateCw,
  Sparkles,
} from "lucide-react";
import { ALL_STAMPS, GameMode, useQuestStore } from "@/store/useQuestStore";
import { playSwitchCity, playTap, speakNative } from "@/lib/audio";

interface StageEntry {
  id: Exclude<GameMode, "hub">;
  code: string;
  title: string;
  enTitle: string;
  desc: string;
  langTag: string;
  accent: string;
  stampId: string;
  recommendCity?: "tokyo" | "seoul";
}

const STAGES: StageEntry[] = [
  {
    id: "hangul-blocks",
    code: "01",
    title: "韩文磁吸积木工坊",
    enTitle: "HANGUL SYNTH",
    desc: "辅音 + 元音 + 收音实时拼装发声，秒懂韩文造字逻辑",
    langTag: "KR",
    accent: "#39C5BB",
    stampId: "stamp-hangul-builder",
    recommendCity: "seoul",
  },
  {
    id: "kana-dojo",
    code: "02",
    title: "日文五十音手写道场",
    enTitle: "KANA TRACE",
    desc: "发光笔顺轨迹 + 自由描红画板 + 音形记忆故事",
    langTag: "JP",
    accent: "#FF3E9D",
    stampId: "stamp-kana-master",
    recommendCity: "tokyo",
  },
  {
    id: "conveyor-rush",
    code: "03",
    title: "双城回转美食传送带",
    enTitle: "RHYTHM RUSH",
    desc: "听原生发音抢抓美食盘子，连击进入 Fever 加速模式",
    langTag: "JP / KR",
    accent: "#FF7849",
    stampId: "stamp-conveyor-chef",
  },
  {
    id: "cognate-match",
    code: "04",
    title: "中日韩同源词三消",
    enTitle: "TRI-LINK",
    desc: "开启中文母语者外挂，三语同源汉字词联动消除",
    langTag: "ZH · JP · KR",
    accent: "#8A63FF",
    stampId: "stamp-cognate-genius",
  },
  {
    id: "street-theatre",
    code: "05",
    title: "街角小店情景剧场",
    enTitle: "LIVE STORY",
    desc: "沉浸式拉面屋 & 咖啡馆点单对话，点词即查还有彩蛋",
    langTag: "STORY",
    accent: "#F5B700",
    stampId: "stamp-street-traveler",
  },
];

const DAILY_PHRASES = {
  tokyo: [
    { native: "たのしい！", reading: "tanoshii", meaning: "好开心！真好玩！" },
    { native: "ありがとう！", reading: "arigatou", meaning: "谢谢你！" },
    { native: "いっしょに いこう！", reading: "issho ni ikou", meaning: "一起出发吧！" },
  ],
  seoul: [
    { native: "대박이에요!", reading: "daebagieyo", meaning: "太厉害了！绝了！" },
    { native: "반가워요!", reading: "bangawoyo", meaning: "很高兴见到你！" },
    { native: "파이팅!", reading: "hwaiting", meaning: "加油！" },
  ],
};

export function MikuGameLobby() {
  const {
    city,
    xp,
    streak,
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

  const lobbyRef = useRef<HTMLDivElement | null>(null);
  const idolRef = useRef<HTMLDivElement | null>(null);
  const [hoveredStage, setHoveredStage] = useState<string | null>(null);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const level = Math.floor(xp / 100) + 1;
  const phrases = DAILY_PHRASES[city];
  const currentPhrase = phrases[phraseIdx % phrases.length];

  // Smooth GSAP entrance for anime game lobby
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".lobby-stagger",
        { x: 24, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.48, stagger: 0.06, ease: "power3.out" }
      );
      if (idolRef.current) {
        gsap.fromTo(
          idolRef.current,
          { y: 18, opacity: 0, scale: 0.96 },
          { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: "power3.out" }
        );
      }
    }, lobbyRef);
    return () => ctx.revert();
  }, [city]);

  const handleSwitchCity = (next: "tokyo" | "seoul") => {
    if (next === city) return;
    playSwitchCity(next, soundEnabled);
    setFlipped(false);
    setCity(next);
  };

  const handleOpenStage = (stage: StageEntry) => {
    playTap(soundEnabled);
    if (stage.recommendCity && stage.recommendCity !== city) {
      setCity(stage.recommendCity);
    }
    setActiveGame(stage.id);
  };

  const handlePokeIdol = () => {
    playTap(soundEnabled);
    const list = phrases;
    const pick = list[Math.floor(Math.random() * list.length)];
    setMascot("happy", `${pick.native}（${pick.reading}）—— ${pick.meaning}`);
    speakNative(pick.native, city === "tokyo" ? "ja-JP" : "ko-KR", slowSpeech, soundEnabled);
    if (idolRef.current) {
      gsap.fromTo(
        idolRef.current,
        { scale: 0.97 },
        { scale: 1, duration: 0.5, ease: "elastic.out(1.2, 0.4)" }
      );
    }
  };

  return (
    <div ref={lobbyRef} className="min-h-screen relative overflow-hidden flex flex-col">
      {/* Full-Bleed AI-Generated Anime Skyline Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src="/art/banner-stage.jpg"
          alt="Cyber Anime Skyline"
          style={{
            filter:
              city === "seoul"
                ? "hue-rotate(-14deg) saturate(1.16) brightness(1.02)"
                : "saturate(1.06) brightness(1.03)",
          }}
          className="w-full h-full object-cover transition-all duration-700"
        />
        {/* Luminous Bright-Airy Frosted Veil so background art shines while UI stays ultra-clean */}
        <div
          className="absolute inset-0 transition-all duration-500"
          style={{
            background:
              city === "tokyo"
                ? "linear-gradient(115deg, rgba(240, 254, 253, 0.72) 0%, rgba(235, 251, 252, 0.52) 48%, rgba(20, 42, 58, 0.34) 100%)"
                : "linear-gradient(115deg, rgba(255, 248, 245, 0.74) 0%, rgba(244, 252, 252, 0.52) 48%, rgba(44, 24, 34, 0.36) 100%)",
          }}
        />
      </div>

      {/* Slim Translucent Anime Game Top HUD */}
      <header className="relative z-20 px-4 sm:px-8 pt-4 pb-2">
        <div className="max-w-7xl mx-auto h-14 px-4 rounded-2xl bg-[#10202b]/78 backdrop-blur-md border border-white/20 shadow-[0_8px_28px_rgba(16,32,43,0.22)] flex items-center justify-between gap-3 text-white">
          {/* Brand + Dual City Toggle */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-7 rounded-full bg-[#39C5BB] shadow-[0_0_12px_#39C5BB]" />
              <div>
                <div className="font-black text-base tracking-wider leading-none">
                  KOTOHAN <span className="text-[#39C5BB]">STAGE</span>
                </div>
                <div className="text-[10px] font-bold text-white/65 tracking-widest mt-0.5">
                  JP × KR INTERACTIVE PLAYGROUND
                </div>
              </div>
            </div>

            <div className="hidden sm:flex items-center p-1 rounded-xl bg-white/10 border border-white/15">
              {(["tokyo", "seoul"] as const).map((target) => {
                const active = city === target;
                return (
                  <button
                    key={target}
                    type="button"
                    onClick={() => handleSwitchCity(target)}
                    className={`relative px-3.5 py-1 rounded-lg text-xs font-black transition cursor-pointer ${
                      active ? "text-[#0e2029]" : "text-white/75 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hudCityPill"
                        transition={{ type: "spring", stiffness: 450, damping: 30 }}
                        className="absolute inset-0 rounded-lg"
                        style={{
                          background: target === "tokyo" ? "#39C5BB" : "#FF7857",
                        }}
                      />
                    )}
                    <span className="relative z-10">
                      {target === "tokyo" ? "TOKYO · 日语" : "SEOUL · 韩语"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Compact Stats & Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/10 text-xs font-black">
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Flame className="w-3.5 h-3.5 fill-amber-300" /> {streak}
              </span>
              <span className="text-white/25">|</span>
              <span className="inline-flex items-center gap-1 text-[#7BF1EA]">
                <Gem className="w-3.5 h-3.5" /> LV.{level} · {xp} XP
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setPassportOpen(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#39C5BB]/22 hover:bg-[#39C5BB]/35 border border-[#39C5BB]/55 text-xs font-black inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <BookHeart className="w-3.5 h-3.5 text-[#7BF1EA]" />
              <span>
                印章 {stamps.length}/{ALL_STAMPS.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                toggleSlowSpeech();
              }}
              className={`w-8 h-8 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                slowSpeech
                  ? "bg-[#39C5BB] text-[#0e2029] border-[#7BF1EA]"
                  : "bg-white/10 text-white/80 border-white/15 hover:bg-white/20"
              }`}
              title={slowSpeech ? "龟速跟读已开启" : "点击开启龟速跟读"}
            >
              <Turtle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center transition cursor-pointer"
              title={soundEnabled ? "点击静音" : "开启音效"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-white/50" />}
            </button>
          </div>
        </div>

        {/* Mobile City Switcher */}
        <div className="sm:hidden mt-2 flex justify-center">
          <div className="inline-flex p-1 rounded-xl bg-[#10202b]/80 border border-white/20">
            {(["tokyo", "seoul"] as const).map((target) => (
              <button
                key={target}
                type="button"
                onClick={() => handleSwitchCity(target)}
                className={`px-4 py-1 rounded-lg text-xs font-black cursor-pointer ${
                  city === target ? "bg-[#39C5BB] text-[#0e2029]" : "text-white/75"
                }`}
              >
                {target === "tokyo" ? "TOKYO · 日语" : "SEOUL · 韩语"}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Full-Viewport Anime Game Lobby Grid */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-5 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          {/* LEFT 5 COLS: Large Featured Anime Idol Character + VN Dialogue Box */}
          <div ref={idolRef} className="lg:col-span-5 flex flex-col items-center lg:items-start gap-4">
            {/* Large Hero Anime Portrait Frame */}
            <div
              onClick={handlePokeIdol}
              className="relative w-full max-w-[380px] aspect-square rounded-[2rem] p-[3px] cursor-pointer group shadow-[0_24px_54px_-16px_rgba(16,32,43,0.45)]"
              style={{
                background:
                  city === "tokyo"
                    ? "linear-gradient(135deg, #39C5BB 0%, #FFFFFF 50%, #FF3E9D 100%)"
                    : "linear-gradient(135deg, #FF7857 0%, #FFFFFF 50%, #39C5BB 100%)",
              }}
              title="点击与 MIRA 语音互动"
            >
              <div className="relative w-full h-full rounded-[1.85rem] overflow-hidden bg-white">
                <img
                  src={city === "tokyo" ? "/art/idol-tokyo.jpg" : "/art/idol-seoul.jpg"}
                  alt="MIRA Virtual Idol"
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />

                {/* Top-Left Live Stage Tag */}
                <div className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#10202b]/75 backdrop-blur-md border border-white/25 text-white text-[11px] font-black tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#39C5BB] animate-pulse" />
                  LIVE · {city === "tokyo" ? "TOKYO STAGE" : "SEOUL STAGE"}
                </div>

                {/* Bottom Subtle Cyber Bar with Equalizer */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0d1c26]/90 via-[#0d1c26]/40 to-transparent px-5 py-4 flex items-end justify-between text-white">
                  <div>
                    <div className="text-[10px] font-black tracking-widest text-[#7BF1EA] uppercase">
                      VIRTUAL COMPANION
                    </div>
                    <div className="text-xl font-black tracking-tight flex items-center gap-2">
                      MIRA
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-white/15">
                        {city === "tokyo" ? "初音青·东京装" : "镭射橘·首尔装"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-end gap-[3px] h-5">
                    {[0, 0.15, 0.3, 0.08, 0.22].map((d, i) => (
                      <span
                        key={i}
                        style={{ animationDelay: `${d}s` }}
                        className="eq-bar w-[3.5px] h-full rounded-full bg-[#39C5BB]"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Sleek Anime Visual-Novel Dialogue Box */}
            <div className="w-full max-w-[380px] rounded-2xl bg-[#10202b]/84 backdrop-blur-md border border-white/20 p-4 text-white shadow-xl">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-black tracking-wider text-[#7BF1EA] flex items-center gap-1.5">
                  <Music2 className="w-3.5 h-3.5" /> MIRA // 语音互动
                </span>
                <button
                  type="button"
                  onClick={handlePokeIdol}
                  className="text-[11px] font-black text-white/80 hover:text-[#7BF1EA] inline-flex items-center gap-1 cursor-pointer transition"
                >
                  <Volume2 className="w-3.5 h-3.5" /> 戳我说话
                </button>
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={mascotMessage}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="text-sm font-bold leading-relaxed text-white/95"
                >
                  {mascotMessage}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT 7 COLS: Project SEKAI / Rhythm-Game Style Interactive Menu */}
          <div className="lg:col-span-7 space-y-3.5">
            {/* Compact Top Row: Section Header + Interactive 3D Phrase Strip */}
            <div className="lobby-stagger flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-black tracking-widest uppercase text-[#0e3f44] bg-white/80 backdrop-blur-md px-3 py-1 rounded-full border border-[#39C5BB]/40">
                  <Sparkles className="w-3.5 h-3.5 text-[#39C5BB]" />
                  SELECT STAGE · 边玩边学
                </div>
              </div>

              {/* Sleek Inline Daily Phrase Flip Pill */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playTap(soundEnabled);
                    setFlipped((f) => !f);
                    speakNative(
                      currentPhrase.native,
                      city === "tokyo" ? "ja-JP" : "ko-KR",
                      slowSpeech,
                      soundEnabled
                    );
                  }}
                  className="px-4 py-2 rounded-xl bg-[#10202b]/82 hover:bg-[#10202b]/95 backdrop-blur-md border border-[#39C5BB]/45 text-white text-xs font-black flex items-center gap-2.5 shadow-md transition cursor-pointer"
                  title="点击朗读并翻看释义"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#39C5BB]" />
                  <span className={city === "tokyo" ? "font-jp" : "font-kr"}>
                    {flipped
                      ? `${currentPhrase.meaning} (${currentPhrase.reading})`
                      : `今日一句：${currentPhrase.native}`}
                  </span>
                  <RotateCw className="w-3 h-3 text-white/60" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTap(soundEnabled);
                    setFlipped(false);
                    setPhraseIdx((i) => i + 1);
                  }}
                  className="px-2.5 py-2 rounded-xl bg-white/85 hover:bg-white text-[#10202b] text-xs font-black border border-white shadow-sm cursor-pointer transition"
                >
                  换一句
                </button>
              </div>
            </div>

            {/* 5 Sleek Cyber-Pop Game Mode Panels (Zero Candy-Crush Circles!) */}
            <div className="space-y-2.5">
              {STAGES.map((stage) => {
                const cleared = stamps.includes(stage.stampId);
                const isHover = hoveredStage === stage.id;
                return (
                  <motion.button
                    key={stage.id}
                    type="button"
                    onClick={() => handleOpenStage(stage)}
                    onMouseEnter={() => {
                      setHoveredStage(stage.id);
                      setMascot("idle", `STAGE ${stage.code}「${stage.title}」—— ${stage.desc}`);
                    }}
                    onMouseLeave={() => setHoveredStage(null)}
                    whileHover={{ x: -6 }}
                    whileTap={{ scale: 0.99 }}
                    className="lobby-stagger w-full group relative overflow-hidden rounded-2xl bg-white/90 hover:bg-white backdrop-blur-md border border-white shadow-[0_8px_24px_-10px_rgba(16,32,43,0.28)] px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors"
                  >
                    {/* Left Vibrant Neon Accent Strip */}
                    <div
                      style={{ backgroundColor: stage.accent }}
                      className="absolute left-0 top-0 bottom-0 w-2 transition-all duration-200 group-hover:w-3"
                    />

                    {/* Subtle Hover Sweep Glow */}
                    <div
                      style={{
                        background: `linear-gradient(90deg, ${stage.accent}18 0%, transparent 65%)`,
                        opacity: isHover ? 1 : 0,
                      }}
                      className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                    />

                    <div className="relative z-10 flex items-center gap-4 pl-2 min-w-0">
                      {/* Stage Number Monospace Badge */}
                      <div
                        style={{
                          color: stage.accent,
                          borderColor: `${stage.accent}45`,
                          backgroundColor: `${stage.accent}12`,
                        }}
                        className="w-12 h-12 rounded-xl border-2 flex flex-col items-center justify-center shrink-0 font-black"
                      >
                        <span className="text-[9px] leading-none opacity-75">STAGE</span>
                        <span className="text-lg leading-tight">{stage.code}</span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-base sm:text-lg font-black text-[#12222e] tracking-tight">
                            {stage.title}
                          </span>
                          <span
                            style={{ backgroundColor: `${stage.accent}1A`, color: stage.accent }}
                            className="text-[10px] font-black px-2 py-0.5 rounded-md tracking-wider"
                          >
                            {stage.langTag} · {stage.enTitle}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-[#526576] mt-0.5 truncate">
                          {stage.desc}
                        </p>
                      </div>
                    </div>

                    {/* Right Action / Clear Status */}
                    <div className="relative z-10 flex items-center gap-2.5 shrink-0">
                      {cleared ? (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 text-[11px] font-black inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5 stroke-[3]" /> CLEAR
                        </span>
                      ) : (
                        <span className="hidden sm:inline-block text-[11px] font-black text-[#526576] group-hover:text-[#12222e] transition">
                          PLAY
                        </span>
                      )}
                      <div
                        style={{
                          backgroundColor: isHover ? stage.accent : "#eef5f7",
                          color: isHover ? "#ffffff" : "#12222e",
                        }}
                        className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

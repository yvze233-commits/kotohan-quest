"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import {
  ArrowRight,
  ArrowUpRight,
  Volume2,
  VolumeX,
  Turtle,
  RotateCw,
} from "lucide-react";
import { ALL_STAMPS, GameMode, useQuestStore } from "@/store/useQuestStore";
import { playSwitchCity, playTap, speakNative } from "@/lib/audio";

interface EditorialTrack {
  id: Exclude<GameMode, "hub">;
  index: string;
  title: string;
  nativeTag: string;
  summary: string;
  stampId: string;
  sceneImage: string;
  recommendCity?: "tokyo" | "seoul";
}

const TRACKS: EditorialTrack[] = [
  {
    id: "hangul-blocks",
    index: "01",
    title: "韩文拼字工坊",
    nativeTag: "한글 블록",
    summary: "辅音 + 元音 + 收音实时合成发声，直觉掌握韩文方块结构",
    stampId: "stamp-hangul-builder",
    sceneImage: "/art/scene-cafe-seoul.png",
    recommendCity: "seoul",
  },
  {
    id: "kana-dojo",
    index: "02",
    title: "五十音手写道场",
    nativeTag: "ひらがな",
    summary: "笔顺轨迹动画、毛笔描红练习与汉字源流记忆故事",
    stampId: "stamp-kana-master",
    sceneImage: "/art/scene-coastal-tokyo.png",
    recommendCity: "tokyo",
  },
  {
    id: "conveyor-rush",
    index: "03",
    title: "海街回转传送带",
    nativeTag: "リスニング",
    summary: "听原生读音抓起对应美食盘子，支持盲听与连击加速",
    stampId: "stamp-conveyor-chef",
    sceneImage: "/art/scene-coastal-tokyo.png",
  },
  {
    id: "cognate-match",
    index: "04",
    title: "中日韩同源词连连看",
    nativeTag: "漢字語",
    summary: "发挥中文母语者优势，三语同源词联动配对消除",
    stampId: "stamp-cognate-genius",
    sceneImage: "/art/scene-cafe-seoul.png",
  },
  {
    id: "street-theatre",
    index: "05",
    title: "街角小店情景剧场",
    nativeTag: "ストーリー",
    summary: "下北泽拉面屋与圣水洞咖啡馆实战点单，点词即查",
    stampId: "stamp-street-traveler",
    sceneImage: "/art/scene-cafe-seoul.png",
  },
];

const DAILY_SPECIMENS = {
  tokyo: [
    { native: "うみが きれいですね", reading: "umi ga kirei desu ne", meaning: "今天的海真美呀" },
    { native: "こんにちは！いっしょに あそぼう", reading: "konnichiwa! issho ni asobou", meaning: "你好！一起玩吧" },
    { native: "ありがとう、またね！", reading: "arigatou, mata ne!", meaning: "谢谢你，回头见！" },
  ],
  seoul: [
    { native: "바다가 정말 예뻐요", reading: "badaga jeongmal yeppeoyo", meaning: "大海真的好美呀" },
    { native: "안녕하세요! 커피 한 잔 할까요?", reading: "annyeonghaseyo! keopi han jan halkkayo?", meaning: "你好！一起喝杯咖啡吗？" },
    { native: "오늘도 파이팅이에요!", reading: "oneuldo hwaiting-ieyo!", meaning: "今天也要加油哦！" },
  ],
};

function SpecimenOverlay({ trackId }: { trackId: EditorialTrack["id"] }) {
  if (trackId === "hangul-blocks") {
    return (
      <div className="flex items-center gap-2 font-kr text-2xl font-black text-white">
        <span className="px-2.5 py-1 bg-white/20 backdrop-blur-xs rounded">ㅎ</span>
        <span className="text-sm opacity-75">+</span>
        <span className="px-2.5 py-1 bg-white/20 backdrop-blur-xs rounded">ㅏ</span>
        <span className="text-sm opacity-75">+</span>
        <span className="px-2.5 py-1 bg-white/20 backdrop-blur-xs rounded">ㄴ</span>
        <span className="text-sm opacity-75">=</span>
        <span className="px-3 py-1 bg-[#2454E8] rounded">한</span>
      </div>
    );
  }
  if (trackId === "kana-dojo") {
    return (
      <div className="flex items-baseline gap-3 text-white">
        <span className="font-jp text-5xl font-black">あ</span>
        <span className="font-mono-idx text-xs opacity-90">安 → あ /a/ · ありがとう</span>
      </div>
    );
  }
  if (trackId === "conveyor-rush") {
    return (
      <div className="flex items-center gap-2 text-xs font-bold text-white">
        <span className="px-2.5 py-1 bg-white/20 backdrop-blur-xs rounded font-jp">すし · 寿司</span>
        <span className="px-2.5 py-1 bg-[#2454E8] rounded font-kr">김밥 · 紫菜包饭</span>
      </div>
    );
  }
  if (trackId === "cognate-match") {
    return (
      <div className="flex items-center gap-2 text-sm font-bold text-white">
        <span>图书馆</span>
        <span className="opacity-70">/</span>
        <span className="font-jp">図書館</span>
        <span className="opacity-70">/</span>
        <span className="font-kr">도서관</span>
      </div>
    );
  }
  return (
    <div className="text-sm font-bold text-white">
      <span className="font-jp">「ラーメンを ひとつ ください」</span>
    </div>
  );
}

export function WhaleEditorialHome() {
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

  const rootRef = useRef<HTMLDivElement | null>(null);
  const whaleImgRef = useRef<HTMLImageElement | null>(null);
  const [activeHoverIdx, setActiveHoverIdx] = useState(0);
  const [specimenIdx, setSpecimenIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const level = Math.floor(xp / 100) + 1;
  const specimens = DAILY_SPECIMENS[city];
  const specimen = specimens[specimenIdx % specimens.length];
  const hoveredTrack = TRACKS[activeHoverIdx] || TRACKS[0];

  // Subtle editorial GSAP entrance (refined, restrained, zero gimmicks)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".ed-reveal",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.07, ease: "power3.out" }
      );
      if (whaleImgRef.current) {
        gsap.fromTo(
          whaleImgRef.current,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, ease: "power2.out" }
        );
      }
    }, rootRef);
    return () => ctx.revert();
  }, [city]);

  const handleCityToggle = (next: "tokyo" | "seoul") => {
    if (next === city) return;
    playSwitchCity(next, soundEnabled);
    setSpecimenIdx(0);
    setCity(next);
  };

  const handleSpeakWhale = () => {
    playTap(soundEnabled);
    setIsSpeaking(true);
    setTimeout(() => setIsSpeaking(false), 1800);
    const pick = specimens[Math.floor(Math.random() * specimens.length)];
    setMascot("happy", `「${pick.native}」— ${pick.meaning}`);
    speakNative(pick.native, city === "tokyo" ? "ja-JP" : "ko-KR", slowSpeech, soundEnabled);
  };

  const handleEnterTrack = (track: EditorialTrack) => {
    playTap(soundEnabled);
    if (track.recommendCity && track.recommendCity !== city) {
      setCity(track.recommendCity);
    }
    setActiveGame(track.id);
  };

  return (
    <div ref={rootRef} className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Crisp Print-Editorial Masthead */}
      <header className="sticky top-0 z-30 bg-[#FBFBF9]/92 backdrop-blur-md border-b border-[var(--rule)]">
        <div className="max-w-[1220px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Title */}
          <div className="flex items-baseline gap-3">
            <span className="font-serif-jp font-extrabold text-xl tracking-tight text-[#111827]">
              鲸语社
            </span>
            <span className="hidden sm:inline font-mono-idx text-[11px] tracking-[0.18em] uppercase text-[var(--ink-faint)]">
              KUJIRA KOTOBA
            </span>
          </div>

          {/* Clean Underline Dual-City Switcher */}
          <nav className="flex items-center gap-6 h-full">
            {(["tokyo", "seoul"] as const).map((target) => {
              const active = city === target;
              return (
                <button
                  key={target}
                  type="button"
                  onClick={() => handleCityToggle(target)}
                  className={`relative h-full flex items-center text-xs sm:text-sm font-bold tracking-wide transition-colors cursor-pointer focus:outline-none ${
                    active ? "text-[var(--cobalt)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span>{target === "tokyo" ? "東京 · 日语" : "서울 · 韩语"}</span>
                  {active && (
                    <motion.span
                      layoutId="editorialCityRule"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--cobalt)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Minimal Utilities */}
          <div className="flex items-center gap-3 sm:gap-5 text-xs font-semibold">
            <span className="hidden md:inline font-mono-idx text-[var(--ink-faint)]">
              LV.{String(level).padStart(2, "0")} · {xp} XP
            </span>

            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setPassportOpen(true);
              }}
              className="inline-flex items-center gap-1.5 text-[var(--ink)] hover:text-[var(--cobalt)] transition cursor-pointer"
            >
              <span className="w-5 h-5 rounded-full hanko-seal text-[10px] font-serif-jp font-bold flex items-center justify-center">
                印
              </span>
              <span className="font-mono-idx">
                {stamps.length}/{ALL_STAMPS.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                toggleSlowSpeech();
              }}
              className={`p-1.5 rounded transition cursor-pointer ${
                slowSpeech ? "text-[var(--cobalt)] bg-[var(--cobalt-soft)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
              title={slowSpeech ? "龟速跟读：开" : "点击开启龟速跟读"}
            >
              <Turtle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className="p-1.5 rounded text-[var(--ink-muted)] hover:text-[var(--ink)] transition cursor-pointer"
              title={soundEnabled ? "静音" : "开启音效"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Editorial Container */}
      <main className="max-w-[1220px] mx-auto px-5 sm:px-8">
        {/* SECTION 1: Japanese Print-Poster Opening Hero */}
        <section className="relative pt-8 pb-12 lg:pt-12 lg:pb-16 border-b border-[var(--rule)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* Far-Left Authentic Japanese Vertical Margin Typography */}
            <div className="hidden lg:flex lg:col-span-1 flex-col items-center justify-between self-stretch py-4 border-r border-[var(--rule)]">
              <span className="font-mono-idx text-[10px] tracking-[0.2em] text-[var(--ink-faint)]">
                NO.01
              </span>
              <p className="vertical-jp font-serif-jp text-sm tracking-[0.3em] text-[var(--cobalt)] font-bold select-none">
                {city === "tokyo" ? "海辺のことば、遊んで覚える" : "바다의 말、놀면서 배우다"}
              </p>
              <span className="font-mono-idx text-[10px] text-[var(--ink-faint)]">
                {city === "tokyo" ? "JP" : "KR"}
              </span>
            </div>

            {/* Center-Left: Editorial Headline, Copy, Action & Audio Specimen */}
            <div className="lg:col-span-5 lg:pl-6 space-y-6">
              <div className="ed-reveal font-mono-idx text-[11px] tracking-[0.16em] uppercase text-[var(--cobalt)] font-semibold">
                {city === "tokyo"
                  ? "TOKYO COASTAL EDITION · 日语漫游"
                  : "SEOUL HARBOR EDITION · 韩语漫游"}
              </div>

              <h1 className="ed-reveal font-serif-jp text-3xl sm:text-[38px] xl:text-[40px] font-extrabold leading-[1.24] tracking-[-0.02em] text-[#111827]">
                和鲸鱼娘一起，
                <br />
                <span className="sm:whitespace-nowrap">
                  在海风里<span className="text-[var(--cobalt)]">玩着学</span>日韩语。
                </span>
              </h1>

              <p className="ed-reveal text-[15px] leading-[1.8] text-[var(--ink-muted)] max-w-md">
                不背枯燥词表。亲手拼装韩文音节、在和纸上描红五十音、听地道语音抢答回转美食，或者走进街角小店跟店员实战点单。
              </p>

              {/* Crisp Architectural Actions */}
              <div className="ed-reveal flex flex-wrap items-center gap-5 pt-1">
                <button
                  type="button"
                  onClick={() => handleEnterTrack(TRACKS[city === "tokyo" ? 1 : 0])}
                  className="ed-btn-ink px-6 py-3.5 text-sm"
                >
                  <span>开始今天的关卡</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleSpeakWhale}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--ink)] border-b border-[var(--ink)] pb-0.5 hover:text-[var(--cobalt)] hover:border-[var(--cobalt)] transition cursor-pointer"
                >
                  <span>听鲸鱼娘打招呼</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              {/* Museum Audio-Guide Specimen Strip */}
              <div className="ed-reveal pt-6 mt-6 border-t border-[var(--rule)] space-y-2.5">
                <div className="flex items-center justify-between font-mono-idx text-[11px] text-[var(--ink-faint)]">
                  <span>AUDIO SPECIMEN / 今日一句</span>
                  <button
                    type="button"
                    onClick={() => {
                      playTap(soundEnabled);
                      setSpecimenIdx((i) => i + 1);
                    }}
                    className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--cobalt)] transition cursor-pointer"
                  >
                    <RotateCw className="w-3 h-3" /> 换一句
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playTap(soundEnabled);
                    setIsSpeaking(true);
                    setTimeout(() => setIsSpeaking(false), 1600);
                    speakNative(
                      specimen.native,
                      city === "tokyo" ? "ja-JP" : "ko-KR",
                      slowSpeech,
                      soundEnabled
                    );
                  }}
                  className="w-full py-3 px-4 rounded-md bg-[var(--paper-subtle)] hover:bg-[var(--cobalt-soft)] transition flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <div className="min-w-0">
                    <div
                      className={`text-lg font-bold text-[#111827] group-hover:text-[var(--cobalt)] transition ${
                        city === "tokyo" ? "font-jp" : "font-kr"
                      }`}
                    >
                      {specimen.native}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                      <span className="font-mono-idx text-[var(--ink-faint)] mr-2">
                        /{specimen.reading}/
                      </span>
                      {specimen.meaning}
                    </div>
                  </div>
                  <div className="flex items-end gap-[2.5px] h-4 shrink-0">
                    {[0, 0.16, 0.32, 0.12].map((d, i) => (
                      <span
                        key={i}
                        style={{
                          animationDelay: `${d}s`,
                          animationPlayState: isSpeaking ? "running" : "paused",
                        }}
                        className="wave-bar w-[2.5px] h-full rounded-full bg-[var(--cobalt)]"
                      />
                    ))}
                  </div>
                </button>
              </div>
            </div>

            {/* Right 6 Cols: Large Unframed Seamless Whale Girl Artbook Illustration */}
            <div className="lg:col-span-6 relative flex flex-col items-center justify-center">
              <button
                type="button"
                onClick={handleSpeakWhale}
                className="relative z-10 w-full max-w-[490px] cursor-pointer focus:outline-none group"
                title="点击听鲸鱼娘语音互动"
              >
                <img
                  ref={whaleImgRef}
                  key={city}
                  src={city === "tokyo" ? "/art/whale-girl-tokyo.png" : "/art/whale-girl-seoul.png"}
                  alt="鲸鱼娘 · 深海伴学伙伴"
                  className="w-full h-auto object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.018]"
                />
              </button>

              {/* Delicate Floating Manga Margin Note */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={mascotMessage}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="relative z-20 -mt-5 sm:-mt-8 max-w-md px-4 py-2.5 bg-[#FBFBF9]/95 border border-[var(--rule-strong)] shadow-sm text-xs sm:text-sm text-[#111827] flex items-center gap-2.5"
                >
                  <span className="font-mono-idx text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 bg-[var(--cobalt)] text-white shrink-0">
                    汐 · SHIO
                  </span>
                  <span className="font-medium leading-snug">{mascotMessage}</span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* SECTION 2: Japanese Editorial Tracklist + Live Curtain-Wipe Preview Gallery */}
        <section className="py-14 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#111827]">
            <div>
              <div className="font-mono-idx text-[11px] tracking-[0.18em] uppercase text-[var(--cobalt)] font-semibold">
                INTERACTIVE INDEX · 01 — 05
              </div>
              <h2 className="font-serif-jp text-2xl sm:text-3xl font-extrabold mt-1">
                选择一站，直接开玩
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)]">
              已收集 <strong className="text-[var(--ink)]">{stamps.length}</strong> /{" "}
              {ALL_STAMPS.length} 枚旅行朱红印章
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-2 items-start">
            {/* Left 7 Cols: Clean Hairline Numbered Tracklist */}
            <div className="lg:col-span-7 divide-y divide-[var(--rule)] border-b border-[var(--rule)]">
              {TRACKS.map((track, idx) => {
                const cleared = stamps.includes(track.stampId);
                const active = activeHoverIdx === idx;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onMouseEnter={() => setActiveHoverIdx(idx)}
                    onFocus={() => setActiveHoverIdx(idx)}
                    onClick={() => handleEnterTrack(track)}
                    className={`w-full py-5 px-4 flex items-center justify-between gap-4 text-left transition-colors duration-200 cursor-pointer group ${
                      active ? "bg-[var(--cobalt)] text-white" : "hover:bg-[var(--cobalt-soft)]"
                    }`}
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                      <span
                        className={`font-mono-idx text-xs font-semibold shrink-0 ${
                          active ? "text-white/75" : "text-[var(--ink-faint)]"
                        }`}
                      >
                        {track.index}
                      </span>

                      <div className="min-w-0">
                        <div className="flex items-baseline gap-3 flex-wrap">
                          <span className="font-serif-jp text-lg sm:text-xl font-bold tracking-tight">
                            {track.title}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              active ? "text-white/80" : "text-[var(--cobalt)]"
                            }`}
                          >
                            {track.nativeTag}
                          </span>
                        </div>
                        <p
                          className={`text-xs mt-1 truncate ${
                            active ? "text-white/85" : "text-[var(--ink-muted)]"
                          }`}
                        >
                          {track.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {cleared && (
                        <span
                          className={`w-6 h-6 rounded-full text-[11px] font-serif-jp font-bold flex items-center justify-center ${
                            active
                              ? "border border-white text-white"
                              : "hanko-seal"
                          }`}
                          title="已通关盖章"
                        >
                          済
                        </span>
                      )}
                      <ArrowRight
                        className={`w-4 h-4 transition-transform duration-200 ${
                          active ? "translate-x-1 text-white" : "text-[var(--ink-faint)]"
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right 5 Cols: Sticky Editorial Artwork Preview with Clip-Path Wipe */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 pt-4 lg:pt-2 space-y-4">
              <div
                onClick={() => handleEnterTrack(hoveredTrack)}
                className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--paper-subtle)] border border-[var(--rule)] cursor-pointer group"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`${hoveredTrack.id}-${hoveredTrack.sceneImage}`}
                    src={hoveredTrack.sceneImage}
                    alt={hoveredTrack.title}
                    initial={{ clipPath: "inset(0 0 100% 0)", scale: 1.06 }}
                    animate={{ clipPath: "inset(0 0 0% 0)", scale: 1 }}
                    exit={{ opacity: 0.3 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </AnimatePresence>

                <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/80 via-[#0f172a]/15 to-transparent" />

                <div className="absolute top-3.5 left-3.5 font-mono-idx text-[10px] tracking-[0.16em] uppercase px-2.5 py-1 bg-[#FBFBF9]/92 text-[#111827] font-semibold">
                  STAGE {hoveredTrack.index} · PREVIEW
                </div>

                <div className="absolute inset-x-5 bottom-5 space-y-2">
                  <SpecimenOverlay trackId={hoveredTrack.id} />
                  <div className="flex items-center justify-between text-xs text-white/90 pt-1">
                    <span className="font-semibold">{hoveredTrack.title}</span>
                    <span className="inline-flex items-center gap-1 font-mono-idx text-[11px] underline underline-offset-4">
                      进入体验 →
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[var(--ink-faint)] font-mono-idx px-0.5">
                <span>KUJIRA KOTOBA · JP / KR</span>
                <span>点击任意目录或预览图进入</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

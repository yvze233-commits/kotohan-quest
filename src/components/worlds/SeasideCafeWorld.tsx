"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Check, Sparkles, Search, Compass } from "lucide-react";
import { CAFE_HOTSPOTS, SceneHotspot } from "@/data/japaneseWorld";
import { useKujiraStore } from "@/store/useKujiraStore";
import {
  playDiscoveryChime,
  playSoftOops,
  playWaterDrop,
  speakJapanese,
} from "@/lib/audio";
import { burstMiniConfetti } from "@/lib/confetti";

export function SeasideCafeWorld() {
  const { collected, soundEnabled, slowSpeech, collectWord, setWhaleSpeech } = useKujiraStore();

  const [mode, setMode] = useState<"explore" | "seek">("seek");
  const [selected, setSelected] = useState<SceneHotspot | null>(null);
  const [questIdx, setQuestIdx] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [solvedCount, setSolvedCount] = useState(0);

  const currentQuest = CAFE_HOTSPOTS[questIdx % CAFE_HOTSPOTS.length];

  useEffect(() => {
    if (mode === "seek") {
      const q = CAFE_HOTSPOTS[questIdx % CAFE_HOTSPOTS.length];
      setSelected(null);
      setWhaleSpeech(
        q.questPromptJp || q.kana,
        `寻物委托：「${q.questPromptZh || q.zh}」— 直接在画面里点出对应物品吧！`
      );
      speakJapanese(q.questPromptJp || q.kana, slowSpeech, soundEnabled);
    } else {
      setWhaleSpeech(
        "すきな ものを タップしてね！",
        "自由探索模式：点画面里的拉面、冰拿铁、小蓝鲸或暖帘听日语发音！"
      );
    }
  }, [mode, questIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    setParallax({
      x: (e.clientX / window.innerWidth - 0.5) * -16,
      y: (e.clientY / window.innerHeight - 0.5) * -10,
    });
  };

  const handleClickHotspot = (spot: SceneHotspot, e: React.MouseEvent) => {
    e.stopPropagation();

    if (mode === "seek") {
      if (spot.id === currentQuest.id) {
        playDiscoveryChime(soundEnabled);
        burstMiniConfetti("tokyo", spot.x / 100, spot.y / 100);
        speakJapanese(`ありがとう！${spot.kana}！`, slowSpeech, soundEnabled);
        collectWord({
          id: spot.id,
          jp: spot.jp,
          kana: spot.kana,
          romaji: spot.romaji,
          zh: spot.zh,
          scene: "cafe",
          note: spot.note,
        });
        setSelected(spot);
        setSolvedCount((c) => c + 1);
        setWhaleSpeech(
          `ありがとう！${spot.kana} だね！`,
          `找得太准啦！「${spot.jp} (${spot.zh})」已收入拍立得图鉴，马上换下一个委托～`
        );
        setTimeout(() => {
          setQuestIdx((i) => i + 1);
        }, 1600);
      } else {
        playSoftOops(soundEnabled);
        speakJapanese(spot.kana, slowSpeech, soundEnabled);
        setWhaleSpeech(
          `これは「${spot.kana}」だよ！`,
          `你点到的是「${spot.jp} (${spot.zh})」，我刚刚想要的是「${currentQuest.questPromptZh}」哦～`
        );
      }
      return;
    }

    // Explore mode
    setSelected(spot);
    const isNew = collectWord({
      id: spot.id,
      jp: spot.jp,
      kana: spot.kana,
      romaji: spot.romaji,
      zh: spot.zh,
      scene: "cafe",
      note: spot.note,
    });
    if (isNew) {
      playDiscoveryChime(soundEnabled);
      burstMiniConfetti("tokyo", spot.x / 100, spot.y / 100);
    } else {
      playWaterDrop(3, soundEnabled);
    }
    speakJapanese(spot.kana, slowSpeech, soundEnabled);
    setWhaleSpeech(`${spot.kana}（${spot.romaji}）`, spot.note);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onClick={() => setSelected(null)}
      className="relative w-screen h-screen overflow-hidden bg-[#071525]"
    >
      {/* Full-Viewport Interactive Seaside Ramen & Café Counter */}
      <motion.div
        animate={{ x: parallax.x, y: parallax.y }}
        transition={{ type: "spring", stiffness: 90, damping: 24 }}
        className="absolute -inset-6"
      >
        <img
          src="/art/scene-cafe-seoul.png"
          alt="海边拉面咖啡小屋"
          className="w-full h-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071525]/55 via-transparent to-[#071525]/25" />

        {CAFE_HOTSPOTS.map((spot) => {
          const found = collected.some((c) => c.id === spot.id);
          const isOpen = selected?.id === spot.id;
          return (
            <div
              key={spot.id}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <button
                type="button"
                onClick={(e) => handleClickHotspot(spot, e)}
                className="relative group flex items-center justify-center cursor-pointer focus:outline-none"
              >
                {mode === "explore" && !found && (
                  <span className="pointer-events-none hotspot-pulse absolute w-11 h-11 rounded-full border-2 border-white/90" />
                )}

                <motion.div
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  className={`w-10 h-10 rounded-full backdrop-blur-md border-2 flex items-center justify-center shadow-lg transition-colors ${
                    isOpen
                      ? "bg-[#2563EB] border-white text-white"
                      : mode === "seek"
                      ? "bg-[#071525]/48 border-white/85 text-white hover:bg-[#2563EB]"
                      : found
                      ? "bg-white/92 border-[#2563EB] text-[#2563EB]"
                      : "bg-[#071525]/55 border-white text-white hover:bg-[#2563EB]"
                  }`}
                >
                  {mode === "explore" && found ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                </motion.div>

                {mode === "explore" && (
                  <span
                    className={`pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full text-[11px] font-jp font-bold shadow-md transition-opacity ${
                      found || isOpen
                        ? "bg-white/92 text-[#071525] opacity-100"
                        : "bg-[#071525]/75 text-white opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    {found ? `${spot.kana} · ${spot.zh}` : "点我探索"}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </motion.div>

      {/* Top-Center Interactive Mode Switch + Active Voice Quest */}
      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2.5 pointer-events-auto max-w-[92vw]">
        <div className="p-1 rounded-full bg-[#071525]/72 backdrop-blur-xl border border-white/20 flex items-center gap-1 shadow-lg">
          <button
            type="button"
            onClick={() => {
              playWaterDrop(1, soundEnabled);
              setMode("seek");
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              mode === "seek" ? "bg-white text-[#071525]" : "text-white/80 hover:text-white"
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            听音寻物委托 {solvedCount > 0 ? `(${solvedCount})` : ""}
          </button>
          <button
            type="button"
            onClick={() => {
              playWaterDrop(2, soundEnabled);
              setMode("explore");
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              mode === "explore" ? "bg-white text-[#071525]" : "text-white/80 hover:text-white"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            小店自由探索
          </button>
        </div>

        {mode === "seek" && (
          <motion.button
            key={currentQuest.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            type="button"
            onClick={() =>
              speakJapanese(currentQuest.questPromptJp || currentQuest.kana, slowSpeech, soundEnabled)
            }
            className="px-5 py-2.5 rounded-2xl bg-white/94 hover:bg-white text-[#0f172a] shadow-2xl border border-white flex items-center gap-3 cursor-pointer transition"
          >
            <span className="w-8 h-8 rounded-full bg-[#2563EB] text-white flex items-center justify-center shrink-0">
              <Volume2 className="w-4 h-4" />
            </span>
            <div className="text-left">
              <div className="font-jp text-sm font-black text-[#0f172a]">
                「{currentQuest.questPromptJp}」
              </div>
              <div className="text-[11px] font-bold text-slate-500">
                {currentQuest.questPromptZh}（点击画面里的真实物品！）
              </div>
            </div>
          </motion.button>
        )}
      </div>

      {/* Discovered Object Card */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed right-6 top-20 z-30 w-80 max-w-[calc(100vw-3rem)] p-5 rounded-3xl bg-white/95 backdrop-blur-xl text-[#0f172a] shadow-2xl border border-white"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono-idx text-[10px] uppercase tracking-widest text-[#2563EB] font-semibold">
                  SEASIDE SHOP ITEM
                </div>
                <div className="font-jp text-3xl font-black mt-1">{selected.jp}</div>
                <div className="font-mono-idx text-xs text-slate-500 mt-0.5">
                  /{selected.romaji}/ · {selected.zh}
                </div>
              </div>
              <button
                type="button"
                onClick={() => speakJapanese(selected.kana, slowSpeech, soundEnabled)}
                className="w-11 h-11 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center cursor-pointer"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600 bg-slate-100 p-3 rounded-2xl">
              {selected.note}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

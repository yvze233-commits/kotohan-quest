"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Check, Sparkles } from "lucide-react";
import { COAST_HOTSPOTS, SceneHotspot } from "@/data/japaneseWorld";
import { useKujiraStore } from "@/store/useKujiraStore";
import { playDiscoveryChime, playWaterDrop, speakJapanese } from "@/lib/audio";
import { burstMiniConfetti } from "@/lib/confetti";

export function CoastalExploreWorld() {
  const { collected, soundEnabled, slowSpeech, collectWord, setWhaleSpeech } = useKujiraStore();
  const [selected, setSelected] = useState<SceneHotspot | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const discoveredCount = COAST_HOTSPOTS.filter((h) =>
    collected.some((c) => c.id === h.id)
  ).length;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * -18;
    const ny = (e.clientY / window.innerHeight - 0.5) * -12;
    setParallax({ x: nx, y: ny });
  };

  const handlePickHotspot = (spot: SceneHotspot, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelected(spot);

    const isNew = collectWord({
      id: spot.id,
      jp: spot.jp,
      kana: spot.kana,
      romaji: spot.romaji,
      zh: spot.zh,
      scene: "coast",
      note: spot.note,
    });

    if (isNew) {
      playDiscoveryChime(soundEnabled);
      burstMiniConfetti("tokyo", spot.x / 100, spot.y / 100);
      setWhaleSpeech(`${spot.kana}！`, `发现新词「${spot.jp} (${spot.zh})」已收入拍立得图鉴！`);
    } else {
      playWaterDrop(2, soundEnabled);
      setWhaleSpeech(`${spot.kana}（${spot.romaji}）`, spot.note);
    }
    speakJapanese(spot.kana, slowSpeech, soundEnabled);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onClick={() => setSelected(null)}
      className="relative w-screen h-screen overflow-hidden bg-[#071525]"
    >
      {/* Full-Screen 100vh Parallax Kamakura Coast + Sky Whale Scene */}
      <motion.div
        animate={{ x: parallax.x, y: parallax.y }}
        transition={{ type: "spring", stiffness: 90, damping: 24 }}
        className="absolute -inset-6"
      >
        <img
          src="/art/scene-coastal-tokyo.png"
          alt="镰仓海街与云中蓝鲸"
          className="w-full h-full object-cover"
        />

        {/* Subtle cinematic vignette for crisp HUD contrast */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071525]/55 via-transparent to-[#071525]/25" />

        {/* 6 Interactive World Hotspots placed directly over painted scenery */}
        {COAST_HOTSPOTS.map((spot) => {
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
                onClick={(e) => handlePickHotspot(spot, e)}
                className="relative group flex items-center justify-center cursor-pointer focus:outline-none"
              >
                {/* Pulsing ring for undiscovered spots */}
                {!found && (
                  <span className="pointer-events-none hotspot-pulse absolute w-11 h-11 rounded-full border-2 border-white/90" />
                )}

                <motion.div
                  whileHover={{ scale: 1.18 }}
                  whileTap={{ scale: 0.9 }}
                  className={`w-10 h-10 rounded-full backdrop-blur-md border-2 flex items-center justify-center shadow-[0_6px_22px_rgba(0,0,0,0.35)] transition-colors ${
                    isOpen
                      ? "bg-[#2563EB] border-white text-white scale-115"
                      : found
                      ? "bg-white/90 border-[#2563EB] text-[#2563EB]"
                      : "bg-[#071525]/55 border-white text-white hover:bg-[#2563EB]"
                  }`}
                >
                  {found ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                </motion.div>

                {/* Hover / Discovered Japanese Tag */}
                <span
                  className={`pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full text-[11px] font-jp font-bold shadow-md transition-opacity ${
                    found || isOpen
                      ? "bg-white/92 text-[#071525] opacity-100"
                      : "bg-[#071525]/75 text-white opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {found ? `${spot.kana} · ${spot.zh}` : "点击探索"}
                </span>
              </button>
            </div>
          );
        })}
      </motion.div>

      {/* Top-Center Exploration Counter */}
      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <div className="px-4 py-1.5 rounded-full bg-[#071525]/58 backdrop-blur-md border border-white/20 text-xs font-bold text-white/95 shadow-lg">
          海街实景探索 · 已点亮 {discoveredCount} / {COAST_HOTSPOTS.length} 处风景
        </div>
      </div>

      {/* Pop-up Word Specimen Card when an object in the scenery is clicked */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed right-6 top-20 z-30 w-80 max-w-[calc(100vw-3rem)] p-5 rounded-3xl bg-white/94 backdrop-blur-xl text-[#0f172a] shadow-[0_24px_60px_rgba(7,21,37,0.4)] border border-white"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono-idx text-[10px] uppercase tracking-widest text-[#2563EB] font-semibold">
                  COASTAL DISCOVERY
                </div>
                <div className="font-jp text-3xl font-black text-[#0f172a] mt-1">
                  {selected.jp}
                  {selected.jp !== selected.kana && (
                    <span className="text-base font-bold text-[#2563EB] ml-2">
                      ({selected.kana})
                    </span>
                  )}
                </div>
                <div className="font-mono-idx text-xs text-slate-500 mt-0.5">
                  /{selected.romaji}/ · {selected.zh}
                </div>
              </div>

              <button
                type="button"
                onClick={() => speakJapanese(selected.kana, slowSpeech, soundEnabled)}
                className="w-11 h-11 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center shadow-md cursor-pointer transition shrink-0"
                title="再听一遍"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-3.5 text-xs leading-relaxed text-slate-600 bg-slate-100/90 p-3 rounded-2xl">
              {selected.note}
            </p>

            <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-emerald-600">
              <span>✓ 已自动收入拍立得图鉴</span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                关闭
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

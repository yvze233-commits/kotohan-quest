"use client";

import { motion } from "framer-motion";
import {
  Compass,
  Sparkles,
  Store,
  PenTool,
  Layers,
  Volume2,
  VolumeX,
  Turtle,
} from "lucide-react";
import { useKujiraStore, WorldMode } from "@/store/useKujiraStore";
import { playWaterDrop } from "@/lib/audio";

const NAV_ITEMS: { id: WorldMode; label: string; jp: string; Icon: typeof Compass }[] = [
  { id: "coast", label: "海街探索", jp: "うみ", Icon: Compass },
  { id: "bubbles", label: "气泡捕词", jp: "あわ", Icon: Sparkles },
  { id: "cafe", label: "海边小店", jp: "みせ", Icon: Store },
  { id: "brush", label: "音律画布", jp: "かな", Icon: PenTool },
  { id: "album", label: "拍立得集", jp: "ずかん", Icon: Layers },
];

export function FloatingWorldNav() {
  const {
    world,
    collected,
    soundEnabled,
    slowSpeech,
    setWorld,
    toggleSound,
    toggleSlowSpeech,
  } = useKujiraStore();

  return (
    <>
      {/* Top-Left Ultra-Minimal World Title Seal */}
      <div className="fixed top-5 left-5 z-30 pointer-events-auto">
        <div className="px-4 py-2 rounded-full bg-[#071525]/62 backdrop-blur-md border border-white/20 flex items-center gap-2.5 shadow-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8] shadow-[0_0_10px_#38BDF8]" />
          <span className="font-serif-jp font-bold text-sm tracking-widest text-white">
            鯨海のうた
          </span>
          <span className="hidden sm:inline font-mono-idx text-[10px] text-sky-200/75 tracking-widest">
            JAPANESE WORLD
          </span>
        </div>
      </div>

      {/* Top-Right Compact Audio & Collection Pill */}
      <div className="fixed top-5 right-5 z-30 flex items-center gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={() => {
            playWaterDrop(3, soundEnabled);
            setWorld("album");
          }}
          className="px-3.5 py-2 rounded-full bg-[#071525]/62 hover:bg-[#071525]/82 backdrop-blur-md border border-white/20 text-xs font-bold text-white inline-flex items-center gap-2 transition cursor-pointer shadow-lg"
        >
          <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
          <span>已收录 {collected.length} 词</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playWaterDrop(1, soundEnabled);
            toggleSlowSpeech();
          }}
          className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition cursor-pointer shadow-lg ${
            slowSpeech
              ? "bg-[#38BDF8] text-[#071525] border-sky-200"
              : "bg-[#071525]/62 text-white/85 border-white/20 hover:bg-[#071525]/85"
          }`}
          title={slowSpeech ? "当前：慢速清晰日语" : "点击开启慢速日语跟读"}
        >
          <Turtle className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={toggleSound}
          className="w-9 h-9 rounded-full bg-[#071525]/62 hover:bg-[#071525]/85 backdrop-blur-md border border-white/20 text-white/85 flex items-center justify-center transition cursor-pointer shadow-lg"
          title={soundEnabled ? "静音" : "开启声音"}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-50" />}
        </button>
      </div>

      {/* Bottom-Center React Bits Gooey/Pill Floating World Switcher */}
      <nav className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 pointer-events-auto max-w-[95vw]">
        <div className="p-1.5 rounded-full bg-[#071525]/72 backdrop-blur-xl border border-white/20 shadow-[0_18px_44px_rgba(0,0,0,0.45)] flex items-center gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item, idx) => {
            const active = world === item.id;
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playWaterDrop(idx, soundEnabled);
                  setWorld(item.id);
                }}
                className={`relative px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active ? "text-[#071525]" : "text-white/80 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="worldNavPill"
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-white shadow-[0_4px_16px_rgba(255,255,255,0.35)]"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4" />
                <span className="relative z-10">{item.label}</span>
                {item.id === "album" && collected.length > 0 && (
                  <span
                    className={`relative z-10 text-[10px] font-mono-idx px-1.5 py-0.5 rounded-full ${
                      active ? "bg-[#2563EB] text-white" : "bg-white/15 text-sky-200"
                    }`}
                  >
                    {collected.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import {
  Blocks,
  PenTool,
  Utensils,
  Zap,
  Store,
  Check,
  BookOpen,
  Play,
  Star,
} from "lucide-react";
import { GameMode, useQuestStore } from "@/store/useQuestStore";
import { playTap } from "@/lib/audio";
import { EyeTrackingMascot } from "@/components/EyeTrackingMascot";

interface PathNode {
  id: Exclude<GameMode, "hub">;
  stepNum: number;
  title: string;
  subtitle: string;
  badge: string;
  stampId: string;
  color: string;
  lipColor: string;
  softBg: string;
  offsetX: number; // S-curve horizontal offset in px
  recommendCity?: "tokyo" | "seoul";
  Icon: typeof Blocks;
}

const ADVENTURE_NODES: PathNode[] = [
  {
    id: "hangul-blocks",
    stepNum: 1,
    title: "韩文磁吸积木工坊",
    subtitle: "像拼乐高一样组装韩文方块字，秒懂拼读规律",
    badge: "🇰🇷 韩语破冰",
    stampId: "stamp-hangul-builder",
    color: "#FF7B3B",
    lipColor: "#D95214",
    softBg: "#FFF1E6",
    offsetX: 0,
    recommendCity: "seoul",
    Icon: Blocks,
  },
  {
    id: "kana-dojo",
    stepNum: 2,
    title: "日文五十音手写道场",
    subtitle: "发光笔顺轨迹 + 和纸毛笔描红 + 音形联想故事",
    badge: "🇯🇵 日语破冰",
    stampId: "stamp-kana-master",
    color: "#FF5D8F",
    lipColor: "#D6336C",
    softBg: "#FFEBF0",
    offsetX: -72,
    recommendCity: "tokyo",
    Icon: PenTool,
  },
  {
    id: "conveyor-rush",
    stepNum: 3,
    title: "双城回转美食传送带",
    subtitle: "听原生发音抓起寿司与首尔小食，连击进入 Fever",
    badge: "🎧 听音街机",
    stampId: "stamp-conveyor-chef",
    color: "#F5A623",
    lipColor: "#C97E0A",
    softBg: "#FFF7DF",
    offsetX: 68,
    Icon: Utensils,
  },
  {
    id: "cognate-match",
    stepNum: 4,
    title: "中日韩同源词连连看",
    subtitle: "开启中文母语者外挂！三语联动配对消除",
    badge: "⚡ 双语三消",
    stampId: "stamp-cognate-genius",
    color: "#1FB5A3",
    lipColor: "#138779",
    softBg: "#E3F8F5",
    offsetX: -62,
    Icon: Zap,
  },
  {
    id: "street-theatre",
    stepNum: 5,
    title: "街角小店情景小剧场",
    subtitle: "下北泽拉面屋 & 圣水洞咖啡馆沉浸实战点单",
    badge: "🍜 情景对话",
    stampId: "stamp-street-traveler",
    color: "#8B5CF6",
    lipColor: "#6738D4",
    softBg: "#F1EBFF",
    offsetX: 16,
    Icon: Store,
  },
];

export function WindingAdventureMap() {
  const { city, stamps, soundEnabled, setActiveGame, setCity, setPassportOpen, setMascot } =
    useQuestStore();

  const mapRef = useRef<HTMLDivElement | null>(null);
  const pathSvgRef = useRef<SVGPathElement | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Determine the next active recommended node
  const nextActiveIdx = ADVENTURE_NODES.findIndex((n) => !stamps.includes(n.stampId));
  const activeIdx = nextActiveIdx === -1 ? 0 : nextActiveIdx;

  // GSAP Entrance Choreography: draw curved road & pop 3D nodes elastically
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (pathSvgRef.current) {
        const len = pathSvgRef.current.getTotalLength();
        gsap.fromTo(
          pathSvgRef.current,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 1.15, ease: "power2.out" }
        );
      }

      gsap.fromTo(
        ".adventure-node-item",
        { scale: 0.4, opacity: 0, y: 24 },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: "back.out(1.7)",
        }
      );
    }, mapRef);

    return () => ctx.revert();
  }, [city]);

  const handleEnterNode = (node: PathNode) => {
    playTap(soundEnabled);
    if (node.recommendCity && node.recommendCity !== city) {
      setCity(node.recommendCity);
    }
    setActiveGame(node.id);
  };

  return (
    <div ref={mapRef} className="w-full max-w-2xl mx-auto space-y-8 pb-16">
      {/* Vibrant Unit Chapter Banner (Duolingo-inspired saturated 3D header) */}
      <motion.section
        key={city}
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        style={{
          background:
            "linear-gradient(135deg, var(--hero-grad-from) 0%, var(--hero-grad-to) 100%)",
          boxShadow: "0 6px 0 var(--brand-lip), 0 18px 34px -14px rgba(214,51,108,0.35)",
        }}
        className="rounded-3xl p-6 text-white relative overflow-hidden"
      >
        {/* Decorative subtle translucent circles */}
        <div className="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/15" />
        <div className="pointer-events-none absolute right-20 -bottom-12 w-28 h-28 rounded-full bg-white/10" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">
              <Star className="w-3.5 h-3.5 fill-amber-200 text-amber-200" />
              UNIT 1 · {city === "tokyo" ? "TOKYO SHIMOKITAZAWA" : "SEOUL SEONGSU-DONG"}
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              {city === "tokyo" ? "东京下北泽 · 樱花街角漫游" : "首尔圣水洞 · 暖橘咖啡奇遇"}
            </h1>
            <p className="text-xs md:text-sm font-bold text-white/90">
              沿着蜿蜒小路逐站打卡，集齐 5 枚朱红旅行印章解锁全部小店藏品！
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setPassportOpen(true);
            }}
            className="px-4 py-2.5 rounded-2xl bg-white/22 hover:bg-white/30 backdrop-blur-xs border border-white/35 text-xs font-black inline-flex items-center gap-2 transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            印章指南 ({stamps.length}/5)
          </button>
        </div>
      </motion.section>

      {/* Winding S-Curve Path Stage + Standing Mascot */}
      <div className="relative pt-6 pb-8">
        {/* Background Curved Road SVG */}
        <svg
          viewBox="0 0 400 760"
          className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 w-[360px] h-[740px] opacity-55"
          fill="none"
        >
          <path
            ref={pathSvgRef}
            d="M 200 55 C 190 130, 128 145, 128 215 C 128 285, 268 300, 268 370 C 268 440, 138 460, 138 525 C 138 590, 216 605, 216 680"
            stroke="var(--border-subtle)"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d="M 200 55 C 190 130, 128 145, 128 215 C 128 285, 268 300, 268 370 C 268 440, 138 460, 138 525 C 138 590, 216 605, 216 680"
            stroke="var(--brand)"
            strokeWidth="4"
            strokeDasharray="10 14"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />
        </svg>

        {/* Standing Eye-Tracking Mascot nested cleanly in the right bend whitespace */}
        <div className="hidden sm:block absolute -right-2 md:right-0 top-[210px] z-20">
          <EyeTrackingMascot compact />
        </div>

        {/* Mobile Mascot above path */}
        <div className="sm:hidden mb-6 flex justify-center">
          <EyeTrackingMascot compact />
        </div>

        {/* 5 Winding 3D Circular Nodes */}
        <div className="relative z-10 flex flex-col items-center gap-16">
          {ADVENTURE_NODES.map((node, idx) => {
            const completed = stamps.includes(node.stampId);
            const isCurrent = idx === activeIdx;
            const isHovered = hoveredId === node.id;
            const IconComp = node.Icon;

            return (
              <div
                key={node.id}
                style={{ transform: `translateX(${node.offsetX}px)` }}
                className="adventure-node-item relative flex items-center gap-4"
                onMouseEnter={() => {
                  setHoveredId(node.id);
                  setMascot("idle", `第 ${node.stepNum} 站「${node.title}」：${node.subtitle}`);
                }}
                onMouseLeave={() => setHoveredId(null)}
              >
                {/* Tight relative wrapper strictly around the 3D circular button */}
                <div className="relative shrink-0">
                  {/* Floating "START!" Bounce Tag centered directly above the 3D disk */}
                  {isCurrent && (
                    <motion.div
                      animate={{ y: [0, -7, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute -top-12 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap px-3.5 py-1.5 rounded-xl bg-white border-2 border-[var(--brand)] text-[var(--brand-lip)] font-black text-xs shadow-md flex items-center gap-1"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      点我出发！
                      <div className="w-2.5 h-2.5 bg-white border-r-2 border-b-2 border-[var(--brand)] rotate-45 absolute -bottom-[6px] left-1/2 -translate-x-1/2" />
                    </motion.div>
                  )}

                  {/* Pulsing Circular Aura Ring tightly hugging the 3D disk */}
                  {isCurrent && (
                    <motion.div
                      animate={{ scale: [1, 1.24, 1], opacity: [0.6, 0.12, 0.6] }}
                      transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
                      style={{ borderColor: node.color }}
                      className="pointer-events-none absolute -inset-2.5 rounded-full border-4"
                    />
                  )}

                  {/* 3D Raised Circular Level Button */}
                  <motion.button
                    type="button"
                    onClick={() => handleEnterNode(node)}
                    whileHover={{ scale: 1.09, y: -3 }}
                    whileTap={{ scale: 0.95, y: 5 }}
                    style={{
                      backgroundColor: completed ? "#2EC486" : node.color,
                      boxShadow: completed
                        ? "0 8px 0 #1C9664, 0 14px 24px -6px rgba(46,196,134,0.45)"
                        : `0 8px 0 ${node.lipColor}, 0 14px 24px -6px ${node.color}66`,
                    }}
                    className="path-node-disk w-24 h-24 flex flex-col items-center justify-center text-white"
                  >
                    {completed ? (
                      <Check className="w-10 h-10 stroke-[3.5]" />
                    ) : (
                      <IconComp className="w-9 h-9 stroke-[2.5]" />
                    )}
                    <span className="text-[10px] font-black tracking-wider opacity-90 mt-1">
                      STAGE 0{node.stepNum}
                    </span>
                  </motion.button>
                </div>

                {/* Sleek Floating Station Label Card beside the Node */}
                <motion.button
                  type="button"
                  onClick={() => handleEnterNode(node)}
                  animate={{ x: isHovered ? 6 : 0 }}
                  className={`hidden md:flex flex-col text-left px-4 py-3 rounded-2xl border-2 transition cursor-pointer w-52 ${
                    isHovered || isCurrent
                      ? "bg-white border-[var(--brand)]/40 shadow-[0_10px_24px_-10px_rgba(36,34,48,0.18)]"
                      : "bg-white/85 border-[var(--border-subtle)] hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ backgroundColor: node.softBg, color: node.lipColor }}
                      className="text-[10px] font-black px-2 py-0.5 rounded-full"
                    >
                      {node.badge}
                    </span>
                    {completed && (
                      <span className="text-[10px] font-black text-emerald-600">✓ 已集章</span>
                    )}
                  </div>
                  <div className="font-black text-sm mt-1 text-[var(--ink)]">{node.title}</div>
                  <div className="text-[11px] font-bold text-[var(--ink-muted)] mt-0.5 line-clamp-2">
                    {node.subtitle}
                  </div>
                </motion.button>

                {/* Compact Mobile Title below Node */}
                <div className="md:hidden absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-black text-[var(--ink)] bg-white/90 px-2.5 py-0.5 rounded-full shadow-xs">
                  {node.title}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

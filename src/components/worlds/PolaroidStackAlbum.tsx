"use client";

import { useMemo, useState } from "react";
import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { Volume2, RotateCw } from "lucide-react";
import { CollectedWord, useKujiraStore } from "@/store/useKujiraStore";
import { playCardFling, speakJapanese } from "@/lib/audio";

const STARTER_CARDS: CollectedWord[] = [
  {
    id: "starter-kujira",
    jp: "鯨",
    kana: "くじら",
    romaji: "kujira",
    zh: "鲸鱼",
    scene: "coast",
    note: "你的初始纪念拍立得！去海街和小店里探索，收集更多专属日语词卡吧～",
    discoveredAt: 1,
  },
  {
    id: "starter-umi",
    jp: "海",
    kana: "うみ",
    romaji: "umi",
    zh: "大海",
    scene: "coast",
    note: "左右拖拽甩出这张拍立得，就能切到下一张收藏词卡！",
    discoveredAt: 2,
  },
  {
    id: "starter-ramen",
    jp: "ラーメン",
    kana: "ラーメン",
    romaji: "raamen",
    zh: "拉面",
    scene: "cafe",
    note: "点击拍立得任意位置都能直接听标准日语发音！",
    discoveredAt: 3,
  },
];

function DraggablePolaroid({
  card,
  index,
  total,
  onFling,
  onSpeak,
}: {
  card: CollectedWord;
  index: number;
  total: number;
  onFling: () => void;
  onSpeak: () => void;
}) {
  const isTop = index === 0;
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-18, (index % 2 === 0 ? 1 : -1) * index * 2.5, 18]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 105 || Math.abs(info.velocity.x) > 420) {
      onFling();
    }
  };

  const photoSrc =
    card.scene === "cafe" ? "/art/scene-cafe-seoul.png" : "/art/scene-coastal-tokyo.png";

  return (
    <motion.div
      style={{
        x: isTop ? x : 0,
        rotate,
        zIndex: total - index,
      }}
      animate={{
        scale: 1 - index * 0.045,
        y: index * 10,
        opacity: index > 4 ? 0 : 1 - index * 0.14,
      }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      onDragEnd={isTop ? handleDragEnd : undefined}
      whileTap={isTop ? { cursor: "grabbing" } : undefined}
      onClick={isTop ? onSpeak : undefined}
      className={`absolute inset-0 p-4 pb-6 rounded-3xl bg-[#FBFBF9] text-[#0f172a] shadow-[0_24px_60px_rgba(0,0,0,0.5)] border border-white flex flex-col justify-between ${
        isTop ? "cursor-grab" : "pointer-events-none"
      }`}
    >
      {/* Polaroid Photo Window */}
      <div className="relative h-56 rounded-2xl overflow-hidden bg-slate-200">
        <img src={photoSrc} alt={card.jp} className="w-full h-full object-cover" draggable={false} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071525]/70 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
          <div>
            <div className="font-jp text-3xl font-black leading-none">{card.jp}</div>
            {card.jp !== card.kana && (
              <div className="font-jp text-xs text-sky-200 font-bold mt-1">{card.kana}</div>
            )}
          </div>
          <span className="w-9 h-9 rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center">
            <Volume2 className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Polaroid Handwritten Caption */}
      <div className="pt-4 px-1 space-y-1.5">
        <div className="flex items-baseline justify-between">
          <span className="font-serif-jp text-xl font-extrabold text-[#0f172a]">{card.zh}</span>
          <span className="font-mono-idx text-xs text-[#2563EB] font-semibold">
            /{card.romaji}/
          </span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">{card.note}</p>
      </div>
    </motion.div>
  );
}

export function PolaroidStackAlbum() {
  const { collected, soundEnabled, slowSpeech, setWhaleSpeech } = useKujiraStore();
  const baseDeck = useMemo(
    () => (collected.length > 0 ? collected : STARTER_CARDS),
    [collected]
  );

  const [offset, setOffset] = useState(0);

  const orderedDeck = useMemo(() => {
    const len = baseDeck.length;
    return baseDeck.map((_, i) => baseDeck[(i + offset) % len]);
  }, [baseDeck, offset]);

  const handleFling = () => {
    playCardFling(soundEnabled);
    setOffset((o) => o + 1);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#071525] flex flex-col items-center justify-center p-6 pb-24">
      <img
        src="/art/scene-coastal-tokyo.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-2xl opacity-28 scale-110"
      />

      <div className="relative z-10 text-center mb-6 space-y-1">
        <div className="font-mono-idx text-[11px] uppercase tracking-[0.2em] text-sky-300">
          DRAGGABLE POLAROID STACK · {collected.length > 0 ? `已收集 ${collected.length} 张` : "初始体验卡"}
        </div>
        <h2 className="font-serif-jp text-2xl sm:text-3xl font-extrabold text-white">
          左右甩动拍立得翻页 · 点击听发音
        </h2>
      </div>

      {/* React Bits Stack-style Draggable 3D Polaroid Deck */}
      <div className="relative z-10 w-80 sm:w-96 h-[400px] perspective-1200">
        {orderedDeck.slice(0, 5).map((card, i) => (
          <DraggablePolaroid
            key={`${card.id}-${offset + i}`}
            card={card}
            index={i}
            total={Math.min(orderedDeck.length, 5)}
            onFling={handleFling}
            onSpeak={() => {
              speakJapanese(card.kana, slowSpeech, soundEnabled);
              setWhaleSpeech(`${card.kana}（${card.zh}）`, card.note);
            }}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={handleFling}
        className="relative z-10 mt-8 px-5 py-2.5 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer transition"
      >
        <RotateCw className="w-3.5 h-3.5 text-sky-300" />
        切下一张拍立得
      </button>
    </div>
  );
}

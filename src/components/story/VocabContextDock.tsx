"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useTransform, type MotionValue, type PanInfo } from "motion/react";
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  GraduationCap,
  Layers,
  Sparkles,
  Volume2,
} from "lucide-react";
import type { GlossaryEntry } from "@/data/galgameGlossary";
import type { VocabPin } from "@/data/galgameTypes";
import { speakGalgameVocab } from "@/lib/audio";

export const REGISTER_STYLE: Record<GlossaryEntry["register"], string> = {
  动漫口语: "bg-[#2563eb]/90 text-white",
  日常礼貌: "bg-[#10b981]/90 text-white",
  商务敬语: "bg-[#7c3aed]/90 text-white",
  潜台词: "bg-[#f59e0b]/95 text-ink",
  文化实景: "bg-[#ec4899]/90 text-white",
};

const PITCH_NUM_MAP: Record<string, number> = {
  "⓪": 0,
  "①": 1,
  "②": 2,
  "③": 3,
  "④": 4,
  "⑤": 5,
  "⑥": 6,
};

/** 东京标准语声调起伏可视化微型折线（平版 0 / 头高 1 / 中高 / 尾高） */
export function PitchBadge({ pitch }: { pitch: string }) {
  if (!pitch || pitch === "—") return null;
  const num = PITCH_NUM_MAP[pitch];
  const pts =
    num === 0
      ? "2,11 10,3 20,3 30,3"
      : num === 1
      ? "2,3 10,11 20,11 30,11"
      : num === 2
      ? "2,11 10,3 20,11 30,11"
      : num === 3
      ? "2,11 10,3 20,3 30,11"
      : "2,11 10,3 22,3 30,11";

  return (
    <span
      title={`东京标准音调 ${pitch}`}
      className="inline-flex items-center gap-1 rounded bg-white/12 px-1.5 py-0.5 text-[10px] font-black leading-none text-sun"
    >
      <svg width="24" height="10" viewBox="0 0 32 14" className="overflow-visible">
        <polyline
          points={pts}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>{pitch}</span>
    </span>
  );
}

const GAP = 12;
const SPRING_OPTIONS = { type: "spring" as const, stiffness: 320, damping: 32 };

function CarouselSlide({
  item,
  index,
  cardWidth,
  trackOffset,
  x,
  slow,
  saved,
  onPin,
  onOpenDeep,
}: {
  item: GlossaryEntry;
  index: number;
  cardWidth: number;
  trackOffset: number;
  x: MotionValue<number>;
  slow: boolean;
  saved: boolean;
  onPin: (v: VocabPin) => void;
  onOpenDeep: () => void;
}) {
  const range = [-(index + 1) * trackOffset, -index * trackOffset, -(index - 1) * trackOffset];
  const rotateY = useTransform(x, range, [34, 0, -34], { clamp: false });
  const scale = useTransform(x, range, [0.95, 1, 0.95], { clamp: true });

  return (
    <motion.div
      style={{
        width: cardWidth,
        rotateY,
        scale,
        transformStyle: "preserve-3d",
      }}
      className="flex shrink-0 select-none flex-col justify-between gap-2 rounded-[16px] border border-white/15 bg-white/[0.07] p-3 text-white shadow-inner"
    >
      {/* 1. 词头区：JLPT / 语体 / 词性 / 东京音调折线 / 朗读收藏 */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1">
            <span className="rounded bg-sun px-1.5 py-0.5 text-[10px] font-black leading-none text-ink">{item.level}</span>
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none ${REGISTER_STYLE[item.register]}`}>
              {item.register}
            </span>
            <span className="truncate rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold leading-none text-white/80">
              {item.pos}
            </span>
            <PitchBadge pitch={item.pitch} />
          </div>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="jp text-[17px] font-black leading-tight text-white" lang="ja">
              {item.jp}
            </span>
            <span className="jp text-[11px] font-semibold text-[#93c5fd]" lang="ja">
              {item.kana}
            </span>
            {item.romaji && <span className="text-[10px] font-medium text-white/55">[{item.romaji}]</span>}
          </div>
          <div className="mt-0.5 text-xs font-extrabold text-sun">{item.zh}</div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => speakGalgameVocab(item.kana, slow)}
            title="离线 3.0 原声朗读词汇"
            className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-brand"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onPin({ jp: item.jp, kana: item.kana, zh: item.zh, note: item.usage })}
            title={saved ? "已收藏至生词本" : "收藏至生词本"}
            className={`grid h-7 w-7 cursor-pointer place-items-center rounded-full transition-colors ${
              saved ? "bg-ok/90 text-white" : "bg-white/12 text-white/85 hover:bg-white/25"
            }`}
          >
            {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. 完整自然伸展解析主体（0 滚动条！向上自然延展，一眼看完所有干货） */}
      <div className="space-y-1.5 text-[11px] leading-snug">
        {/* 结构拆解 */}
        <div className="rounded-xl border border-sun/25 bg-sun/[0.09] px-2.5 py-1.5">
          <div className="flex items-center gap-1 text-[10px] font-black text-sun">
            <Layers className="h-3 w-3 shrink-0" />
            <span>结构拆解</span>
          </div>
          <p className="mt-0.5 text-white/95">{item.structure}</p>
        </div>

        {/* 使用场景 & 专业语感 & 语体避坑 */}
        <div className="space-y-1 rounded-xl border border-white/12 bg-black/28 px-2.5 py-1.5">
          <div className="flex items-start gap-1.5">
            <Compass className="mt-0.5 h-3 w-3 shrink-0 text-[#7dd3fc]" />
            <p className="text-white/90">
              <span className="font-black text-[#7dd3fc]">场景：</span>
              {item.scene}
            </p>
          </div>
          <div className="flex items-start gap-1.5">
            <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-[#c4b5fd]" />
            <p className="text-white/85">
              <span className="font-black text-[#c4b5fd]">语感：</span>
              {item.usage}
            </p>
          </div>

          {(item.contrast.casual || item.contrast.polite || item.contrast.avoid) && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {item.contrast.casual && (
                <span className="rounded-md bg-[#2563eb]/25 px-1.5 py-0.5 text-[10px] text-[#bfdbfe] ring-1 ring-[#60a5fa]/30">
                  口语：{item.contrast.casual}
                </span>
              )}
              {item.contrast.polite && (
                <span className="rounded-md bg-[#7c3aed]/25 px-1.5 py-0.5 text-[10px] text-[#ddd6fe] ring-1 ring-[#a78bfa]/30">
                  礼貌：{item.contrast.polite}
                </span>
              )}
              {item.contrast.avoid && (
                <span className="inline-flex items-center gap-1 rounded-md bg-bad/25 px-1.5 py-0.5 text-[10px] font-bold text-[#fecaca] ring-1 ring-bad/40">
                  <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
                  {item.contrast.avoid}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3. 底栏：地道例句（日文 + 中文 + 离线朗读） + 深度精讲弹窗入口 */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => speakGalgameVocab(item.example.kana, slow)}
          className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-1.5 rounded-xl bg-white/[0.09] px-2.5 py-1.5 text-left transition-colors hover:bg-white/18"
        >
          <div className="min-w-0">
            <div className="jp truncate text-[11px] font-bold text-white" lang="ja">
              例：{item.example.jp}
            </div>
            <div className="truncate text-[10px] text-white/68">{item.example.zh}</div>
          </div>
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
        </button>

        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onOpenDeep}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl bg-brand/92 px-2.5 text-[11px] font-black text-white shadow transition-colors hover:bg-brand"
        >
          <GraduationCap className="h-3.5 w-3.5" /> 精讲
        </button>
      </div>
    </motion.div>
  );
}

/**
 * 左下角 React Bits 3D 拖拽 Carousel 词句深度精讲卡片
 * 贴底向上自然延展（严禁内部滚动条！），完整展示构词公式、声调折线、使用场景、语体对照与例句原声。
 */
export function VocabContextDock({
  entries,
  slow,
  savedVocab,
  onPin,
  onOpenDeep,
}: {
  entries: GlossaryEntry[];
  slow: boolean;
  savedVocab: VocabPin[];
  onPin: (v: VocabPin) => void;
  onOpenDeep: () => void;
}) {
  const [curIdx, setCurIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [cardWidth, setCardWidth] = useState(312);
  const x = useMotionValue(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 140) setCardWidth(w - 20);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const sig = entries.map((e) => e.jp).join("|");
  useEffect(() => {
    setCurIdx(0);
    x.set(0);
  }, [sig, x]);

  if (!entries.length) return null;
  const safeIdx = Math.min(curIdx, entries.length - 1);
  const trackOffset = cardWidth + GAP;
  const maxDrag = -Math.max(0, entries.length - 1) * trackOffset;

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const offset = info.offset.x;
    const velocity = info.velocity.x;
    if (offset < -32 || velocity < -260) {
      setCurIdx((i) => Math.min(entries.length - 1, i + 1));
    } else if (offset > 32 || velocity > 260) {
      setCurIdx((i) => Math.max(0, i - 1));
    }
  };

  return (
    <aside
      ref={containerRef}
      aria-label="当前内容词汇精讲与使用场景轮播"
      onClick={(e) => e.stopPropagation()}
      className="pointer-events-auto relative z-30 w-full"
    >
      <div className="overflow-hidden rounded-[22px] border border-white/25 bg-ink/78 text-white shadow-[0_16px_44px_rgba(0,0,0,0.48)] backdrop-blur-xl">
        {/* 顶栏 */}
        <div className="flex items-center justify-between gap-2 border-b border-white/15 bg-white/[0.06] px-3.5 py-2">
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-sun" />
            <span className="text-xs font-black tracking-wide text-white/95">当前词句精讲</span>
            <span className="rounded-full bg-white/12 px-2 py-0.5 text-[10px] font-bold text-[#7dd3fc]">
              左右滑看 · {safeIdx + 1}/{entries.length}
            </span>
          </div>

          {entries.length > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safeIdx === 0}
                onClick={() => setCurIdx((i) => Math.max(0, i - 1))}
                aria-label="上一词条"
                className="grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-white/10 text-white hover:bg-white/22 disabled:opacity-35"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={safeIdx >= entries.length - 1}
                onClick={() => setCurIdx((i) => Math.min(entries.length - 1, i + 1))}
                aria-label="下一词条"
                className="grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-white/10 text-white hover:bg-white/22 disabled:opacity-35"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* React Bits 3D 拖拽轮播轨道（items-stretch 自动随内容向上延展，永不出现滚动条） */}
        <div className="p-2.5">
          <div className="overflow-hidden" style={{ perspective: 1000 }}>
            <motion.div
              drag={entries.length > 1 ? "x" : false}
              dragConstraints={{ left: maxDrag, right: 0 }}
              dragElastic={0.12}
              style={{
                x,
                gap: `${GAP}px`,
                display: "flex",
                alignItems: "stretch",
                cursor: entries.length > 1 ? "grab" : "default",
              }}
              whileDrag={{ cursor: "grabbing" }}
              animate={{ x: -safeIdx * trackOffset }}
              transition={SPRING_OPTIONS}
              onDragEnd={handleDragEnd}
            >
              {entries.map((item, i) => (
                <CarouselSlide
                  key={`${item.jp}-${i}`}
                  item={item}
                  index={i}
                  cardWidth={cardWidth}
                  trackOffset={trackOffset}
                  x={x}
                  slow={slow}
                  saved={savedVocab.some((v) => v.jp === item.jp)}
                  onPin={onPin}
                  onOpenDeep={onOpenDeep}
                />
              ))}
            </motion.div>
          </div>

          {/* 弹性圆点指示器 */}
          {entries.length > 1 && (
            <div className="mt-2 flex items-center justify-center gap-1.5">
              {entries.map((item, i) => {
                const active = i === safeIdx;
                return (
                  <motion.button
                    key={`${item.jp}-dot-${i}`}
                    type="button"
                    aria-label={`切换到第 ${i + 1} 个词条：${item.jp}`}
                    onClick={() => setCurIdx(i)}
                    animate={{
                      width: active ? 20 : 6,
                      backgroundColor: active ? "#fbbf24" : "rgba(255,255,255,0.32)",
                    }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className="h-1.5 cursor-pointer rounded-full"
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

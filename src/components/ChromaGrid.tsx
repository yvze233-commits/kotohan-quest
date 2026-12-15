"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";

export interface ChromaGridItem {
  id: string;
  image?: string;
  title: string;
  subtitle?: string;
  meta?: string;
  badge?: string;
  badgeColor?: string;
  borderColor: string;
  gradient: string;
  /** 是否永久点亮（例如：已掌握的词卡、当前选中的阶段） */
  lit?: boolean;
  /** 选中高亮 */
  active?: boolean;
  /** 可选：卡片底部自定义小块（如音频按钮 / 副标） */
  footer?: ReactNode;
}

export interface ChromaGridProps {
  items: ChromaGridItem[];
  columnsClassName?: string;
  cardHeightClassName?: string;
  radius?: number;
  /** true = 平时低饱和灰阶、鼠标聚光灯扫过显彩；false = 全彩仅点亮边框光晕 */
  spotlightGrayscale?: boolean;
  onItemClick?: (item: ChromaGridItem) => void;
}

/**
 * React Bits — Chroma Grid（聚光灯色彩点亮 + 主题渐变霓虹边框网格）
 * 适配海街浅色视觉体系：平时克制微柔灰阶，鼠标移入时聚光灯扫过卡片立即恢复全彩并点亮主题色边框光晕。
 * 移动端无 hover 时保持清晰彩色显示。
 */
export default function ChromaGrid({
  items,
  columnsClassName = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  cardHeightClassName = "h-56",
  radius = 300,
  spotlightGrayscale = true,
  onItemClick,
}: ChromaGridProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number; inside: boolean }>({
    x: 0,
    y: 0,
    inside: false,
  });

  const handleGridMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPointer({ x: e.clientX - rect.left, y: e.clientY - rect.top, inside: true });
  };

  const handleGridLeave = () => {
    setPointer((p) => ({ ...p, inside: false }));
  };

  const handleCardMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={rootRef}
      onMouseMove={handleGridMove}
      onMouseLeave={handleGridLeave}
      className="relative"
    >
      <div className={`grid gap-4 ${columnsClassName}`}>
        {items.map((item) => {
          const alwaysColor = !spotlightGrayscale || item.lit || item.active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onItemClick?.(item)}
              onMouseMove={handleCardMove}
              style={{
                borderColor: item.active ? item.borderColor : undefined,
                backgroundImage: item.gradient,
              }}
              className={`chroma-card group relative flex flex-col overflow-hidden rounded-[22px] border text-left transition-all duration-300 ${
                onItemClick ? "cursor-pointer" : ""
              } ${
                item.active
                  ? "scale-[1.01] border-sun/80 bg-[#0d1936]/95 shadow-[0_18px_46px_rgba(0,0,0,0.55)]"
                  : "border-white/18 bg-[#0c1733]/92 shadow-[0_12px_32px_rgba(0,0,0,0.42)] hover:-translate-y-0.5 hover:border-white/40 hover:shadow-[0_18px_44px_rgba(0,0,0,0.55)]"
              }`}
            >
              {/* 卡片内局部跟随聚光灯高光 */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background: `radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), ${item.borderColor}33, transparent 70%)`,
                }}
              />
              {/* 悬停彩色霓虹边框描边 */}
              <div
                aria-hidden
                className={`pointer-events-none absolute inset-0 z-20 rounded-[20px] transition-opacity duration-300 ${
                  item.active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
                style={{
                  boxShadow: `inset 0 0 0 2px ${item.borderColor}, 0 0 22px -6px ${item.borderColor}88`,
                }}
              />

              {/* 剧照/插画区 */}
              <div className={`relative w-full overflow-hidden bg-ink ${cardHeightClassName}`}>
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    draggable={false}
                    className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${
                      alwaysColor
                        ? "grayscale-0"
                        : "md:grayscale-[0.72] md:saturate-[0.65] md:group-hover:grayscale-0 md:group-hover:saturate-100"
                    }`}
                  />
                ) : (
                  <div className="h-full w-full" style={{ background: item.gradient }} />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-ink/10" />

                {/* 顶角徽章 */}
                <div className="absolute inset-x-2.5 top-2.5 z-10 flex items-center justify-between gap-1.5 sm:inset-x-3 sm:top-3">
                  {item.badge ? (
                    <span
                      className="truncate whitespace-nowrap rounded-full border border-white/25 bg-ink/80 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-sm backdrop-blur-md sm:px-2.5 sm:text-[11px]"
                    >
                      {item.badge}
                    </span>
                  ) : (
                    <span />
                  )}
                  {item.meta && (
                    <span
                      className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black text-white shadow-sm backdrop-blur-sm sm:px-2.5"
                      style={{ backgroundColor: item.borderColor }}
                    >
                      {item.meta}
                    </span>
                  )}
                </div>

                {/* 底部文字 */}
                <div className="absolute inset-x-3.5 bottom-3 z-10 text-white">
                  <div className="jp truncate text-base font-black leading-snug [text-shadow:0_2px_10px_rgba(15,27,61,.65)] sm:text-[17px]">
                    {item.title}
                  </div>
                  {item.subtitle && (
                    <div className="mt-0.5 truncate text-xs font-medium text-white/85">{item.subtitle}</div>
                  )}
                </div>
              </div>

              {item.footer && (
                <div className="relative z-10 border-t border-white/10 bg-[#0b1631]/94 p-3 text-white">
                  {item.footer}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* 全局柔性聚光灯反差罩（仅桌面端 pointer 移入网格时追踪，让焦点卡片周围更有电影剧场层次感） */}
      {spotlightGrayscale && (
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 z-30 hidden rounded-[24px] transition-opacity duration-300 md:block ${
            pointer.inside ? "opacity-100" : "opacity-0"
          }`}
          style={{
            backdropFilter: "saturate(0.78)",
            WebkitBackdropFilter: "saturate(0.78)",
            maskImage: `radial-gradient(${radius}px circle at ${pointer.x}px ${pointer.y}px, transparent 0%, transparent 48%, rgba(0,0,0,0.85) 100%)`,
            WebkitMaskImage: `radial-gradient(${radius}px circle at ${pointer.x}px ${pointer.y}px, transparent 0%, transparent 48%, rgba(0,0,0,0.85) 100%)`,
          }}
        />
      )}
    </div>
  );
}

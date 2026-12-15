"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";

export interface AccordionGalleryItem {
  id: string;
  image: string;
  /** 卷号（如 "01"） */
  indexLabel: string;
  /** 折叠态极简短标（如 "五十音"） */
  shortTitle: string;
  /** 展开态日文副标（如 "あいうえお"） */
  jpSub: string;
  /** 展开态中文标题 */
  title: string;
  /** 一句话学习里程碑说明 */
  description: string;
  /** 当前阶段已完成/总课数 */
  done: number;
  total: number;
  /** 主题强调色 */
  accent: string;
  /** 可选：展开态右下角直达下一课按钮 */
  cta?: {
    href: string;
    label: string;
    onClick?: () => void;
  };
}

interface AccordionGalleryProps {
  items: AccordionGalleryItem[];
  activeId: string;
  onSelect: (id: string) => void;
  /** 展开态相对折叠态的拉伸比例（默认 4.2） */
  expandRatio?: number;
  /** 画廊高度类名 */
  heightClassName?: string;
}

/**
 * React Bits 风格 GSAP 横向手风琴画廊（点击切换展开，悬停仅微幅提亮与轻浮预览）：
 * - 使用 GSAP 驱动 flexGrow、图片视差位移与色彩恢复，手感平滑无硬跳
 * - 折叠态保持克制的日式画卷留白，展开态展现电影海报级排版与当前卷进度
 */
export function AccordionGallery({
  items,
  activeId,
  onSelect,
  expandRatio = 4.2,
  heightClassName = "h-[196px] sm:h-[224px]",
}: AccordionGalleryProps) {
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const expandedRefs = useRef<(HTMLDivElement | null)[]>([]);
  const collapsedRefs = useRef<(HTMLDivElement | null)[]>([]);
  const initializedRef = useRef(false);

  const activeIndex = Math.max(
    0,
    items.findIndex((it) => it.id === activeId)
  );

  useEffect(() => {
    const dur = initializedRef.current ? 0.62 : 0;
    const ease = "power3.out";

    items.forEach((_, i) => {
      const panel = panelRefs.current[i];
      const img = imgRefs.current[i];
      const expanded = expandedRefs.current[i];
      const collapsed = collapsedRefs.current[i];
      const isActive = i === activeIndex;

      if (panel) {
        gsap.to(panel, {
          flexGrow: isActive ? expandRatio : 1,
          duration: dur,
          ease,
          overwrite: "auto",
        });
      }

      if (img) {
        const driftX = isActive ? 0 : i < activeIndex ? -4.5 : 4.5;
        gsap.to(img, {
          scale: isActive ? 1.03 : 1.14,
          xPercent: driftX,
          filter: isActive
            ? "grayscale(0%) brightness(0.92) saturate(1.12)"
            : "grayscale(58%) brightness(0.56) saturate(0.82)",
          duration: dur ? 0.72 : 0,
          ease,
          overwrite: "auto",
        });
      }

      if (expanded) {
        if (isActive) {
          gsap.to(expanded, {
            autoAlpha: 1,
            y: 0,
            duration: dur ? 0.42 : 0,
            delay: dur ? 0.14 : 0,
            ease: "power2.out",
            overwrite: "auto",
          });
        } else {
          gsap.to(expanded, {
            autoAlpha: 0,
            y: 10,
            duration: dur ? 0.16 : 0,
            ease: "power2.in",
            overwrite: "auto",
          });
        }
      }

      if (collapsed) {
        gsap.to(collapsed, {
          autoAlpha: isActive ? 0 : 1,
          duration: dur ? (isActive ? 0.14 : 0.34) : 0,
          delay: dur && !isActive ? 0.16 : 0,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    });

    initializedRef.current = true;
  }, [activeIndex, expandRatio, items]);

  const handleHover = (i: number, entering: boolean) => {
    if (i === activeIndex) return;
    const img = imgRefs.current[i];
    if (!img) return;
    gsap.to(img, {
      filter: entering
        ? "grayscale(18%) brightness(0.78) saturate(1.02)"
        : "grayscale(58%) brightness(0.56) saturate(0.82)",
      scale: entering ? 1.1 : 1.14,
      duration: 0.35,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  return (
    <div
      role="tablist"
      aria-label="学习阶段画廊"
      className={`flex w-full gap-2 sm:gap-2.5 ${heightClassName}`}
    >
      {items.map((item, i) => {
        const isActive = i === activeIndex;
        const pct = item.total > 0 ? Math.round((item.done / item.total) * 100) : 0;

        return (
          <div
            key={item.id}
            ref={(el) => {
              panelRefs.current[i] = el;
            }}
            role="tab"
            tabIndex={0}
            aria-selected={isActive}
            onClick={() => onSelect(item.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(item.id);
              }
            }}
            onMouseEnter={() => handleHover(i, true)}
            onMouseLeave={() => handleHover(i, false)}
            style={{
              flexBasis: 0,
              minWidth: isActive ? "190px" : "48px",
            }}
            className={`group relative h-full cursor-pointer overflow-hidden rounded-[20px] border transition-colors duration-300 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-sun ${
              isActive
                ? "border-white/35 shadow-[0_18px_46px_rgba(0,0,0,0.5)]"
                : "border-white/12 hover:border-white/28"
            }`}
          >
            {/* 全幅动漫场景底图 */}
            <img
              ref={(el) => {
                imgRefs.current[i] = el;
              }}
              src={item.image}
              alt={item.title}
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-transform"
            />

            {/* 电影级柔和暗角遮罩 */}
            <div
              className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                isActive
                  ? "bg-gradient-to-t from-[#060d1f]/95 via-[#060d1f]/38 to-[#060d1f]/15"
                  : "bg-gradient-to-t from-[#060d1f]/92 via-[#060d1f]/25 to-[#060d1f]/35"
              }`}
            />

            {/* 顶部微妙主题光丝（仅展开卷） */}
            <div
              className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-opacity duration-500 ${
                isActive ? "opacity-90" : "opacity-0"
              }`}
              style={{
                background: `linear-gradient(90deg, transparent, ${item.accent}, transparent)`,
              }}
            />

            {/* 折叠态：极简画卷书脊（编号 + 短名 + 底部微细进度条） */}
            <div
              ref={(el) => {
                collapsedRefs.current[i] = el;
              }}
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-1.5 py-3.5"
            >
              <span className="font-mono text-[11px] font-semibold tracking-widest text-white/65 transition-colors group-hover:text-white">
                {item.indexLabel}
              </span>

              <div className="flex flex-col items-center gap-2">
                <span
                  className="text-xs font-bold tracking-[0.18em] text-white/90 transition-transform duration-300 group-hover:-translate-y-0.5 [writing-mode:vertical-rl]"
                >
                  {item.shortTitle}
                </span>
                <span className="h-1 w-5 overflow-hidden rounded-full bg-white/15">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${pct}%`, backgroundColor: item.accent }}
                  />
                </span>
              </div>
            </div>

            {/* 展开态：杂志海报级内容层 */}
            <div
              ref={(el) => {
                expandedRefs.current[i] = el;
              }}
              className={`absolute inset-0 flex flex-col justify-between p-4 sm:p-5 ${
                isActive ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              {/* 左上卷号 & 日文副标 */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-white/75">
                    VOL.{item.indexLabel}
                  </span>
                  <span className="h-3 w-px bg-white/25" />
                  <span className="jp text-xs font-medium tracking-wider text-white/85" lang="ja">
                    {item.jpSub}
                  </span>
                </div>
                <span className="font-mono text-[11px] font-semibold tabular-nums text-white/80">
                  {item.done} / {item.total} 课
                </span>
              </div>

              {/* 底部标题 + 简介 + 直达按钮 */}
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-0 max-w-md flex-1">
                  <h3 className="text-lg font-black tracking-tight text-white [text-shadow:0_2px_14px_rgba(0,0,0,0.65)] sm:text-[22px]">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/78">
                    {item.description}
                  </p>
                  {/* 极细进度轨道 */}
                  <div className="mt-2.5 flex items-center gap-2.5">
                    <div className="h-[3px] w-28 overflow-hidden rounded-full bg-white/18">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: item.accent }}
                      />
                    </div>
                    <span className="font-mono text-[10px] font-semibold text-white/60">
                      {pct === 100 ? "本卷已通关" : `${pct}%`}
                    </span>
                  </div>
                </div>

                {item.cta && (
                  <Link
                    href={item.cta.href}
                    onClick={(e) => {
                      e.stopPropagation();
                      item.cta?.onClick?.();
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3.5 py-2 text-xs font-black text-[#0b132b] shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-all hover:-translate-y-0.5 hover:bg-sun"
                  >
                    <span>{item.cta.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

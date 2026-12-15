"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, Check, Play } from "lucide-react";
import { GAL_EPISODES, type GalEpisode } from "@/data/galgameData";
import { locEpisodeTitle, locLessonTitle } from "@/data/enContent";
import type { Lesson } from "@/data/course";
import { useI18n } from "@/lib/i18n";

export interface P5CommandMenuProps {
  nextEp: GalEpisode;
  doneEpCount: number;
  completedEpisodes: Record<string, unknown>;
  nextLesson: Lesson;
  doneLessonCount: number;
  totalLessonCount: number;
  dueCount: number;
  unlockedCgCount: number;
  savedVocabCount: number;
  onOpenCourseModal: () => void;
}

interface CommandItemConfig {
  id: string;
  en: string;
  jp: string;
  zh: string;
  sub: string;
  badge: string;
  /** 悬停高光斩带色 */
  slashBg: string;
  slashText: string;
  tiltDeg: number;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  hero?: boolean;
  cover?: string;
  quickLink?: { href: string; label: string };
}

/**
 * Persona 5 / P3R 风格右侧主指令菜单：
 * - 彻底告别暗色圆角毛玻璃卡片堆叠
 * - 采用斜切漫画背板 + 错落微倾角的 5 大高冲击力游戏指令 + GSAP 弹性斩击悬停反馈
 * - 底部附带胶片票根式 8 话直达切条，悬停即时预览该话剧名
 */
export function P5CommandMenu({
  nextEp,
  doneEpCount,
  completedEpisodes,
  nextLesson,
  doneLessonCount,
  totalLessonCount,
  dueCount,
  unlockedCgCount,
  savedVocabCount,
  onOpenCourseModal,
}: P5CommandMenuProps) {
  const rootRef = useRef<HTMLElement>(null);
  const slashRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hoveredCmd, setHoveredCmd] = useState<string | null>(null);
  const [hoveredEp, setHoveredEp] = useState<GalEpisode | null>(null);
  const { locale, pick } = useI18n();

  // 首次进场：P5 招牌交错猛切入场动效
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".p5-cmd-entrance",
        { x: 110, opacity: 0, skewX: -14 },
        {
          x: 0,
          opacity: 1,
          skewX: 0,
          duration: 0.52,
          stagger: 0.06,
          ease: "back.out(1.35)",
          clearProps: "transform",
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const commands: CommandItemConfig[] = [
    {
      id: "story",
      en: "STORY",
      jp: pick("物語劇場", "ストーリー"),
      zh: doneEpCount === 0 ? pick("开启海街物语", "Start Story Mode") : pick(`继续第 ${nextEp.no} 话`, `Continue Ep.${nextEp.no}`),
      sub: `EP.0${nextEp.no} · ${locEpisodeTitle(nextEp.id, nextEp.title, locale)}`,
      badge: `${nextEp.level} · ${doneEpCount}/${GAL_EPISODES.length}`,
      slashBg: "#ff2e5b",
      slashText: "#ffffff",
      tiltDeg: -2.2,
      href: `/story/${nextEp.id}`,
      hero: true,
      cover: nextEp.cover,
    },
    {
      id: "course",
      en: "SYLLABUS",
      jp: pick("精講路線", "カリキュラム"),
      zh: pick("系统精讲路线", "Japanese Syllabus"),
      sub: `${pick("下一课：", "Next: ")}${locLessonTitle(nextLesson.id, nextLesson.title, locale)}`,
      badge: pick(`${doneLessonCount}/${totalLessonCount} 课`, `${doneLessonCount}/${totalLessonCount}`),
      slashBg: "#00d4ff",
      slashText: "#050a18",
      tiltDeg: 1.3,
      onClick: onOpenCourseModal,
      quickLink: { href: `/lesson/${nextLesson.id}`, label: pick("直接上课", "Start") },
    },
    {
      id: "vocab",
      en: "BUZZWORDS",
      jp: pick("常用高頻詞", "デイリー語彙"),
      zh: pick("高频常用词场", "Daily Buzzwords"),
      sub: pick("16 大生活动漫场景 · 512 词 × 3 轨原声", "16 Real-Life Scenes · 512 Words × 3 Voices"),
      badge: pick("512 词", "512 WORDS"),
      slashBg: "#10b981",
      slashText: "#050a18",
      tiltDeg: -1.1,
      href: "/vocab",
    },
    {
      id: "exam",
      en: "JLPT DOJO",
      jp: pick("真題精講道場", "JLPT 過去問"),
      zh: pick("JLPT 真题精讲", "JLPT Exam Dojo"),
      sub: pick("N5–N3 含★排序 · 证据阅读 · 双人听力", "N5–N3 · ★ Sorting · Voiced Listening"),
      badge: "N5–N3",
      slashBg: "#f59e0b",
      slashText: "#050a18",
      tiltDeg: 1.1,
      href: "/exam",
    },
    {
      id: "review",
      en: "TRAINING",
      jp: pick("記憶特訓", "トレーニング"),
      zh: pick("记忆翻卡特训", "SRS Flashcard Training"),
      sub: pick("SRS 遗忘曲线 · 3 场景音声", "Spaced repetition · 3-scene audio"),
      badge: dueCount > 0 ? `${dueCount} DUE!` : "ALL CLEAR",
      slashBg: "#ffe135",
      slashText: "#050a18",
      tiltDeg: -1.5,
      href: "/review",
    },
    {
      id: "library",
      en: "CODEX",
      jp: pick("詞句図鑑", "ライブラリー"),
      zh: pick("词句资料图鉴", "Japanese Codex"),
      sub: pick("104 假名 · 367 词 · 95 语法 · 变形工坊", "104 Kana · 367 Words · 95 Grammar"),
      badge: pick("367 词", "367 WORDS"),
      slashBg: "#ffffff",
      slashText: "#050a18",
      tiltDeg: 0.9,
      href: "/library",
    },
    {
      id: "gallery",
      en: "MUSIC & ANIME",
      jp: pick("音漫歌詞解析", "アニソン解析"),
      zh: pick("音漫歌词与经典镜头", "Anime Lyrics & Scenes"),
      sub: pick("原版 MV 逐拍跟唱 · 假名/罗马音/谐音拆解", "Original MV · Beat-by-beat lyrics & scenes"),
      badge: pick("♪ 原版 MV", "♪ ORIGINAL MV"),
      slashBg: "#f4835b",
      slashText: "#ffffff",
      tiltDeg: -1.6,
      href: "/story",
    },
    {
      id: "live-booking",
      en: "LIVE CLASS",
      jp: pick("名師ライブ予約", "ライブ講座"),
      zh: pick("名师线上直播预约", "Live Masterclass Booking"),
      sub: pick("名师实时带读 · 直播答疑 · 预约专属席位", "Live Teacher Coaching · Interactive Q&A"),
      badge: pick("● 预约直播", "● LIVE"),
      slashBg: "#ff2e5b",
      slashText: "#ffffff",
      tiltDeg: 1.0,
      href: "https://work.weixin.qq.com/ca/cawcde09fe749f6e94",
      external: true,
    },
  ];

  const handleEnter = (idx: number, id: string) => {
    setHoveredCmd(id);
    const row = rowRefs.current[idx];
    const slash = slashRefs.current[idx];
    if (row) {
      gsap.to(row, {
        x: -14,
        scale: 1.035,
        duration: 0.24,
        ease: "back.out(2.2)",
        overwrite: "auto",
      });
    }
    if (slash) {
      gsap.fromTo(
        slash,
        { scaleX: 0.08, xPercent: 18, opacity: 0.5 },
        { scaleX: 1, xPercent: 0, opacity: 1, duration: 0.26, ease: "expo.out", overwrite: "auto" }
      );
    }
  };

  const handleLeave = (idx: number) => {
    setHoveredCmd(null);
    const row = rowRefs.current[idx];
    const slash = slashRefs.current[idx];
    if (row) {
      gsap.to(row, {
        x: 0,
        scale: 1,
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
    if (slash) {
      gsap.to(slash, {
        scaleX: 0,
        opacity: 0,
        duration: 0.2,
        ease: "power2.in",
        overwrite: "auto",
      });
    }
  };

  const previewEp = hoveredEp ?? nextEp;

  return (
    <aside
      ref={rootRef}
      className="relative flex w-full shrink-0 flex-col justify-between py-1 md:w-[390px] xl:w-[450px] 2xl:w-[clamp(470px,28vw,660px)] 2xl:py-4"
    >
      {/* 背景斜切漫画网点大楔形（营造 P5 右侧舞台张力，大屏无缝贴合右边缘） */}
      <div
        aria-hidden
        className="p5-rail-wedge p5-halftone pointer-events-none absolute -inset-y-6 -right-6 left-2 hidden border-l-[3px] border-[#00d4ff]/55 bg-[#060d1f]/78 md:block 2xl:-right-10"
      />
      {/* 细长斜切强调装饰条 */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-8 -top-8 left-7 hidden w-[2px] -skew-x-[9deg] bg-gradient-to-b from-[#ff2e5b] via-[#ffe135]/70 to-[#00d4ff] opacity-75 md:block"
      />

      {/* 顶部小标：COMMAND // 选择行动 */}
      <div className="p5-cmd-entrance relative z-10 mb-2 flex items-center justify-between pl-5 pr-1 pt-1">
        <div className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3 rotate-45 bg-[#ffe135] shadow-[2px_2px_0_#ff2e5b]" />
          <span className="font-mono text-[11px] font-black italic tracking-[0.26em] text-white/90">
            {pick("COMMAND // 行动指令", "COMMAND // SELECT")}
          </span>
        </div>
        <span className="-skew-x-12 border border-white/35 bg-[#060d1f] px-2 py-0.5 font-mono text-[10px] font-black text-[#00d4ff]">
          N5 → N3+
        </span>
      </div>

      {/* 核心 8 大 Persona 5 斜切主指令列表（紧凑自适应 1440×900 & 2560×1440 零溢出） */}
      <nav aria-label="游戏大厅主指令" className="relative z-10 flex flex-1 flex-col justify-center gap-1 pl-2 pr-1 2xl:gap-2.5">
        {commands.map((cmd, idx) => {
          const isHover = hoveredCmd === cmd.id;
          const isLive = cmd.id === "live-booking";
          const inner = (
            <div
              ref={(el) => {
                rowRefs.current[idx] = el;
              }}
              onMouseEnter={() => handleEnter(idx, cmd.id)}
              onMouseLeave={() => handleLeave(idx)}
              style={{ transform: `rotate(${cmd.tiltDeg}deg)` }}
              className={`group relative overflow-visible will-change-transform ${
                cmd.hero ? "my-0.5" : ""
              } ${isLive ? "animate-live-aura" : ""}`}
            >
              {/* 直播预约专属：外部闪烁星芒粒子 */}
              {isLive && (
                <>
                  <span
                    aria-hidden
                    className="animate-live-sparkle pointer-events-none absolute -left-1.5 -top-2 z-30 text-sm font-black text-[#ffe135] drop-shadow-[0_0_8px_#ffe135]"
                  >
                    ✦
                  </span>
                  <span
                    aria-hidden
                    style={{ animationDelay: "0.55s" }}
                    className="animate-live-sparkle pointer-events-none absolute -right-1.5 -top-1.5 z-30 text-xs font-black text-white drop-shadow-[0_0_8px_#ff2e5b]"
                  >
                    ✦
                  </span>
                  <span
                    aria-hidden
                    style={{ animationDelay: "1.05s" }}
                    className="animate-live-sparkle pointer-events-none absolute -bottom-1.5 left-[42%] z-30 text-[11px] font-black text-[#ffe135] drop-shadow-[0_0_6px_#ffe135]"
                  >
                    ✦
                  </span>
                  <span
                    aria-hidden
                    style={{ animationDelay: "0.3s" }}
                    className="animate-live-sparkle pointer-events-none absolute -bottom-2 right-6 z-30 text-sm font-black text-[#ff85c0] drop-shadow-[0_0_8px_#ff2e5b]"
                  >
                    ✧
                  </span>
                </>
              )}

              {/* 底层硬边漫画投影块 */}
              <div
                aria-hidden
                className={`p5-cut-card pointer-events-none absolute inset-0 translate-x-[5px] translate-y-[5px] ${
                  isLive ? "bg-[#ffe135]" : "bg-[#050a18]"
                }`}
              />

              {/* 主体斜切指令框 */}
              <div
                className={`p5-cut-card relative overflow-hidden border-2 transition-colors duration-150 ${
                  cmd.hero
                    ? "border-[#ffe135] bg-[#0b1530] px-4 py-2 2xl:px-6 2xl:py-3.5"
                    : isLive
                    ? "live-booking-bg border-[#ffe135] px-4 py-1.5 2xl:px-5 2xl:py-2.5"
                    : "border-white/85 bg-[#091229]/95 px-4 py-1 2xl:px-5 2xl:py-2.5"
                }`}
              >
                {/* 直播预约专属：炫彩斜扫镜面流光带 */}
                {isLive && (
                  <>
                    <div
                      aria-hidden
                      className="animate-live-sheen pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-transparent via-[#ffe135]/55 to-transparent"
                    />
                    <div
                      aria-hidden
                      style={{ animationDelay: "0.18s" }}
                      className="animate-live-sheen pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                    />
                  </>
                )}
                {/* 剧场主推项自带微透明剧照背景 */}
                {cmd.cover && (
                  <>
                    <img
                      src={cmd.cover}
                      alt=""
                      draggable={false}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-500 group-hover:scale-110 group-hover:opacity-45"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060d1f]/92 via-[#060d1f]/75 to-[#060d1f]/35" />
                  </>
                )}

                {/* GSAP 悬停爆裂高光斩带 */}
                <div
                  ref={(el) => {
                    slashRefs.current[idx] = el;
                  }}
                  style={{ backgroundColor: cmd.slashBg, transformOrigin: "right center" }}
                  className="p5-halftone-dark pointer-events-none absolute inset-0 scale-x-0 opacity-0"
                />

                {/* 文本与交互内容 */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    {/* 英文大斜体 + 日文汉字装饰标 */}
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span
                        style={{ color: isHover ? cmd.slashText : cmd.hero ? "#ffe135" : "#00d4ff" }}
                        className="font-mono text-[10px] font-black italic tracking-[0.22em] transition-colors"
                      >
                        {cmd.en}
                      </span>
                      <span
                        style={{ color: isHover ? cmd.slashText : "rgba(255,255,255,0.45)" }}
                        className="jp text-[10px] font-bold tracking-widest transition-colors"
                        lang="ja"
                      >
                        {cmd.jp}
                      </span>
                    </div>

                    {/* 主标题 */}
                    <div className="mt-0.5 flex items-center gap-2">
                      {cmd.hero && (
                        <Play
                          style={{ color: isHover ? cmd.slashText : "#ffe135" }}
                          className="h-4 w-4 shrink-0 fill-current transition-transform group-hover:scale-110"
                        />
                      )}
                      <span
                        style={{ color: isHover ? cmd.slashText : "#ffffff" }}
                        className={`truncate font-black tracking-tight transition-colors ${
                          cmd.hero ? "text-base sm:text-[19px] 2xl:text-2xl" : "text-sm sm:text-[15px] 2xl:text-lg"
                        }`}
                      >
                        {cmd.zh}
                      </span>
                    </div>

                    {/* 副说明 */}
                    <div
                      style={{ color: isHover ? cmd.slashText : "rgba(255,255,255,0.72)" }}
                      className="mt-0.5 truncate text-[11px] font-bold opacity-90 transition-colors"
                    >
                      {cmd.sub}
                    </div>
                  </div>

                  {/* 右侧漫画角标 + 快捷按钮 */}
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span
                      className={`-skew-x-12 px-2 py-0.5 font-mono text-[10px] font-black tracking-wide shadow-[2px_2px_0_#050a18] ${
                        isHover
                          ? "bg-[#050a18] text-white"
                          : isLive
                          ? "bg-[#ffe135] text-[#050a18]"
                          : cmd.id === "review" && dueCount > 0
                          ? "bg-[#ffe135] text-[#050a18]"
                          : cmd.hero
                          ? "bg-[#ff2e5b] text-white"
                          : "bg-white text-[#050a18]"
                      }`}
                    >
                      <span className="inline-flex skew-x-12 items-center gap-1.5">
                        {isLive && (
                          <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff2e5b] opacity-90" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ff2e5b]" />
                          </span>
                        )}
                        <span>{isLive ? pick("立即预约", "LIVE NOW") : cmd.badge}</span>
                      </span>
                    </span>

                    {cmd.quickLink ? (
                      <Link
                        href={cmd.quickLink.href}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex -skew-x-12 items-center gap-1 border border-[#050a18] bg-[#ffe135] px-2.5 py-0.5 text-[10px] font-black text-[#050a18] shadow-[2px_2px_0_#050a18] transition-transform hover:scale-105 hover:bg-white"
                      >
                        <span className="inline-flex skew-x-12 items-center gap-0.5">
                          {cmd.quickLink.label}
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </Link>
                    ) : (
                      <ArrowRight
                        style={{ color: isHover ? cmd.slashText : "rgba(255,255,255,0.6)" }}
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          );

          return (
            <div key={cmd.id} className="p5-cmd-entrance">
              {cmd.href && cmd.external ? (
                <a
                  href={cmd.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block cursor-pointer focus:outline-none"
                >
                  {inner}
                </a>
              ) : cmd.href ? (
                <Link href={cmd.href} className="block cursor-pointer focus:outline-none">
                  {inner}
                </Link>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={cmd.onClick}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      cmd.onClick?.();
                    }
                  }}
                  className="block w-full cursor-pointer text-left focus:outline-none"
                >
                  {inner}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* 底部：胶片票根风 8 话直达切条（彻底取代 4×2 灰方块网格） */}
      <div className="p5-cmd-entrance relative z-10 mt-2.5 pl-4 pr-1">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] font-black">
          <span className="truncate text-[#ffe135]">
            ▶ EP.0{previewEp.no} · {locEpisodeTitle(previewEp.id, previewEp.title, locale)}
          </span>
          <span className="shrink-0 font-mono text-white/55">{previewEp.level}</span>
        </div>

        <div className="flex items-center gap-1">
          {GAL_EPISODES.map((ep) => {
            const done = Boolean(completedEpisodes[ep.id]);
            const isCurrent = ep.id === nextEp.id;
            const isFocused = hoveredEp?.id === ep.id;

            return (
              <Link
                key={ep.id}
                href={`/story/${ep.id}`}
                onMouseEnter={() => setHoveredEp(ep)}
                onMouseLeave={() => setHoveredEp(null)}
                title={`第 ${ep.no} 话 · ${ep.title}（${ep.level}）`}
                className={`group relative flex h-8 flex-1 -skew-x-12 items-center justify-center border-2 font-mono text-[11px] font-black transition-all duration-150 ${
                  isFocused
                    ? "-translate-y-1.5 scale-105 border-white bg-[#00d4ff] text-[#050a18] shadow-[3px_3px_0_#050a18]"
                    : isCurrent
                    ? "border-[#ffe135] bg-[#ff2e5b] text-white shadow-[3px_3px_0_#050a18]"
                    : done
                    ? "border-[#34d399]/80 bg-[#0d2d29] text-[#6ee7b7]"
                    : "border-white/30 bg-[#081228]/90 text-white/75 hover:border-white"
                }`}
              >
                <span className="inline-flex skew-x-12 items-center gap-0.5">
                  {done && !isFocused ? (
                    <Check className="h-3 w-3" strokeWidth={3} />
                  ) : (
                    <span>0{ep.no}</span>
                  )}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, Check, Disc3, Play } from "lucide-react";
import { GAL_EPISODES, type GalEpisode } from "@/data/galgameData";
import { locEpisodeTitle, locLessonTitle } from "@/data/enContent";
import { useI18n } from "@/lib/i18n";
import type { P5CommandMenuProps } from "./P5CommandMenu";

interface VocalTrackItem {
  id: string;
  trackNo: string;
  en: string;
  jp: string;
  zh: string;
  sub: string;
  badge: string;
  accent: string;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  hero?: boolean;
  cover?: string;
  quickLink?: { href: string; label: string };
}

/**
 * 未来电音（Future-Pop Vocal-Synth Concert）右侧全息音轨主指令台：
 * - 采用 Project SEKAI / 赛博演唱会美学：葱绿电音青 #39C5BB + 全息品红 #FF3B9A + 纯白八角切角音轨卡
 * - GSAP 驱动悬停棱镜光波横扫与节拍位移，底部配有 8 轨步进音序器式剧集直达条
 * - 100% 原创 UI 图形，不含任何第三方角色版权元素
 */
export function VocalCommandMenu({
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
  const sweepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hoveredCmd, setHoveredCmd] = useState<string | null>(null);
  const [hoveredEp, setHoveredEp] = useState<GalEpisode | null>(null);
  const { locale, pick } = useI18n();

  // 进场：平滑全息逐轨滑入
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".vocal-cmd-in",
        { x: 76, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.48,
          stagger: 0.055,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const tracks: VocalTrackItem[] = [
    {
      id: "story",
      trackNo: "01",
      en: "LIVE STORY",
      jp: "物語ステージ",
      zh: doneEpCount === 0 ? pick("开启海街物语", "Start Story Mode") : pick(`继续第 ${nextEp.no} 话`, `Continue Ep.${nextEp.no}`),
      sub: `EP.0${nextEp.no} · ${locEpisodeTitle(nextEp.id, nextEp.title, locale)}`,
      badge: `${nextEp.level} · ${doneEpCount}/${GAL_EPISODES.length}`,
      accent: "#39c5bb",
      href: `/story/${nextEp.id}`,
      hero: true,
      cover: nextEp.cover,
    },
    {
      id: "course",
      trackNo: "02",
      en: "VOCAL SYLLABUS",
      jp: "精講カリキュラム",
      zh: pick("系统精讲路线", "Japanese Syllabus"),
      sub: `${pick("下一课：", "Next: ")}${locLessonTitle(nextLesson.id, nextLesson.title, locale)}`,
      badge: pick(`${doneLessonCount}/${totalLessonCount} 课`, `${doneLessonCount}/${totalLessonCount}`),
      accent: "#5cece6",
      onClick: onOpenCourseModal,
      quickLink: { href: `/lesson/${nextLesson.id}`, label: pick("立即开课", "Start") },
    },
    {
      id: "vocab",
      trackNo: "03",
      en: "DAILY BUZZ",
      jp: "デイリー語彙",
      zh: pick("高频常用词场", "Daily Buzzwords"),
      sub: pick("16 大生活动漫场景 · 512 词 × 3 轨原声", "16 Real-Life Scenes · 512 Words × 3 Voices"),
      badge: pick("512 词", "512 WORDS"),
      accent: "#10b981",
      href: "/vocab",
    },
    {
      id: "exam",
      trackNo: "04",
      en: "JLPT DOJO",
      jp: "真題精講ステージ",
      zh: pick("JLPT 真题精讲", "JLPT Exam Dojo"),
      sub: pick("N5–N3 含★排序 · 证据阅读 · 双人听力", "N5–N3 · ★ Sorting · Voiced Listening"),
      badge: "N5–N3",
      accent: "#f59e0b",
      href: "/exam",
    },
    {
      id: "review",
      trackNo: "05",
      en: "BEAT REVIEW",
      jp: "記憶リズム特訓",
      zh: pick("记忆翻卡特训", "SRS Flashcard Training"),
      sub: pick("SRS 遗忘曲线 · 3 场景音声", "Spaced repetition · 3-scene audio"),
      badge: dueCount > 0 ? `${dueCount} NOTES` : "PERFECT",
      accent: "#ff3b9a",
      href: "/review",
    },
    {
      id: "library",
      trackNo: "06",
      en: "LYRIC CODEX",
      jp: "詞句データベース",
      zh: pick("词句资料图鉴", "Japanese Codex"),
      sub: pick("104 假名 · 367 词 · 95 语法 · 变形工坊", "104 Kana · 367 Words · 95 Grammar"),
      badge: pick("367 词", "367 WORDS"),
      accent: "#39c5bb",
      href: "/library",
    },
    {
      id: "gallery",
      trackNo: "07",
      en: "MUSIC & ANIME",
      jp: "アニソン歌詞解析",
      zh: pick("音漫歌词与经典镜头", "Anime Lyrics & Scenes"),
      sub: pick("原版 MV 逐拍跟唱 · 假名/罗马音/谐音拆解", "Original MV · Beat-by-beat lyrics & scenes"),
      badge: pick("♪ 原版 MV", "♪ ORIGINAL MV"),
      accent: "#f4835b",
      href: "/story",
    },
    {
      id: "live-booking",
      trackNo: "08",
      en: "LIVE CLASS",
      jp: "名師ライブ予約",
      zh: pick("名师线上直播预约", "Live Masterclass Booking"),
      sub: pick("名师实时带读 · 直播答疑 · 预约专属席位", "Live Teacher Coaching · Interactive Q&A"),
      badge: pick("● 预约直播", "● LIVE"),
      accent: "#ff3b9a",
      href: "https://work.weixin.qq.com/ca/cawcde09fe749f6e94",
      external: true,
    },
  ];

  const handleEnter = (idx: number, id: string) => {
    setHoveredCmd(id);
    const row = rowRefs.current[idx];
    const sweep = sweepRefs.current[idx];
    if (row) {
      gsap.to(row, {
        x: -10,
        duration: 0.25,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
    if (sweep) {
      gsap.fromTo(
        sweep,
        { scaleX: 0, opacity: 0.4 },
        { scaleX: 1, opacity: 1, duration: 0.3, ease: "expo.out", overwrite: "auto" }
      );
    }
  };

  const handleLeave = (idx: number) => {
    setHoveredCmd(null);
    const row = rowRefs.current[idx];
    const sweep = sweepRefs.current[idx];
    if (row) {
      gsap.to(row, {
        x: 0,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
    if (sweep) {
      gsap.to(sweep, {
        scaleX: 0,
        opacity: 0,
        duration: 0.22,
        ease: "power2.in",
        overwrite: "auto",
      });
    }
  };

  const previewEp = hoveredEp ?? nextEp;

  return (
    <aside
      ref={rootRef}
      className="relative flex w-full shrink-0 flex-col justify-between py-1 md:w-[392px] xl:w-[452px] 2xl:w-[clamp(470px,28vw,660px)] 2xl:py-4"
    >
      {/* 全息赛博网格背板（大屏无缝贴合右边缘） */}
      <div
        aria-hidden
        className="vocal-rail-prism vocal-grid-bg pointer-events-none absolute -inset-y-6 -right-6 left-2 hidden border-l-2 border-[#39c5bb]/65 bg-[#06141c]/82 backdrop-blur-md md:block 2xl:-right-10"
      />
      {/* 棱镜渐层光边装饰条 */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-8 -top-8 left-6 hidden w-[2px] -skew-x-[6deg] bg-gradient-to-b from-[#39c5bb] via-[#a5f3fc] to-[#ff3b9a] opacity-85 shadow-[0_0_16px_rgba(57,197,187,0.75)] md:block"
      />

      {/* 顶部轨头：SELECT TRACK // 128 BPM */}
      <div className="vocal-cmd-in relative z-10 mb-2 flex items-center justify-between pl-6 pr-1 pt-1">
        <div className="inline-flex items-center gap-2">
          <Disc3 className="h-4 w-4 animate-spin text-[#39c5bb]" style={{ animationDuration: "5s" }} />
          <span className="font-mono text-[11px] font-bold tracking-[0.22em] text-[#7ef9ff]">
            {pick("TRACK SELECT // 音轨导航", "TRACK SELECT // STAGE")}
          </span>
        </div>
        <span className="vocal-chamfer-sm border border-[#ff3b9a]/70 bg-[#ff3b9a]/18 px-2 py-0.5 font-mono text-[10px] font-black text-[#ff85c0]">
          128 BPM
        </span>
      </div>

      {/* 8 条八角赛博全息音轨主指令（紧凑自适应 1440×900 & 2560×1440） */}
      <nav aria-label="未来电音主指令" className="relative z-10 flex flex-1 flex-col justify-center gap-1 pl-4 pr-1 2xl:gap-2.5">
        {tracks.map((tr, idx) => {
          const isHover = hoveredCmd === tr.id;
          const isLive = tr.id === "live-booking";
          const card = (
            <div
              ref={(el) => {
                rowRefs.current[idx] = el;
              }}
              onMouseEnter={() => handleEnter(idx, tr.id)}
              onMouseLeave={() => handleLeave(idx)}
              className={`group relative will-change-transform ${isLive ? "animate-live-aura" : ""}`}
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
                    className="animate-live-sparkle pointer-events-none absolute -right-1.5 -top-1.5 z-30 text-xs font-black text-[#7ef9ff] drop-shadow-[0_0_8px_#39c5bb]"
                  >
                    ✦
                  </span>
                  <span
                    aria-hidden
                    style={{ animationDelay: "1.05s" }}
                    className="animate-live-sparkle pointer-events-none absolute -bottom-1.5 left-[44%] z-30 text-[11px] font-black text-[#ffe135] drop-shadow-[0_0_6px_#ffe135]"
                  >
                    ✦
                  </span>
                  <span
                    aria-hidden
                    style={{ animationDelay: "0.3s" }}
                    className="animate-live-sparkle pointer-events-none absolute -bottom-2 right-6 z-30 text-sm font-black text-[#ff85c0] drop-shadow-[0_0_8px_#ff3b9a]"
                  >
                    ✧
                  </span>
                </>
              )}

              <div
                className={`vocal-chamfer relative overflow-hidden border transition-all duration-200 ${
                  tr.hero
                    ? "vocal-glow-teal border-[#39c5bb] bg-[#071c26]/94 px-4 py-2 2xl:px-6 2xl:py-3.5"
                    : isLive
                    ? "live-booking-bg border-[#ffe135] px-4 py-1.5 2xl:px-5 2xl:py-2.5"
                    : isHover
                    ? "vocal-glow-teal border-[#7ef9ff] bg-[#092430]/96 px-4 py-1 2xl:px-5 2xl:py-2.5"
                    : "border-[#39c5bb]/40 bg-[#071822]/90 px-4 py-1 2xl:px-5 2xl:py-2.5"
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
                {/* 剧照底图（主推项） */}
                {tr.cover && (
                  <>
                    <img
                      src={tr.cover}
                      alt=""
                      draggable={false}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-32 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-42"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06141c]/95 via-[#06141c]/78 to-[#39c5bb]/22" />
                  </>
                )}

                {/* 左侧发光节拍导轨条 */}
                <span
                  aria-hidden
                  style={{ backgroundColor: tr.accent }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-1 shadow-[0_0_12px_currentColor]"
                />

                {/* GSAP 悬停全息棱镜光扫层 */}
                <div
                  ref={(el) => {
                    sweepRefs.current[idx] = el;
                  }}
                  style={{
                    transformOrigin: "left center",
                    background:
                      tr.accent === "#ff3b9a"
                        ? "linear-gradient(95deg, rgba(255,59,154,0.92) 0%, rgba(255,112,184,0.82) 58%, rgba(57,197,187,0.75) 100%)"
                        : "linear-gradient(95deg, rgba(57,197,187,0.94) 0%, rgba(126,249,255,0.88) 65%, rgba(255,59,154,0.78) 100%)",
                  }}
                  className="pointer-events-none absolute inset-0 scale-x-0 opacity-0"
                />

                {/* 内容层 */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {/* 音轨序号菱形标 */}
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center border font-mono text-[11px] font-black transition-colors ${
                        isHover
                          ? "border-[#06141c] bg-[#06141c] text-[#5cece6]"
                          : "border-[#39c5bb]/60 bg-[#39c5bb]/15 text-[#7ef9ff]"
                      }`}
                    >
                      {tr.trackNo}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span
                          className={`font-mono text-[10px] font-bold tracking-[0.2em] transition-colors ${
                            isHover ? "text-[#06141c]" : "text-[#39c5bb]"
                          }`}
                        >
                          {tr.en}
                        </span>
                        <span
                          className={`jp text-[10px] font-medium transition-colors ${
                            isHover ? "text-[#06141c]/75" : "text-white/45"
                          }`}
                          lang="ja"
                        >
                          {tr.jp}
                        </span>
                      </div>

                      <div className="mt-0.5 flex items-center gap-1.5">
                        {tr.hero && (
                          <Play
                            className={`h-4 w-4 shrink-0 fill-current ${
                              isHover ? "text-[#06141c]" : "text-[#39c5bb]"
                            }`}
                          />
                        )}
                        <span
                          className={`truncate font-black tracking-tight transition-colors ${
                            isHover ? "text-[#06141c]" : "text-white"
                          } ${tr.hero ? "text-base sm:text-[18px] 2xl:text-2xl" : "text-sm sm:text-[15px] 2xl:text-lg"}`}
                        >
                          {tr.zh}
                        </span>
                      </div>

                      <div
                        className={`mt-0.5 truncate text-[11px] font-semibold transition-colors ${
                          isHover ? "text-[#06141c]/85" : "text-white/68"
                        }`}
                      >
                        {tr.sub}
                      </div>
                    </div>
                  </div>

                  {/* 右侧全息胶囊 & 快捷上课钮 */}
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span
                      className={`vocal-chamfer-sm inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[10px] font-black transition-colors ${
                        isHover
                          ? "bg-[#06141c] text-[#7ef9ff]"
                          : isLive
                          ? "bg-[#ffe135] text-[#050a18] shadow-[0_0_14px_rgba(255,225,53,0.85)]"
                          : tr.id === "review" && dueCount > 0
                          ? "bg-[#ff3b9a] text-white shadow-[0_0_12px_rgba(255,59,154,0.65)]"
                          : "border border-[#39c5bb]/50 bg-[#39c5bb]/15 text-[#7ef9ff]"
                      }`}
                    >
                      {isLive && (
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff2e5b] opacity-90" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ff2e5b]" />
                        </span>
                      )}
                      <span>{isLive ? pick("立即预约", "LIVE NOW") : tr.badge}</span>
                    </span>

                    {tr.quickLink ? (
                      <Link
                        href={tr.quickLink.href}
                        onClick={(e) => e.stopPropagation()}
                        className="vocal-chamfer-sm inline-flex items-center gap-1 bg-white px-2.5 py-0.5 text-[10px] font-black text-[#06141c] shadow-sm transition-transform hover:scale-105 hover:bg-[#ff3b9a] hover:text-white"
                      >
                        <span>{tr.quickLink.label}</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    ) : (
                      <ArrowRight
                        className={`h-4 w-4 transition-all duration-200 group-hover:translate-x-1 ${
                          isHover ? "text-[#06141c]" : "text-[#39c5bb]"
                        }`}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          );

          return (
            <div key={tr.id} className="vocal-cmd-in">
              {tr.href && tr.external ? (
                <a
                  href={tr.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block cursor-pointer focus:outline-none"
                >
                  {card}
                </a>
              ) : tr.href ? (
                <Link href={tr.href} className="block cursor-pointer focus:outline-none">
                  {card}
                </Link>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={tr.onClick}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      tr.onClick?.();
                    }
                  }}
                  className="block w-full cursor-pointer text-left focus:outline-none"
                >
                  {card}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* 底部：8 轨合成器步进音序器式剧集直达条 */}
      <div className="vocal-cmd-in relative z-10 mt-2.5 pl-5 pr-1">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] font-bold">
          <span className="truncate text-[#7ef9ff]">
            ♪ EP.0{previewEp.no} · {locEpisodeTitle(previewEp.id, previewEp.title, locale)}
          </span>
          <span className="shrink-0 font-mono text-[#ff85c0]">{previewEp.level}</span>
        </div>

        <div className="grid grid-cols-8 gap-1">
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
                className={`vocal-chamfer-sm relative flex h-8 items-center justify-center border font-mono text-[11px] font-black transition-all duration-150 ${
                  isFocused
                    ? "-translate-y-1 border-[#ff3b9a] bg-[#ff3b9a] text-white shadow-[0_0_16px_rgba(255,59,154,0.75)]"
                    : isCurrent
                    ? "border-[#7ef9ff] bg-[#39c5bb] text-[#06141c] shadow-[0_0_16px_rgba(57,197,187,0.75)]"
                    : done
                    ? "border-[#39c5bb]/70 bg-[#39c5bb]/22 text-[#7ef9ff]"
                    : "border-[#39c5bb]/30 bg-[#071822]/90 text-white/70 hover:border-[#7ef9ff]"
                }`}
              >
                {done && !isFocused ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <span>0{ep.no}</span>}
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

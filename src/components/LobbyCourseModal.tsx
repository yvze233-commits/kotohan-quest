"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Clapperboard, Compass, GraduationCap, Lock, Play, Target, X, Zap } from "lucide-react";
import { STAGES, type Lesson } from "@/data/course";
import { useOverview } from "@/lib/useOverview";
import { useI18n } from "@/lib/i18n";
import { locLessonGoal, locLessonTitle, locStageSubtitle, locStageTitle } from "@/data/enContent";
import { useProgress } from "@/store/useProgress";
import { useStory } from "@/store/useStory";
import { AccordionGallery, type AccordionGalleryItem } from "@/components/AccordionGallery";
import { PlacementQuizModal } from "@/components/PlacementQuizModal";

type StageKey = "zero" | "bridge" | "n5" | "n4" | "n3";

interface VolumeMeta {
  id: StageKey;
  indexLabel: string;
  shortTitle: string;
  shortTitleEn: string;
  jpSub: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  image: string;
  accent: string;
}

const VOLUMES: VolumeMeta[] = [
  {
    id: "zero",
    indexLabel: "01",
    shortTitle: "五十音",
    shortTitleEn: "KANA",
    jpSub: "あいうえお",
    title: "零基础 · 五十音启程",
    titleEn: "Zero Start · Hiragana & Katakana",
    description: "从清晨海边车站出发，用动漫台词与画面联想吃透平片假名、浊音、拗音与促长音。",
    descriptionEn: "Begin at Shiomi seaside station — master all 104 hiragana & katakana with anime quotes & visual cards.",
    image: "/art/galgame/bg/bg-seaside-station.webp",
    accent: "#38bdf8",
  },
  {
    id: "bridge",
    indexLabel: "02",
    shortTitle: "Pre-N5",
    shortTitleEn: "PRE-N5",
    jpSub: "ことばの橋",
    title: "入门过渡桥 · Pre-N5",
    titleEn: "Pre-N5 Bridge · Smooth Transition",
    description: "学完五十音不再直接撞墙：连词拼读、高频生存口语与零压汉字入门，丝滑衔接 N5。",
    descriptionEn: "No steep cliff after Kana: 2-beat word blending, zero-grammar survival chunks, and pictograph kanji.",
    image: "/art/galgame/bg/bg-school-gate.webp",
    accent: "#22d3ee",
  },
  {
    id: "n5",
    indexLabel: "03",
    shortTitle: "JLPT N5",
    shortTitleEn: "JLPT N5",
    jpSub: "海街の毎日",
    title: "JLPT N5 · 海街日常会话",
    titleEn: "JLPT N5 · Everyday Conversation",
    description: "走进海风咖啡馆、拉面屋与电车站，用 3 场景实景语音掌握点单、问路与生活核心句型。",
    descriptionEn: "Order ramen, ride seaside trains & chat naturally with 3 real-life audio scenarios per word.",
    image: "/art/galgame/bg/bg-cafe-seaside.webp",
    accent: "#34d399",
  },
  {
    id: "n4",
    indexLabel: "04",
    shortTitle: "JLPT N4",
    shortTitleEn: "JLPT N4",
    jpSub: "夕暮れの約束",
    title: "JLPT N4 · 进阶口语表达",
    titleEn: "JLPT N4 · Spoken Fluency",
    description: "黄昏天台的深入对话：て形连接、可能态、条件与愿望表达，开始连贯说出长句子。",
    descriptionEn: "Connect clauses with te-form, anime contractions (〜ちゃう / 〜なきゃ), explanations & store keigo.",
    image: "/art/galgame/bg/bg-rooftop-sunset.webp",
    accent: "#fbbf24",
  },
  {
    id: "n3",
    indexLabel: "05",
    shortTitle: "JLPT N3",
    shortTitleEn: "JLPT N3",
    jpSub: "真夏の劇場",
    title: "JLPT N3 · 日剧动漫实战",
    titleEn: "JLPT N3 · Anime & J-Drama Real Talk",
    description: "夏夜烟花港的进阶剧场：听懂日剧里的省略口语、敬语分寸与自然情绪潜台词。",
    descriptionEn: "Decode authentic anime monologues, reading the air, comforting phrases & mystery deduction.",
    image: "/art/galgame/bg/bg-fireworks-harbor.webp",
    accent: "#a78bfa",
  },
];

/** 提取每节课即将解锁的 2~3 个内容预览芯片，让目录一眼看得出“学什么” */
function getLessonPreviewTokens(lesson: Lesson): string[] {
  if (lesson.type === "kana" && lesson.kana) {
    return lesson.kana
      .slice(0, 4)
      .map((k) => (lesson.script === "kata" ? k.katakana : k.hiragana));
  }
  if (lesson.type === "special") {
    return ["きって", "おばあさん", "にほん"];
  }
  if (lesson.type === "vocab" && lesson.content?.words) {
    return lesson.content.words.slice(0, 3).map((w) => w.word);
  }
  return [];
}

/**
 * 大厅弹出的「海街精讲路线」弹窗：
 * - 上半区：React Bits 风格 GSAP 五卷横向手风琴画廊（点击切换阶段，悬停微亮预览）
 * - 下半区：克制通透的日系杂志目录式课表（等宽编号 + 关键词预览 + 暖金焦点的下一课）
 */
export function LobbyCourseModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ov = useOverview();
  const lessons = useProgress((s) => s.lessons);
  const { locale, isEn, pick } = useI18n();
  const isVocal = (useStory((s) => s.lobbyUiTheme) ?? "p5") === "vocal";

  const recommendedLevel = useMemo<StageKey>(() => {
    const nextStageId = ov.nextLesson?.stageId;
    const found = STAGES.find((s) => s.id === nextStageId);
    return (found?.level as StageKey) ?? "zero";
  }, [ov.nextLesson?.stageId]);

  const [activeLevel, setActiveLevel] = useState<StageKey>(recommendedLevel);
  const [placementOpen, setPlacementOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setActiveLevel(recommendedLevel);
    }
  }, [open, recommendedLevel]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const galleryItems: AccordionGalleryItem[] = useMemo(() => {
    return VOLUMES.map((vol) => {
      const stagesInVol = STAGES.filter((s) => s.level === vol.id);
      const liveLessons = stagesInVol.flatMap((s) => s.lessons).filter((l) => l.type !== "planned");
      const done = liveLessons.filter((l) => Boolean(lessons[l.id])).length;
      const nextInVol = liveLessons.find((l) => !lessons[l.id]) ?? liveLessons[0];

      return {
        id: vol.id,
        image: vol.image,
        indexLabel: vol.indexLabel,
        shortTitle: isEn ? vol.shortTitleEn : vol.shortTitle,
        jpSub: vol.jpSub,
        title: isEn ? vol.titleEn : vol.title,
        description: isEn ? vol.descriptionEn : vol.description,
        done,
        total: liveLessons.length,
        accent: vol.accent,
        cta: nextInVol
          ? {
              href: `/lesson/${nextInVol.id}`,
              label:
                done === 0
                  ? pick(`从第 ${nextInVol.no} 课启程`, `Start Lesson ${nextInVol.no}`)
                  : done >= liveLessons.length
                  ? pick("重温本卷", "Review Volume")
                  : pick(`继续第 ${nextInVol.no} 课`, `Continue L.${nextInVol.no}`),
              onClick: onClose,
            }
          : undefined,
      };
    });
  }, [lessons, onClose, isEn, pick]);

  if (!open) return null;

  const filteredStages = STAGES.filter((s) => s.level === activeLevel);
  const activeVol = VOLUMES.find((v) => v.id === activeLevel) ?? VOLUMES[0];
  const totalPct = ov.totalLessons > 0 ? Math.round((ov.doneCount / ov.totalLessons) * 100) : 0;

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="海街日语精讲路线"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040918]/78 p-3 backdrop-blur-md sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-pop relative flex max-h-[88dvh] w-full max-w-5xl flex-col overflow-hidden text-white backdrop-blur-2xl ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/96"
            : "p5-shadow-lg border-2 border-white/85 bg-[#060d1f]/98"
        }`}
      >
        {/* 极简杂志感顶栏 */}
        <div className="flex shrink-0 items-center justify-between gap-4 px-5 pb-3.5 pt-4 sm:px-6 sm:pt-5">
          <div className="flex items-baseline gap-3">
            <h2 className="text-base font-black tracking-tight text-white sm:text-lg">
              {pick("海街精讲路线", "KUJIRA Japanese Syllabus")}
            </h2>
            <span className="hidden font-mono text-[11px] tracking-[0.16em] text-white/45 sm:inline">
              {pick("SYLLABUS · 五十音 → N3", "5 VOLUMES · KANA → N3")}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setPlacementOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#ffe135]/70 bg-[#ffe135]/15 px-2.5 py-1 text-[11px] font-black text-[#ffe135] transition-colors hover:bg-[#ffe135] hover:text-[#050a18]"
            >
              <Target className="h-3.5 w-3.5" />
              <span>{pick("1 分钟定级", "Placement")}</span>
            </button>

            <Link
              href="/grammar"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 border border-[#00d4ff]/65 bg-[#00d4ff]/15 px-2.5 py-1 text-[11px] font-black text-[#7dd3fc] transition-colors hover:bg-[#00d4ff] hover:text-[#050a18]"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{pick("变形工坊 & 助词图", "Grammar Lab")}</span>
            </Link>

            <div className="hidden items-center gap-2.5 md:flex">
              <div className="h-[3px] w-20 overflow-hidden rounded-full bg-white/12">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-sun transition-all duration-500"
                  style={{ width: `${totalPct}%` }}
                />
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-white/65">
                {String(ov.doneCount).padStart(2, "0")} / {ov.totalLessons}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="关闭课程目录"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-white/12 bg-white/[0.04] text-white/70 transition-colors hover:border-white/30 hover:bg-white/12 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 上半区：5 卷 GSAP 横向手风琴画廊 */}
        <div className="shrink-0 px-5 pb-4 sm:px-6">
          <AccordionGallery
            items={galleryItems}
            activeId={activeLevel}
            onSelect={(id) => setActiveLevel(id as StageKey)}
            expandRatio={4.25}
            heightClassName="h-[184px] sm:h-[214px]"
          />
        </div>

        {/* 下半区：克制通透的日系电车站点 / 杂志目录式课表 */}
        <div className="min-h-0 flex-1 overflow-y-auto border-t border-white/[0.08] bg-white/[0.015] px-5 py-4 sm:px-6 sm:py-5 [scrollbar-color:rgba(255,255,255,0.18)_transparent] [scrollbar-width:thin]">
          <div className="space-y-6">
            {filteredStages.map((stage) => {
              const prog = ov.stageProgress.find((p) => p.id === stage.id);
              return (
                <section key={stage.id}>
                  {/* 子单元极简细线分节头 */}
                  <div className="mb-2 flex items-baseline justify-between gap-3 border-b border-white/[0.08] pb-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <h3 className="text-sm font-black tracking-wide text-white">
                        {locStageTitle(stage.id, stage.title, locale)}
                      </h3>
                      <span className="text-xs text-white/48">{locStageSubtitle(stage.id, stage.subtitle, locale)}</span>
                    </div>
                    {prog && (
                      <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-white/55">
                        {prog.done} / {prog.total}
                      </span>
                    )}
                  </div>

                  {/* 干净无重框的目录行列表 */}
                  <div className="divide-y divide-white/[0.055]">
                    {stage.lessons.map((l) => (
                      <LessonRow
                        key={l.id}
                        lesson={l}
                        accent={activeVol.accent}
                        done={Boolean(lessons[l.id])}
                        current={ov.nextLesson?.id === l.id}
                        onNavigate={onClose}
                      />
                    ))}
                  </div>
                </section>
              );
            })}

            {/* RPG 主线阶段闭环里程碑：把课程路线与剧场 / 常用词 / 语法工坊 / JLPT Boss 战打通！ */}
            <StageMilestoneHub level={activeLevel} onNavigate={onClose} />
          </div>
        </div>
      </div>

      <PlacementQuizModal
        open={placementOpen}
        onClose={() => setPlacementOpen(false)}
        onApplyVolume={(vol) => setActiveLevel(vol)}
      />
    </div>
  );
}

function StageMilestoneHub({ level, onNavigate }: { level: StageKey; onNavigate: () => void }) {
  const { pick } = useI18n();
  const map: Record<
    StageKey,
    {
      storyHref: string;
      storyLabel: string;
      vocabLabel: string;
      bossHref: string;
      bossLabel: string;
      tip: string;
    }
  > = {
    zero: {
      storyHref: "/story/ep-1",
      storyLabel: pick("EP.01 海风车站初遇", "EP.01 Seaside Station"),
      vocabLabel: pick("512 常用词 · 场景磨耳朵", "512 Daily Buzzwords"),
      bossHref: "/review",
      bossLabel: pick("假名闪卡验收特训", "Kana SRS Check"),
      tip: pick("学完五十音即可进入「Pre-N5 入门过渡桥」无痛拼读真词！", "Next up: Pre-N5 Bridge to blend real Japanese words!"),
    },
    bridge: {
      storyHref: "/story/ep-1",
      storyLabel: pick("EP.01–02 海街日常启航", "EP.01–02 Town Intro"),
      vocabLabel: pick("便利店 & 拉面高频词包", "Konbini & Ramen Packs"),
      bossHref: "/grammar",
      bossLabel: pick("助词全景图预热", "Particle Atlas Preview"),
      tip: pick("过渡桥打通后，即可流畅开启 JLPT N5 完整 24 课主线！", "Bridge complete → smoothly enter the full 24-lesson JLPT N5 track!"),
    },
    n5: {
      storyHref: "/story/ep-3",
      storyLabel: pick("EP.01–04 海街校园剧场", "EP.01–04 School Theater"),
      vocabLabel: pick("生活出行 01–08 场景词包", "Life & Travel Packs 01–08"),
      bossHref: "/exam",
      bossLabel: pick("🏆 N5 真题 Boss 验收战", "🏆 JLPT N5 Boss Exam"),
      tip: pick("别忘了在 N5 第 23–24 课配合「动词变形工坊」吃透て形与简体，再冲 N4！", "Pair L.23–24 with the Conjugation Lab to lock in te-form before N4!"),
    },
    n4: {
      storyHref: "/story/ep-5",
      storyLabel: pick("EP.05–06 暮色便利店与天台", "EP.05–06 Konbini & Rooftop"),
      vocabLabel: pick("社交职场 & 恋爱动漫词包", "Social & Romance Packs"),
      bossHref: "/exam",
      bossLabel: pick("🏆 N4 真题 Boss 验收战", "🏆 JLPT N4 Boss Exam"),
      tip: pick("N4 的条件四天王、授受、被动与使役全打通后，日常日剧就能听懂大半！", "Mastering N4 conditionals, passive & causative unlocks real J-dramas!"),
    },
    n3: {
      storyHref: "/story/ep-7",
      storyLabel: pick("EP.07–08 夏夜祭典与烟花港", "EP.07–08 Festival & Fireworks"),
      vocabLabel: pick("二次元热词 & 全库 512 混战", "Anime Slang & All 512 Mix"),
      bossHref: "/exam",
      bossLabel: pick("🏆 N3 真题终极 Boss 战", "🏆 JLPT N3 Final Boss"),
      tip: pick("配合 JLPT N3 实景双人听力 + 逐词高亮跟读，真正实现无字幕听懂动漫！", "Combine with JLPT N3 dual-voiced listening + karaoke sync to go subtitle-free!"),
    },
  };
  const cfg = map[level];

  return (
    <section className="rounded-2xl border border-[#ffe135]/30 bg-gradient-to-r from-[#0c1a38]/95 via-[#101c3d]/90 to-[#141738]/95 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-black tracking-wider text-[#ffe135]">
          ★ STAGE MILESTONE // {pick("本阶段联动闭环 · 告别割裂学习", "CONNECTED STAGE MILESTONES")}
        </span>
        <span className="text-[11px] font-semibold text-white/65">{cfg.tip}</span>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href={cfg.storyHref}
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 border border-white/15 bg-white/[0.05] px-3 py-2.5 text-xs font-black text-white transition-colors hover:border-[#ff3b9a] hover:bg-[#ff3b9a]/18"
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <Clapperboard className="h-3.5 w-3.5 shrink-0 text-[#ff85c0]" />
            <span className="truncate">{cfg.storyLabel}</span>
          </span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-65" />
        </Link>
        <Link
          href="/vocab"
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 border border-white/15 bg-white/[0.05] px-3 py-2.5 text-xs font-black text-white transition-colors hover:border-[#10b981] hover:bg-[#10b981]/18"
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <Zap className="h-3.5 w-3.5 shrink-0 text-[#34d399]" />
            <span className="truncate">{cfg.vocabLabel}</span>
          </span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-65" />
        </Link>
        <Link
          href="/grammar"
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 border border-white/15 bg-white/[0.05] px-3 py-2.5 text-xs font-black text-white transition-colors hover:border-[#00d4ff] hover:bg-[#00d4ff]/18"
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <Compass className="h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
            <span className="truncate">{pick("动词变形工坊 & 助词图", "Conjugation & Particles")}</span>
          </span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-65" />
        </Link>
        <Link
          href={cfg.bossHref}
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 border border-[#ffe135]/60 bg-[#ffe135]/15 px-3 py-2.5 text-xs font-black text-[#ffe135] transition-colors hover:bg-[#ffe135] hover:text-[#050a18]"
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <GraduationCap className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{cfg.bossLabel}</span>
          </span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </Link>
      </div>
    </section>
  );
}

function LessonRow({
  lesson,
  accent,
  done,
  current,
  onNavigate,
}: {
  lesson: Lesson;
  accent: string;
  done: boolean;
  current: boolean;
  onNavigate: () => void;
}) {
  const { locale, pick } = useI18n();
  if (lesson.type === "planned") {
    return (
      <div className="flex items-center justify-between gap-4 py-3 pl-3 pr-2 opacity-45">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="w-7 shrink-0 font-mono text-xs text-white/40">
            <Lock className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <span className="block truncate text-sm font-semibold text-white/75">{lesson.title}</span>
            <span className="block truncate text-xs text-white/45">{lesson.goal}</span>
          </div>
        </div>
        <span className="shrink-0 font-mono text-[11px] text-white/40">筹备中</span>
      </div>
    );
  }

  const previews = getLessonPreviewTokens(lesson);
  const numStr = String(lesson.no).padStart(2, "0");

  return (
    <Link
      href={`/lesson/${lesson.id}`}
      onClick={onNavigate}
      className={`group relative flex items-center justify-between gap-4 rounded-xl py-3 pl-3.5 pr-3 transition-colors ${
        current
          ? "bg-sun/[0.08] hover:bg-sun/[0.13]"
          : "hover:bg-white/[0.045]"
      }`}
    >
      {/* 当前推荐课的暖金左细线 */}
      {current && (
        <span
          aria-hidden
          className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-sun shadow-[0_0_12px_rgba(250,204,21,0.65)]"
        />
      )}

      {/* 左：等宽课号/状态 + 课程标题与目标 */}
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <div className="flex w-7 shrink-0 items-center justify-center">
          {done ? (
            <span className="grid h-5 w-5 place-items-center rounded-full bg-ok/18 text-[#6ee7b7]">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
          ) : current ? (
            <span className="grid h-6 w-6 place-items-center rounded-full bg-sun text-[#0b132b] shadow-sm">
              <Play className="ml-0.5 h-3 w-3 fill-current" />
            </span>
          ) : (
            <span
              className="font-mono text-xs font-bold tabular-nums text-white/42 transition-colors group-hover:text-white/85"
            >
              {numStr}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`jp truncate text-[14px] font-bold transition-colors ${
                current
                  ? "text-white"
                  : done
                  ? "text-white/70 group-hover:text-white"
                  : "text-white/92 group-hover:text-white"
              }`}
              lang="ja"
            >
              {locLessonTitle(lesson.id, lesson.title, locale)}
            </span>
            {current && (
              <span className="shrink-0 rounded-full bg-sun/20 px-2 py-0.5 text-[10px] font-extrabold text-sun">
                {pick("下一课", "NEXT")}
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-white/50 group-hover:text-white/68">
            {locLessonGoal(lesson.id, lesson.goal, locale)}
          </p>
        </div>
      </div>

      {/* 中：本课解锁内容轻量预览（仅桌面端展示，去噪不拥挤） */}
      {previews.length > 0 && (
        <div className="hidden shrink-0 items-center gap-1.5 md:flex">
          {previews.map((tok) => (
            <span
              key={tok}
              className="jp rounded-md bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-white/62 transition-colors group-hover:bg-white/[0.1] group-hover:text-white/90"
              lang="ja"
            >
              {tok}
            </span>
          ))}
        </div>
      )}

      {/* 右：极简时长 + 进入提示 */}
      <div className="flex shrink-0 items-center gap-3">
        <span className="font-mono text-[11px] tabular-nums text-white/38">{lesson.minutes}m</span>
        {current ? (
          <span
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-black text-[#0b132b] transition-transform group-hover:translate-x-0.5"
            style={{ backgroundColor: accent }}
          >
            {pick("开始", "Start")}
            <ArrowRight className="h-3 w-3" />
          </span>
        ) : (
          <ArrowRight className="h-3.5 w-3.5 text-white/28 transition-all group-hover:translate-x-0.5 group-hover:text-white/85" />
        )}
      </div>
    </Link>
  );
}

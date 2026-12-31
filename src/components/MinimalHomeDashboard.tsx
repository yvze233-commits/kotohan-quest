"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileText,
  Flame,
  Globe,
  GraduationCap,
  Layers,
  Library,
  Moon,
  Music2,
  RefreshCw,
  UserRound,
  Volume2,
  Zap,
} from "lucide-react";
import { STAGES } from "@/data/course";
import { ALL_DAILY_VOCAB } from "@/data/dailyVocabPacks";
import { GLOSSARY_DB } from "@/data/galgameGlossary";
import { EN_DAILY_GLOSSARY } from "@/data/enLobbyData";
import { speakJapanese } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import { useOverview } from "@/lib/useOverview";
import { useProgress } from "@/store/useProgress";
import { type LobbyUiTheme, useStory } from "@/store/useStory";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";

const DAILY_PICKS = GLOSSARY_DB.slice(0, 18);

export function MinimalHomeDashboard() {
  const ov = useOverview();
  const slow = useProgress((s) => s.slowSpeech);
  const { pick, locale, toggleLocale, isEn } = useI18n();
  const theme = (useStory((s) => s.lobbyUiTheme) ?? "paper") as LobbyUiTheme;
  const setTheme = useStory((s) => s.setLobbyUiTheme);
  const [dailyIdx, setDailyIdx] = useState(0);

  const isPaper = theme === "paper";
  const nextLesson = ov.nextLesson ?? STAGES[0].lessons[0];
  const dailyEntry = DAILY_PICKS[dailyIdx % Math.max(1, DAILY_PICKS.length)] ?? GLOSSARY_DB[0];
  const lessonPct = Math.min(100, Math.round((ov.doneCount / Math.max(1, ov.totalLessons)) * 100));

  const cards = [
    {
      href: "/vocab",
      title: pick("高频常用词", "Daily Vocab"),
      desc: pick(`16 实战场景 · ${ALL_DAILY_VOCAB.length} 词 · 3 轨原声`, `16 scenes · ${ALL_DAILY_VOCAB.length} words`),
      badge: "512",
      accent: isPaper ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-amber-500/15 text-amber-300 border-amber-500/30",
      icon: Zap,
    },
    {
      href: `/lesson/${nextLesson.id}`,
      title: pick("系统课程", "Course Track"),
      desc: pick(`零基础 → N3 · 已完成 ${ov.doneCount}/${ov.totalLessons} 课`, `Pre-N5 → N3 · ${ov.doneCount}/${ov.totalLessons}`),
      badge: `${lessonPct}%`,
      accent: isPaper ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-sky-500/15 text-sky-300 border-sky-500/30",
      icon: BookOpen,
    },
    {
      href: "/grammar",
      title: pick("语法工坊", "Grammar Lab"),
      desc: pick("8 态变形 · 助词对比 · 节奏对战", "Conjugation · Particles · Drill"),
      badge: "95",
      accent: isPaper ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
      icon: Compass,
    },
    {
      href: "/exam",
      title: pick("JLPT 真题", "JLPT Exams"),
      desc: pick("N5 / N4 / N3 仿真卷 · 逐项排雷", "N5–N3 mock exams & listening"),
      badge: "N5–N3",
      accent: isPaper ? "bg-indigo-50 text-indigo-700 border-indigo-200" : "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
      icon: GraduationCap,
    },
    {
      href: "/story",
      title: pick("音漫解析", "Lyric Sync"),
      desc: pick("原版日文歌逐拍精讲 · 实时词法", "Mora-synced MV & live notes"),
      badge: "MV",
      accent: isPaper ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-rose-500/15 text-rose-300 border-rose-500/30",
      icon: Music2,
    },
    {
      href: "/review",
      title: pick("记忆复习", "SRS Review"),
      desc: pick(
        ov.dueCount > 0 ? `艾宾浩斯 3D 翻卡 · ${ov.dueCount} 张待复习` : "艾宾浩斯 3D 翻卡 · 今日已清空",
        ov.dueCount > 0 ? `${ov.dueCount} cards due now` : "Spaced repetition deck"
      ),
      badge: ov.dueCount > 0 ? `${ov.dueCount}` : "SRS",
      accent: isPaper ? "bg-cyan-50 text-cyan-700 border-cyan-200" : "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
      icon: Layers,
    },
    {
      href: "/library",
      title: pick("资料图鉴", "Codex Library"),
      desc: pick("104 五十音 · 词典 · 语法 · 场景", "104 Kana · Words · Grammar"),
      badge: "104+",
      accent: isPaper ? "bg-violet-50 text-violet-700 border-violet-200" : "bg-violet-500/15 text-violet-300 border-violet-500/30",
      icon: Library,
    },
    {
      href: "/me",
      title: pick("学习护照", "Study Profile"),
      desc: pick("35 天热力图 · 6,893 段语音设置", "35-day heatmap & audio settings"),
      badge: `${ov.today.xp} XP`,
      accent: isPaper ? "bg-slate-100 text-slate-700 border-slate-200" : "bg-slate-700/40 text-slate-300 border-slate-600/50",
      icon: UserRound,
    },
  ];

  return (
    <div
      className={`workspace-home study-workspace flex min-h-dvh flex-col transition-colors ${
        isPaper ? "bg-[#f5f6f8] text-slate-900" : "bg-[#0d1117] text-slate-100"
      }`}
    >
      {/* 极简顶栏（零二次元头像，公共场合 100% 素雅） */}
      <header
        className={`workspace-home-header sticky top-0 z-30 border-b backdrop-blur-xl ${
          isPaper ? "border-slate-200 bg-white/95" : "border-slate-800 bg-[#111622]/95"
        }`}
      >
        <div className="mx-auto flex h-13 max-w-6xl items-center justify-between gap-2 px-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg font-mono text-xs font-black ${
                isPaper ? "bg-blue-600 text-white" : "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/40"
              }`}
            >
              鯨
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="jp truncate text-sm font-black tracking-tight" lang="ja">
                  鯨語 KUJIRA
                </span>
                <span
                  className={`hidden rounded px-1.5 py-0.5 font-mono text-[10px] font-bold sm:inline ${
                    isPaper ? "bg-slate-100 text-slate-600" : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {isPaper ? pick("标准工作台", "STANDARD") : pick("深色工作台", "SLATE")}
                </span>
              </div>
              <p className={`hidden text-[11px] sm:block ${isPaper ? "text-slate-500" : "text-slate-400"}`}>
                {pick("每天 10 分钟 · 从五十音到 JLPT N3", "10 minutes a day · From kana to JLPT N3")}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {/* 素白 ⇄ 深灰 一键日夜快切 */}
            <button
              type="button"
              onClick={() => setTheme(isPaper ? "slate" : "paper")}
              title={isPaper ? pick("切换极简深灰（夜间）", "Switch to Slate Dark") : pick("切换日系素白（日间）", "Switch to Paper Light")}
              className={`grid h-8 w-8 cursor-pointer place-items-center rounded-lg border transition-colors ${
                isPaper
                  ? "border-slate-300 bg-white text-slate-700 hover:border-blue-500 hover:text-blue-600"
                  : "border-slate-700 bg-[#161d29] text-slate-200 hover:border-sky-400 hover:text-sky-300"
              }`}
            >
              {isPaper ? <Moon className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
            </button>

            {/* 4 套主题完整切换器（随时切回 P5 / 电音） */}
            <ThemeSwitcher compact />

            {/* 中 / EN */}
            <button
              type="button"
              onClick={toggleLocale}
              className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-2 font-mono text-[11px] font-bold transition-colors ${
                isPaper
                  ? "border-slate-300 bg-white text-slate-700 hover:border-blue-500 hover:text-blue-600"
                  : "border-slate-700 bg-[#161d29] text-slate-200 hover:border-sky-400"
              }`}
            >
              <Globe className="h-3 w-3" />
              <span>{locale === "en" ? "EN" : "中"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 主体：学习摘要 + 8 合 1 全功能卡片面板 */}
      <main className="workspace-home-main mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3.5 px-3.5 py-4 sm:gap-5 sm:px-6 sm:py-6">
        <section
          className={`study-reveal relative isolate overflow-hidden rounded-[22px] border px-4 py-4 sm:flex sm:items-center sm:justify-between sm:px-6 sm:py-5 ${
            isPaper ? "border-slate-200 bg-white" : "border-slate-800 bg-[#141b26]"
          }`}
        >
          <div className="relative z-10 max-w-xl">
            <div className={`mb-2 flex items-center gap-2 text-[11px] font-bold ${isPaper ? "text-blue-700" : "text-sky-300"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${isPaper ? "bg-blue-600" : "bg-sky-400"}`} />
              {pick("学习工作台", "STUDY DESK")}
            </div>
            <p className={`text-lg font-black tracking-tight sm:text-2xl ${isPaper ? "text-slate-900" : "text-slate-100"}`}>
              {pick("今天，继续一点点。", "Keep going, one small step at a time.")}
            </p>
            <p className={`mt-1 text-xs leading-relaxed sm:text-sm ${isPaper ? "text-slate-500" : "text-slate-400"}`}>
              {pick("课程、词汇、语法和复习都从这里开始。", "Lessons, vocabulary, grammar and review, all in one place.")}
            </p>
          </div>
          <div className={`study-orbit mt-4 h-16 w-full max-w-[220px] sm:mt-0 ${isPaper ? "text-blue-500" : "text-sky-400"}`} aria-hidden="true">
            <span className="study-orbit__ring study-orbit__ring--wide" />
            <span className="study-orbit__ring study-orbit__ring--tight" />
            <span className="study-orbit__dot" />
            <span className="study-orbit__line" />
          </div>
        </section>

        {/* 顶部双栏：继续学习卡 + 每日一句纯文字卡 */}
        <section className="study-reveal study-reveal--1 grid gap-3 md:grid-cols-2">
          {/* 继续学习 */}
          <div
            className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 shadow-xs sm:p-5 ${
              isPaper ? "border-slate-200 bg-white" : "border-slate-800 bg-[#141b26]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isPaper ? "bg-blue-50 text-blue-700" : "bg-sky-500/15 text-sky-300"
                    }`}
                  >
                    <Flame className="h-3 w-3" />
                    {pick(`连续 ${ov.streak} 天`, `${ov.streak}d Streak`)}
                  </span>
                  <span className={`font-mono text-[11px] font-bold ${isPaper ? "text-slate-500" : "text-slate-400"}`}>
                    {pick(`今日 ${ov.today.xp} XP`, `Today ${ov.today.xp} XP`)}
                  </span>
                </div>
                <h1 className={`mt-2 truncate text-lg font-black tracking-tight sm:text-xl ${isPaper ? "text-slate-900" : "text-slate-100"}`}>
                  {pick(`第 ${nextLesson.no} 课 · ${nextLesson.title}`, `Lesson ${nextLesson.no} · ${nextLesson.title}`)}
                </h1>
              </div>

              <Link
                href={`/lesson/${nextLesson.id}`}
                className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-black transition-colors ${
                  isPaper
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-sky-500 text-slate-950 hover:bg-sky-400"
                }`}
              >
                <span>{pick("继续学习", "Continue")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className={isPaper ? "text-slate-500" : "text-slate-400"}>
                  {pick("课程总进度", "Overall Course Progress")}
                </span>
                <span className="font-mono font-bold">
                  {ov.doneCount} / {ov.totalLessons} ({lessonPct}%)
                </span>
              </div>
              <div className={`mt-1.5 h-2 overflow-hidden rounded-full ${isPaper ? "bg-slate-100" : "bg-slate-800"}`}>
                <div
                  className={`h-full rounded-full transition-all ${isPaper ? "bg-blue-600" : "bg-sky-400"}`}
                  style={{ width: `${Math.max(4, lessonPct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* 每日一句（纯文字朗读卡） */}
          <div
            className={`flex flex-col justify-between gap-2.5 rounded-2xl border p-4 shadow-xs sm:p-5 ${
              isPaper ? "border-slate-200 bg-white" : "border-slate-800 bg-[#141b26]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-black tracking-wider ${
                  isPaper ? "bg-slate-100 text-slate-600" : "bg-slate-800 text-slate-300"
                }`}
              >
                DAILY PHRASE · {pick("每日一句", "EXPRESSION")}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => speakJapanese(dailyEntry.jp, slow)}
                  className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[11px] font-bold transition-colors ${
                    isPaper
                      ? "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                      : "border-sky-500/40 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25"
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{pick("朗读", "Speak")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDailyIdx((i) => (i + 1) % DAILY_PICKS.length)}
                  aria-label="Next phrase"
                  className={`grid h-7 w-7 cursor-pointer place-items-center rounded-lg border transition-colors ${
                    isPaper
                      ? "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div>
              <div className={`jp text-lg font-black leading-snug sm:text-xl ${isPaper ? "text-slate-900" : "text-slate-100"}`} lang="ja">
                {dailyEntry.jp}
              </div>
              <div className={`mt-1 text-xs font-medium ${isPaper ? "text-slate-600" : "text-slate-300"}`}>
                {isEn ? EN_DAILY_GLOSSARY[dailyEntry.jp] ?? dailyEntry.zh : dailyEntry.zh}
              </div>
            </div>
          </div>
        </section>

        {/* 全功能 Bento 卡片网格（桌面 4×2 / 手机 2×4，一屏展示所有核心模块） */}
        <section className="study-reveal study-reveal--2">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className={`text-xs font-black tracking-wide ${isPaper ? "text-slate-500" : "text-slate-400"}`}>
              {pick("全部学习模块（点击直达）", "ALL STUDY MODULES")}
            </h2>
            <span className={`font-mono text-[11px] ${isPaper ? "text-slate-400" : "text-slate-500"}`}>
              {pick("免登录 · 纯本地保存", "No Login · Local Progress")}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
            {cards.map((c, index) => {
              const Icon = c.icon;
              return (
                <Link
                  key={c.href}
                  href={c.href}
                  style={{ animationDelay: `${index * 45}ms` }}
                  className={`study-module-card group flex flex-col justify-between gap-3 rounded-2xl border p-3.5 transition-all sm:p-4 ${
                    isPaper
                      ? "border-slate-200 bg-white shadow-xs hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md"
                      : "border-slate-800 bg-[#141b26] hover:-translate-y-0.5 hover:border-sky-500/60 hover:bg-[#182130]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={`grid h-9 w-9 place-items-center rounded-xl border ${c.accent}`}>
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                        isPaper ? "bg-slate-100 text-slate-600" : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {c.badge}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <h3 className={`text-sm font-black tracking-tight sm:text-base ${isPaper ? "text-slate-900" : "text-slate-100"}`}>{c.title}</h3>
                      <ArrowRight
                        className={`h-3.5 w-3.5 shrink-0 opacity-40 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100 ${
                          isPaper ? "text-blue-600" : "text-sky-400"
                        }`}
                      />
                    </div>
                    <p className={`mt-1 line-clamp-2 text-[11px] leading-snug sm:text-xs ${isPaper ? "text-slate-500" : "text-slate-400"}`}>
                      {c.desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      {/* 底部极简信息栏 */}
      <footer
        className={`mt-auto border-t py-3 text-[11px] ${
          isPaper ? "border-slate-200 bg-white text-slate-500" : "border-slate-800 bg-[#111622] text-slate-400"
        }`}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3.5 sm:px-6">
          <span>© 2026 鯨語 KUJIRA · {pick("专注学习工作台", "Focused Study Workspace")}</span>
          <div className="flex items-center gap-4">
            <Link href="/about" className={isPaper ? "hover:text-blue-600" : "hover:text-sky-400"}>
              {pick("关于我们", "About")}
            </Link>
            <Link href="/privacy" className={isPaper ? "hover:text-blue-600" : "hover:text-sky-400"}>
              {pick("隐私政策", "Privacy")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

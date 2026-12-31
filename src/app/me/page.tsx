"use client";

import { useMemo, useState } from "react";
import { Check, Flame, Headphones, Music2, Play, Snail, Sparkles, Target, Trash2, Volume2 } from "lucide-react";
import { AUDIO_FILE_COUNT } from "@/data/audioManifest";
import { ALL_WORDS } from "@/data/course";
import { speakJapanese, speakRoleLine, useJapaneseVoice } from "@/lib/audio";
import { useOverview } from "@/lib/useOverview";
import { useI18n } from "@/lib/i18n";
import { dayKey, KaraokeStyle, useHydrated, useProgress } from "@/store/useProgress";
import { isMinimalTheme, useStory } from "@/store/useStory";
import TiltedCard from "@/components/TiltedCard";
import KaraokeSentence from "@/components/KaraokeSentence";

export default function MePage() {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return <Me />;
}

function Me() {
  const ov = useOverview();
  const days = useProgress((s) => s.days);
  const s = useProgress();
  const voice = useJapaneseVoice();
  const { pick } = useI18n();
  const lobbyUiTheme = useStory((st) => st.lobbyUiTheme) ?? "paper";
  const isVocal = lobbyUiTheme === "vocal";
  const isMinimal = isMinimalTheme(lobbyUiTheme);
  const [mTab, setMTab] = useState<"overview" | "settings">("overview");

  const calendar = useMemo(() => {
    const out: { key: string; xp: number; label: string; dayNum: number }[] = [];
    const d = new Date();
    d.setDate(d.getDate() - 34);
    for (let i = 0; i < 35; i++) {
      const k = dayKey(d);
      out.push({ key: k, xp: days[k]?.xp ?? 0, label: `${d.getMonth() + 1}/${d.getDate()}`, dayNum: d.getDate() });
      d.setDate(d.getDate() + 1);
    }
    return out;
  }, [days]);

  const totalReviews = Object.values(days).reduce((a, b) => a + b.reviews, 0);
  const totalXp = Object.values(days).reduce((a, b) => a + b.xp, 0);
  const rank =
    ov.doneCount >= 20
      ? pick("N5 达人", "N5 Master")
      : ov.doneCount >= 13
      ? pick("假名通关者", "Kana Clear")
      : ov.doneCount >= 5
      ? pick("海街见习生", "Coastal Apprentice")
      : pick("日语启航者", "Japanese Voyager");

  const level = (xp: number) =>
    xp === 0
      ? "bg-white/[0.06] text-white/40"
      : xp < 15
      ? "bg-brand/35 text-[#bfdbfe]"
      : xp < 30
      ? "bg-[#3b82f6] text-white"
      : "bg-sun text-ink";

  const progressBars = [
    { label: pick("平假名", "Hiragana"), cur: ov.hira.learned, total: 104, color: isVocal ? "from-[#39c5bb] to-[#7ef9ff]" : "from-[#00d4ff] to-[#2563eb]" },
    { label: pick("片假名", "Katakana"), cur: ov.kata.learned, total: 104, color: isVocal ? "from-[#ff3b9a] to-[#ff85c0]" : "from-[#ffe135] to-[#f59e0b]" },
    { label: pick("核心词（N5–N3）", "Core Vocab (Pre-N5 – N3)"), cur: ov.word.learned, total: ALL_WORDS.length, color: "from-[#10b981] to-[#34d399]" },
    { label: pick("已上线课程", "Completed Lessons"), cur: ov.doneCount, total: ov.totalLessons, color: "from-[#7c5dfa] to-[#c084fc]" },
  ];

  return (
    <>
      {/* ==================== 手机端零滚动海街学习护照（< md） ==================== */}
      <div className="study-page study-page--me flex h-full flex-col justify-between gap-2 overflow-hidden px-3 py-2 md:hidden">
        {/* 紧凑护照卡头 */}
        <div
          className={`relative shrink-0 overflow-hidden border-2 p-3 ${
            isVocal
              ? "vocal-chamfer border-[#39c5bb] bg-[#061822]"
              : "p5-shadow-sm border-white bg-[#060d1f]"
          }`}
        >
          {!isMinimal && (
            <img
              src="/art/scene-coastal-tokyo-800.webp"
              alt=""
              className="study-profile-art pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
            />
          )}
          <div className="relative flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              {isMinimal ? (
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white/25 bg-white/10 font-mono text-lg font-black text-[#7dd3fc]">
                  鯨
                </div>
              ) : (
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border-2 border-white bg-white">
                  <img src="/art/chibi-welcome.webp" alt="" className="study-profile-avatar h-full w-full scale-115 object-cover object-top" />
                </div>
              )}
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 bg-sun/25 px-2 py-0.5 text-[10px] font-black text-sun">
                  <Sparkles className="h-2.5 w-2.5" /> {rank}
                </span>
                <div className="truncate text-base font-black text-white">{pick("海街学习护照", "Study Passport")}</div>
                <div className="text-[11px] text-white/75">{totalXp} XP · {pick(`复习 ${totalReviews} 次`, `${totalReviews} rev`)}</div>
              </div>
            </div>
            <div className="shrink-0 border border-white/30 bg-[#060d1f]/80 px-2.5 py-1.5 text-center">
              <div className="font-mono text-lg font-black leading-none text-sun">{ov.streak}</div>
              <div className="text-[9px] font-bold text-white/70">{pick("连续天", "DAYS")}</div>
            </div>
          </div>
        </div>

        {/* 2 页签切条（总览 = 进度+热力图合屏；设置 = 开关+歌词动效预览） */}
        <div className="grid shrink-0 grid-cols-2 gap-1.5">
          {(
            [
              ["overview", pick("学习总览 · 热力图", "Overview & Heatmap")],
              ["settings", pick("语音与字幕动效", "Audio & Lyric FX")],
            ] as const
          ).map(([k, label]) => (
            <button
              key={`m-me-${k}`}
              type="button"
              onClick={() => setMTab(k)}
              className={`cursor-pointer border py-1.5 text-center text-xs font-black ${
                mTab === k
                  ? isVocal
                    ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                  : "border-white/25 bg-[#081228] text-white/75"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* 页签内容区（高密度 + 矮屏浏览器内部安全滚动防重叠） */}
        <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto border border-white/20 bg-[#081228]/92 p-3 backdrop-blur-xl">
          {mTab === "overview" && (
            <>
              {/* 上部：4 项掌握度进度条 */}
              <div className="shrink-0 space-y-2.5">
                {progressBars.map((b) => {
                  const pct = Math.min(100, Math.round((b.cur / Math.max(1, b.total)) * 100));
                  return (
                    <div key={`m-pb-${b.label}`}>
                      <div className="flex items-center justify-between text-xs font-black">
                        <span className="text-white">{b.label}</span>
                        <span className="font-mono text-[#7dd3fc]">
                          {b.cur} / {b.total} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1 h-2.5 overflow-hidden bg-white/12">
                        <div className={`h-full bg-gradient-to-r ${b.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 中部：3 项核心战绩 KPI 胶囊条 */}
              <div className="grid shrink-0 grid-cols-3 gap-1.5">
                <div className="border border-white/15 bg-white/[0.04] px-2 py-2 text-center">
                  <div className="font-mono text-base font-black text-sun">{ov.today.xp}</div>
                  <div className="text-[10px] font-bold text-white/65">{pick("今日 XP", "Today XP")}</div>
                </div>
                <div className="border border-white/15 bg-white/[0.04] px-2 py-2 text-center">
                  <div className="font-mono text-base font-black text-[#7dd3fc]">{ov.doneCount}</div>
                  <div className="text-[10px] font-bold text-white/65">{pick("已通课程", "Lessons")}</div>
                </div>
                <div className="border border-white/15 bg-white/[0.04] px-2 py-2 text-center">
                  <div className="font-mono text-base font-black text-emerald-300">{ov.hira.learned + ov.kata.learned}</div>
                  <div className="text-[10px] font-bold text-white/65">{pick("已学假名", "Kana")}</div>
                </div>
              </div>

              {/* 下部：35 天打卡热力图同屏展示 */}
              <div className="flex min-h-[168px] flex-1 flex-col justify-between border-t border-white/12 pt-2">
                <div className="mb-1.5 flex shrink-0 items-center justify-between text-[11px] font-black text-white">
                  <span>{pick("最近 35 天学习热力图", "Last 35 Days Activity")}</span>
                  <span className="font-mono text-[10px] text-sun">{totalXp} XP · {pick(`目标 ${s.dailyGoalXp}`, `Goal ${s.dailyGoalXp}`)}</span>
                </div>
                <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-5 gap-1">
                  {calendar.map((c) => (
                    <div
                      key={`m-cal-${c.key}`}
                      className={`flex flex-col items-center justify-center rounded text-[10px] font-black ${level(c.xp)}`}
                    >
                      <span>{c.dayNum}</span>
                      {c.xp > 0 && <span className="text-[8px] leading-none opacity-80">{c.xp}</span>}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {mTab === "settings" && (
            <div className="flex min-h-full flex-col gap-2.5 text-xs">
              {/* 顶部：逐词歌词高亮风格选择 + 实景试听预览 */}
              <div className="flex shrink-0 flex-1 flex-col gap-2">
                <div className="flex shrink-0 items-center justify-between">
                  <span className="flex items-center gap-1 text-xs font-black text-white">
                    <Music2 className="h-3.5 w-3.5 text-sun" />
                    {pick("全站逐词高亮动效", "Live Word-Sync Style")}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakRoleLine("shio", "放課後の屋上で告白するなんて、青春すぎるっ！", s.slowSpeech)}
                    className="inline-flex cursor-pointer items-center gap-1 border border-sun/60 bg-sun/15 px-2.5 py-0.5 text-[10px] font-black text-sun"
                  >
                    <Play className="h-2.5 w-2.5 fill-current" /> {pick("试听", "Play")}
                  </button>
                </div>
                <div className="grid shrink-0 grid-cols-3 gap-1.5">
                  {(
                    [
                      ["halo", pick("星海光晕", "Halo"), pick("半透明光晕 + 底部扫光", "Soft halo + sweep")],
                      ["capsule", pick("高光胶囊", "Capsule"), pick("高对比纯色胶囊弹跳", "Bold pill spring")],
                      ["apple", pick("纯净柔光", "Apple"), pick("无边框渐变柔光发亮", "Minimal gradient")],
                    ] as [KaraokeStyle, string, string][]
                  ).map(([id, name]) => {
                    const active = (s.karaokeStyle ?? "halo") === id;
                    return (
                      <button
                        key={`m-ks-${id}`}
                        type="button"
                        onClick={() => {
                          s.setKaraokeStyle(id);
                          speakRoleLine("shio", "放課後の屋上で告白するなんて、青春すぎるっ！", s.slowSpeech);
                        }}
                        className={`cursor-pointer border py-2 text-center text-[11px] font-black ${
                          active
                            ? isVocal
                              ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                              : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                            : "border-white/20 bg-white/[0.04] text-white/80"
                        }`}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
                <div className="flex min-h-[104px] shrink-0 flex-1 flex-col justify-center border border-white/15 bg-[#060e20]/90 px-3 py-2.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-[#7dd3fc]/85">
                    <span>
                      {isMinimal
                        ? pick("实时预览 · 标准语音（点击上方试听逐词高亮）", "LIVE PREVIEW · NATIVE AUDIO")
                        : pick("实时预览 · 汐（点击上方试听逐词高亮）", "LIVE PREVIEW · SHIO")}
                    </span>
                    <span className="font-mono uppercase text-sun">{s.karaokeStyle ?? "halo"}</span>
                  </div>
                  <div className="mt-2 text-sm font-bold leading-loose tracking-wider text-white">
                    <KaraokeSentence
                      text="放課後の屋上で告白するなんて、青春すぎるっ！"
                      role="shio"
                      styleOverride={s.karaokeStyle ?? "halo"}
                      demoProgress={0.56}
                      seekable={false}
                    />
                  </div>
                  <div className="mt-1 text-[11px] text-white/60">
                    {pick("在放学后的天台告白什么的，也太青春了吧！", "Confessing on the rooftop after school — so youthful!")}
                  </div>
                </div>
              </div>

              {/* 中部：3.0 离线语音引擎状态信息卡 */}
              <div className="flex shrink-0 items-center justify-between gap-2 border border-[#00d4ff]/35 bg-[#091632]/90 px-3 py-2.5">
                <div className="min-w-0">
                  <div className="text-[11px] font-black text-[#7dd3fc]">
                    🎙️ {pick("3.0 高清日语本地人声引擎", "3.0 Native Japanese Voice Pack")}
                  </div>
                  <div className="mt-0.5 truncate text-[10px] text-white/75">
                    {pick(`已内建 ${AUDIO_FILE_COUNT} 条离线原声 · 汐 / 菲比双角色`, `${AUDIO_FILE_COUNT} offline clips · Shio & Phoebe`)}
                  </div>
                </div>
                <span className="shrink-0 bg-emerald-400/20 px-2 py-0.5 font-mono text-[10px] font-black text-emerald-300">
                  READY
                </span>
              </div>

              {/* 底部：核心学习开关 */}
              <div className="shrink-0 space-y-2.5 border-t border-white/12 pt-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-black text-white">{pick("答题音效", "Sound FX")}</div>
                    <div className="text-[10px] text-white/55">{pick("答对、答错时的清脆反馈音", "Crisp feedback SFX")}</div>
                  </div>
                  <Toggle
                    on={s.soundEnabled}
                    onClick={s.toggleSound}
                    ariaLabel={pick("答题音效", "Quiz Sound Effects")}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-black text-white">{pick("慢速朗读（0.65×）", "Slow Speech (0.65×)")}</div>
                    <div className="text-[10px] text-white/55">{pick("零基础听辨与跟读推荐开启", "Recommended for beginners")}</div>
                  </div>
                  <Toggle
                    on={s.slowSpeech}
                    onClick={s.toggleSlowSpeech}
                    ariaLabel={pick("慢速朗读", "Slow Speech")}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-black text-white">{pick("每日目标 XP", "Daily Goal")}</span>
                  <select
                    value={s.dailyGoalXp}
                    onChange={(e) => s.setDailyGoal(Number(e.target.value))}
                    className="border border-white/25 bg-[#12224a] px-2.5 py-1 text-xs font-bold text-white"
                  >
                    <option value={15}>15 XP</option>
                    <option value={30}>30 XP</option>
                    <option value={50}>50 XP</option>
                    <option value={80}>80 XP</option>
                  </select>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => speakJapanese("こんにちは、いっしょにがんばりましょう！", s.slowSpeech)}
                    className="flex-1 cursor-pointer border border-[#00d4ff] bg-[#00d4ff]/20 py-2 text-center font-black text-[#7dd3fc]"
                  >
                    🔊 {pick(`试听 3.0 语音 (${AUDIO_FILE_COUNT})`, `Test Audio (${AUDIO_FILE_COUNT})`)}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(pick("确定清除全部学习进度吗？", "Clear all learning progress?"))) s.resetAll();
                    }}
                    className="cursor-pointer border border-bad/50 bg-bad/20 px-3 py-2 font-black text-[#fda4af]"
                  >
                    {pick("重置", "Reset")}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ==================== 桌面端完整护照（md+ 锐利双主题 HUD） ==================== */}
      <div className="study-page study-page--me mx-auto hidden max-w-3xl space-y-5 px-4 py-7 md:block lg:px-8 lg:py-9">
      {/* 海街学习护照头图（3D TiltedCard） */}
      <TiltedCard
        imageSrc="/art/scene-coastal-tokyo-800.webp"
        altText="海街学习护照"
        captionText={`KUJIRA PASSPORT · ${rank}`}
        rotateAmplitude={isMinimal ? 2 : 5}
        scaleOnHover={1.015}
        className="study-profile-tilt h-[196px] w-full sm:h-[156px]"
        innerClassName={`keep-dark overflow-hidden bg-ink ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb]"
            : "p5-shadow-lg border-2 border-white"
        }`}
        overlayContent={
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-[#060d1f]/94 via-[#060d1f]/70 to-[#060d1f]/35" />
            <div className="keep-dark relative flex h-full flex-col justify-center gap-3.5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-center gap-4">
                <div
                  className={`h-18 w-18 shrink-0 overflow-hidden border-2 border-white bg-white sm:h-20 sm:w-20 ${
                    isVocal ? "vocal-chamfer-sm" : "shadow-[4px_4px_0_#ff2e5b]"
                  }`}
                >
                  <img src="/art/chibi-welcome.webp" alt="鲸鱼娘" className="study-profile-avatar h-full w-full scale-115 object-cover object-top" />
                </div>
                <div className="text-white">
                  {isVocal ? (
                    <span className="vocal-chamfer-sm inline-flex items-center gap-1 border border-[#39c5bb] bg-[#39c5bb]/22 px-2.5 py-0.5 font-mono text-[11px] font-black text-[#7ef9ff]">
                      <Sparkles className="h-3 w-3 text-[#ff3b9a]" /> {rank}
                    </span>
                  ) : (
                    <span className="inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-2.5 py-0.5 font-mono text-[11px] font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
                      <span className="inline-flex skew-x-12 items-center gap-1">
                        <Sparkles className="h-3 w-3 text-[#ff2e5b]" /> {rank}
                      </span>
                    </span>
                  )}
                  <h1 className="mt-1.5 whitespace-nowrap text-xl font-black sm:text-2xl">
                    {pick("海街学习护照", "KUJIRA Study Passport")}
                  </h1>
                  <p className="font-mono text-xs text-white/80">
                    {pick(`总经验 ${totalXp} XP · 累计复习 ${totalReviews} 次`, `${totalXp} Total XP · ${totalReviews} Reviews`)}
                  </p>
                </div>
              </div>

              <div
                className={`flex w-fit items-center gap-2.5 border-2 px-4 py-2.5 text-white ${
                  isVocal
                    ? "vocal-chamfer-sm border-[#39c5bb] bg-[#061822]/90"
                    : "border-[#ffe135] bg-[#060d1f]/90 shadow-[3px_3px_0_#ff2e5b]"
                }`}
              >
                <Flame className={`h-7 w-7 ${ov.streak > 0 ? "fill-[#ffe135] text-[#ffe135]" : "text-white/40"}`} />
                <div>
                  <div className="font-mono text-2xl font-black leading-none text-[#ffe135]">
                    {pick(`${ov.streak} 天`, `${ov.streak}d`)}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white/75">
                    {pick("连续打卡", "DAY STREAK")}
                  </div>
                </div>
              </div>
            </div>
          </>
        }
      />

      {/* 学习掌握度进度条 */}
      <section className="grid gap-3 sm:grid-cols-2">
        {progressBars.map((b) => {
          const pct = Math.min(100, Math.round((b.cur / Math.max(1, b.total)) * 100));
          return (
            <div
              key={b.label}
              className={
                isVocal
                  ? "vocal-chamfer-sm border border-[#39c5bb]/45 bg-[#061822]/92 p-4"
                  : "p5-shadow-sm border-2 border-white/25 bg-[#081228]/95 p-4"
              }
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-black text-white">{b.label}</span>
                <span className="font-mono text-xs font-black tabular-nums text-[#7dd3fc]">
                  {b.cur} / {b.total} ({pct}%)
                </span>
              </div>
              <div className="mt-2.5 h-2.5 overflow-hidden bg-white/12">
                <div className={`h-full bg-gradient-to-r transition-all ${b.color}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </section>

      {/* 最近 5 周热力图 */}
      <section
        className={`relative overflow-hidden p-5 ${
          isVocal
            ? "vocal-chamfer border border-[#39c5bb]/45 bg-[#061822]/92"
            : "p5-shadow border-2 border-white/30 bg-[#060d1f]/95"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={
                isVocal
                  ? "vocal-chamfer-sm border border-[#39c5bb] bg-[#39c5bb]/20 px-2 py-0.5 font-mono text-[10px] font-black text-[#7ef9ff]"
                  : "-skew-x-12 border border-[#050a18] bg-[#ffe135] px-2 py-0.5 font-mono text-[10px] font-black text-[#050a18]"
              }
            >
              <span className={isVocal ? "" : "inline-block skew-x-12"}>ACTIVITY</span>
            </span>
            <h2 className="font-black text-white">{pick("最近 5 周学习记录", "5-Week Activity Matrix")}</h2>
          </div>
          <span className="font-mono text-xs font-bold text-[#7dd3fc]">
            {pick(`每日目标 ${ov.goalXp} XP`, `DAILY GOAL ${ov.goalXp} XP`)}
          </span>
        </div>
        <div className="mt-3.5 grid grid-cols-7 gap-1.5 sm:gap-2">
          {calendar.map((c) => {
            const isToday = c.key === dayKey();
            return (
              <div
                key={c.key}
                title={`${c.label}：${c.xp} XP`}
                className={`flex h-9 items-center justify-center border border-white/10 font-mono text-[11px] font-black tabular-nums transition-transform hover:-translate-y-0.5 ${level(c.xp)} ${
                  isToday
                    ? isVocal
                      ? "border-2 border-[#7ef9ff] shadow-[0_0_12px_rgba(57,197,187,0.55)]"
                      : "border-2 border-[#ffe135] shadow-[2px_2px_0_#ff2e5b]"
                    : ""
                }`}
              >
                {c.dayNum}
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white/58">
          <span>{pick("高亮框为今天，颜色越亮代表当天学得越扎实", "Highlighted tile is today — brighter tiles mean higher XP")}</span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px]">
            {pick("少", "LOW")}
            <i className="h-3 w-3 border border-white/15 bg-white/[0.08]" />
            <i className="h-3 w-3 bg-brand/40" />
            <i className="h-3 w-3 bg-[#3b82f6]" />
            <i className="h-3 w-3 bg-sun" />
            {pick("多", "HIGH")}
          </span>
        </div>
      </section>

      {/* 语音播报逐词高亮动效选择（3 种听歌歌词级风格 · 实时试听） */}
      <section
        className={`relative overflow-hidden p-5 ${
          isVocal
            ? "vocal-chamfer border border-[#39c5bb]/45 bg-[#061822]/92"
            : "p5-shadow border-2 border-white/30 bg-[#060d1f]/95"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={
                  isVocal
                    ? "vocal-chamfer-sm border border-[#ff3b9a] bg-[#ff3b9a]/20 px-2 py-0.5 font-mono text-[10px] font-black text-[#ff85c0]"
                    : "-skew-x-12 border border-[#050a18] bg-[#00d4ff] px-2 py-0.5 font-mono text-[10px] font-black text-[#050a18]"
                }
              >
                <span className={isVocal ? "" : "inline-block skew-x-12"}>VOICE SYNC</span>
              </span>
              <h2 className="flex items-center gap-1.5 font-black text-white">
                <Music2 className="h-4 w-4 text-[#ffe135]" />
                {pick("语音逐词高亮风格（全站句子生效）", "Live Word-Sync Highlight Style")}
              </h2>
            </div>
            <p className="mt-1 text-xs text-white/60">
              {pick(
                "点击任意风格即可选中并试听实景效果；播放中点击句子里的词还可直接跳转复听",
                "Pick a lyric-sync style and preview it live — click any word while playing to seek"
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => speakRoleLine("shio", "放課後の屋上で告白するなんて、青春すぎるっ！", s.slowSpeech)}
            className={`inline-flex cursor-pointer items-center gap-1.5 border-2 px-3 py-1.5 font-mono text-xs font-black transition-all ${
              isVocal
                ? "vocal-chamfer-sm border-[#39c5bb] bg-[#39c5bb]/18 text-[#7ef9ff] hover:bg-[#39c5bb] hover:text-[#05141c]"
                : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#ff2e5b] hover:bg-white"
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {pick("实景试听", "LIVE PREVIEW")}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {(
            [
              {
                id: "halo" as KaraokeStyle,
                name: pick("星海光晕扫光", "Starlight Halo"),
                badge: pick("默认推荐", "DEFAULT"),
                desc: pick("半透明光晕底托 + 底部进度扫光 + 轻柔上浮", "Soft glowing halo + sweep bar + gentle float"),
              },
              {
                id: "capsule" as KaraokeStyle,
                name: pick("高对比胶囊", "Bold Contrast Pill"),
                badge: pick("高对比动感", "BOLD POP"),
                desc: pick("醒目纯色胶囊底框 + 弹跳缩放，一眼锁定当前词", "High-contrast pill badge + spring pop"),
              },
              {
                id: "apple" as KaraokeStyle,
                name: pick("纯净柔光歌词", "Apple Music Glow"),
                badge: pick("纯净无框", "MINIMAL"),
                desc: pick("无底框设计，逐词渐变填色 + 梦幻柔光发亮", "Borderless left-to-right gradient text sweep"),
              },
            ] as const
          ).map((opt) => {
            const active = (s.karaokeStyle ?? "halo") === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  s.setKaraokeStyle(opt.id);
                  speakRoleLine("shio", "放課後の屋上で告白するなんて、青春すぎるっ！", s.slowSpeech);
                }}
                className={`group flex cursor-pointer flex-col justify-between border-2 p-3.5 text-left transition-all ${
                  isVocal ? "vocal-chamfer-sm" : ""
                } ${
                  active
                    ? isVocal
                      ? "border-[#39c5bb] bg-[#0a2a33]/90 shadow-[0_0_16px_rgba(57,197,187,0.3)]"
                      : "p5-shadow-sm border-[#ffe135] bg-[#081228]"
                    : "border-white/15 bg-[#081228]/70 hover:border-white/40"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-white">{opt.name}</span>
                    {active ? (
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center ${
                          isVocal ? "bg-[#39c5bb] text-[#05141c]" : "bg-[#ffe135] text-[#050a18]"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    ) : (
                      <span className="border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white/65">
                        {opt.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-white/60">{opt.desc}</p>
                </div>

                <div className="mt-3 border border-white/15 bg-[#060e20]/90 px-3 py-2.5">
                  <div className="mb-1 font-mono text-[10px] font-bold tracking-wide text-[#7dd3fc]">
                    {pick("PREVIEW · 汐", "PREVIEW · SHIO")}
                  </div>
                  <div className="text-sm font-bold leading-relaxed text-white">
                    <KaraokeSentence
                      text="放課後の屋上で告白するなんて、青春すぎるっ！"
                      role="shio"
                      styleOverride={opt.id}
                      demoProgress={0.56}
                      seekable={false}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 设置 */}
      <section
        className={`divide-y divide-white/12 overflow-hidden ${
          isVocal
            ? "vocal-chamfer border border-[#39c5bb]/45 bg-[#061822]/92"
            : "p5-shadow border-2 border-white/30 bg-[#060d1f]/95"
        }`}
      >
        <div className="flex items-center gap-2.5 px-5 py-4">
          <span
            className={
              isVocal
                ? "vocal-chamfer-sm border border-[#39c5bb] bg-[#39c5bb]/20 px-2 py-0.5 font-mono text-[10px] font-black text-[#7ef9ff]"
                : "-skew-x-12 border border-[#050a18] bg-[#ff2e5b] px-2 py-0.5 font-mono text-[10px] font-black text-white"
            }
          >
            <span className={isVocal ? "" : "inline-block skew-x-12"}>SYSTEM</span>
          </span>
          <h2 className="font-black text-white">{pick("学习引擎设置", "Engine Settings")}</h2>
        </div>
        <Row
          icon={<Volume2 className="h-4.5 w-4.5 text-[#7dd3fc]" />}
          title={pick("答题音效", "Quiz Sound Effects")}
          desc={pick("答对、答错时的清脆提示音", "Audio cues for correct & wrong answers")}
        >
          <Toggle
            on={s.soundEnabled}
            onClick={s.toggleSound}
            isVocal={isVocal}
            ariaLabel={pick("答题音效", "Quiz Sound Effects")}
          />
        </Row>
        <Row
          icon={<Snail className="h-4.5 w-4.5 text-[#ffe135]" />}
          title={pick("慢速朗读（0.65×）", "Slow Speech (0.65×)")}
          desc={pick("零基础跟读听辨推荐打开", "Recommended for beginner shadowing")}
        >
          <Toggle
            on={s.slowSpeech}
            onClick={s.toggleSlowSpeech}
            isVocal={isVocal}
            ariaLabel={pick("慢速朗读", "Slow Speech")}
          />
        </Row>
        <Row
          icon={<Target className="h-4.5 w-4.5 text-[#ffe135]" />}
          title={pick("每日目标", "Daily XP Goal")}
          desc={pick("每天希望完成的学习经验", "Target experience points per day")}
        >
          <select
            value={s.dailyGoalXp}
            onChange={(e) => s.setDailyGoal(Number(e.target.value))}
            className="border-2 border-white/25 bg-[#081228] px-3 py-1.5 font-mono text-xs font-black text-white outline-none focus:border-[#ffe135]"
          >
            <option value={15}>{pick("轻松 15 XP", "Casual 15 XP")}</option>
            <option value={30}>{pick("正常 30 XP", "Regular 30 XP")}</option>
            <option value={50}>{pick("认真 50 XP", "Serious 50 XP")}</option>
            <option value={80}>{pick("冲刺 80 XP", "Sprint 80 XP")}</option>
          </select>
        </Row>
        <Row
          icon={<Headphones className="h-4.5 w-4.5 text-[#7dd3fc]" />}
          title={pick("日语本地语音库", "Local 3.0 Japanese Voice Bank")}
          desc={
            AUDIO_FILE_COUNT > 0
              ? pick(
                  `已预置 ${AUDIO_FILE_COUNT} 条 3.0 专属日语 MP3 到本地，零延迟、零接口费用`,
                  `${AUDIO_FILE_COUNT} pre-generated 3.0 Japanese MP3 clips ready offline`
                )
              : voice === "no"
              ? pick("当前浏览器缺少日语语音，建议用 Chrome / Edge / Safari", "Japanese TTS unavailable in this browser")
              : voice === "yes"
              ? pick("日语语音可用", "Japanese voice ready")
              : pick("检测中…", "Checking…")
          }
        >
          <button
            type="button"
            onClick={() => speakJapanese("こんにちは、いっしょにがんばりましょう！", s.slowSpeech)}
            className="btn btn-ghost h-9 shrink-0 px-3.5 text-xs sm:text-sm"
          >
            {pick("试听", "Test")}
          </button>
        </Row>
        <Row
          icon={<Trash2 className="h-4.5 w-4.5 text-[#fda4af]" />}
          title={pick("重置学习进度", "Reset All Progress")}
          desc={pick("清除本设备上的全部记录，无法恢复", "Clears all local browser progress permanently")}
        >
          <button
            type="button"
            onClick={() => {
              if (window.confirm(pick("确定清除全部学习进度吗？此操作无法恢复。", "Clear all learning progress? This cannot be undone."))) {
                s.resetAll();
              }
            }}
            className="cursor-pointer border-2 border-[#ff2e5b]/70 bg-[#ff2e5b]/15 px-3 py-1.5 font-mono text-xs font-black text-[#fda4af] transition-colors hover:bg-[#ff2e5b] hover:text-white"
          >
            {pick("重置", "RESET")}
          </button>
        </Row>
      </section>

      <p className="text-center text-xs leading-relaxed text-white/48">
        {pick(
          "学习记录保存在当前浏览器本地。更换设备或清理缓存会丢失进度。",
          "All progress is stored locally in your browser. Clearing site data resets progress."
        )}
      </p>
      </div>
    </>
  );
}

function Row({ icon, title, desc, children }: { icon: React.ReactNode; title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-5 py-4">
      <span className="grid h-9 w-9 shrink-0 place-items-center border border-white/25 bg-[#081228] text-white">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-black text-white">{title}</div>
        <div className="text-xs text-white/58">{desc}</div>
      </div>
      {children}
    </div>
  );
}

function Toggle({
  on,
  onClick,
  isVocal,
  ariaLabel,
}: {
  on: boolean;
  onClick: () => void;
  isVocal?: boolean;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`relative flex h-7 w-14 shrink-0 cursor-pointer items-center border-2 font-mono text-[9px] font-black transition-colors ${
        on
          ? isVocal
            ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
            : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
          : "border-white/25 bg-[#081228] text-white/55"
      }`}
    >
      <span className={`w-full px-1.5 ${on ? "text-left" : "text-right"}`}>{on ? "ON" : "OFF"}</span>
      <span
        className={`absolute top-0.5 h-5 w-5 border border-[#050a18] bg-white transition-all ${
          on ? "left-[29px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

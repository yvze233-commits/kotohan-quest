"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Clapperboard, Layers, RotateCw, Sparkles } from "lucide-react";
import { ALL_WORDS, getItem, kataId, StudyItem } from "@/data/course";
import { ALL_KANA } from "@/data/gojuonFull";
import { getKanaCardVisual } from "@/data/kanaArt";
import { getKanaScene } from "@/data/kanaScenes";
import { getWordArt } from "@/data/wordArt";
import { formatInterval, formatUntil, nextInterval, SrsGrade } from "@/lib/srs";
import { sfxComplete, sfxCorrect, sfxWrong, speakJapanese } from "@/lib/audio";
import { useOverview } from "@/lib/useOverview";
import { useI18n } from "@/lib/i18n";
import { locWordMeaning } from "@/data/enContent";
import { useHydrated, useProgress } from "@/store/useProgress";
import { isMinimalTheme, useStory } from "@/store/useStory";
import { SpeakButton } from "@/components/SpeakButton";
import { WhaleCompanion } from "@/components/WhaleCompanion";
import { WordScenarioDeck } from "@/components/WordScenarioDeck";
import { QuizReactionPop } from "@/components/QuizReactionPop";
import KaraokeSentence from "@/components/KaraokeSentence";
import type { ReactionMood } from "@/data/reactionGifs";

const SESSION_SIZE = 30;
const SAMPLE_PREVIEW_IDS = [
  ALL_KANA[0]?.id ?? "a",
  kataId(ALL_KANA[4] ?? ALL_KANA[0]),
  ...ALL_WORDS.slice(0, 3).map((w) => w.id),
];

const KIND_LABEL: Record<StudyItem["kind"], string> = { hira: "平假名", kata: "片假名", word: "核心词" };

export default function ReviewPage() {
  const hydrated = useHydrated();
  if (!hydrated) {
    return (
      <article className="mx-auto max-w-4xl bg-[#060d1f] px-6 py-10 text-white">
        <h1 className="text-2xl font-black">SRS 艾宾浩斯遗忘曲线 3D 翻卡日语复习台</h1>
        <p className="mt-2 text-sm leading-relaxed text-white/80">
          鯨語 KUJIRA 内置艾宾浩斯遗忘曲线（Spaced Repetition）翻卡复习系统，自动追踪你学过的 104 五十音平片假名与全部核心日语词汇，在记忆临界点智能排程复习，配场景插画与离线 3.0 日语原声，无需注册即可本地持久保存。
        </p>
        <ul className="mt-4 list-disc space-y-1.5 pl-5 text-xs text-white/80">
          <li>支持键盘快捷键（空格翻面，数字键 1–4 评级）与手机端单屏零滚动轻点操作</li>
          <li>覆盖平假名 104 音、片假名 104 音与 N5–N3 核心场景词汇</li>
          <li><Link href="/vocab" className="underline">前往高频常用词 512 场景词场</Link></li>
          <li><Link href="/about" className="underline">了解鯨語 KUJIRA 教学方法与课程体系</Link></li>
        </ul>
      </article>
    );
  }
  return <Review />;
}

function Review() {
  const ov = useOverview();
  const records = useProgress((s) => s.records);
  const { pick } = useI18n();
  const lobbyUiTheme = useStory((s) => s.lobbyUiTheme) ?? "paper";
  const isVocal = lobbyUiTheme === "vocal";
  const isMinimal = isMinimalTheme(lobbyUiTheme);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [practiceMode, setPracticeMode] = useState(false);
  const [done, setDone] = useState(0);
  const [streakGood, setStreakGood] = useState(0);
  const [reaction, setReaction] = useState<{ mood: ReactionMood; seed: number; combo: number } | null>(null);

  useEffect(() => {
    if (!reaction) return;
    const t = window.setTimeout(() => setReaction(null), 1650);
    return () => window.clearTimeout(t);
  }, [reaction]);

  const learnedIds = Object.keys(records).filter((id) => Boolean(getItem(id)));

  const startDue = () => {
    setDone(0);
    setPracticeMode(false);
    setQueue(ov.due.slice(0, SESSION_SIZE).map((r) => r.id));
  };

  const startPractice = () => {
    setDone(0);
    setPracticeMode(true);
    const pool = learnedIds.length > 0 ? learnedIds.slice(0, 15) : SAMPLE_PREVIEW_IDS.filter((id) => Boolean(getItem(id)));
    setQueue(pool);
  };

  const slow = useProgress((s) => s.slowSpeech);
  if (queue === null) {
    const masteryCards = [
      { k: pick("平假名", "Hiragana"), v: ov.hira, total: 104, color: isVocal ? "from-[#39c5bb] to-[#7ef9ff]" : "from-[#00d4ff] to-[#2563eb]" },
      { k: pick("片假名", "Katakana"), v: ov.kata, total: 104, color: isVocal ? "from-[#ff3b9a] to-[#ff85c0]" : "from-[#ffe135] to-[#f59e0b]" },
      { k: pick("核心词", "Core Vocab"), v: ov.word, total: ALL_WORDS.length, color: "from-[#10b981] to-[#34d399]" },
    ];
    const previewSourceIds =
      ov.due.length > 0
        ? ov.due.slice(0, 3).map((r) => r.id)
        : learnedIds.length > 0
        ? learnedIds.slice(0, 3)
        : SAMPLE_PREVIEW_IDS.slice(0, 3);
    const previewItems = previewSourceIds
      .map((id) => getItem(id))
      .filter((x): x is StudyItem => Boolean(x));

    return (
      <>
        {/* ==================== 手机端零滚动 SRS 复习大厅（< md） ==================== */}
        <div className="study-page study-page--review flex h-full flex-col justify-between gap-2 overflow-hidden px-3 py-2 md:hidden">
          <div
            className={`no-scrollbar relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto border-2 p-3 backdrop-blur-xl ${
              isVocal
                ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
                : "p5-shadow-sm border-white bg-[#060d1f]/95"
            }`}
          >
            {isMinimal ? (
              <div className="flex shrink-0 items-end justify-between rounded-xl border border-white/20 bg-[#081228] p-3.5">
                <div>
                  <span className="font-mono text-[10px] font-bold tracking-wider text-[#7dd3fc]">
                    SRS · EBBINGHAUS SPACED REPETITION
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-mono text-4xl font-black leading-none text-[#ffe135]">{ov.dueCount}</span>
                    <span className="text-xs font-bold text-white/80">{pick("张卡片到期待复习", "cards due now")}</span>
                  </div>
                </div>
                <span className="border border-white/20 bg-white/5 px-2.5 py-1 font-mono text-[10px] font-bold text-[#7dd3fc]">
                  {pick(`共 ${learnedIds.length} 卡`, `${learnedIds.length} Total`)}
                </span>
              </div>
            ) : (
              <div className="keep-dark relative h-[22dvh] min-h-[108px] max-h-[172px] w-full shrink-0 overflow-hidden border border-white/25 bg-ink">
                <img src="/art/card-srs-review-800.webp" alt="" className="study-review-art h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f]/95 via-[#060d1f]/40 to-transparent" />
                <span
                  className={`absolute left-2.5 top-2 px-2 py-0.5 font-mono text-[9px] font-black tracking-wider ${
                    isVocal ? "bg-[#39c5bb] text-[#05141c]" : "bg-[#ff2e5b] text-white"
                  }`}
                >
                  SRS · EBBINGHAUS
                </span>
                <div className="absolute inset-x-3 bottom-2 flex items-end justify-between">
                  <div>
                    <div className={`font-mono text-4xl font-black leading-none ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                      {ov.dueCount}
                    </div>
                    <div className="mt-0.5 text-xs font-black text-white/90">
                      {pick("张卡片到期待复习", "cards due now")}
                    </div>
                  </div>
                  <span className="border border-white/30 bg-[#060d1f]/80 px-2 py-0.5 font-mono text-[10px] font-black text-[#7dd3fc]">
                    {pick(`共 ${learnedIds.length} 卡`, `${learnedIds.length} Total`)}
                  </span>
                </div>
              </div>
            )}

            {/* 3 项掌握度迷你条 */}
            <div className="grid shrink-0 grid-cols-3 gap-1.5">
              {masteryCards.map((x) => {
                const pct = Math.min(100, Math.round((x.v.learned / x.total) * 100));
                return (
                  <div key={`m-mc-${x.k}`} className="border border-white/20 bg-white/[0.04] p-2">
                    <div className="truncate text-[10px] font-bold text-white/70">{x.k}</div>
                    <div className="mt-0.5 font-mono text-sm font-black text-white">
                      {x.v.learned}<span className="text-[10px] text-white/45">/{x.total}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden bg-white/12">
                      <div className={`h-full bg-gradient-to-r ${x.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 即将抽到的 3 张卡片预览条（点击即发音，完整 3 列撑满 + 矮屏保最小高度） */}
            <div className="flex min-h-[120px] flex-1 flex-col gap-1.5">
              <div className="flex shrink-0 items-center justify-between">
                <span className="text-[10px] font-black tracking-wider text-[#7dd3fc]">
                  {ov.dueCount > 0
                    ? pick("⚡ 即将复习队列预览（点击试听）", "⚡ UP NEXT IN QUEUE (TAP AUDIO)")
                    : pick("✨ 精选 3D 翻卡预览（点击试听）", "✨ SAMPLE DECK PREVIEW (TAP AUDIO)")}
                </span>
                <span className="font-mono text-[10px] text-white/55">3D FLIP</span>
              </div>
              <div className="grid min-h-0 flex-1 grid-cols-3 gap-2">
                {previewItems.map((it) => (
                  <button
                    key={`m-prev-${it.id}`}
                    type="button"
                    onClick={() => speakJapanese(it.speak, slow)}
                    className={`flex cursor-pointer flex-col items-center justify-center gap-1 border px-2 py-3 text-center transition-all active:scale-[0.98] ${
                      isVocal
                        ? "vocal-chamfer-sm border-[#39c5bb]/45 bg-[#0a2330]/90"
                        : "border-white/25 bg-[#0a1634]/95"
                    }`}
                  >
                    <span className="bg-white/10 px-1.5 py-0.5 text-[9px] font-black text-[#7dd3fc]">{KIND_LABEL[it.kind]}</span>
                    <span className="jp my-1 max-w-full truncate text-2xl font-black leading-none text-white" lang="ja">
                      {it.front}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-white/65">{it.romaji}</span>
                    <span className={`line-clamp-2 text-[10px] font-black leading-tight ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                      {it.meaning}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* 核心开练按钮 */}
            <div className="shrink-0 space-y-1.5">
              {ov.dueCount > 0 ? (
                <button
                  type="button"
                  onClick={startDue}
                  className={`flex w-full cursor-pointer items-center justify-center gap-2 border-2 py-2.5 text-sm font-black ${
                    isVocal
                      ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                  }`}
                >
                  <Layers className="h-4 w-4" />
                  {pick(`开始复习 ${Math.min(ov.dueCount, SESSION_SIZE)} 张`, `Start Review (${Math.min(ov.dueCount, SESSION_SIZE)})`)}
                </button>
              ) : (
                <Link
                  href={ov.nextLesson ? `/lesson/${ov.nextLesson.id}` : "/"}
                  className={`flex w-full items-center justify-center gap-2 border-2 py-2.5 text-sm font-black ${
                    isVocal
                      ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                  }`}
                >
                  {ov.nextLesson
                    ? pick(`去学第 ${ov.nextLesson.no} 课`, `Study Lesson ${ov.nextLesson.no}`)
                    : pick("返回主大厅", "Back to Lobby")}
                </Link>
              )}
              <button
                type="button"
                onClick={startPractice}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 border border-white/30 bg-white/10 py-2 text-xs font-black text-white"
              >
                <Layers className="h-3.5 w-3.5 text-[#7dd3fc]" />
                {learnedIds.length > 0
                  ? pick(`自由 3D 翻卡热身 (${Math.min(learnedIds.length, 15)})`, `Free 3D Practice (${Math.min(learnedIds.length, 15)})`)
                  : pick("体验 3D 翻卡演示", "Try 3D Flashcard Demo")}
              </button>
            </div>
          </div>
        </div>

        <div className="study-page study-page--review mx-auto hidden max-w-4xl px-4 py-7 md:block lg:px-8 lg:py-9">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            {isVocal ? (
              <span className="vocal-chamfer-sm inline-flex items-center gap-1.5 border border-[#39c5bb] bg-[#39c5bb]/18 px-3 py-0.5 font-mono text-[11px] font-black text-[#7ef9ff]">
                <Sparkles className="h-3.5 w-3.5 text-[#ff3b9a]" /> BEAT REVIEW // {pick("SRS 艾宾浩斯遗忘曲线", "SPACED REPETITION")}
              </span>
            ) : (
              <span className="p5-shadow-sm inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 font-mono text-[11px] font-black text-[#050a18]">
                <span className="inline-flex skew-x-12 items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#ff2e5b]" /> TRAINING // {pick("SRS 艾宾浩斯遗忘曲线", "SPACED REPETITION")}
                </span>
              </span>
            )}
            <h1 className="mt-2.5 text-2xl font-black tracking-tight text-white sm:text-4xl">
              {pick("记忆翻卡特训台", "SRS Flashcard Training")}
            </h1>
            <p className="mt-1 text-sm text-white/65">
              {pick(
                "先独立回想再 3D 翻面核对，系统会在你快忘记的临界点提醒巩固。",
                "Recall actively, flip 3D cards with 3 real-life audio scenes, and lock memories right before forgetting."
              )}
            </p>
          </div>
          <span
            className={
              isVocal
                ? "vocal-chamfer-sm border border-[#39c5bb]/50 bg-[#061822] px-3.5 py-1.5 font-mono text-xs font-black text-[#7ef9ff]"
                : "p5-shadow-sm -skew-x-12 border-2 border-white/60 bg-[#081228] px-3.5 py-1.5 font-mono text-xs font-black text-[#00d4ff]"
            }
          >
            <span className={isVocal ? "" : "inline-block skew-x-12"}>
              {pick(`总入库 ${learnedIds.length} 张记忆卡`, `${learnedIds.length} Cards in Deck`)}
            </span>
          </span>
        </div>

        {/* 主复习游戏风面板 */}
        <div
          className={`mt-6 overflow-hidden backdrop-blur-xl md:grid md:grid-cols-[290px_1fr] ${
            isVocal
              ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/92"
              : "p5-shadow-lg border-2 border-white bg-[#060d1f]/95"
          }`}
        >
          <div className="keep-dark relative min-h-[200px] overflow-hidden bg-ink">
            <img src="/art/card-srs-review-800.webp" alt="" className="study-review-art h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f]/95 via-[#060d1f]/45 to-transparent" />
            <div className="absolute inset-x-5 bottom-5 text-white">
              <div
                className={`font-mono text-5xl font-black leading-none ${
                  isVocal ? "text-[#5cece6] [text-shadow:0_0_24px_rgba(57,197,187,0.65)]" : "text-[#ffe135] [text-shadow:4px_4px_0_#ff2e5b]"
                }`}
              >
                {ov.dueCount}
              </div>
              <div className="mt-1.5 text-sm font-black text-white/90">
                {pick("张卡片到期待复习", "cards due for review")}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 p-6">
            {ov.dueCount > 0 ? (
              <>
                <div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-black ${
                      isVocal ? "bg-[#ff3b9a] text-white" : "bg-[#ffe135] text-[#050a18]"
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" /> {pick("趁热巩固", "READY TO TRAIN")}
                  </span>
                  <h2 className="mt-2.5 text-xl font-black text-white">
                    {pick(
                      `现在复习 ${Math.min(ov.dueCount, SESSION_SIZE)} 张，只要 3 分钟`,
                      `Review ${Math.min(ov.dueCount, SESSION_SIZE)} cards now (~3 min)`
                    )}
                  </h2>
                  <p className="mt-1 text-sm text-white/70">
                    {pick(
                      "支持键盘快捷操作：空格翻面，按 1~4 快速评价记忆程度。",
                      "Keyboard shortcuts: Space to flip, keys 1–4 to rate recall."
                    )}
                  </p>
                </div>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={startDue}
                    className="btn btn-primary h-12 flex-1 text-sm sm:text-base"
                  >
                    <Layers className="h-5 w-5" /> {pick("开始 3D 翻卡复习", "Start 3D Review")}
                  </button>
                  <button
                    type="button"
                    onClick={startPractice}
                    className="btn btn-ghost h-12 shrink-0 px-4 text-xs sm:text-sm"
                  >
                    {pick(
                      `自由热身 (${Math.min(learnedIds.length || SAMPLE_PREVIEW_IDS.length, 15)})`,
                      `Free Practice (${Math.min(learnedIds.length || SAMPLE_PREVIEW_IDS.length, 15)})`
                    )}
                  </button>
                </div>
              </>
            ) : (
              <>
                <WhaleCompanion
                  pose="review"
                  badge={ov.upcoming ? pick("今日已清空", "All Clear") : pick("等待入库", "Empty Deck")}
                  tone={ov.upcoming ? "ok" : "default"}
                  text={
                    ov.upcoming
                      ? pick(
                          `太棒啦！目前没有到期卡片，下一张将在 ${formatUntil(ov.upcoming.nextReviewAt)}提醒你复习。`,
                          `Awesome! Zero due cards right now — next review coming up soon.`
                        )
                      : pick(
                          "先去学完第 1 课，学过的假名和单词会自动变成 3D 插画复习卡出现在这里！",
                          "Finish Lesson 1 and every kana & word you study automatically becomes a 3D flashcard here!"
                        )
                  }
                />
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    href={ov.nextLesson ? `/lesson/${ov.nextLesson.id}` : "/"}
                    className="btn btn-primary h-12 flex-1 text-sm"
                  >
                    {ov.nextLesson
                      ? pick(`去学第 ${ov.nextLesson.no} 课：${ov.nextLesson.title}`, `Study Lesson ${ov.nextLesson.no}`)
                      : pick("回到海街大厅", "Back to Lobby")}
                  </Link>
                  <button
                    type="button"
                    onClick={startPractice}
                    className="btn btn-ghost h-12 shrink-0 px-4 text-sm"
                  >
                    <Layers className="h-4 w-4 text-[#7dd3fc]" />
                    {learnedIds.length > 0
                      ? pick(`提前 3D 练习 (${Math.min(learnedIds.length, 15)})`, `Practice Deck (${Math.min(learnedIds.length, 15)})`)
                      : pick("体验 3D 翻卡", "Try 3D Demo")}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* 记忆库掌握度 */}
        <div className="mt-6 grid gap-3.5 sm:grid-cols-3">
          {masteryCards.map((x) => {
            const pct = Math.min(100, Math.round((x.v.learned / x.total) * 100));
            return (
              <div
                key={x.k}
                className={
                  isVocal
                    ? "vocal-chamfer-sm border border-[#39c5bb]/40 bg-[#061822]/90 p-4"
                    : "p5-shadow-sm border-2 border-white/25 bg-[#081228]/95 p-4"
                }
              >
                <div className="flex items-center justify-between text-xs font-bold text-white/70">
                  <span>{x.k}</span>
                  <span className="bg-ok/20 px-2 py-0.5 font-mono text-[11px] font-black text-[#86efac]">
                    {pick(`已掌握 ${x.v.mastered}`, `Mastered ${x.v.mastered}`)}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="font-mono text-2xl font-black text-white">{x.v.learned}</span>
                  <span className="font-mono text-xs font-semibold text-white/55">/ {x.total}</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden bg-white/12">
                  <div className={`h-full bg-gradient-to-r ${x.color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-3.5 text-center text-xs text-white/50">
          {pick("「已掌握」= 间隔一周以上依然能准确回想", "Mastered = accurately recalled after a 7+ day interval")}
        </p>
        </div>
      </>
    );
  }

  if (queue.length === 0) {
    return (
      <div className="study-page study-page--review mx-auto flex max-w-lg flex-col items-center px-4 py-12 text-center">
        <div
          className={`w-full p-7 ${
            isVocal
              ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/95"
              : "p5-shadow-lg border-2 border-white bg-[#060d1f]/96"
          }`}
        >
          <div className="flex items-center justify-center gap-3">
            <img src="/art/reactions/shio-cheer.gif" alt="汐欢呼" className="h-28 w-28 object-contain drop-shadow-xl" />
            <img src="/art/reactions/phoebe-star.gif" alt="菲比举星" className="h-28 w-28 object-contain drop-shadow-xl" />
          </div>
          <div className="mt-4">
            <span
              className={
                isVocal
                  ? "vocal-chamfer-sm inline-block border border-[#39c5bb] bg-[#39c5bb]/20 px-3 py-0.5 font-mono text-xs font-black text-[#7ef9ff]"
                  : "p5-shadow-sm inline-block -skew-x-12 border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 font-mono text-xs font-black text-[#050a18]"
              }
            >
              <span className={isVocal ? "jp" : "jp inline-block skew-x-12"} lang="ja">
                CLEAR // おつかれさま！
              </span>
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-black text-white">
            {pick("本轮复习完成！", "Review Session Clear!")}
          </h1>
          <p className="mt-1.5 text-sm text-white/68">
            {pick(
              `复习了 ${done} 张卡片，遗忘曲线已为你重新排程。`,
              `Reviewed ${done} cards — your spaced-repetition schedule is updated.`
            )}
          </p>
          <div className="mt-6 flex w-full flex-col gap-3">
            {ov.dueCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setDone(0);
                  setQueue(ov.due.slice(0, SESSION_SIZE).map((r) => r.id));
                }}
                className="btn btn-primary h-12"
              >
                {pick(`再来一轮（还有 ${ov.dueCount} 张）`, `Another Round (${ov.dueCount} due)`)}
              </button>
            )}
            <Link href="/" className="btn btn-ghost h-12">
              {pick("返回海街大厅", "Back to Lobby")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {reaction && (
        <div className="pointer-events-none fixed bottom-24 right-4 z-40 sm:bottom-8 sm:right-8">
          <QuizReactionPop mood={reaction.mood} seed={reaction.seed} combo={reaction.combo} />
        </div>
      )}
      <ReviewCard
        key={`${queue[0]}-${done}`}
        itemId={queue[0]}
        remaining={queue.length}
        done={done}
        practiceMode={practiceMode}
        onGraded={(grade) => {
          const nextDone = done + 1;
          setDone(nextDone);
          const nextStreak = grade >= 3 ? streakGood + 1 : 0;
          setStreakGood(nextStreak);
          const mood: ReactionMood = grade <= 2 ? "wrong" : grade === 4 || nextStreak >= 3 ? "combo" : "correct";
          setReaction({ mood, seed: nextDone + grade, combo: nextStreak });
          setQueue((q) => {
            const [head, ...rest] = q!;
            const nq = grade === 1 ? [...rest, head] : rest;
            if (nq.length === 0) sfxComplete(useProgress.getState().soundEnabled);
            return nq;
          });
        }}
        onExit={() => {
          setReaction(null);
          setStreakGood(0);
          setQueue(null);
        }}
      />
    </>
  );
}

function ReviewCard({
  itemId,
  remaining,
  done,
  practiceMode,
  onGraded,
  onExit,
}: {
  itemId: string;
  remaining: number;
  done: number;
  practiceMode: boolean;
  onGraded: (g: SrsGrade) => void;
  onExit: () => void;
}) {
  const item = getItem(itemId)!;
  const record = useProgress((s) => s.records[itemId]);
  const review = useProgress((s) => s.review);
  const sound = useProgress((s) => s.soundEnabled);
  const slow = useProgress((s) => s.slowSpeech);
  const { locale, pick } = useI18n();
  const isVocal = (useStory((s) => s.lobbyUiTheme) ?? "paper") === "vocal";
  const [shown, setShown] = useState(false);

  const reveal = useCallback(() => {
    setShown(true);
    speakJapanese(item.speak, slow);
  }, [item.speak, slow]);

  const grade = useCallback(
    (g: SrsGrade) => {
      if (!practiceMode) review(itemId, g);
      if (g === 1) sfxWrong(sound);
      else sfxCorrect(sound);
      onGraded(g);
    },
    [practiceMode, review, itemId, sound, onGraded]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!shown && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        reveal();
      } else if (shown && /^[1-4]$/.test(e.key)) {
        grade(Number(e.key) as SrsGrade);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shown, reveal, grade]);

  const grades: { g: SrsGrade; label: string; cls: string; keyCls: string }[] = [
    {
      g: 1,
      label: pick("忘了", "Again"),
      cls: "border-[#ff2e5b] bg-[#ff2e5b]/16 text-[#fda4af] hover:bg-[#ff2e5b] hover:text-white",
      keyCls: "bg-[#ff2e5b] text-white",
    },
    {
      g: 2,
      label: pick("模糊", "Hard"),
      cls: "border-[#ffe135]/75 bg-[#ffe135]/14 text-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]",
      keyCls: "bg-[#ffe135] text-[#050a18]",
    },
    {
      g: 3,
      label: pick("记得", "Good"),
      cls: "border-emerald-400/75 bg-emerald-500/16 text-[#86efac] hover:bg-emerald-400 hover:text-[#050a18]",
      keyCls: "bg-emerald-400 text-[#050a18]",
    },
    {
      g: 4,
      label: pick("秒答", "Easy"),
      cls: isVocal
        ? "border-[#39c5bb] bg-[#39c5bb]/18 text-[#7ef9ff] hover:bg-[#39c5bb] hover:text-[#05141c]"
        : "border-[#00d4ff] bg-[#00d4ff]/16 text-[#7dd3fc] hover:bg-[#00d4ff] hover:text-[#050a18]",
      keyCls: isVocal ? "bg-[#39c5bb] text-[#05141c]" : "bg-[#00d4ff] text-[#050a18]",
    },
  ];

  const isKana = item.kind !== "word";
  const kanaVisual = isKana ? getKanaCardVisual(item.romaji, 0) : null;
  const kanaScene = isKana ? getKanaScene(item.romaji) : null;
  const artSrc = isKana ? kanaVisual?.src : getWordArt(item.id);
  const total = done + remaining;

  return (
    <div className="study-page study-page--review px-4 py-6 lg:py-9">
      <div className="mx-auto flex max-w-xl flex-col">
        {/* 顶部进度 HUD */}
        <div className="flex items-center gap-3 text-sm">
          <button
            type="button"
            onClick={onExit}
            className={`cursor-pointer border-2 px-3 py-1 font-mono text-xs font-black transition-all ${
              isVocal
                ? "vocal-chamfer-sm border-[#39c5bb]/55 bg-[#061822] text-[#7ef9ff] hover:bg-[#39c5bb] hover:text-[#05141c]"
                : "border-white/35 bg-[#081228] text-white/90 hover:border-[#ffe135] hover:text-[#ffe135]"
            }`}
          >
            ← {pick("结束", "EXIT")}
          </button>
          <div className="h-3 flex-1 overflow-hidden border border-white/25 bg-[#081228]">
            <div
              className={`h-full transition-all duration-300 ${
                isVocal
                  ? "bg-gradient-to-r from-[#39c5bb] via-[#7ef9ff] to-[#ff3b9a]"
                  : "bg-gradient-to-r from-[#00d4ff] via-[#ffe135] to-[#ff2e5b]"
              }`}
              style={{ width: `${(done / Math.max(1, total)) * 100}%` }}
            />
          </div>
          <span
            className={`shrink-0 px-2.5 py-1 font-mono text-xs font-black tabular-nums ${
              isVocal
                ? "vocal-chamfer-sm border border-[#39c5bb]/50 bg-[#061822] text-[#7ef9ff]"
                : "p5-shadow-sm -skew-x-12 border-2 border-white/60 bg-[#081228] text-[#ffe135]"
            }`}
          >
            <span className={isVocal ? "" : "inline-block skew-x-12"}>
              {pick(`剩余 ${remaining}`, `${remaining} LEFT`)}
            </span>
          </span>
        </div>

        {/* 3D 翻面卡片 + 锐利牌堆厚度层 */}
        <div className="relative mt-6 [perspective:1200px]">
          {remaining > 2 && (
            <div
              aria-hidden
              className={`pointer-events-none absolute inset-x-5 top-4 bottom-[-10px] rotate-[1.4deg] border-2 ${
                isVocal
                  ? "vocal-chamfer border-[#ff3b9a]/40 bg-[#061822]/80"
                  : "border-[#ff2e5b]/45 bg-[#081228]/85"
              }`}
            />
          )}
          {remaining > 1 && (
            <div
              aria-hidden
              className={`pointer-events-none absolute inset-x-2.5 top-2 bottom-[-5px] -rotate-[1.2deg] border-2 ${
                isVocal
                  ? "vocal-chamfer border-[#39c5bb]/55 bg-[#061822]/90"
                  : "border-[#ffe135]/55 bg-[#060d1f]/90"
              }`}
            />
          )}

          <div
            onClick={() => !shown && reveal()}
            className={`relative min-h-[465px] w-full transition-transform duration-500 [transform-style:preserve-3d] sm:min-h-[455px] ${
              shown ? "[transform:rotateY(180deg)]" : "cursor-pointer"
            }`}
          >
            {/* 正面：纯净主动回忆 */}
            <div
              className={`absolute inset-0 flex flex-col items-center justify-between overflow-hidden p-7 text-center backdrop-blur-xl [backface-visibility:hidden] ${
                isVocal
                  ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/96"
                  : "p5-shadow-lg border-2 border-white bg-[#060d1f]/98"
              }`}
            >
              {isVocal && <div className="vocal-prism-bar pointer-events-none absolute inset-x-0 top-0 h-[3px]" />}
              {!isVocal && <div className="p5-halftone pointer-events-none absolute inset-0 opacity-20" />}

              <div className="relative z-10 flex w-full items-center justify-between">
                <span
                  className={
                    isVocal
                      ? "vocal-chamfer-sm border border-[#39c5bb] bg-[#39c5bb]/20 px-3 py-0.5 font-mono text-xs font-black text-[#7ef9ff]"
                      : "-skew-x-12 border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                  }
                >
                  <span className={isVocal ? "" : "inline-block skew-x-12"}>{KIND_LABEL[item.kind]}</span>
                </span>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-white/55">
                  {practiceMode ? pick("FREE PRACTICE", "FREE PRACTICE") : pick("ACTIVE RECALL", "ACTIVE RECALL")}
                </span>
              </div>

              <div className="relative z-10 my-auto py-4">
                <div
                  className={`jp font-black text-white ${
                    isVocal
                      ? "[text-shadow:0_0_24px_rgba(57,197,187,0.4)]"
                      : "[text-shadow:4px_4px_0_rgba(255,46,91,0.55)]"
                  } ${isKana ? "text-[104px] leading-none" : item.front.length > 6 ? "text-4xl" : "text-5xl"}`}
                  lang="ja"
                >
                  {item.front}
                </div>
                <p className="mt-4 text-sm font-semibold text-white/65">
                  {isKana
                    ? pick("先在心里读出来，再翻面核对", "Recall the sound first, then flip to check")
                    : pick("想想读音和意思，再翻面核对", "Recall the reading & meaning, then flip")}
                </p>
              </div>

              <div
                className={`relative z-10 inline-flex items-center gap-2 border px-4 py-1.5 font-mono text-xs font-black ${
                  isVocal
                    ? "vocal-chamfer-sm border-[#39c5bb]/45 bg-[#39c5bb]/12 text-[#7ef9ff]"
                    : "border-white/25 bg-[#081228] text-white/80"
                }`}
              >
                <RotateCw className={`h-3.5 w-3.5 ${isVocal ? "text-[#ff3b9a]" : "text-[#ffe135]"}`} />
                <span>{pick("点击卡片或按 [SPACE] 翻面", "CLICK CARD OR PRESS [SPACE]")}</span>
              </div>
            </div>

            {/* 背面：专属插画 + 读音 + 动漫/日剧语境 */}
            <div
              className={`absolute inset-0 flex flex-col overflow-hidden backdrop-blur-xl [backface-visibility:hidden] [transform:rotateY(180deg)] ${
                isVocal
                  ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/96"
                  : "p5-shadow-lg border-2 border-white bg-[#060d1f]/98"
              }`}
            >
              {artSrc && (
                <div className="keep-dark relative shrink-0 overflow-hidden border-b-2 border-white/20 bg-ink px-4 py-3.5">
                  <img
                    src={artSrc}
                    alt=""
                    aria-hidden
                    className="pointer-events-none absolute inset-0 h-full w-full scale-115 object-cover opacity-28 blur-md"
                    draggable={false}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060d1f]/80 via-[#060d1f]/72 to-[#060d1f]/92" />
                  <div className="relative z-10 flex items-center gap-3.5 text-white">
                    <div className="h-24 w-24 shrink-0 overflow-hidden border-2 border-white/80 bg-ink shadow-[3px_3px_0_#050a18] sm:h-28 sm:w-28">
                      <img
                        src={artSrc}
                        alt=""
                        className="h-full w-full object-cover object-center"
                        draggable={false}
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 items-end justify-between gap-2">
                      <div className="min-w-0">
                        {!isKana && item.front !== item.reading && (
                          <div className="jp text-xs font-bold text-[#7dd3fc]" lang="ja">
                            {item.reading}
                          </div>
                        )}
                        <div className="jp truncate text-3xl font-black leading-tight" lang="ja">
                          {item.front}
                        </div>
                      </div>
                      <SpeakButton text={item.speak} size="sm" />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className={`text-2xl font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                        {isKana ? item.romaji : locWordMeaning(item.id, item.meaning, locale)}
                      </span>
                      {!isKana && <span className="ml-2 font-mono text-xs font-semibold text-white/60">{item.romaji}</span>}
                    </div>
                    {isKana && kanaVisual?.wordKana && (
                      <span
                        className="jp border border-white/25 bg-[#081228] px-2.5 py-0.5 text-xs font-bold text-white/85"
                        lang="ja"
                      >
                        {kanaVisual.wordKana} · {kanaVisual.wordZh}
                      </span>
                    )}
                    {!artSrc && <SpeakButton text={item.speak} size="sm" />}
                  </div>

                  {isKana && kanaScene?.lines[0] && (
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        speakJapanese(kanaScene.lines[0].kana, slow);
                      }}
                      className="mt-3.5 flex cursor-pointer items-center gap-2.5 border-2 border-white/18 bg-[#081228] p-3 text-left transition-colors hover:border-[#ffe135]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-black text-[#7dd3fc]">
                          <Clapperboard className="h-3 w-3" /> {kanaScene.lines[0].tag}
                        </div>
                        <div className="jp mt-0.5 font-black text-white" lang="ja">
                          <KaraokeSentence text={kanaScene.lines[0].jp} altMatchText={kanaScene.lines[0].kana} role="narrator" />
                        </div>
                        <div className="text-xs text-white/65">{kanaScene.lines[0].zh}</div>
                      </div>
                      <SpeakButton text={kanaScene.lines[0].kana} size="sm" />
                    </div>
                  )}

                  {!isKana && <WordScenarioDeck item={item} compact />}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 底部战术打分区 */}
        <div className="mt-6">
          {!shown ? (
            <button type="button" onClick={reveal} className="btn btn-primary h-13 w-full text-base">
              {pick("显示答案", "Reveal Answer")}{" "}
              <span className="hidden font-mono text-xs opacity-75 sm:inline">[SPACE]</span>
            </button>
          ) : (
            <>
              <p className="mb-2 text-center font-mono text-[11px] font-bold uppercase tracking-wider text-white/60">
                {pick("按回忆难度打分（键盘 1 ~ 4）", "RATE RECALL DIFFICULTY (KEYS 1 – 4)")}
              </p>
              <div className="grid grid-cols-4 gap-2">
                {grades.map(({ g, label, cls, keyCls }) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => grade(g)}
                    className={`group relative flex cursor-pointer flex-col items-center border-2 py-2.5 transition-all hover:-translate-y-0.5 ${
                      isVocal ? "vocal-chamfer-sm" : "p5-shadow-sm"
                    } ${cls}`}
                  >
                    <span className={`absolute left-1.5 top-1.5 px-1 font-mono text-[9px] font-black leading-tight ${keyCls}`}>
                      {g}
                    </span>
                    <span className="mt-1 text-[15px] font-black">{label}</span>
                    <span className="font-mono text-[10px] font-bold opacity-75">
                      {formatInterval(nextInterval(record, g))}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

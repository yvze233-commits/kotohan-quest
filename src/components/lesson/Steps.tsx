"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Clapperboard, Clock, Lightbulb, PenTool, Snail, Sparkles, Volume2, X } from "lucide-react";
import { ALL_KANA, KanaEntry } from "@/data/gojuonFull";
import { getKanaCardVisual } from "@/data/kanaArt";
import { getKanaScene } from "@/data/kanaScenes";
import { getEnKanaScene } from "@/data/enKanaScenes";
import { getKanaMnemonic } from "@/data/kanaMnemonics";
import { getWordArt } from "@/data/wordArt";
import { getItem, getStage, Lesson } from "@/data/course";
import { locLessonGoal, locLessonTitle, locPos, locStageTitle, locWordMeaning } from "@/data/enContent";
import { locQuizQuestion, locQuizTag } from "@/data/enLobbyData";
import { ChoiceOption, Prompt, type ReadingContextRef } from "@/lib/lessonEngine";
import { speakJapanese } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import { useProgress } from "@/store/useProgress";
import { useStory } from "@/store/useStory";
import { SpeakButton } from "@/components/SpeakButton";
import { HighlightText, WhaleCompanion } from "@/components/WhaleCompanion";
import { WordScenarioDeck } from "@/components/WordScenarioDeck";
import { KanaTracePad } from "@/components/lesson/KanaTracePad";
import BounceCards, { type BounceCardItem } from "@/components/BounceCards";
import TiltedCard from "@/components/TiltedCard";
import KaraokeSentence from "@/components/KaraokeSentence";

export { BuildStep, GrammarStep, isBuildCorrect, ReadingStep, SpecialStep } from "./LessonStudios";

const UNIT_SCENES = [
  { tag: "🏫 日剧初遇", tip: "见面打招呼、自我介绍时最常听到的高频表达。" },
  { tag: "⏰ 校园日常", tip: "动漫里描绘作息与日常生活的必备基础词。" },
  { tag: "🍜 美食番 · 点单", tip: "去日本拉面屋、咖啡馆和看美食番都会反复出现。" },
  { tag: "🚃 电车出行", tip: "海边电车、车站问路与旅行实景中的实用词。" },
  { tag: "🌸 治愈番 · 心情", tip: "聊天气、许愿和表达开心情绪时超地道。" },
  { tag: "💬 动漫高频对话", tip: "日剧日漫里几乎每集都会出现的真实口语。" },
];

const FALLBACK_GRADIENTS = [
  "linear-gradient(145deg, #e0f2fe 0%, #bfdbfe 100%)",
  "linear-gradient(145deg, #fef3c7 0%, #fde68a 100%)",
  "linear-gradient(145deg, #dcfce7 0%, #bbf7d0 100%)",
  "linear-gradient(145deg, #ede9fe 0%, #ddd6fe 100%)",
];

function unitIdx(lessonId: string): number {
  const m = lessonId.match(/^n5-(\d+)$/);
  return m ? Math.floor((Number(m[1]) - 1) / 2) % 6 : 0;
}

function unitArt(lessonId: string): string {
  if (!/^n5-\d+$/.test(lessonId)) return "/art/ui/prompt-text.webp";
  return `/art/ui/unit-${unitIdx(lessonId) + 1}.webp`;
}

/* ------------------------------ 课程开场（双主题动漫任务简报海报 + 可试听预览） ------------------------------ */

export function IntroStep({ lesson }: { lesson: Lesson }) {
  const stage = getStage(lesson.stageId)!;
  const slow = useProgress((s) => s.slowSpeech);
  const { locale, pick } = useI18n();
  const isVocal = (useStory((s) => s.lobbyUiTheme) ?? "paper") === "vocal";
  const [playedChip, setPlayedChip] = useState<string | null>(null);

  const cover =
    lesson.type === "vocab"
      ? lesson.content?.sceneImage || unitArt(lesson.id)
      : lesson.type === "special"
      ? "/art/ui/prompt-listen.webp"
      : stage.cover;

  const stats =
    lesson.type === "kana"
      ? [pick(`${lesson.kana!.length} 个假名`, `${lesson.kana!.length} Kana`), pick("动漫台词 + 手写临摹", "Anime Quotes + Trace")]
      : lesson.type === "vocab"
      ? [
          lesson.content!.words.length && pick(`${lesson.content!.words.length} 个核心词 × 3场景`, `${lesson.content!.words.length} Words × 3 Scenes`),
          lesson.content!.grammar?.length && pick(`${lesson.content!.grammar.length} 个句型`, `${lesson.content!.grammar.length} Grammar`),
          lesson.content!.reading && pick("1 段情景剧场", "1 Dialogue Scene"),
        ].filter(Boolean) as string[]
      : [pick("3 个节拍规律", "3 Rhythm Rules"), pick("最小对立听辨", "Minimal-Pair Audio")];

  const previewChips: { main: string; sub?: string; speak: string }[] =
    lesson.type === "kana"
      ? lesson.kana!.slice(0, 10).map((k) => {
          const g = lesson.script === "hira" ? k.hiragana : k.katakana;
          return { main: g, sub: k.romaji, speak: g };
        })
      : lesson.type === "vocab"
      ? lesson.content!.words.slice(0, 8).map((w) => ({
          main: w.word,
          sub: locWordMeaning(w.id, w.zh, locale),
          speak: w.kana,
        }))
      : [
          { main: "きって", sub: pick("促音", "Sokuon"), speak: "きって" },
          { main: "おばあさん", sub: pick("长音", "Long"), speak: "おばあさん" },
          { main: "にほん", sub: pick("拨音", "N"), speak: "にほん" },
        ];
  const extraCount =
    lesson.type === "vocab" && lesson.content!.words.length > 8
      ? lesson.content!.words.length - 8
      : lesson.type === "kana" && lesson.kana!.length > 10
      ? lesson.kana!.length - 10
      : 0;
  const firstGrammar = lesson.type === "vocab" ? lesson.content?.grammar?.[0] : undefined;
  const readingInfo = lesson.type === "vocab" ? lesson.content?.reading : undefined;

  const questSteps =
    lesson.type === "kana"
      ? [
          { no: "01", title: pick("脑洞字源 + 临摹", "Mnemonic + Trace") },
          { no: "02", title: pick("动漫台词听读", "Anime Quotes") },
          { no: "03", title: pick("连击趣味闯关", "Combo Quiz") },
        ]
      : [
          { no: "01", title: pick("1词3场景实景", "3-Scene Words") },
          { no: "02", title: pick("句型积木拆解", "Grammar Blocks") },
          { no: "03", title: pick("互动闯关入库", "Battle Quiz + SRS") },
        ];

  return (
    <div className="animate-pop mx-auto max-w-4xl">
      <div
        className={`relative overflow-hidden backdrop-blur-xl md:grid md:grid-cols-[316px_1fr] ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/94"
            : "p5-shadow-lg border-2 border-white bg-[#060d1f]/96"
        }`}
      >
        {isVocal && <div className="vocal-prism-bar pointer-events-none absolute inset-x-0 top-0 z-20 h-[3px]" />}

        {/* 左：全高海街封面海报 */}
        <div className="relative flex min-h-[210px] flex-col justify-between overflow-hidden bg-ink p-5 md:min-h-[380px]">
          <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f]/95 via-[#060d1f]/35 to-[#060d1f]/25" />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span
              className={
                isVocal
                  ? "vocal-chamfer-sm max-w-[70%] truncate border border-[#7ef9ff] bg-[#39c5bb] px-3 py-1 font-mono text-xs font-black text-[#05141c]"
                  : "-skew-x-12 max-w-[70%] truncate border-2 border-[#050a18] bg-[#ffe135] px-3 py-1 text-xs font-black text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
              }
            >
              <span className={isVocal ? "" : "inline-block skew-x-12"}>
                {locStageTitle(stage.id, stage.title, locale)} · {pick(`第 ${lesson.no} 课`, `L.${lesson.no}`)}
              </span>
            </span>
            <span
              className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap border px-2.5 py-1 font-mono text-xs font-black backdrop-blur-md ${
                isVocal ? "vocal-chamfer-sm border-[#39c5bb]/60 bg-[#061822]/85 text-[#7ef9ff]" : "border-white/40 bg-[#060d1f]/85 text-white"
              }`}
            >
              <Clock className={`h-3.5 w-3.5 ${isVocal ? "text-[#ff3b9a]" : "text-[#ffe135]"}`} /> {lesson.minutes}m
            </span>
          </div>
          <div className="relative z-10 flex flex-wrap gap-1.5">
            {stats.map((s) => (
              <span
                key={s}
                className={`border px-2.5 py-1 text-xs font-black text-white backdrop-blur-sm ${
                  isVocal ? "vocal-chamfer-sm border-[#39c5bb]/50 bg-[#061822]/80" : "border-white/30 bg-[#060d1f]/80"
                }`}
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* 右：任务简报 + 可试听预览芯片 + 3 步闯关路线 */}
        <div className="flex flex-col justify-between gap-4 p-6">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-black tracking-widest ${
                isVocal ? "text-[#39c5bb]" : "text-[#ffe135]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" /> STAGE BRIEFING // {pick("本课任务目标", "MISSION BRIEFING")}
            </span>
            <h1 className="jp mt-1.5 text-2xl font-black tracking-tight text-white sm:text-3xl" lang="ja">
              {locLessonTitle(lesson.id, lesson.title, locale)}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-white/78">{locLessonGoal(lesson.id, lesson.goal, locale)}</p>

            {/* 可直接点按试听的本课解锁预览芯片 */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-white/55">
                  {pick("本课即将解锁（点任意芯片先偷听发音！）", "UNLOCKING THIS LESSON (TAP ANY CHIP TO PREVIEW VOICE!)")}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {previewChips.map((c) => {
                  const isPlayed = playedChip === c.main;
                  return (
                    <button
                      key={c.main}
                      type="button"
                      onClick={() => {
                        setPlayedChip(c.main);
                        speakJapanese(c.speak, slow);
                      }}
                      className={`group inline-flex cursor-pointer items-baseline gap-1.5 border px-2.5 py-1.5 transition-all hover:-translate-y-0.5 ${
                        isVocal
                          ? `vocal-chamfer-sm ${
                              isPlayed
                                ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                                : "border-[#39c5bb]/40 bg-[#39c5bb]/10 text-white hover:border-[#7ef9ff] hover:bg-[#39c5bb]/22"
                            }`
                          : `${
                              isPlayed
                                ? "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                                : "border-white/25 bg-white/[0.06] text-white hover:border-[#ffe135] hover:bg-white/[0.12]"
                            }`
                      }`}
                    >
                      <Volume2
                        className={`h-3 w-3 shrink-0 self-center transition-transform group-hover:scale-110 ${
                          isPlayed ? "opacity-100" : isVocal ? "text-[#39c5bb]" : "text-[#00d4ff]"
                        }`}
                      />
                      <span className="jp text-sm font-black" lang="ja">
                        {c.main}
                      </span>
                      {c.sub && (
                        <span
                          className={`text-[11px] font-bold ${
                            isPlayed ? "opacity-80" : isVocal ? "text-[#7ef9ff]" : "text-[#7dd3fc]"
                          }`}
                        >
                          {c.sub}
                        </span>
                      )}
                    </button>
                  );
                })}
                {extraCount > 0 && (
                  <span className="inline-flex items-center border border-dashed border-white/25 bg-white/[0.03] px-2.5 py-1.5 font-mono text-xs font-bold text-white/60">
                    +{extraCount}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 底部：核心句型解锁 OR 3 步游戏闯关路线 */}
          <div className="space-y-2.5">
            {firstGrammar && (
              <div
                className={`flex flex-wrap items-center justify-between gap-2 border p-3 ${
                  isVocal ? "vocal-chamfer-sm border-[#39c5bb]/45 bg-[#39c5bb]/10" : "border-white/20 bg-white/[0.05]"
                }`}
              >
                <div>
                  <div className={`text-[10px] font-black uppercase tracking-wider ${isVocal ? "text-[#5cece6]" : "text-[#00d4ff]"}`}>
                    {pick("核心句型解锁", "KEY GRAMMAR PATTERN")}
                  </div>
                  <div className="jp mt-0.5 text-base font-black text-white" lang="ja">
                    {firstGrammar.pattern}
                  </div>
                </div>
                {readingInfo && (
                  <span className="border border-[#ffe135]/40 bg-[#ffe135]/15 px-2.5 py-1 text-[11px] font-black text-[#ffe135]">
                    🎬 {readingInfo.title}
                  </span>
                )}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              {questSteps.map((q) => (
                <div
                  key={q.no}
                  className={`border px-2.5 py-2 ${
                    isVocal
                      ? "vocal-chamfer-sm border-[#39c5bb]/35 bg-[#041017]/85"
                      : "border-white/18 bg-[#081228]/90"
                  }`}
                >
                  <div className={`font-mono text-[10px] font-black ${isVocal ? "text-[#ff3b9a]" : "text-[#ffe135]"}`}>
                    STEP {q.no}
                  </div>
                  <div className="mt-0.5 text-xs font-black text-white">{q.title}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ 假名教学（React Bits BounceCards + 动漫场景） ------------------------------ */

export function KanaRowStep({ kana, script }: { kana: KanaEntry[]; script: "hira" | "kata" }) {
  const slow = useProgress((s) => s.slowSpeech);
  const toggleSlow = useProgress((s) => s.toggleSlowSpeech);
  const { isEn, pick } = useI18n();
  const isVocal = (useStory((s) => s.lobbyUiTheme) ?? "paper") === "vocal";
  const [sel, setSel] = useState(0);
  const [leftMode, setLeftMode] = useState<"learn" | "trace">("learn");
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const wrapRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(920);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setStageWidth(Math.max(280, Math.min(980, el.clientWidth)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cur = kana[sel];
  const ch = (k: KanaEntry) => (script === "hira" ? k.hiragana : k.katakana);
  const curVisual = getKanaCardVisual(cur.romaji, sel);
  const curScene = getKanaScene(cur.romaji);
  const curEnScene = isEn ? getEnKanaScene(cur.romaji) : undefined;
  const mnemonic = getKanaMnemonic(cur.romaji, cur.hiragana, cur.katakana);
  const activeOrigin = script === "hira" ? mnemonic.hiraOrigin : mnemonic.kataOrigin;
  const activeStory =
    script === "hira"
      ? isEn
        ? mnemonic.hiraStoryEn
        : mnemonic.hiraStoryZh
      : isEn
      ? mnemonic.kataStoryEn
      : mnemonic.kataStoryZh;
  const activeMouth = isEn ? mnemonic.mouthEn : mnemonic.mouthZh;
  const activeTwin = script === "hira" ? mnemonic.hiraTwin : mnemonic.kataTwin;
  const activeStrokes = script === "hira" ? mnemonic.hiraStrokes : mnemonic.kataStrokes;

  const pickCard = (i: number) => {
    setSel(i);
    setSeen((s) => new Set(s).add(i));
    speakJapanese(ch(kana[i]), slow);
  };

  const count = kana.length;
  const isCompact = stageWidth < 460;
  const isMedium = stageWidth >= 460 && stageWidth < 760;
  const cardSize = isCompact
    ? Math.min(118, Math.floor(stageWidth * 0.33))
    : isMedium
    ? Math.min(176, Math.floor(stageWidth * 0.26))
    : Math.min(212, Math.floor(stageWidth * 0.23));
  const containerHeight = isCompact ? 172 : isMedium ? 236 : 258;
  const pushDistance = isCompact ? 16 : isMedium ? 48 : 72;
  const spread =
    count <= 1
      ? 0
      : Math.min(
          isCompact ? 48 : isMedium ? 92 : 134,
          Math.max(28, Math.floor((stageWidth - cardSize * 1.15 - pushDistance * 2) / (count - 1)))
        );

  const cards: BounceCardItem[] = kana.map((k, i) => {
    const v = getKanaCardVisual(k.romaji, i);
    const glyph = ch(k);
    const isLong = glyph.length > 1;
    const hasArt = Boolean(v.src);

    return {
      src: v.src,
      alt: `${glyph} (${k.romaji})`,
      background: v.gradient,
      content: (
        <>
          {hasArt && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-ink/90 via-ink/40 to-transparent" />
          )}
          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center gap-1.5">
            {seen.has(i) ? (
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ok text-white shadow-sm">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
            ) : (
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand ring-2 ring-white shadow-sm" />
            )}
            {script === "kata" && (
              <span className="jp rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-ink shadow-sm backdrop-blur-sm" lang="ja">
                {k.hiragana}
              </span>
            )}
          </div>
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-1">
            <div>
              <div
                className={`jp font-black leading-none text-white [text-shadow:0_2px_12px_rgba(15,27,61,.6)] ${
                  isLong ? (isCompact ? "text-2xl" : "text-4xl") : isCompact ? "text-4xl" : "text-[52px]"
                }`}
                lang="ja"
              >
                {glyph}
              </div>
              {(isEn ? v.wordEn : v.wordZh) && !isCompact && (
                <div className="mt-1 text-xs font-semibold leading-tight text-white/95">
                  {isEn ? v.wordEn : v.wordZh}
                </div>
              )}
            </div>
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-black text-ink shadow-sm">
              {k.romaji}
            </span>
          </div>
        </>
      ),
    };
  });

  return (
    <div className="animate-pop">
      <div className="flex items-center justify-center gap-2 text-sm font-semibold text-white/70">
        <span>{pick("点击卡片听发音，把这一行都点亮", "Tap each card to hear its voice")}</span>
        <span className="rounded-full border border-[#60a5fa]/40 bg-brand/25 px-2.5 py-0.5 text-xs font-black text-[#7dd3fc]">
          {seen.size} / {count}
        </span>
      </div>

      <div ref={wrapRef} className="mx-auto mt-1 flex w-full max-w-5xl justify-center overflow-x-clip py-1">
        <BounceCards
          items={cards}
          containerWidth={stageWidth}
          containerHeight={containerHeight}
          cardSize={cardSize}
          spread={spread}
          rotation={10}
          arc={isCompact ? 10 : 18}
          animationDelay={0.05}
          animationStagger={0.06}
          bounciness={0.62}
          enableHover={true}
          pushDistance={pushDistance}
          hoverScale={1.09}
          borderWidth={isCompact ? 4 : 5}
          borderColor="rgba(255,255,255,0.85)"
          radius={isCompact ? 20 : 28}
          shadow={true}
          selectedIndex={sel}
          onCardClick={pickCard}
        />
      </div>

      {/* 下方双栏：左=深度妙记/口型/双胞胎避坑/动手临摹，右=动漫日剧实战跟读 */}
      <div className="mx-auto mt-3 grid max-w-5xl gap-4 md:grid-cols-[360px_1fr]">
        {/* 左栏：趣味精讲 + 手写田字格临摹双模式控制台 */}
        <div
          className={`flex flex-col justify-between gap-3 p-4 backdrop-blur-xl sm:p-5 ${
            isVocal
              ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/94"
              : "p5-shadow-cyan border-2 border-white bg-[#060d1f]/96"
          }`}
        >
          <div>
            {/* 头部：大字形 + 读音 + 平片对照芯片 + 发音钮 */}
            <div className="flex items-center gap-3">
              <span
                className={`jp font-black leading-none text-white ${ch(cur).length > 1 ? "text-4xl" : "text-5xl"}`}
                lang="ja"
              >
                {ch(cur)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`font-mono text-2xl font-black leading-tight ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                    {cur.romaji}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 font-mono text-[10px] font-black ${
                      isVocal ? "bg-[#ff3b9a]/25 text-[#ff85c0]" : "bg-[#00d4ff]/20 text-[#00d4ff]"
                    }`}
                  >
                    {pick(`字源「${activeOrigin}」`, `Origin: ${activeOrigin}`)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(script === "hira" ? cur.katakana : cur.hiragana, slow)}
                  className="mt-0.5 inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-white/65 hover:text-white"
                >
                  <span>
                    {script === "hira" ? pick("片假名对照：", "Katakana: ") : pick("平假名对照：", "Hiragana: ")}
                  </span>
                  <span className="jp font-black text-white/90" lang="ja">
                    {script === "hira" ? cur.katakana : cur.hiragana}
                  </span>
                  <Volume2 className="h-3 w-3 opacity-70" />
                </button>
              </div>
              <SpeakButton text={ch(cur)} />
            </div>

            {/* 切换条：妙记+口型 ⇄ 动手临摹田字格 */}
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setLeftMode("learn")}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 border py-1.5 text-xs font-black transition-all ${
                  leftMode === "learn"
                    ? isVocal
                      ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                    : "border-white/20 bg-white/[0.05] text-white/75 hover:border-white/50 hover:text-white"
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" />
                <span>{pick("妙记 · 口型", "Mnemonic")}</span>
              </button>
              <button
                type="button"
                onClick={() => setLeftMode("trace")}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 border py-1.5 text-xs font-black transition-all ${
                  leftMode === "trace"
                    ? isVocal
                      ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                    : "border-white/20 bg-white/[0.05] text-white/75 hover:border-white/50 hover:text-white"
                }`}
              >
                <PenTool className="h-3.5 w-3.5" />
                <span>{pick("✍️ 动手临摹", "✍️ Trace It")}</span>
              </button>
            </div>

            {leftMode === "trace" ? (
              <div className="mt-3">
                <KanaTracePad
                  glyph={ch(cur)}
                  romaji={cur.romaji}
                  targetStrokes={activeStrokes}
                  isVocal={isVocal}
                />
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                {/* 1. 趣味脑洞象形妙记 */}
                <div
                  className={`border p-3 ${
                    isVocal
                      ? "vocal-chamfer-sm border-[#39c5bb]/45 bg-[#39c5bb]/10"
                      : "border-[#ffe135]/40 bg-[#ffe135]/[0.07]"
                  }`}
                >
                  <div className={`text-[10px] font-black tracking-wider ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                    🧠 {pick("3秒象形妙记", "3-SEC MEMORY HOOK")}
                  </div>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-white/92">{activeStory}</p>
                </div>

                {/* 2. 口型与发音秘籍 */}
                <div className="border border-white/15 bg-white/[0.04] px-3 py-2">
                  <div className="text-[10px] font-black text-[#7dd3fc]">
                    👄 {pick("口型发音秘籍", "MOUTH & SOUND TIP")}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-white/78">{activeMouth}</p>
                </div>

                {/* 3. 配图锚点词 */}
                {curVisual.wordKana && (
                  <button
                    type="button"
                    onClick={() => speakJapanese(curVisual.wordKana!, slow)}
                    className="inline-flex w-full cursor-pointer items-center justify-between border border-white/18 bg-white/[0.06] px-3 py-2 text-xs font-bold text-white transition-colors hover:border-[#00d4ff] hover:bg-white/[0.12]"
                    title={pick("点击听配图例词发音", "Tap to hear anchor word")}
                  >
                    <span className="flex items-center gap-1.5">
                      <Volume2 className={`h-3.5 w-3.5 ${isVocal ? "text-[#39c5bb]" : "text-[#00d4ff]"}`} />
                      <span className="jp text-sm font-black" lang="ja">
                        {curVisual.wordKana}
                      </span>
                    </span>
                    <span className="text-xs font-semibold text-white/70">
                      {isEn ? curVisual.wordEn : curVisual.wordZh}
                    </span>
                  </button>
                )}

                {/* 4. 易混双胞胎警报（仅对高频易混音展示，点双方对比听辨！） */}
                {activeTwin && (
                  <div className="border border-[#ff2e5b]/50 bg-[#ff2e5b]/[0.1] p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-black text-[#fda4af]">
                        <AlertTriangle className="h-3 w-3" /> {pick("易混双胞胎警报！", "LOOK-ALIKE TRAP!")}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => speakJapanese(ch(cur), slow)}
                          className="jp cursor-pointer border border-white/40 bg-[#060d1f] px-1.5 py-0.5 text-xs font-black text-[#ffe135] hover:bg-white hover:text-[#050a18]"
                          lang="ja"
                        >
                          {ch(cur)} {cur.romaji}
                        </button>
                        <span className="text-[10px] font-black text-white/50">vs</span>
                        <button
                          type="button"
                          onClick={() => speakJapanese(activeTwin.speak, slow)}
                          className="jp cursor-pointer border border-[#ff2e5b]/70 bg-[#060d1f] px-1.5 py-0.5 text-xs font-black text-[#fda4af] hover:bg-[#ff2e5b] hover:text-white"
                          lang="ja"
                        >
                          {activeTwin.glyph} {activeTwin.romaji}
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-white/85">
                      {isEn ? activeTwin.tipEn : activeTwin.tipZh}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 右栏：动漫 · 日剧使用场景实战 + 慢速跟读切换 + 汐老师打气 */}
        <div
          className={`flex flex-col justify-between gap-3 p-4 backdrop-blur-xl sm:p-5 ${
            isVocal
              ? "vocal-chamfer border border-[#39c5bb]/55 bg-[#061822]/92"
              : "p5-shadow border-2 border-white/85 bg-[#060d1f]/95"
          }`}
        >
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-black text-white">
                <Clapperboard className={`h-4 w-4 ${isVocal ? "text-[#39c5bb]" : "text-[#00d4ff]"}`} />
                <span>{pick("动漫 · 日剧实战台词", "Anime & Drama Live Quotes")}</span>
              </div>
              <button
                type="button"
                onClick={toggleSlow}
                className={`inline-flex cursor-pointer items-center gap-1 border px-2.5 py-0.5 text-[11px] font-black transition-colors ${
                  slow
                    ? isVocal
                      ? "border-[#ff3b9a] bg-[#ff3b9a] text-white"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                    : "border-white/25 bg-white/[0.06] text-white/75 hover:border-white hover:text-white"
                }`}
              >
                <Snail className="h-3 w-3" />
                <span>{slow ? pick("0.72× 慢速跟读中", "0.72× Slow On") : pick("切换慢速跟读", "Slow Shadowing")}</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {(curScene?.lines ?? []).map((line, li) => {
                const enLine = curEnScene?.lines[li];
                return (
                <div
                  key={line.jp}
                  onClick={() => speakJapanese(line.kana, slow)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      speakJapanese(line.kana, slow);
                    }
                  }}
                  className={`group flex cursor-pointer items-start gap-3 border p-3.5 transition-all hover:-translate-y-0.5 ${
                    isVocal
                      ? "vocal-chamfer-sm border-[#39c5bb]/35 bg-[#39c5bb]/[0.07] hover:border-[#7ef9ff] hover:bg-[#39c5bb]/[0.14]"
                      : "border-white/20 bg-white/[0.05] shadow-[3px_3px_0_#050a18] hover:border-[#ffe135] hover:bg-white/[0.1]"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-black ${
                          isVocal
                            ? "bg-[#ff3b9a]/25 text-[#ff85c0]"
                            : "-skew-x-12 bg-[#00d4ff] text-[#050a18]"
                        }`}
                      >
                        <span className={isVocal ? "" : "inline-block skew-x-12"}>
                          {enLine ? enLine.tag : line.tag}
                        </span>
                      </span>
                      <span className="jp text-[18px] font-black text-white" lang="ja">
                        <KaraokeSentence
                          text={line.jp}
                          altMatchText={line.kana}
                          role="narrator"
                          fallbackNode={<HighlightText text={line.jp} targets={[cur.hiragana, cur.katakana]} />}
                        />
                      </span>
                    </div>
                    <div className={`mt-1 text-sm font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                      {enLine ? enLine.en : line.zh}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-white/68">
                      {enLine ? enLine.vibe : line.vibe}
                    </p>
                  </div>
                  <SpeakButton text={line.kana} size="sm" label={pick("播放场景台词", "Play quote")} className="mt-0.5" />
                </div>
                );
              })}
            </div>
          </div>

          {curScene?.whaleTip && (
            <WhaleCompanion
              pose="study"
              text={curEnScene ? curEnScene.whaleTip : curScene.whaleTip}
              compact
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ N5 单词组教学（4 张专属插画 BounceCards + 语境双栏） ------------------------------ */

export function WordBatchStep({ wordIds, lessonId }: { wordIds: string[]; lessonId: string }) {
  const slow = useProgress((s) => s.slowSpeech);
  const { locale, isEn, pick } = useI18n();
  const [sel, setSel] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const wrapRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(900);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setStageWidth(Math.max(280, Math.min(960, el.clientWidth)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const items = wordIds.map((id) => getItem(id)!);
  const cur = items[sel];
  const sceneMeta = UNIT_SCENES[unitIdx(lessonId)];

  const pickCard = (i: number) => {
    setSel(i);
    setSeen((s) => new Set(s).add(i));
    speakJapanese(items[i].speak, slow);
  };

  const count = items.length;
  const isCompact = stageWidth < 460;
  const isMedium = stageWidth >= 460 && stageWidth < 760;
  const cardSize = isCompact
    ? Math.min(126, Math.floor(stageWidth * 0.35))
    : isMedium
    ? Math.min(184, Math.floor(stageWidth * 0.28))
    : Math.min(220, Math.floor(stageWidth * 0.25));
  const containerHeight = isCompact ? 180 : isMedium ? 246 : 272;
  const pushDistance = isCompact ? 16 : isMedium ? 48 : 72;
  const spread =
    count <= 1
      ? 0
      : Math.min(
          isCompact ? 56 : isMedium ? 108 : 152,
          Math.max(32, Math.floor((stageWidth - cardSize * 1.15 - pushDistance * 2) / (count - 1)))
        );

  const cards: BounceCardItem[] = items.map((it, i) => {
    const art = getWordArt(it.id);
    const longWord = it.front.length >= 5;
    return {
      src: art,
      alt: `${it.front} (${it.meaning})`,
      background: FALLBACK_GRADIENTS[i % FALLBACK_GRADIENTS.length],
      content: (
        <>
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-[66%] ${
              art ? "bg-gradient-to-t from-ink/95 via-ink/55 to-transparent" : ""
            }`}
          />
          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow-sm backdrop-blur-sm transition-colors ${
                seen.has(i) ? "bg-ok text-white" : "bg-white/92 text-ink"
              }`}
            >
              {locPos(it.word?.pos, locale)}
              {seen.has(i) && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
            {!seen.has(i) && <span className="h-2.5 w-2.5 rounded-full bg-brand ring-2 ring-white shadow-sm" />}
          </div>
          <div className="pointer-events-none absolute inset-x-3 bottom-3">
            {it.front !== it.reading && !isCompact && (
              <div
                className={`jp text-[11px] font-bold ${
                  art ? "text-white/95 [text-shadow:0_1px_6px_rgba(15,27,61,.9)]" : "text-ink-3"
                }`}
                lang="ja"
              >
                {it.reading}
              </div>
            )}
            <div
              className={`jp font-black leading-tight ${art ? "text-white [text-shadow:0_2px_10px_rgba(15,27,61,.65)]" : "text-ink"} ${
                longWord ? (isCompact ? "text-base" : "text-xl") : isCompact ? "text-2xl" : "text-3xl"
              }`}
              lang="ja"
            >
              {it.front}
            </div>
            <div className={`mt-1 truncate text-xs font-bold ${art ? "text-sun" : "text-brand"}`}>
              {locWordMeaning(it.id, it.meaning, locale)}
            </div>
          </div>
        </>
      ),
    };
  });

  return (
    <div className="animate-pop">
      <div className="flex items-center justify-center gap-2 text-sm font-semibold text-white/70">
        <span>{pick("点击每张词卡听发音，熟悉这组新词", "Tap each card to hear its voice & meaning")}</span>
        <span className="rounded-full border border-[#60a5fa]/40 bg-brand/25 px-2.5 py-0.5 text-xs font-black text-[#7dd3fc]">
          {seen.size} / {count}
        </span>
      </div>

      <div ref={wrapRef} className="mx-auto mt-1 flex w-full max-w-5xl justify-center overflow-x-clip py-1">
        <BounceCards
          items={cards}
          containerWidth={stageWidth}
          containerHeight={containerHeight}
          cardSize={cardSize}
          spread={spread}
          rotation={9}
          arc={isCompact ? 10 : 16}
          animationDelay={0.04}
          animationStagger={0.06}
          bounciness={0.62}
          enableHover={true}
          pushDistance={pushDistance}
          hoverScale={1.08}
          borderWidth={isCompact ? 4 : 5}
          borderColor="rgba(255,255,255,0.85)"
          radius={isCompact ? 20 : 28}
          shadow={true}
          selectedIndex={sel}
          onCardClick={pickCard}
        />
      </div>

      {/* 下方双栏：左=读音与释义，右=真实日剧/动漫语境例句 */}
      <div className="mx-auto mt-3 grid max-w-4xl gap-3.5 md:grid-cols-[300px_1fr]">
        <div className="p5-shadow flex flex-col justify-between gap-3 border-2 border-white/80 bg-[#060d1f]/95 p-4 backdrop-blur-xl sm:p-5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                {cur.front !== cur.reading && (
                  <div className="jp text-sm font-bold text-[#7dd3fc]" lang="ja">
                    {cur.reading}
                  </div>
                )}
                <div className={`jp font-black leading-tight text-white ${cur.front.length > 5 ? "text-2xl" : "text-3xl"}`} lang="ja">
                  {cur.front}
                </div>
                <div className="mt-0.5 font-mono text-xs font-semibold text-white/55">{cur.romaji}</div>
              </div>
              <SpeakButton text={cur.speak} />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="border border-[#00d4ff]/50 bg-[#00d4ff]/15 px-2.5 py-0.5 font-mono text-xs font-black text-[#7dd3fc]">
                {locPos(cur.word?.pos, locale)}
              </span>
              <span className="text-xl font-black text-[#ffe135]">{locWordMeaning(cur.id, cur.meaning, locale)}</span>
            </div>
          </div>

          <WhaleCompanion
            pose="study"
            text={
              isEn
                ? `Listen to all 3 real-life scenarios for "${cur.front}" (${locWordMeaning(cur.id, cur.meaning, locale)}) to lock in natural usage!`
                : cur.word?.note
                ? cur.word.note
                : sceneMeta.tip
            }
            compact
          />
        </div>

        <div className="p5-shadow border-2 border-white/80 bg-[#060d1f]/95 p-4 backdrop-blur-xl sm:p-5">
          <WordScenarioDeck
            item={cur}
            footerHint={pick(
              `💡 提示：点击上方 3 个场景标签可听不同语境的真人示范；这一组 ${count} 个词学完后，马上会进入测验并自动加入复习本。`,
              `💡 Tip: Switch between the 3 scene tabs above to hear real-life audio. After these ${count} words, you'll quiz them and save them to SRS.`
            )}
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ 单字教学（向后兼容） ------------------------------ */

export function WordStep({ wordId, lessonId }: { wordId: string; lessonId: string }) {
  return <WordBatchStep wordIds={[wordId]} lessonId={lessonId} />;
}

/* ------------------------------ 选择题（零随机贴图！语义插画卡 + 高级手账触感选项） ------------------------------ */

export function ChoiceStep({
  question,
  prompt,
  options,
  selected,
  answer,
  checked,
  readingContext,
  onSelect,
}: {
  question: string;
  prompt: Prompt;
  options: ChoiceOption[];
  selected: string | null;
  answer: string;
  checked: boolean;
  readingContext?: ReadingContextRef;
  onSelect: (id: string) => void;
}) {
  const slow = useProgress((s) => s.slowSpeech);
  const speakText =
    prompt.mode === "listen"
      ? prompt.speak
      : prompt.mode === "dialogue"
      ? prompt.lineKana
      : null;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(860);
  const [showLineZh, setShowLineZh] = useState(false);
  const [showPassage, setShowPassage] = useState(false);
  const [showMnemonicHint, setShowMnemonicHint] = useState(false);
  const { locale, isEn, pick } = useI18n();
  const isVocal = (useStory((s) => s.lobbyUiTheme) ?? "paper") === "vocal";
  const displayQuestion = locQuizQuestion(question, locale);
  const localizeTag = (tag?: string) => {
    if (!tag || !isEn) return tag;
    const mapped = locQuizTag(tag, locale);
    return mapped !== tag ? mapped : locPos(tag, locale);
  };
  const localizeOption = (o: ChoiceOption): ChoiceOption => {
    if (!isEn || o.ja) return o;
    const mapped = locWordMeaning(o.id, o.label, locale);
    return mapped !== o.label ? { ...o, label: mapped } : o;
  };

  useEffect(() => {
    setShowLineZh(false);
    setShowPassage(false);
    setShowMnemonicHint(false);
  }, [prompt]);

  useEffect(() => {
    if (!speakText) return;
    const t = window.setTimeout(() => speakJapanese(speakText, slow), 300);
    return () => window.clearTimeout(t);
  }, [speakText, slow]);

  const hasImageOptions = options.length > 0 && options.every((o) => Boolean(o.image));
  const hasImagePrompt = prompt.mode === "show" && Boolean(prompt.image);

  useEffect(() => {
    if (!hasImageOptions) return;
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setStageWidth(Math.max(280, Math.min(920, el.clientWidth)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [hasImageOptions]);

  const stateOf = (id: string): "selected" | "correct" | "wrong" | undefined => {
    if (!checked) return id === selected ? "selected" : undefined;
    if (id === answer) return "correct";
    if (id === selected) return "wrong";
    return undefined;
  };

  const selectedIdx = options.findIndex((o) => o.id === (checked ? answer : selected));
  const isCompact = stageWidth < 460;
  const isMedium = stageWidth >= 460 && stageWidth < 740;
  const optCardSize = isCompact
    ? Math.min(126, Math.floor(stageWidth * 0.35))
    : isMedium
    ? Math.min(186, Math.floor(stageWidth * 0.28))
    : Math.min(220, Math.floor(stageWidth * 0.25));
  const optContainerHeight = isCompact ? 182 : isMedium ? 256 : 294;
  const optPush = isCompact ? 16 : isMedium ? 48 : 70;
  const optSpread =
    options.length <= 1
      ? 0
      : Math.min(
          isCompact ? 56 : isMedium ? 110 : 154,
          Math.max(32, Math.floor((stageWidth - optCardSize * 1.15 - optPush * 2) / (options.length - 1)))
        );

  /* ---------- 模式 0：影视 / 动漫情景接话题 ---------- */
  if (prompt.mode === "dialogue") {
    return (
      <div className="animate-pop mx-auto max-w-5xl">
        <div className="grid items-start gap-5 md:grid-cols-[1.05fr_1fr] lg:gap-7">
          <div className="p5-shadow-lg overflow-hidden border-2 border-white/85 bg-[#060d1f]/96 backdrop-blur-xl">
            <div className="keep-dark relative h-44 overflow-hidden bg-ink sm:h-52">
              <img
                src={prompt.image || "/art/scenes/stage-n3.webp"}
                alt=""
                className="h-full w-full object-cover"
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-[#060d1f]/40 to-[#060d1f]/15" />
              <div className="absolute inset-x-4 top-3.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 border border-white/35 bg-[#060d1f]/85 px-3 py-1 font-mono text-xs font-black text-white">
                  {prompt.scene}
                </span>
                <SpeakButton text={prompt.lineKana} size="sm" />
              </div>
              <div className="absolute inset-x-4 bottom-3.5 text-white">
                <div className="font-mono text-[11px] font-black text-[#ffe135]">{pick("SCENE // 当前情境", "SCENE CONTEXT")}</div>
                <p className="mt-0.5 text-xs leading-relaxed text-white/92 sm:text-[13px]">{prompt.situation}</p>
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#7dd3fc]">
                  <Clapperboard className="h-3.5 w-3.5" /> {prompt.speaker}
                </span>
                {prompt.lineZh && (
                  <button
                    type="button"
                    onClick={() => setShowLineZh((v) => !v)}
                    className="cursor-pointer border border-white/25 bg-[#081228] px-2.5 py-0.5 text-[11px] font-bold text-white/80 transition-colors hover:border-[#ffe135] hover:text-[#ffe135]"
                  >
                    {showLineZh ? pick("隐藏中文", "Hide Note") : pick("查看原话中文", "Show Note")}
                  </button>
                )}
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => speakJapanese(prompt.lineKana, slow)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    speakJapanese(prompt.lineKana, slow);
                  }
                }}
                className="mt-2.5 flex cursor-pointer items-start gap-3 border-2 border-[#00d4ff]/45 bg-[#081228] p-4 transition-colors hover:border-[#ffe135]"
              >
                <div className="min-w-0 flex-1">
                  <div className="jp text-lg font-black leading-snug text-white sm:text-[19px]" lang="ja">
                    <KaraokeSentence text={prompt.lineJp} altMatchText={prompt.lineKana} role="narrator" />
                  </div>
                  {(showLineZh || checked) && prompt.lineZh && (
                    <div className="mt-1.5 text-xs font-semibold text-white/80">{prompt.lineZh}</div>
                  )}
                </div>
                <SpeakButton text={prompt.lineKana} size="sm" className="mt-0.5" />
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-3.5 text-center md:text-left">
              <span className="inline-block -skew-x-12 border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
                <span className="inline-block skew-x-12">{pick("影视情景实战", "DIALOGUE PRACTICE")}</span>
              </span>
              <h2 className="mt-2 text-lg font-black text-white sm:text-xl">{displayQuestion}</h2>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {options.map((o, i) => (
                <StationeryOption
                  key={o.id}
                  index={i}
                  option={o}
                  state={stateOf(o.id)}
                  checked={checked}
                  allowOptionSpeak={Boolean(o.ja)}
                  onSelect={() => onSelect(o.id)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- 模式 A：左语义插画大卡 + 右 P5/未来电音 战斗测验面板（含偷看提示 + 答题后妙记彩蛋） ---------- */
  if (hasImagePrompt && prompt.mode === "show") {
    const shortRomaji = options.every((o) => o.label.length <= 5 && !o.sub);
    const matchedKana = ALL_KANA.find((k) => k.hiragana === prompt.text || k.katakana === prompt.text);
    const isKataPrompt = Boolean(matchedKana && matchedKana.katakana === prompt.text && matchedKana.hiragana !== prompt.text);
    const kanaMne = matchedKana ? getKanaMnemonic(matchedKana.romaji, matchedKana.hiragana, matchedKana.katakana) : null;
    const rawStory = kanaMne
      ? isKataPrompt
        ? isEn
          ? kanaMne.kataStoryEn
          : kanaMne.kataStoryZh
        : isEn
        ? kanaMne.hiraStoryEn
        : kanaMne.hiraStoryZh
      : null;
    // 答题前隐藏具体罗马音字母防止直接泄题；答完后展示完整妙记+口型！
    const spoilerFreeHint =
      rawStory && matchedKana
        ? rawStory.replace(new RegExp(`\\b${matchedKana.romaji}\\b`, "gi"), "???")
        : null;
    const kanaOrigin = kanaMne ? (isKataPrompt ? kanaMne.kataOrigin : kanaMne.hiraOrigin) : null;

    return (
      <div className="animate-pop mx-auto max-w-4xl">
        <div className="grid items-center gap-6 md:grid-cols-[308px_1fr] lg:gap-8">
          <div className="relative mx-auto h-[272px] w-[272px] sm:h-[304px] sm:w-[304px]">
            <div
              aria-hidden
              className={`pointer-events-none absolute inset-2 -translate-x-4 -rotate-6 border-2 shadow-lg ${
                isVocal ? "vocal-chamfer border-[#39c5bb]/45 bg-[#061822]/90" : "border-[#00d4ff]/55 bg-[#081533]/90"
              }`}
            />
            <div
              aria-hidden
              className={`pointer-events-none absolute inset-2 translate-x-4 rotate-6 border-2 shadow-lg ${
                isVocal ? "vocal-chamfer border-[#ff3b9a]/45 bg-[#12162e]/88" : "border-[#ffe135]/55 bg-[#121c3b]/88"
              }`}
            />
            <TiltedCard
              imageSrc={prompt.image!}
              altText={prompt.text}
              captionText={prompt.speak ? pick("3D 闪卡 · 点右上角重听", "3D Card · Tap top-right for audio") : pick("3D 闪卡 · 选出正确读音", "3D Card · Pick the reading")}
              rotateAmplitude={12}
              scaleOnHover={1.04}
              className="h-full w-full"
              innerClassName={`overflow-hidden bg-ink transition-colors ${
                isVocal
                  ? `vocal-chamfer border-2 ${
                      checked
                        ? selected === answer
                          ? "border-[#39c5bb] vocal-glow-teal"
                          : "border-[#ff3b9a] vocal-glow-pink"
                        : "border-[#39c5bb] vocal-glow-teal"
                    }`
                  : `border-[3px] p5-shadow-lg ${
                      checked ? (selected === answer ? "border-[#34d399]" : "border-[#ff2e5b]") : "border-white"
                    }`
              }`}
              overlayContent={
                <>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[66%] bg-gradient-to-t from-ink/95 via-ink/55 to-transparent" />
                  <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between">
                    {prompt.tag ? (
                      <span
                        className={
                          isVocal
                            ? "vocal-chamfer-sm border border-[#39c5bb] bg-[#061822]/90 px-3 py-1 font-mono text-xs font-black text-[#7ef9ff]"
                            : "-skew-x-12 border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                        }
                      >
                        <span className={isVocal ? "" : "inline-block skew-x-12"}>{localizeTag(prompt.tag)}</span>
                      </span>
                    ) : (
                      <span />
                    )}
                    {prompt.speak && (
                      <div className="pointer-events-auto">
                        <SpeakButton text={prompt.speak} size="sm" />
                      </div>
                    )}
                  </div>

                  <div className="absolute inset-x-4 bottom-5 text-center">
                    {prompt.sub && (
                      <div className="jp mb-0.5 text-sm font-bold text-[#7dd3fc] [text-shadow:0_1px_8px_rgba(15,27,61,0.9)]" lang="ja">
                        {prompt.sub}
                      </div>
                    )}
                    <div
                      className={`jp font-black leading-tight text-white [text-shadow:0_4px_16px_rgba(15,27,61,0.75)] ${
                        prompt.big
                          ? prompt.text.length > 1
                            ? "text-5xl"
                            : "text-[76px] leading-none"
                          : prompt.text.length > 5
                          ? "text-3xl"
                          : "text-4xl"
                      }`}
                      lang="ja"
                    >
                      {prompt.text}
                    </div>
                  </div>
                </>
              }
            />
          </div>

          <div className="min-w-0">
            {/* 题头 + 趣味偷看提示按钮 */}
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div className="text-left">
                {isVocal ? (
                  <span className="vocal-chamfer-sm inline-flex items-center gap-1.5 border border-[#39c5bb] bg-[#39c5bb]/20 px-3 py-0.5 font-mono text-[11px] font-black tracking-wider text-[#7ef9ff]">
                    ♪ BEAT QUIZ // {pick("看图辨义", "VISUAL MATCH")}
                  </span>
                ) : (
                  <span className="p5-shadow-sm inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 font-mono text-[11px] font-black tracking-wider text-[#050a18]">
                    <span className="inline-block skew-x-12">BATTLE QUIZ // {pick("看图辨义", "VISUAL MATCH")}</span>
                  </span>
                )}
                <h2 className="mt-2 text-xl font-black tracking-tight text-white sm:text-2xl">{displayQuestion}</h2>
              </div>

              {spoilerFreeHint && !checked && (
                <button
                  type="button"
                  onClick={() => setShowMnemonicHint((v) => !v)}
                  className={`inline-flex cursor-pointer items-center gap-1 border px-3 py-1 text-xs font-black transition-all ${
                    showMnemonicHint
                      ? isVocal
                        ? "vocal-chamfer-sm border-[#ff3b9a] bg-[#ff3b9a] text-white"
                        : "-skew-x-12 border-[#050a18] bg-[#ffe135] text-[#050a18]"
                      : isVocal
                      ? "vocal-chamfer-sm border-[#39c5bb]/60 bg-[#061822]/90 text-[#7ef9ff] hover:border-[#7ef9ff]"
                      : "-skew-x-12 border-white/45 bg-[#081228] text-[#ffe135] hover:border-[#ffe135]"
                  }`}
                >
                  <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
                    <Lightbulb className="h-3.5 w-3.5" />
                    {showMnemonicHint ? pick("收起提示", "Hide Hint") : pick("偷看象形提示", "Shape Hint")}
                  </span>
                </button>
              )}
            </div>

            {/* 答题前展开的非剧透象形提示条 */}
            {showMnemonicHint && spoilerFreeHint && !checked && (
              <div
                className={`animate-pop mb-3.5 flex items-start gap-2.5 border p-3 text-xs leading-relaxed ${
                  isVocal
                    ? "vocal-chamfer-sm border-[#39c5bb]/55 bg-[#39c5bb]/12 text-[#d8fffe]"
                    : "border-[#ffe135]/60 bg-[#ffe135]/10 text-white/95"
                }`}
              >
                <Lightbulb className={`mt-0.5 h-4 w-4 shrink-0 ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`} />
                <div>
                  {kanaOrigin && (
                    <span className="mr-1.5 bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-black text-[#ffe135]">
                      {pick(`字源「${kanaOrigin}」`, `Origin: ${kanaOrigin}`)}
                    </span>
                  )}
                  <span>{spoilerFreeHint}</span>
                </div>
              </div>
            )}

            {/* 2×2 动漫游戏风触控选项键 */}
            <div className={`grid gap-3 ${shortRomaji ? "grid-cols-2" : "grid-cols-1"}`}>
              {options.map((o, i) => (
                <StationeryOption
                  key={o.id}
                  index={i}
                  option={localizeOption(o)}
                  state={stateOf(o.id)}
                  checked={checked}
                  centered={shortRomaji}
                  allowOptionSpeak={Boolean(o.ja)}
                  onSelect={() => onSelect(o.id)}
                />
              ))}
            </div>

            {/* 答题后瞬间弹出的「✨ 速记彩蛋」微讲解卡 */}
            {checked && kanaMne && matchedKana && (
              <div
                className={`animate-pop mt-3.5 flex items-start gap-3 border p-3.5 ${
                  isVocal
                    ? "vocal-chamfer-sm border-[#39c5bb]/60 bg-[#061822]/92"
                    : "p5-shadow-sm border-2 border-[#00d4ff] bg-[#060d1f]/96"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-black">
                    <span className={isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}>
                      ✨ {pick("速记彩蛋", "MEMORY HOOK")}
                    </span>
                    <span className="jp bg-white/12 px-1.5 py-0.5 text-white" lang="ja">
                      {matchedKana.hiragana} / {matchedKana.katakana} ({matchedKana.romaji})
                    </span>
                    {kanaOrigin && (
                      <span className="font-mono text-[10px] text-[#7dd3fc]">
                        {pick(`字源「${kanaOrigin}」`, `Origin: ${kanaOrigin}`)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-white/88">{rawStory}</p>
                </div>
                <SpeakButton text={prompt.text} size="sm" />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- 模式 B：4 张真实语义插画 BounceCards 选项 ---------- */
  if (hasImageOptions) {
    return (
      <div className="animate-pop">
        <h2 className="text-center text-lg font-black text-white sm:text-xl">{displayQuestion}</h2>

        <div className="p5-shadow mx-auto mt-3 flex max-w-md flex-col items-center justify-center border-2 border-white/80 bg-[#060d1f]/95 px-6 py-4 backdrop-blur-xl">
          {prompt.mode === "listen" ? (
            <div className="flex items-center gap-4">
              <SpeakButton text={prompt.speak} size="lg" />
              <div className="text-left">
                {prompt.tag && (
                  <span className="inline-block border border-[#00d4ff]/50 bg-[#00d4ff]/15 px-2.5 py-0.5 font-mono text-[11px] font-black text-[#7dd3fc]">
                    {localizeTag(prompt.tag)}
                  </span>
                )}
                <div className="mt-1 text-sm font-bold text-white">
                  {pick("点击发声按钮重听读音", "Tap speaker to replay voice")}
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese(prompt.speak, true)}
                  className="mt-0.5 cursor-pointer text-xs font-semibold text-white/65 hover:text-[#ffe135]"
                >
                  {pick("切换 0.65× 慢速再听一遍", "Replay at 0.65× slow speed")}
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              {prompt.tag && (
                <span className="mb-1 inline-block border border-[#00d4ff]/50 bg-[#00d4ff]/15 px-2.5 py-0.5 font-mono text-[11px] font-black text-[#7dd3fc]">
                  {localizeTag(prompt.tag)}
                </span>
              )}
              <div
                className={`font-black ${prompt.big ? "text-5xl text-[#ffe135] sm:text-6xl" : "text-3xl text-white sm:text-4xl"}`}
              >
                {isEn && !prompt.ja ? locWordMeaning(answer, prompt.text, locale) : prompt.text}
              </div>
            </div>
          )}
        </div>

        {/* 4 张语义插画 BounceCards */}
        <div ref={wrapRef} className="mx-auto mt-3 flex w-full max-w-5xl justify-center overflow-x-clip py-2">
          <BounceCards
            items={options.map((o, i) => {
              const st = stateOf(o.id);
              const isLong = o.label.length >= 4;
              return {
                src: o.image,
                alt: o.label,
                state: st,
                content: (
                  <>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-ink/92 via-ink/45 to-transparent" />
                    <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between">
                      <span className="grid h-6 w-6 place-items-center rounded-lg bg-white/92 text-xs font-black text-ink shadow-sm backdrop-blur-sm">
                        {i + 1}
                      </span>
                      {st === "correct" && (
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-ok text-white shadow-sm">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                      )}
                      {st === "wrong" && (
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-bad text-white shadow-sm">
                          <X className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                      )}
                      {st === "selected" && (
                        <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                          {pick("已选", "Picked")}
                        </span>
                      )}
                    </div>
                    <div className="pointer-events-none absolute inset-x-3 bottom-3">
                      {o.sub && !isCompact && (
                        <div className="jp text-[11px] font-bold text-white/85" lang="ja">
                          {o.sub}
                        </div>
                      )}
                      <div className="flex items-end justify-between gap-1">
                        <span
                          className={`jp font-black leading-tight text-white [text-shadow:0_2px_12px_rgba(15,27,61,.65)] ${
                            isLong
                              ? isCompact
                                ? "text-base"
                                : "text-2xl"
                              : o.label.length > 1
                              ? isCompact
                                ? "text-xl"
                                : "text-3xl"
                              : isCompact
                              ? "text-4xl"
                              : "text-[52px]"
                          }`}
                          lang="ja"
                        >
                          {o.label}
                        </span>
                        {o.tag && checked && (
                          <span className="jp rounded-full bg-white/92 px-2 py-0.5 text-xs font-bold text-ink shadow-sm" lang="ja">
                            {o.tag}
                          </span>
                        )}
                      </div>
                    </div>
                  </>
                ),
              };
            })}
            containerWidth={stageWidth}
            containerHeight={optContainerHeight}
            cardSize={optCardSize}
            spread={optSpread}
            rotation={9}
            arc={isCompact ? 10 : 16}
            animationDelay={0.03}
            animationStagger={0.05}
            bounciness={0.62}
            enableHover={!checked}
            pushDistance={optPush}
            hoverScale={1.08}
            borderWidth={isCompact ? 4 : 6}
            borderColor="#ffffff"
            radius={isCompact ? 20 : 26}
            shadow={true}
            selectedIndex={selectedIdx}
            onCardClick={(i) => {
              const opt = options[i];
              if (opt?.ja && ((prompt.mode === "show" && !prompt.big) || checked)) {
                speakJapanese(opt.label, slow);
              }
              if (!checked && opt) onSelect(opt.id);
            }}
          />
        </div>
      </div>
    );
  }

  /* ---------- 模式 C：纯句型 / 助词填空 / 阅读理解 ---------- */
  const longLabels = options.some((o) => o.label.length > 8);
  const shortTiles = !longLabels && options.every((o) => o.label.length <= 4 && !o.sub);
  const blankRe = /(（[\s　_＿]+）|\([\s_]+\))/;
  const blankSplitRe = /(?:（[\s　_＿]+）|\([\s_]+\))/g;
  const filledLabel = options.find((o) => o.id === (checked ? answer : selected))?.label;

  return (
    <div className="animate-pop mx-auto max-w-2xl">
      <div className="text-center">
        {prompt.tag && (
          <span className="inline-block rounded-full bg-brand/30 px-3 py-0.5 text-xs font-black text-[#7dd3fc] ring-1 ring-[#60a5fa]/35">
            {localizeTag(prompt.tag)}
          </span>
        )}
        <h2 className="mt-1.5 text-xl font-black text-white sm:text-2xl">{displayQuestion}</h2>
      </div>

      {/* 剧情理解题专属：可随时展开回看刚才的完整对话原文（点任意台词重听） */}
      {readingContext && (
        <div className="mt-4 overflow-hidden rounded-2xl border border-[#60a5fa]/30 bg-[#0b1631]/85 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setShowPassage((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-xs font-black text-[#7dd3fc] hover:bg-white/[0.06]"
          >
            <span>{pick(`📖 回看刚才的对话原文《${readingContext.title}》`, `📖 Review Dialogue: ${readingContext.title}`)}</span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/80">
              {showPassage ? pick("收起", "Hide") : pick("展开对照", "Expand")}
            </span>
          </button>
          {showPassage && (
            <div className="space-y-2 border-t border-white/10 px-4 py-3 text-left">
              <div className="flex items-center justify-between text-[11px] font-bold text-white/55">
                <span>
                  {checked
                    ? pick("✓ 已提交答案，已解锁中文对照（点台词可重听）", "✓ Submitted — translations unlocked (tap any line to replay)")
                    : pick("🔒 仅展示日文原文防剧透（点台词可听原声，提交后解锁中文）", "🔒 Japanese only while answering (tap any line to hear audio)")}
                </span>
              </div>
              {readingContext.lines.map((l, i) => (
                <div
                  key={i}
                  onClick={() => speakJapanese(l.jp, slow)}
                  className="flex cursor-pointer items-start justify-between gap-2 rounded-xl bg-white/[0.05] px-3 py-2 transition-colors hover:bg-white/[0.1]"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-extrabold text-sun">{l.speaker}：</span>
                    <span className="jp text-xs font-bold text-white" lang="ja">
                      <KaraokeSentence text={l.jp} altMatchText={l.kana} role="narrator" autoScroll />
                    </span>
                    {checked && <div className="mt-0.5 text-[11px] text-white/60">{l.zh}</div>}
                  </div>
                  <Volume2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 锐利题干卡片 */}
      <div className="p5-shadow-lg mt-4 overflow-hidden border-2 border-white/85 bg-[#060d1f]/96 backdrop-blur-xl">
        <div className="h-1.5 bg-gradient-to-r from-[#00d4ff] via-[#ffe135] to-[#ff2e5b]" />
        <div className="flex min-h-[136px] flex-col items-center justify-center px-6 py-6 text-center">
          {prompt.mode === "listen" ? (
            <div className="flex flex-col items-center gap-2.5">
              <SpeakButton text={prompt.speak} size="lg" />
              <button
                type="button"
                onClick={() => speakJapanese(prompt.speak, true)}
                className="cursor-pointer font-mono text-xs font-bold text-white/65 hover:text-[#ffe135]"
              >
                {pick("慢速 0.65× 再听一遍", "Replay at 0.65× Slow")}
              </button>
            </div>
          ) : (
            <>
              {prompt.sub && prompt.ja && (
                <div className="jp mb-1 text-sm font-medium text-[#7dd3fc]" lang="ja">
                  {prompt.sub}
                </div>
              )}
              <div className="flex items-center justify-center gap-3">
                <div
                  className={`${prompt.ja ? "jp" : ""} whitespace-pre-line font-black leading-relaxed text-white ${
                    prompt.text.length > 18 ? "text-lg sm:text-xl" : "text-2xl sm:text-3xl"
                  }`}
                  lang={prompt.ja ? "ja" : undefined}
                >
                  {blankRe.test(prompt.text)
                    ? prompt.text.split(blankSplitRe).map((seg, idx, arr) => (
                        <span key={idx}>
                          {seg}
                          {idx < arr.length - 1 && (
                            <span className="mx-1 inline-block min-w-[60px] border-2 border-dashed border-[#ffe135] bg-[#ffe135]/15 px-2.5 py-0.5 text-[#ffe135]">
                              {filledLabel ?? "？"}
                            </span>
                          )}
                        </span>
                      ))
                    : prompt.ja && (prompt.text.length >= 8 || /[。！？!?、]/.test(prompt.text)) ? (
                      <KaraokeSentence text={prompt.text} altMatchText={prompt.speak} role="narrator" />
                    ) : (
                      prompt.text
                    )}
                </div>
                {prompt.speak && <SpeakButton text={prompt.speak} size="sm" />}
              </div>
              {prompt.hint && (
                <div className="mt-3 border border-white/20 bg-[#081228] px-3.5 py-1 text-sm font-medium text-white/85">
                  「{prompt.hint}」
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* 毛玻璃触控选项组 */}
      <div className={`mt-5 grid gap-3 ${longLabels ? "grid-cols-1" : "grid-cols-2"}`}>
        {options.map((o, i) => (
          <StationeryOption
            key={o.id}
            index={i}
            option={o}
            state={stateOf(o.id)}
            checked={checked}
            centered={shortTiles}
            showSub={checked || !o.ja || prompt.mode !== "listen"}
            allowOptionSpeak={Boolean(o.ja) && (prompt.mode !== "listen" || checked)}
            onSelect={() => onSelect(o.id)}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ 双主题动漫游戏风触控选项键（P5 斜切 / 未来电音八角节拍键） ------------------------------ */

function StationeryOption({
  index,
  option,
  state,
  checked,
  centered,
  showSub = true,
  allowOptionSpeak = false,
  onSelect,
}: {
  index: number;
  option: ChoiceOption;
  state?: "selected" | "correct" | "wrong";
  checked: boolean;
  centered?: boolean;
  showSub?: boolean;
  allowOptionSpeak?: boolean;
  onSelect: () => void;
}) {
  const isVocal = (useStory((s) => s.lobbyUiTheme) ?? "paper") === "vocal";
  const slow = useProgress((s) => s.slowSpeech);
  const { pick } = useI18n();
  const canSpeak = allowOptionSpeak && Boolean(option.ja);
  const speakOpt = () => {
    if (!canSpeak) return;
    speakJapanese(option.label, slow);
  };

  const btnStyle = isVocal
    ? `vocal-chamfer-sm border transition-all duration-150 ${
        state === "correct"
          ? "border-[#39c5bb] bg-[#39c5bb]/24 vocal-glow-teal"
          : state === "wrong"
          ? "border-[#ff3b9a] bg-[#ff3b9a]/24 vocal-glow-pink"
          : state === "selected"
          ? "border-[#7ef9ff] bg-[#39c5bb]/22 -translate-y-0.5 vocal-glow-teal"
          : "border-[#39c5bb]/40 bg-[#061822]/92 hover:-translate-y-0.5 hover:border-[#7ef9ff] hover:bg-[#0a2533]"
      }`
    : `border-2 transition-all duration-150 ${
        state === "correct"
          ? "border-[#34d399] bg-[#0d2d25] shadow-[4px_4px_0_#10b981]"
          : state === "wrong"
          ? "border-[#ff2e5b] bg-[#331020] shadow-[4px_4px_0_#ff2e5b]"
          : state === "selected"
          ? "-translate-y-1 border-[#050a18] bg-[#ffe135] shadow-[4px_4px_0_#ff2e5b]"
          : "border-white/30 bg-[#081228]/95 shadow-[3px_3px_0_#050a18] hover:-translate-y-1 hover:border-[#ffe135] hover:bg-[#0f1f44] hover:shadow-[4px_4px_0_#00d4ff]"
      }`;

  const isP5Selected = !isVocal && state === "selected";

  return (
    <div className="relative w-full">
      <button
        type="button"
        disabled={checked && !canSpeak}
        onClick={() => {
          if (canSpeak) speakOpt();
          if (!checked) onSelect();
        }}
        data-state={state}
        className={`group relative flex w-full items-center gap-3.5 overflow-hidden px-4 py-3.5 text-left ${
          checked && !canSpeak ? "cursor-default" : "cursor-pointer"
        } ${btnStyle} ${
          centered ? "min-h-[84px] justify-center sm:min-h-[94px]" : "min-h-[68px]"
        }`}
      >
        {/* 左上/左侧键位编号角标 */}
        <span
          className={`grid h-7 w-7 shrink-0 place-items-center font-mono text-xs font-black transition-colors ${
            centered ? "absolute left-3 top-3" : ""
          } ${
            isVocal
              ? state === "correct"
                ? "bg-[#39c5bb] text-[#05141c]"
                : state === "wrong"
                ? "bg-[#ff3b9a] text-white"
                : state === "selected"
                ? "bg-[#7ef9ff] text-[#05141c]"
                : "border border-[#39c5bb]/50 bg-[#39c5bb]/15 text-[#7ef9ff] group-hover:bg-[#39c5bb] group-hover:text-[#05141c]"
              : `-skew-x-12 ${
                  state === "correct"
                    ? "bg-[#34d399] text-[#050a18]"
                    : state === "wrong"
                    ? "bg-[#ff2e5b] text-white"
                    : isP5Selected
                    ? "bg-[#050a18] text-[#ffe135]"
                    : "border border-white/30 bg-white/10 text-[#00d4ff] group-hover:bg-[#ffe135] group-hover:text-[#050a18]"
                }`
          }`}
        >
          <span className={isVocal ? "" : "skew-x-12"}>{index + 1}</span>
        </span>

        <span className={`min-w-0 ${centered ? "text-center" : canSpeak ? "flex-1 pr-14" : "flex-1 pr-7"}`}>
          <span
            className={`block font-black leading-snug transition-colors ${
              centered
                ? option.ja
                  ? "jp text-3xl sm:text-4xl"
                  : "font-mono text-3xl sm:text-[34px]"
                : option.ja
                ? "jp text-xl sm:text-2xl"
                : "text-[17px] sm:text-lg"
            } ${
              state === "correct"
                ? isVocal
                  ? "text-[#7ef9ff]"
                  : "text-[#86efac]"
                : state === "wrong"
                ? "text-[#fda4af]"
                : isP5Selected
                ? "text-[#050a18]"
                : state === "selected"
                ? "text-[#7ef9ff]"
                : "text-white"
            }`}
            lang={option.ja ? "ja" : undefined}
          >
            {option.ja && (option.label.length >= 8 || /[。！？!?、]/.test(option.label)) ? (
              <KaraokeSentence text={option.label} role="narrator" seekable={false} />
            ) : (
              option.label
            )}
          </span>
          {option.sub && showSub && (
            <span className={`mt-0.5 block text-xs font-semibold ${isP5Selected ? "text-[#050a18]/75" : "text-white/60"}`}>
              {option.sub}
            </span>
          )}
        </span>

        {/* 选项右侧：日语旁白喇叭徽标 + 对错态角标 */}
        <span className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
          {canSpeak && (
            <span
              title={pick("点击听旁白朗读该选项", "Tap to hear option voice")}
              className={`grid h-7 w-7 place-items-center rounded-full border transition-colors ${
                isP5Selected
                  ? "border-[#050a18]/30 bg-[#050a18]/12 text-[#050a18]"
                  : isVocal
                  ? "border-[#39c5bb]/50 bg-[#39c5bb]/15 text-[#7ef9ff] group-hover:bg-[#39c5bb] group-hover:text-[#05141c]"
                  : "border-white/25 bg-white/10 text-[#7dd3fc] group-hover:border-[#ffe135] group-hover:text-[#ffe135]"
              }`}
            >
              <Volume2 className="h-3.5 w-3.5" />
            </span>
          )}
          {state && (
            <span
              className={`grid h-6 w-6 place-items-center text-white shadow-sm ${
                state === "correct"
                  ? isVocal
                    ? "bg-[#39c5bb] text-[#05141c]"
                    : "bg-[#34d399] text-[#050a18]"
                  : state === "wrong"
                  ? isVocal
                    ? "bg-[#ff3b9a]"
                    : "bg-[#ff2e5b]"
                  : isP5Selected
                  ? "bg-[#050a18] text-[#ffe135]"
                  : "bg-[#39c5bb] text-[#05141c]"
              }`}
            >
              {state === "wrong" ? <X className="h-3.5 w-3.5" strokeWidth={3} /> : <Check className="h-3.5 w-3.5" strokeWidth={3} />}
            </span>
          )}
        </span>
      </button>
    </div>
  );
}

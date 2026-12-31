"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { CheckCircle2, Flame, Globe, Lightbulb, Music2, Snail, Volume2, VolumeX, X, XCircle } from "lucide-react";
import { ALL_LESSONS, getLesson, getSentence, getStage } from "@/data/course";
import { locLessonTitle } from "@/data/enContent";
import { buildLessonSteps, isQuiz, Step } from "@/lib/lessonEngine";
import { sfxComplete, sfxCorrect, sfxWrong, speakJapanese, useJapaneseVoice } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import { SrsGrade } from "@/lib/srs";
import { useHydrated, useProgress } from "@/store/useProgress";
import { isMinimalTheme, useStory } from "@/store/useStory";
import { SpeakButton } from "@/components/SpeakButton";
import TiltedCard from "@/components/TiltedCard";
import { WhaleCompanion, type WhalePose } from "@/components/WhaleCompanion";
import { QuizReactionPop } from "@/components/QuizReactionPop";
import { pickReactionGif } from "@/data/reactionGifs";
import { BuildStep, ChoiceStep, GrammarStep, IntroStep, isBuildCorrect, KanaRowStep, ReadingStep, SpecialStep, WordBatchStep, WordStep } from "./Steps";

type Check = null | "correct" | "wrong";

export function LessonPlayer({ lessonId }: { lessonId: string }) {
  const hydrated = useHydrated();
  if (!hydrated) {
    const lesson = getLesson(lessonId);
    const stage = lesson ? getStage(lesson.stageId) : undefined;
    if (!lesson) return <div className="min-h-dvh bg-[#071024]" />;
    const words = lesson.content?.words ?? [];
    const grammars = lesson.content?.grammar ?? [];
    const kanaList = lesson.kana ?? [];
    return (
      <div className="study-page study-page--lesson min-h-dvh bg-[#060d1f] text-white">
        <header className="border-b border-white/15 px-6 py-4">
          <nav className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 text-sm font-bold">
            <Link href="/" className="font-black text-[#ffe135]">鯨語 KUJIRA</Link>
            <div className="flex flex-wrap gap-3 text-xs text-white/80">
              <Link href="/vocab">高频常用词</Link>
              <Link href="/grammar">语法工坊</Link>
              <Link href="/exam">JLPT 真题</Link>
              <Link href="/story">音漫解析</Link>
              <Link href="/about">关于我们</Link>
              <Link href="/privacy">隐私政策</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-4xl px-6 py-10">
          <article className="space-y-4">
            <h1 className="text-2xl font-black text-white">
              第 {lesson.no} 课：{lesson.title}（{stage?.title ?? "日语课程"}）
            </h1>
            <p className="text-sm leading-relaxed text-white/85">
              {lesson.goal}。本课为鯨語 KUJIRA 免费零基础日语互动课程，预计学习时长约 {lesson.minutes} 分钟，支持离线日语原声跟读、场景图文记忆与艾宾浩斯自动复习排程。
            </p>
            {kanaList.length > 0 && (
              <section>
                <h2 className="text-lg font-black text-[#ffe135]">本课假名与发音清单</h2>
                <ul className="mt-2 grid grid-cols-2 gap-2 text-xs text-white/85 sm:grid-cols-5">
                  {kanaList.map((k) => (
                    <li key={k.id}>
                      {k.hiragana} / {k.katakana}（{k.romaji}）— {k.tip}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {words.length > 0 && (
              <section>
                <h2 className="text-lg font-black text-[#ffe135]">本课核心词汇</h2>
                <ul className="mt-2 space-y-1.5 text-xs text-white/85">
                  {words.map((w) => (
                    <li key={w.id}>
                      <strong>{w.word}</strong>（{w.kana} / {w.romaji}）— {w.zh}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {grammars.length > 0 && (
              <section>
                <h2 className="text-lg font-black text-[#00d4ff]">本课核心句型与语法</h2>
                <ul className="mt-2 space-y-1.5 text-xs text-white/85">
                  {grammars.map((g) => (
                    <li key={g.id}>
                      <strong>{g.pattern}</strong>：{g.meaning}（{g.structure}）
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>
        </main>
      </div>
    );
  }
  return <Player key={lessonId} lessonId={lessonId} />;
}

function Player({ lessonId }: { lessonId: string }) {
  const lesson = getLesson(lessonId)!;
  const router = useRouter();
  const sound = useProgress((s) => s.soundEnabled);
  const slow = useProgress((s) => s.slowSpeech);
  const toggleSound = useProgress((s) => s.toggleSound);
  const toggleSlow = useProgress((s) => s.toggleSlowSpeech);
  const completeLesson = useProgress((s) => s.completeLesson);
  const voice = useJapaneseVoice();
  const { locale, toggleLocale, pick } = useI18n();
  const lobbyUiTheme = useStory((s) => s.lobbyUiTheme);
  const setLobbyUiTheme = useStory((s) => s.setLobbyUiTheme);
  const isVocal = (lobbyUiTheme ?? "paper") === "vocal";

  const [steps, setSteps] = useState<Step[]>(() => buildLessonSteps(lesson));
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [check, setCheck] = useState<Check>(null);
  const [shake, setShake] = useState(false);
  const [combo, setCombo] = useState(0);
  const [showClue, setShowClue] = useState(false);

  const firstTry = useRef(new Map<string, boolean>());
  const itemWrong = useRef(new Map<string, boolean>());
  const saved = useRef(false);
  const [result, setResult] = useState<{ accuracy: number; xp: number; newItems: number } | null>(null);

  const step = steps[idx];
  const finished = idx >= steps.length;
  const progress = Math.min(1, idx / steps.length);

  /* ---------- 完成 ---------- */
  useEffect(() => {
    if (!finished || saved.current) return;
    saved.current = true;
    const tries = [...firstTry.current.values()];
    const accuracy = tries.length ? tries.filter(Boolean).length / tries.length : 1;
    const grades: Record<string, SrsGrade> = {};
    for (const id of lesson.itemIds) {
      // 测过且一次答对 → 记得(1 天后复习)；答错过或没测到 → 模糊(6 小时后复习)
      grades[id] = itemWrong.current.has(id) ? (itemWrong.current.get(id) ? 2 : 3) : 2;
    }
    const before = Object.keys(useProgress.getState().records).length;
    const xp = 10 + Math.round(accuracy * 10);
    completeLesson(lesson.id, accuracy, grades, xp);
    const after = Object.keys(useProgress.getState().records).length;
    setResult({ accuracy, xp, newItems: after - before });
    sfxComplete(sound);
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.7 }, colors: ["#2160e8", "#ffc531", "#13a26b", "#ffffff"] });
  }, [finished, lesson, completeLesson, sound]);

  /* ---------- 判定 ---------- */
  const canCheck = step?.t === "choice" ? selected !== null : step?.t === "build" ? picked.length > 0 : true;

  const doCheck = useCallback(() => {
    if (!step || !isQuiz(step)) return;
    let ok = false;
    if (step.t === "choice") ok = selected === step.answer;
    if (step.t === "build") ok = isBuildCorrect(step.sentenceId, picked);
    const baseKey = step.key.replace(/~r\d*$/, "");
    if (!firstTry.current.has(baseKey)) firstTry.current.set(baseKey, ok);
    if (step.t === "choice" && step.itemId) {
      itemWrong.current.set(step.itemId, (itemWrong.current.get(step.itemId) ?? false) || !ok);
    }

    setCheck(ok ? "correct" : "wrong");
    if (ok) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      sfxCorrect(sound);
      if (nextCombo >= 3 && nextCombo % 3 === 0) {
        confetti({ particleCount: 45, spread: 58, origin: { y: 0.78 }, colors: ["#ffc531", "#38bdf8", "#34d399", "#ffffff"] });
      }
    } else {
      setCombo(0);
      sfxWrong(sound);
      setShake(true);
      window.setTimeout(() => setShake(false), 400);
      // 答错的题放到最后再做一遍
      setSteps((prev) => [...prev, { ...step, key: `${baseKey}~r${prev.length}`, retry: true } as Step]);
    }
    const speakText =
      step.t === "choice" ? step.reveal?.speak : getSentence(step.sentenceId)?.kana;
    if (speakText) window.setTimeout(() => speakJapanese(speakText, slow), ok ? 350 : 500);
  }, [step, selected, picked, sound, slow]);

  const next = useCallback(() => {
    setIdx((i) => i + 1);
    setSelected(null);
    setPicked([]);
    setCheck(null);
    setShowClue(false);
  }, []);

  const primary = useCallback(() => {
    if (!step) return;
    if (isQuiz(step) && check === null) {
      if (canCheck) doCheck();
    } else {
      next();
    }
  }, [step, check, canCheck, doCheck, next]);

  /* ---------- 键盘 ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished) return;
      if (e.key === "Enter") {
        e.preventDefault();
        primary();
      } else if (step?.t === "choice" && check === null && /^[1-4]$/.test(e.key)) {
        const o = step.options[Number(e.key) - 1];
        if (o) setSelected(o.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [primary, step, check, finished]);

  const exit = () => {
    if (
      idx > 0 &&
      !finished &&
      !window.confirm(
        pick("现在退出，这节课的进度不会保存。确定退出吗？", "Leave now? Your progress in this lesson won't be saved.")
      )
    )
      return;
    router.push("/");
  };

  const nextLesson = useMemo(() => {
    const i = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
    return ALL_LESSONS[i + 1];
  }, [lesson.id]);

  /* ---------- 渲染 ---------- */
  if (finished) {
    const cover = lesson.content?.sceneImage || getStage(lesson.stageId)?.cover || "/art/scene-coastal-tokyo-800.webp";
    return (
      <Completion
        lessonNo={lesson.no}
        title={locLessonTitle(lesson.id, lesson.title, locale)}
        cover={cover}
        result={result}
        nextId={nextLesson?.id}
        nextTitle={nextLesson ? locLessonTitle(nextLesson.id, nextLesson.title, locale) : undefined}
      />
    );
  }

  const buildOk = check === "correct";
  const stageLabel: Record<Step["t"], string> = {
    intro: pick("课程目标", "Mission"),
    "kana-row": pick("场景认读", "Kana Lab"),
    "word-batch": pick("词卡认读", "Vocab"),
    word: pick("新词学习", "Word"),
    grammar: pick("句型公式", "Grammar"),
    special: pick("发音节拍", "Rhythm"),
    reading: pick("情景剧场", "Dialogue"),
    choice: pick("互动测验", "Quiz"),
    build: pick("语序拼句", "Builder"),
  };

  const footerPose: WhalePose =
    check === "correct"
      ? "welcome"
      : check === "wrong"
      ? "review"
      : step.t === "choice" && step.prompt.mode === "listen"
      ? "listen"
      : step.t === "build"
      ? "typing"
      : step.t === "reading"
      ? "read"
      : "study";

  const idleWhaleLine = () => {
    if (step.t === "intro")
      return pick("准备好就出发吧！每课只要几分钟，轻松拿捏～", "Ready to roll? Each lesson takes just a few fun minutes!");
    if (step.t === "kana-row")
      return pick(
        "点一下任意插画卡就能听发音，顺便听听右侧的场景台词！",
        "Tap any illustrated card to hear its voice and check the scene quotes on the right!"
      );
    if (step.t === "word-batch" || step.t === "word")
      return pick(
        "点一下每张词卡听发音，熟悉画面和例句后再点「继续」测验！",
        "Tap each vocab card to hear its voice & 3 scenes, then hit Continue for the quiz!"
      );
    if (step.t === "grammar")
      return pick(
        "点一点右侧例句听发音，记住句子积木公式就能自己造句啦！",
        "Tap the example sentences on the right—master the pattern blocks and build your own!"
      );
    if (step.t === "special")
      return pick(
        "点下面每个例词听发音，跟着亮起的节奏格子在心里打拍子！",
        "Tap each example word below and feel the Japanese beat boxes light up!"
      );
    if (step.t === "reading")
      return pick(
        "先不看中文试着读一遍，卡壳再点左侧「显示中文」哦～",
        "Try reading & listening first before toggling the translation!"
      );
    if (step.t === "build")
      return pick(
        "记住日语习惯把动词放在句尾，按顺序点词语就行！",
        "Remember: Japanese verbs go at the end—tap the word blocks in order!"
      );
    if (step.t === "choice" && showClue && step.clue) return step.clue;
    if (combo >= 3)
      return pick(`🔥 已经 ${combo} 连击啦！手感超稳，继续保持！`, `🔥 ${combo} HIT COMBO! You're on fire—keep it up!`);
    if (step.t === "choice" && step.prompt.mode === "dialogue")
      return pick(
        "先听清对方这句原话，结合场景和人际关系，选出最地道自然的回复！",
        "Listen to the speaker first, consider the setting, and pick the most natural reply!"
      );
    if (step.t === "choice" && step.prompt.mode === "listen")
      return pick(
        "听清发音再选卡片，点小乌龟可以 0.65 倍慢速重听！",
        "Listen closely before picking—tap the turtle button for 0.65× slow replay!"
      );
    return pick(
      "选好卡片后点「检查」，键盘按 1~4 和回车也能直接作答。",
      "Pick a card and press Check (or use keys 1–4 + Enter on keyboard)."
    );
  };

  return (
    <div
      className={`workspace-lesson study-page study-page--lesson relative flex h-dvh flex-col overflow-hidden text-white md:h-auto md:min-h-dvh md:overflow-visible ${
        isVocal ? "vocal-grid-bg bg-[#05131a]" : "p5-halftone bg-[#060d1f]"
      }`}
    >
      {/* 双主题课堂顶栏 */}
      <header
        className={`workspace-lesson-header relative z-20 shrink-0 border-b-2 backdrop-blur-xl md:sticky md:top-0 ${
          isVocal
            ? "border-[#39c5bb]/50 bg-[#05151e]/88 shadow-[0_4px_24px_rgba(57,197,187,0.12)]"
            : "border-white/25 bg-[#060d1f]/92 shadow-[0_5px_0_rgba(5,10,24,0.65)]"
        }`}
      >
        <div className="mx-auto flex h-12 min-w-0 max-w-5xl items-center gap-2 px-3 md:h-16 md:gap-2.5 md:px-4">
          <button
            type="button"
            onClick={exit}
            aria-label={pick("退出课程", "Exit Lesson")}
            className={
              isVocal
                ? "vocal-chamfer-sm grid h-9 w-9 cursor-pointer place-items-center border border-[#39c5bb]/55 bg-[#061822] text-[#7ef9ff] transition-colors hover:bg-[#39c5bb] hover:text-[#05141c]"
                : "grid h-9 w-9 -skew-x-12 cursor-pointer place-items-center border-2 border-white/60 bg-[#081228] text-white transition-colors hover:bg-[#ffe135] hover:text-[#050a18]"
            }
          >
            <X className={isVocal ? "h-5 w-5" : "h-5 w-5 skew-x-12"} />
          </button>
          <span
            className={
              isVocal
                ? "vocal-chamfer-sm hidden shrink-0 border border-[#39c5bb] bg-[#39c5bb]/20 px-3 py-1 font-mono text-xs font-black text-[#7ef9ff] sm:inline-block"
                : "hidden shrink-0 -skew-x-12 border-2 border-[#050a18] bg-[#ffe135] px-3 py-1 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b] sm:inline-block"
            }
          >
            <span className={isVocal ? "" : "inline-block skew-x-12"}>{stageLabel[step.t]}</span>
          </span>
          <div className={`h-3 min-w-0 flex-1 overflow-hidden bg-white/12 ${isVocal ? "rounded-full" : "-skew-x-12 border border-white/20"}`}>
            <div
              className={`h-full transition-all duration-500 ${
                isVocal
                  ? "vocal-prism-bar rounded-full"
                  : "bg-gradient-to-r from-[#00d4ff] via-[#ffe135] to-[#ff2e5b]"
              }`}
              style={{ width: `${Math.max(4, progress * 100)}%` }}
            />
          </div>
          {combo >= 2 && (
            <span
              className={
                isVocal
                  ? "animate-pop vocal-chamfer-sm inline-flex shrink-0 items-center gap-1 bg-[#ff3b9a] px-2.5 py-1 font-mono text-xs font-black text-white shadow-[0_0_16px_rgba(255,59,154,0.65)]"
                  : "animate-pop inline-flex shrink-0 -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-2.5 py-1 font-mono text-xs font-black text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
              }
            >
              <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
                <Flame className="h-3.5 w-3.5 fill-current" />
                {pick(`${combo} 连击`, `${combo} HIT`)}
              </span>
            </span>
          )}
          <span className="hidden shrink-0 font-mono text-xs font-bold tabular-nums text-white/70 sm:inline">
            {idx + 1} / {steps.length}
          </span>
          {/* 课堂内一键主题快切 */}
          <button
            type="button"
            onClick={() => setLobbyUiTheme(isVocal ? "p5" : "vocal")}
            title={pick("切换视觉主题", "Switch visual theme")}
            className={
              isVocal
                ? "vocal-chamfer-sm grid h-9 w-9 cursor-pointer place-items-center border border-[#39c5bb] bg-[#39c5bb]/20 text-[#7ef9ff] hover:bg-[#39c5bb] hover:text-[#05141c]"
                : "grid h-9 w-9 -skew-x-12 cursor-pointer place-items-center border-2 border-[#00d4ff] bg-[#081228] text-[#00d4ff] hover:bg-[#00d4ff] hover:text-[#050a18]"
            }
          >
            <Music2 className={isVocal ? "h-4 w-4" : "h-4 w-4 skew-x-12"} />
          </button>
          {/* 课堂内一键中/英切换 */}
          <button
            type="button"
            onClick={toggleLocale}
            title={pick("Switch to English", "切换为中文")}
            className={
              isVocal
                ? "vocal-chamfer-sm inline-flex h-9 cursor-pointer items-center gap-1 border border-[#ff3b9a]/75 bg-[#061822] px-2 font-mono text-[11px] font-black text-white hover:bg-[#ff3b9a]"
                : "inline-flex h-9 -skew-x-12 cursor-pointer items-center border-2 border-white bg-white px-2 font-mono text-[11px] font-black text-[#050a18] hover:bg-[#ffe135]"
            }
          >
            <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
              <Globe className="h-3.5 w-3.5" />
              <span>{locale === "en" ? "EN" : "中"}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={toggleSlow}
            aria-label={pick("慢速朗读", "Slow Speech")}
            title={slow ? pick("慢速朗读：开", "Slow Speech: ON") : pick("慢速朗读：关", "Slow Speech: OFF")}
            className={
              isVocal
                ? `vocal-chamfer-sm grid h-9 w-9 cursor-pointer place-items-center border transition-colors ${
                    slow ? "border-[#ff3b9a] bg-[#ff3b9a] text-white" : "border-[#39c5bb]/50 bg-[#061822] text-[#7ef9ff]"
                  }`
                : `grid h-9 w-9 -skew-x-12 cursor-pointer place-items-center border-2 transition-colors ${
                    slow ? "border-[#050a18] bg-[#ffe135] text-[#050a18]" : "border-white/45 bg-[#081228] text-white"
                  }`
            }
          >
            <Snail className={isVocal ? "h-4 w-4" : "h-4 w-4 skew-x-12"} />
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={pick("音效", "Sound")}
            className={
              isVocal
                ? "vocal-chamfer-sm grid h-9 w-9 cursor-pointer place-items-center border border-[#39c5bb]/50 bg-[#061822] text-[#7ef9ff]"
                : "grid h-9 w-9 -skew-x-12 cursor-pointer place-items-center border-2 border-white/45 bg-[#081228] text-white"
            }
          >
            {sound ? <Volume2 className={isVocal ? "h-4 w-4" : "h-4 w-4 skew-x-12"} /> : <VolumeX className={isVocal ? "h-4 w-4" : "h-4 w-4 skew-x-12"} />}
          </button>
        </div>
        {voice === "no" && (
          <div className="mx-auto max-w-5xl px-4 pb-2">
            <div className="rounded-xl border border-sun/40 bg-sun/15 px-3 py-2 text-xs text-sun">
              你的浏览器没有日语语音，听不到发音。建议用 Chrome / Edge / Safari 打开，或在系统设置中添加「日语」语音。
            </div>
          </div>
        )}
      </header>

      {/* 内容 */}
      <main
        className={`workspace-lesson-main mx-auto flex min-h-0 w-full flex-1 flex-col justify-center overflow-hidden px-3 pb-24 pt-1 md:justify-start md:overflow-visible md:px-4 md:pb-28 md:pt-4 ${
          step.t === "kana-row" ||
          step.t === "word-batch" ||
          step.t === "grammar" ||
          step.t === "reading" ||
          (step.t === "choice" &&
            (step.options.every((o) => Boolean(o.image)) ||
              step.prompt.mode === "dialogue" ||
              (step.prompt.mode === "show" && Boolean(step.prompt.image))))
            ? "max-w-5xl"
            : "max-w-3xl"
        } ${shake ? "animate-shake" : ""}`}
      >
        {(step.t === "choice" || step.t === "build") && step.retry && check === null && (
          <p className="mb-3 text-center text-xs font-bold text-sun">
            {pick("↻ 刚才错的题，再试一次", "↻ Retry missed question")}
          </p>
        )}
        <div key={step.key}>
          {step.t === "intro" && <IntroStep lesson={lesson} />}
          {step.t === "kana-row" && <KanaRowStep kana={step.kana} script={step.script} />}
          {step.t === "word-batch" && <WordBatchStep wordIds={step.wordIds} lessonId={lesson.id} />}
          {step.t === "word" && <WordStep wordId={step.wordId} lessonId={lesson.id} />}
          {step.t === "grammar" && <GrammarStep grammarId={step.grammarId} lessonId={lesson.id} />}
          {step.t === "special" && <SpecialStep index={step.index} />}
          {step.t === "reading" && <ReadingStep lessonId={step.lessonId} />}
          {step.t === "choice" && (
            <ChoiceStep
              question={step.question}
              prompt={step.prompt}
              options={step.options}
              selected={selected}
              answer={step.answer}
              checked={check !== null}
              readingContext={step.readingContext}
              onSelect={setSelected}
            />
          )}
          {step.t === "build" && (
            <BuildStep
              sentenceId={step.sentenceId}
              lessonId={lesson.id}
              picked={picked}
              setPicked={setPicked}
              checked={check !== null}
              correct={buildOk}
            />
          )}
        </div>
      </main>

      {/* 答题即时 25fps 透明角色反应 GIF 浮窗（答对欢呼 / 3连击狂欢 / 答错卖萌打气） */}
      {check !== null && (
        <div className="pointer-events-none fixed bottom-24 right-4 z-30 sm:bottom-24 sm:right-8">
          <QuizReactionPop
            mood={check === "wrong" ? "wrong" : combo >= 3 ? "combo" : "correct"}
            seed={idx + combo}
            combo={combo}
          />
        </div>
      )}

      {/* 底部操作栏：海街夜色毛玻璃 HUD + 鲸鱼娘伴学 */}
      <footer
        className={`workspace-lesson-footer pb-safe fixed inset-x-0 bottom-0 z-20 border-t backdrop-blur-xl ${
          check === "correct"
            ? "border-ok/45 bg-[#09241f]/92"
            : check === "wrong"
            ? "border-bad/45 bg-[#290d16]/92"
            : "border-white/14 bg-[#071128]/90"
        }`}
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
          {check !== null ? (
            <Feedback step={step} ok={check === "correct"} combo={combo} seed={idx + combo} />
          ) : step.t === "kana-row" || step.t === "word-batch" ? (
            <div className="hidden flex-1 items-center gap-2 text-xs font-medium text-white/75 sm:flex">
              <span className="border border-[#00d4ff]/50 bg-[#00d4ff]/15 px-2.5 py-0.5 font-mono font-black text-[#7dd3fc]">
                {pick("TIP", "TIP")}
              </span>
              <span>
                {step.t === "kana-row"
                  ? pick(
                      "点完 5 张插画卡并听听右侧场景台词，记牢后再点「继续」进入闯关测验",
                      "Tap all cards, try tracing or listen to the anime quotes, then press Continue to start the quiz"
                    )
                  : pick(
                      "点完这一组词卡熟悉画面和例句，点「继续」立刻测验巩固",
                      "Tap each vocab card to hear its 3 scenes, then press Continue for a quick quiz"
                    )}
              </span>
            </div>
          ) : (
            <div className="hidden min-w-0 flex-1 items-center gap-3 sm:flex">
              <div className="min-w-0 flex-1">
                <WhaleCompanion
                  pose={footerPose}
                  badge={
                    showClue
                      ? pick("💡 场景提示", "💡 Hint")
                      : combo >= 3
                      ? pick(`🔥 ${combo} 连击`, `🔥 ${combo} COMBO`)
                      : pick("鲸鱼娘伴学", "Shio Guide")
                  }
                  text={idleWhaleLine()}
                  tone={showClue ? "sun" : "default"}
                  compact
                />
              </div>
              {step.t === "choice" && step.clue && !showClue && locale !== "en" && (
                <button
                  type="button"
                  onClick={() => setShowClue(true)}
                  className="btn btn-ghost h-11 shrink-0 px-3.5 text-xs"
                >
                  <Lightbulb className="h-4 w-4 text-sun" /> {pick("提示", "Hint")}
                </button>
              )}
            </div>
          )}

          {/* 手机端：答题前显示轻巧提示按钮 */}
          {check === null && step.t === "choice" && step.clue && locale !== "en" && (
            <div className="sm:hidden">
              {showClue ? (
                <WhaleCompanion pose="study" badge={pick("💡 提示", "💡 Hint")} text={step.clue} tone="sun" compact />
              ) : (
                <button
                  type="button"
                  onClick={() => setShowClue(true)}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sun/40 bg-sun/15 py-2 text-xs font-bold text-sun"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-sun" /> {pick("卡壳了？看一眼场景提示", "Need a quick hint?")}
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={primary}
            disabled={!canCheck}
            className={`btn h-13 w-full shrink-0 text-base sm:ml-auto sm:w-44 ${
              check === "wrong" ? "bg-bad text-white shadow-[0_4px_0_#b8373b]" : check === "correct" ? "bg-ok text-white shadow-[0_4px_0_#0d7a50]" : "btn-primary"
            }`}
          >
            {isQuiz(step) && check === null
              ? pick("检查", "Check")
              : step.t === "intro"
              ? pick("开始学习", "Start Lesson")
              : pick("继续", "Continue")}
          </button>
        </div>
      </footer>
    </div>
  );
}

function Feedback({ step, ok, combo, seed }: { step: Step; ok: boolean; combo: number; seed: number }) {
  const { isEn, pick } = useI18n();
  let text = "";
  let sub: string | undefined;
  let speak: string | undefined;
  if (step.t === "choice") {
    text = step.reveal?.text ?? "";
    sub = isEn ? undefined : step.reveal?.sub;
    speak = step.reveal?.speak;
  } else if (step.t === "build") {
    const s = getSentence(step.sentenceId)!;
    text = s.jp;
    sub = isEn ? undefined : s.note;
    speak = s.kana;
  }
  const gif = pickReactionGif(ok ? (combo >= 3 ? "combo" : "correct") : "wrong", seed);
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <div className="hidden h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white/25 bg-white/10 p-0.5 shadow-md sm:block">
        <img
          src={gif.src}
          alt={gif.zh}
          className="h-full w-full object-contain"
        />
      </div>
      {ok ? <CheckCircle2 className="h-7 w-7 shrink-0 text-ok sm:hidden" /> : <XCircle className="h-7 w-7 shrink-0 text-bad sm:hidden" />}
      <div className="min-w-0 flex-1">
        <div className={`flex items-center gap-2 font-black ${ok ? "text-[#86efac]" : "text-[#fda4af]"}`}>
          <span>
            {ok
              ? combo >= 3
                ? pick(`太棒了！${combo} 连击！`, `Awesome! ${combo} HIT COMBO!`)
                : pick("答对了！", "Correct!")
              : pick("差一点，看看正确答案", "Almost! Here's the right answer")}
          </span>
        </div>
        <div className="jp mt-0.5 font-semibold text-white" lang="ja">
          {text}
        </div>
        {sub && <div className="mt-0.5 text-xs leading-relaxed text-white/75">{sub}</div>}
      </div>
      {speak && <SpeakButton text={speak} size="sm" />}
    </div>
  );
}

function Completion({
  lessonNo,
  title,
  cover,
  result,
  nextId,
  nextTitle,
}: {
  lessonNo: number;
  title: string;
  cover: string;
  result: { accuracy: number; xp: number; newItems: number } | null;
  nextId?: string;
  nextTitle?: string;
}) {
  const { pick } = useI18n();
  const lobbyUiTheme = useStory((s) => s.lobbyUiTheme) ?? "paper";
  const isMinimal = isMinimalTheme(lobbyUiTheme);
  const acc = Math.round((result?.accuracy ?? 1) * 100);
  return (
    <div className="study-page study-page--lesson-complete bg-stage flex min-h-dvh flex-col items-center justify-center px-4 py-10 text-center">
      {/* 双女主欢呼 GIF 庆典条 */}
      <div className="mb-3 flex items-center justify-center gap-4">
        <img src="/art/reactions/shio-combo.gif" alt="Shio cheer" className="study-lesson-reaction h-24 w-24 object-contain drop-shadow-xl" />
        <img src="/art/reactions/phoebe-combo.gif" alt="Phoebe cheer" className="study-lesson-reaction h-24 w-24 object-contain drop-shadow-xl" />
      </div>

      {/* 3D 通关纪念收藏卡（React Bits TiltedCard） */}
      <TiltedCard
        imageSrc={cover}
        altText={title}
        captionText={pick(`第 ${lessonNo} 课通关纪念卡`, `Lesson ${lessonNo} Clear Card`)}
        rotateAmplitude={isMinimal ? 2 : 11}
        scaleOnHover={1.03}
        className="study-lesson-clear-card h-[240px] w-full max-w-md sm:h-[260px]"
        innerClassName="keep-dark p5-shadow-lg overflow-hidden border-2 border-white bg-ink"
        overlayContent={
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f]/94 via-[#060d1f]/40 to-[#060d1f]/18" />
            <div className="absolute inset-x-5 top-4 flex items-center justify-between">
              <span className="-skew-x-12 border-2 border-[#050a18] bg-[#ffe135] px-3 py-1 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
                <span className="inline-block skew-x-12">
                  {pick(`CLEAR // 第 ${lessonNo} 课`, `CLEAR // LESSON ${lessonNo}`)}
                </span>
              </span>
              <div className="h-12 w-12 overflow-hidden border-2 border-white bg-white shadow-[2px_2px_0_#ff2e5b]">
                <img src="/art/chibi-welcome.webp" alt="Shio" className="h-full w-full scale-115 object-cover object-top" />
              </div>
            </div>
            <div className="absolute inset-x-5 bottom-5 text-left text-white">
              <p className="jp font-mono text-xs font-black text-[#ffe135]" lang="ja">
                よくできました！
              </p>
              <h1 className="jp mt-0.5 text-2xl font-black leading-snug [text-shadow:0_2px_10px_rgba(15,27,61,.65)]" lang="ja">
                {title}
              </h1>
              <p className="mt-1 font-mono text-xs text-white/82">
                {pick(
                  `正确率 ${acc}% · 经验 +${result?.xp ?? 0} XP · 新增 ${result?.newItems ?? 0} 张记忆卡`,
                  `Accuracy ${acc}% · +${result?.xp ?? 0} XP · ${result?.newItems ?? 0} new SRS cards`
                )}
              </p>
            </div>
          </>
        }
      />

      <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-3">
        {[
          { k: pick("正确率", "Accuracy"), v: `${acc}%`, c: acc >= 80 ? "text-[#86efac]" : "text-[#ffe135]" },
          { k: pick("获得经验", "XP Earned"), v: `+${result?.xp ?? 0}`, c: "text-[#7dd3fc]" },
          { k: pick("加入复习", "SRS Cards"), v: `${result?.newItems ?? 0}`, c: "text-white" },
        ].map((x) => (
          <div key={x.k} className="p5-shadow-sm border-2 border-white/30 bg-[#060d1f]/95 py-3.5">
            <div className={`font-mono text-2xl font-black ${x.c}`}>{x.v}</div>
            <div className="text-xs font-bold text-white/65">{x.k}</div>
          </div>
        ))}
      </div>
      {(result?.newItems ?? 0) > 0 && (
        <p className="mt-3.5 max-w-sm text-sm text-white/72">
          {pick(
            "这些内容会在你快忘记的时候出现在「复习」里，记得回来看看。",
            "These items are scheduled in SRS Review right before you'd forget them."
          )}
        </p>
      )}

      <div className="mt-6 flex w-full max-w-md flex-col gap-3">
        {nextId && (
          <Link href={`/lesson/${nextId}`} className="btn btn-primary h-13 text-base">
            {pick(`下一课：${nextTitle}`, `Next Lesson: ${nextTitle}`)}
          </Link>
        )}
        <Link href="/" className="btn btn-ghost h-12">
          {pick("返回海街大厅", "Back to Lobby")}
        </Link>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  GraduationCap,
  Headphones,
  Play,
  RotateCcw,
  Snail,
  Sparkles,
  Square,
  Star,
  Target,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import { JLPT_EXAMS, type ExamSection, type JlptLevel, type JlptQuestion } from "@/data/jlptExams";
import { sfxCorrect, sfxTap, sfxWrong, speakRoleLine, stopJapanese } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import { useHydrated, useProgress } from "@/store/useProgress";
import { isMinimalTheme, useStory } from "@/store/useStory";
import KaraokeSentence from "@/components/KaraokeSentence";

const EXAM_STATE_KEY = "kujira-jlpt-dojo-v1";

interface SavedExamState {
  /** questionId -> "correct" | "wrong" */
  results: Record<string, "correct" | "wrong">;
  /** questionId -> true (错题本) */
  wrongBook: Record<string, boolean>;
}

type FilterKey = "all" | ExamSection | "wrong";

export default function JlptExamPage() {
  const hydrated = useHydrated();
  const { isEn, pick } = useI18n();
  const sound = useProgress((s) => s.soundEnabled);
  const slow = useProgress((s) => s.slowSpeech);
  const toggleSlow = useProgress((s) => s.toggleSlowSpeech);
  const lobbyUiTheme = useStory((s) => s.lobbyUiTheme) ?? "paper";
  const isVocal = lobbyUiTheme === "vocal";
  const isMinimal = isMinimalTheme(lobbyUiTheme);

  const [level, setLevel] = useState<JlptLevel>("N5");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [starSlots, setStarSlots] = useState<(number | null)[]>([null, null, null, null]);
  const [checked, setChecked] = useState(false);

  // 听力多轮剧本连续播放状态
  const [playingTrack, setPlayingTrack] = useState(false);
  const [activeTurnIdx, setActiveTurnIdx] = useState<number | "intro" | "closing" | null>(null);
  const [showScript, setShowScript] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileExplainOpen, setMobileExplainOpen] = useState(false);
  const [mobileReadingOpen, setMobileReadingOpen] = useState(false);
  const playChainRef = useRef(false);

  const [saved, setSaved] = useState<SavedExamState>({ results: {}, wrongBook: {} });

  useEffect(() => {
    if (!hydrated) return;
    try {
      const raw = localStorage.getItem(EXAM_STATE_KEY);
      if (raw) setSaved(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, [hydrated]);

  const persistState = useCallback((next: SavedExamState) => {
    setSaved(next);
    try {
      localStorage.setItem(EXAM_STATE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const stopListeningChain = useCallback(() => {
    playChainRef.current = false;
    setPlayingTrack(false);
    setActiveTurnIdx(null);
    stopJapanese();
  }, []);

  useEffect(() => {
    return () => {
      playChainRef.current = false;
      stopJapanese();
    };
  }, []);

  const paper = useMemo(() => JLPT_EXAMS.find((e) => e.id === level) ?? JLPT_EXAMS[0], [level]);

  const filteredQuestions = useMemo(() => {
    if (filter === "all") return paper.questions;
    if (filter === "wrong") return paper.questions.filter((q) => saved.wrongBook[q.id]);
    return paper.questions.filter((q) => q.section === filter);
  }, [paper, filter, saved.wrongBook]);

  const curQ: JlptQuestion | undefined = filteredQuestions[qIdx] ?? filteredQuestions[0];

  const resetQuestionUi = useCallback(() => {
    stopListeningChain();
    setSelected(null);
    setStarSlots([null, null, null, null]);
    setChecked(false);
    setShowScript(false);
    setMobileExplainOpen(false);
    setMobileReadingOpen(false);
  }, [stopListeningChain]);

  const selectLevel = (lv: JlptLevel) => {
    sfxTap(sound);
    resetQuestionUi();
    setLevel(lv);
    setFilter("all");
    setQIdx(0);
  };

  const selectFilter = (f: FilterKey) => {
    sfxTap(sound);
    resetQuestionUi();
    setFilter(f);
    setQIdx(0);
    // 移动端筛选器是全屏浮层，选择后应立即回到题目视图。
    setMobileNavOpen(false);
  };

  const jumpToQuestion = (idx: number) => {
    sfxTap(sound);
    resetQuestionUi();
    setQIdx(idx);
  };

  /** ★ 星星排序题点击积木入槽 */
  const handleTapStarTile = (optIdx: number) => {
    if (checked || !curQ?.starSort) return;
    speakRoleLine("narrator", curQ.options[optIdx].label, slow);
    // 如果已在槽中，点击移除
    const existingPos = starSlots.indexOf(optIdx);
    if (existingPos !== -1) {
      const next = [...starSlots];
      next[existingPos] = null;
      setStarSlots(next);
      return;
    }
    const emptyPos = starSlots.indexOf(null);
    if (emptyPos === -1) return;
    const next = [...starSlots];
    next[emptyPos] = optIdx;
    setStarSlots(next);
  };

  const handleClearSlot = (slotIdx: number) => {
    if (checked) return;
    const next = [...starSlots];
    next[slotIdx] = null;
    setStarSlots(next);
  };

  const canSubmit = useMemo(() => {
    if (!curQ || checked) return false;
    if (curQ.kind === "star-sort") return starSlots.every((x) => x !== null);
    return selected !== null;
  }, [curQ, checked, starSlots, selected]);

  const isAnswerCorrect = useMemo(() => {
    if (!curQ || !checked) return false;
    if (curQ.kind === "star-sort" && curQ.starSort) {
      return curQ.starSort.correctOrder.every((expected, i) => starSlots[i] === expected);
    }
    return selected === curQ.answer;
  }, [curQ, checked, starSlots, selected]);

  const handleSubmit = () => {
    if (!curQ || !canSubmit) return;
    stopListeningChain();
    const ok =
      curQ.kind === "star-sort" && curQ.starSort
        ? curQ.starSort.correctOrder.every((expected, i) => starSlots[i] === expected)
        : selected === curQ.answer;

    setChecked(true);
    if (ok) {
      sfxCorrect(sound);
    } else {
      sfxWrong(sound);
    }

    const nextResults = { ...saved.results, [curQ.id]: ok ? ("correct" as const) : ("wrong" as const) };
    const nextWrongBook = { ...saved.wrongBook };
    if (!ok) nextWrongBook[curQ.id] = true;
    else delete nextWrongBook[curQ.id];
    persistState({ results: nextResults, wrongBook: nextWrongBook });

    // 提交后同步在点击手势内朗读完整答案句（严禁用 setTimeout，防止手机浏览器拦截音频播放）
    if (curQ.kind === "star-sort" && curQ.starSort) {
      speakRoleLine("narrator", curQ.starSort.fullSentenceJp, slow);
    } else if (curQ.options[curQ.answer]?.ja) {
      speakRoleLine("narrator", curQ.options[curQ.answer].label, slow);
    }
  };

  /** 播放整段多角色听力真题（旁白起题 → 汐 & 菲比对话 → 旁白提问） */
  const playFullListening = (q: JlptQuestion) => {
    if (!q.listening) return;
    stopListeningChain();
    playChainRef.current = true;
    setPlayingTrack(true);

    const queue: { tag: number | "intro" | "closing"; role: "narrator" | "shio" | "phoebe"; text: string }[] = [
      { tag: "intro", role: "narrator", text: q.listening.introJp },
      ...q.listening.turns.map((t, i) => ({ tag: i as number, role: t.speaker, text: t.jp })),
      { tag: "closing", role: "narrator", text: q.listening.closingJp },
    ];

    const run = (i: number) => {
      if (!playChainRef.current || i >= queue.length) {
        playChainRef.current = false;
        setPlayingTrack(false);
        setActiveTurnIdx(null);
        return;
      }
      const item = queue[i];
      setActiveTurnIdx(item.tag);
      speakRoleLine(item.role, item.text, slow, () => {
        if (!playChainRef.current) return;
        window.setTimeout(() => run(i + 1), 420);
      });
    };

    run(0);
  };

  const renderHighlightedPrompt = (text: string, target?: string) => {
    if (!target || !text.includes(target)) return text;
    const parts = text.split(target);
    return parts.map((p, i) => (
      <span key={i}>
        {p}
        {i < parts.length - 1 && (
          <span className="mx-0.5 border-b-[3px] border-[#ffe135] bg-[#ffe135]/18 px-1 text-[#ffe135]">
            {target}
          </span>
        )}
      </span>
    ));
  };

  const renderTrapHighlight = (text: string, trap?: string) => {
    if (!trap || !text.includes(trap)) return text;
    const parts = text.split(trap);
    return parts.map((p, i) => (
      <span key={i}>
        {p}
        {i < parts.length - 1 && (
          <span className="mx-0.5 rounded bg-[#ff2e5b]/30 px-1 py-0.5 font-black text-[#fda4af] ring-1 ring-[#ff2e5b]/60">
            ⚡ {trap}
          </span>
        )}
      </span>
    ));
  };

  if (!hydrated) {
    return (
      <article className="mx-auto max-w-5xl bg-[#060d1f] px-6 py-10 text-white">
        <h1 className="text-2xl font-black">JLPT N5 / N4 / N3 真题精讲道场 · 免费日语能力考仿真刷题</h1>
        <p className="mt-2 text-sm text-white/75">
          完整收录 JLPT N5、JLPT N4、JLPT N3 全题型真题：文字词汇、交互式★星星排序积木题、证据句高亮阅读理解与双声优实景听力，每题提供名师 4 步逐项排雷精讲与自动错题本。
        </p>
        <ul className="mt-4 space-y-1.5 text-xs text-white/80">
          {JLPT_EXAMS.map((ex) => (
            <li key={ex.id}>
              JLPT {ex.id} — {ex.titleZh}（{ex.questions.length} 题）：{ex.subtitleZh}
            </li>
          ))}
        </ul>
      </article>
    );
  }

  const wrongCountInPaper = paper.questions.filter((q) => saved.wrongBook[q.id]).length;

  return (
    <>
      {/* ==================== 手机端零滚动 JLPT 单屏真题道场（< md） ==================== */}
      <div className="study-page study-page--exam relative flex h-full flex-col justify-between gap-1.5 overflow-hidden px-3 py-2 md:hidden">
        {/* 顶栏：N5/N4/N3 级别切 + 题卡筛选弹层 + 慢速 */}
        <div className="flex shrink-0 items-center justify-between gap-1.5">
          <div className="flex items-center gap-1">
            {JLPT_EXAMS.map((ex) => {
              const active = ex.id === level;
              return (
                <button
                  key={`m-lv-${ex.id}`}
                  type="button"
                  onClick={() => selectLevel(ex.id)}
                  className={`cursor-pointer border px-2.5 py-1 font-mono text-xs font-black ${
                    active
                      ? isVocal
                        ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                        : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                      : "border-white/25 bg-[#081228] text-white/80"
                  }`}
                >
                  {ex.id}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className={`cursor-pointer border px-2.5 py-1 font-mono text-[11px] font-black ${
                isVocal
                  ? "vocal-chamfer-sm border-[#39c5bb]/60 bg-[#061822] text-[#7ef9ff]"
                  : "border-white/35 bg-[#081228] text-white"
              }`}
            >
              {pick(`题卡 ${Math.min(qIdx + 1, Math.max(1, filteredQuestions.length))}/${filteredQuestions.length} ▾`, `Q ${Math.min(qIdx + 1, Math.max(1, filteredQuestions.length))}/${filteredQuestions.length} ▾`)}
            </button>
            <button
              type="button"
              onClick={toggleSlow}
              aria-label="Slow audio"
              className={`grid h-7 w-7 cursor-pointer place-items-center border ${
                slow
                  ? isVocal
                    ? "border-[#ff3b9a] bg-[#ff3b9a] text-white"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                  : "border-white/30 bg-[#081228] text-white/80"
              }`}
            >
              <Snail className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 题卡 & 题型筛选浮层 */}
        {mobileNavOpen && (
          <div className="absolute inset-0 z-40 flex flex-col justify-between bg-[#050c1d]/96 p-3 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className={`font-mono text-xs font-black ${isVocal ? "text-[#7ef9ff]" : "text-[#ffe135]"}`}>
                JLPT {level} · {pick("题型筛选与快速跳题", "SECTIONS & QUESTIONS")}
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label={pick("关闭题卡筛选", "Close question navigator")}
                className="grid h-7 w-7 cursor-pointer place-items-center border border-white/30 bg-white/10 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="my-2 flex flex-wrap gap-1.5">
              {(
                [
                  ["all", pick(`全部 (${paper.questions.length})`, `All (${paper.questions.length})`)],
                  ["vocab", pick("词汇", "Vocab")],
                  ["grammar", pick("语法★", "Grammar")],
                  ["reading", pick("阅读", "Reading")],
                  ["listening", pick("听力", "Listening")],
                  ["wrong", pick(`错题 (${wrongCountInPaper})`, `Wrong (${wrongCountInPaper})`)],
                ] as [FilterKey, string][]
              ).map(([k, label]) => (
                <button
                  key={`m-f-${k}`}
                  type="button"
                  onClick={() => selectFilter(k)}
                  className={`cursor-pointer border px-2.5 py-1 text-xs font-black ${
                    filter === k
                      ? isVocal
                        ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                        : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                      : "border-white/25 bg-[#081228] text-white/80"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-6 content-start gap-1.5">
              {filteredQuestions.map((q, i) => {
                const st = saved.results[q.id];
                const active = i === qIdx;
                return (
                  <button
                    key={`m-q-${q.id}`}
                    type="button"
                    onClick={() => {
                      jumpToQuestion(i);
                      setMobileNavOpen(false);
                    }}
                    className={`grid h-10 cursor-pointer place-items-center border font-mono text-xs font-black ${
                      active
                        ? isVocal
                          ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                          : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                        : st === "correct"
                        ? "border-ok/70 bg-ok/20 text-[#86efac]"
                        : st === "wrong"
                        ? "border-bad/70 bg-bad/20 text-[#fda4af]"
                        : "border-white/25 bg-white/[0.06] text-white"
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 题号圆点进度条（单行可点跳题 + 正确率概览，告别空白） */}
        {filteredQuestions.length > 0 && (
          <div className="flex shrink-0 items-center justify-between gap-2 border border-white/15 bg-[#081228]/85 px-2.5 py-1">
            <div className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto">
              {filteredQuestions.map((q, i) => {
                const st = saved.results[q.id];
                const active = i === qIdx;
                return (
                  <button
                    key={`mdot-${q.id}`}
                    type="button"
                    onClick={() => jumpToQuestion(i)}
                    className={`grid h-5 min-w-[20px] shrink-0 cursor-pointer place-items-center font-mono text-[9px] font-black transition-all ${
                      active
                        ? isVocal
                          ? "bg-[#39c5bb] text-[#05141c]"
                          : "bg-[#ffe135] text-[#050a18]"
                        : st === "correct"
                        ? "bg-ok/30 text-[#86efac]"
                        : st === "wrong"
                        ? "bg-bad/30 text-[#fda4af]"
                        : "bg-white/10 text-white/60"
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <span className="shrink-0 font-mono text-[10px] font-black text-[#7dd3fc]">
              {paper.questions.filter((q) => saved.results[q.id] === "correct").length}/{paper.questions.length} OK
            </span>
          </div>
        )}

        {/* 主做题卡（单屏锁定零滚动） */}
        {!curQ ? (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center border-2 border-white/25 bg-[#081228]/90 p-5 text-center">
            <Award className="h-9 w-9 text-[#ffe135]" />
            <div className="mt-2 text-base font-black text-white">{pick("本卷暂无错题！", "No mistakes yet!")}</div>
            <button
              type="button"
              onClick={() => selectFilter("all")}
              className="mt-3 cursor-pointer border-2 border-[#050a18] bg-[#ffe135] px-4 py-1.5 text-xs font-black text-[#050a18]"
            >
              {pick("切回全部题目", "Show All")}
            </button>
          </div>
        ) : (
          <div
            className={`no-scrollbar flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-y-auto border-2 p-3 backdrop-blur-xl ${
              isVocal
                ? "vocal-chamfer border-[#39c5bb] bg-[#061822]/94"
                : "p5-shadow-sm border-white/85 bg-[#060d1f]/95"
            }`}
          >
            {/* 题干头 + 听力/阅读控件 */}
            <div className="shrink-0 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="bg-white/12 px-2 py-0.5 font-mono text-[10px] font-black text-[#7dd3fc]">
                  Q.{qIdx + 1} · {curQ.section.toUpperCase()}
                </span>
                <div className="flex items-center gap-1.5">
                  {curQ.reading && (
                    <button
                      type="button"
                      onClick={() => setMobileReadingOpen(true)}
                      className="inline-flex cursor-pointer items-center gap-1 border border-[#00d4ff]/60 bg-[#00d4ff]/15 px-2 py-0.5 text-[10px] font-black text-[#7dd3fc]"
                    >
                      <BookOpen className="h-3 w-3" /> {pick("看短文", "Passage")}
                    </button>
                  )}
                  {curQ.listening && (
                    <button
                      type="button"
                      onClick={() => (playingTrack ? stopListeningChain() : playFullListening(curQ))}
                      className={`inline-flex cursor-pointer items-center gap-1 border px-2 py-0.5 text-[10px] font-black ${
                        playingTrack
                          ? "border-[#ff2e5b] bg-[#ff2e5b] text-white"
                          : "border-[#ffe135] bg-[#ffe135] text-[#050a18]"
                      }`}
                    >
                      {playingTrack ? <Square className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3 fill-current" />}
                      {playingTrack ? pick("停止", "Stop") : pick("播听力", "Play Audio")}
                    </button>
                  )}
                </div>
              </div>

              {curQ.listening?.sceneImage && !isMinimal && (
                <div className="keep-dark relative h-24 w-full overflow-hidden border border-white/25 bg-black">
                  <img src={curQ.listening.sceneImage} alt="" className="h-full w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-1 text-[10px] font-bold text-white/90">
                    🎧 {isEn ? curQ.listening.introEn : curQ.listening.introZh}
                  </div>
                </div>
              )}

              {curQ.reading && (
                <div
                  onClick={() => setMobileReadingOpen(true)}
                  className="cursor-pointer border border-white/20 bg-white/[0.04] px-2.5 py-1.5"
                >
                  <div className="jp line-clamp-2 text-xs leading-relaxed text-white/90" lang="ja">
                    {curQ.reading.lines.map((l) => l.jp).join(" ")}
                  </div>
                  <div className="mt-0.5 text-[10px] font-black text-[#7dd3fc]">
                    {pick("点击展开全文阅读 ↗", "Tap to view full passage ↗")}
                  </div>
                </div>
              )}

              {curQ.promptJp && (
                <div className="jp text-sm font-black leading-snug text-white" lang="ja">
                  {renderHighlightedPrompt(curQ.promptJp, curQ.highlightTarget)}
                </div>
              )}
              <div className="text-[11px] font-semibold text-white/65">
                {isEn ? curQ.questionEn : curQ.questionZh}
              </div>
            </div>

            {/* 选项区（星星排序 或 四选一，shrink-0 绝不被压扁重叠） */}
            <div className="my-1 flex shrink-0 flex-1 flex-col justify-center gap-1.5">
              {curQ.kind === "star-sort" && curQ.starSort ? (
                <>
                  <div className="flex flex-wrap items-center gap-1 border border-white/20 bg-white/[0.04] p-2 text-xs">
                    <span className="jp font-bold text-white/85" lang="ja">{curQ.starSort.before}</span>
                    {starSlots.map((slotVal, sIdx) => (
                      <button
                        key={`m-slot-${sIdx}`}
                        type="button"
                        onClick={() => handleClearSlot(sIdx)}
                        className={`min-w-[54px] cursor-pointer border px-1.5 py-0.5 text-center font-black ${
                          sIdx === curQ.starSort!.starSlot
                            ? "border-[#ffe135] bg-[#ffe135]/20 text-[#ffe135]"
                            : "border-white/35 bg-[#0b1736] text-white"
                        }`}
                      >
                        {slotVal !== null ? curQ.options[slotVal]?.label : sIdx === curQ.starSort!.starSlot ? "★" : "＿"}
                      </button>
                    ))}
                    <span className="jp font-bold text-white/85" lang="ja">{curQ.starSort.after}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {curQ.options.map((opt, idx) => {
                      const used = starSlots.includes(idx);
                      return (
                        <button
                          key={`m-st-${idx}`}
                          type="button"
                          onClick={() => handleTapStarTile(idx)}
                          className={`jp cursor-pointer border-2 px-2 py-2 text-center text-xs font-black ${
                            used
                              ? "border-white/15 bg-white/5 text-white/35"
                              : "border-white/35 bg-[#0b1736] text-white"
                          }`}
                          lang="ja"
                        >
                          {idx + 1}. {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 gap-1.5">
                  {curQ.options.map((opt, idx) => {
                    const isSel = selected === idx;
                    const isRight = idx === curQ.answer;
                    return (
                      <button
                        key={`m-opt-${idx}`}
                        type="button"
                        onClick={() => {
                          if (opt.ja) {
                            speakRoleLine("narrator", opt.label, slow);
                          } else {
                            sfxTap(sound);
                          }
                          if (!checked) setSelected(idx);
                        }}
                        className={`flex cursor-pointer items-center gap-2 border-2 px-2.5 py-2 text-left text-xs font-black transition-all ${
                          checked
                            ? isRight
                              ? "border-ok bg-ok/22 text-[#86efac]"
                              : isSel
                              ? "border-bad bg-bad/22 text-[#fda4af]"
                              : "border-white/12 bg-white/[0.03] text-white/45"
                            : isSel
                            ? isVocal
                              ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                              : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                            : "border-white/25 bg-[#0b1736] text-white"
                        }`}
                      >
                        <span className="grid h-5 w-5 shrink-0 place-items-center border border-current font-mono text-[10px]">
                          {idx + 1}
                        </span>
                        <span className="jp line-clamp-2 flex-1" lang="ja">{opt.label}</span>
                        {opt.ja && <Volume2 className="h-3.5 w-3.5 shrink-0 opacity-70" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 选项下方常驻智能辅学区：未交卷显示题干朗读与考点提示，交卷后直接常驻菲比+汐双师解析 */}
            {checked ? (
              <div className="shrink-0 space-y-1.5 border-t border-white/15 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-black ${isAnswerCorrect ? "text-[#86efac]" : "text-[#fda4af]"}`}>
                    {isAnswerCorrect
                      ? pick("✓ 回答正确！", "✓ Correct!")
                      : pick(`✗ 正确答案：${curQ.answer + 1}`, `✗ Answer: ${curQ.answer + 1}`)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileExplainOpen(true)}
                    className={`cursor-pointer border px-2 py-0.5 text-[10px] font-black ${
                      isVocal ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]" : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                    }`}
                  >
                    {pick("完整逐项排雷 ↗", "Full Notes ↗")}
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1 text-[11px] leading-snug">
                  <div className="line-clamp-2 border border-[#c084fc]/40 bg-[#121332]/85 px-2.5 py-1.5 text-white/88">
                    <span className="font-black text-[#e9d5ff]">
                      {isMinimal ? pick("📖 考点精讲：", "📖 Grammar Note: ") : "👩‍🏫 菲比："}
                    </span>
                    {isEn ? curQ.masterclass.phoebeEn : curQ.masterclass.phoebeZh}
                  </div>
                  <div className="line-clamp-2 border border-[#00d4ff]/40 bg-[#081934]/85 px-2.5 py-1.5 text-white/88">
                    <span className="font-black text-[#7dd3fc]">
                      {isMinimal ? pick("💡 速记口诀：", "💡 Key Tip: ") : "🐳 汐口诀："}
                    </span>
                    {isEn ? curQ.masterclass.shioEn : curQ.masterclass.shioZh}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex shrink-0 items-center justify-between gap-2 border border-white/15 bg-white/[0.04] px-2.5 py-2 text-[11px]">
                <div className="min-w-0">
                  <div className="font-black text-[#ffe135]">
                    🎯 {isEn ? curQ.subTypeEn : curQ.subTypeZh} · {isEn ? curQ.masterclass.ruleTagEn : curQ.masterclass.ruleTagZh}
                  </div>
                  <div className="mt-0.5 truncate text-[10px] text-white/65">
                    {isMinimal
                      ? pick("选好答案后提交，下方立即展开 4 步逐项排雷精讲。", "Submit to unlock the 4-step breakdown below.")
                      : pick("选好答案后提交，下方立即展开菲比与汐的 4 步精讲。", "Submit to unlock Phoebe & Shio's 4-step breakdown below.")}
                  </div>
                </div>
                {curQ.promptJp && (
                  <button
                    type="button"
                    onClick={() => speakRoleLine("narrator", curQ.promptJp!, slow)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-[#00d4ff]/60 bg-[#00d4ff]/15 px-2 py-1 text-[10px] font-black text-[#7dd3fc]"
                  >
                    <Volume2 className="h-3 w-3" /> {pick("读题", "Read")}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* 底部操作条：上一题 / 提交或下一题 */}
        {curQ && (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => jumpToQuestion((qIdx - 1 + filteredQuestions.length) % filteredQuestions.length)}
              className="cursor-pointer border border-white/30 bg-[#081228] px-3 py-2 text-xs font-black text-white"
            >
              {pick("上一题", "Prev")}
            </button>

            {!checked ? (
              <button
                type="button"
                disabled={!canSubmit}
                onClick={handleSubmit}
                className={`flex-1 cursor-pointer border-2 py-2 text-xs font-black disabled:opacity-35 ${
                  isVocal
                    ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                }`}
              >
                {pick("确认提交答案", "Submit Answer")}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => jumpToQuestion((qIdx + 1) % filteredQuestions.length)}
                className={`flex-1 cursor-pointer border-2 py-2 text-xs font-black ${
                  isVocal
                    ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                }`}
              >
                {pick("下一题 →", "Next Question →")}
              </button>
            )}
          </div>
        )}

        {/* 阅读全文弹层 */}
        {mobileReadingOpen && curQ?.reading && (
          <div className="absolute inset-0 z-50 flex flex-col bg-[#050c1d]/97 p-3.5 backdrop-blur-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-white/15 pb-2">
              <span className="text-xs font-black text-[#ffe135]">{pick("阅读短文原文", "Reading Passage")}</span>
              <button
                type="button"
                onClick={() => setMobileReadingOpen(false)}
                aria-label={pick("关闭阅读原文", "Close reading passage")}
                className="grid h-7 w-7 cursor-pointer place-items-center border border-white/30 bg-white/10 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 flex-1 space-y-2 overflow-y-auto text-sm leading-7 text-white/92">
              <div className="jp font-black text-[#ffe135]" lang="ja">{curQ.reading.titleJp}</div>
              {curQ.reading.lines.map((line, li) => (
                <div
                  key={li}
                  className={`jp ${checked && li === curQ.reading!.evidenceIdx ? "bg-[#ffe135]/15 px-1.5 text-[#ffe135]" : ""}`}
                  lang="ja"
                >
                  <div>{line.jp}</div>
                  {checked && <div className="text-xs text-white/70">{isEn ? line.en : line.zh}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 名师精讲弹层 */}
        {mobileExplainOpen && curQ && (
          <div className="absolute inset-0 z-50 flex flex-col bg-[#050c1d]/97 p-3.5 backdrop-blur-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-white/15 pb-2">
              <span className="text-xs font-black text-[#ffe135]">{pick("名师解析 · 考点拆解", "Masterclass Breakdown")}</span>
              <button
                type="button"
                onClick={() => setMobileExplainOpen(false)}
                aria-label={pick("关闭名师解析", "Close explanation")}
                className="grid h-7 w-7 cursor-pointer place-items-center border border-white/30 bg-white/10 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto text-xs leading-relaxed">
              <div className="border border-[#c084fc]/45 bg-[#121332]/85 p-3">
                <div className="font-black text-[#e9d5ff]">
                  {isMinimal ? pick("📖 考点精讲剖析", "📖 Grammar Breakdown") : `👩‍🏫 ${pick("菲比严谨考点剖析", "Phoebe's Rule")}`}
                </div>
                <p className="mt-1 text-white/85">{isEn ? curQ.masterclass.phoebeEn : curQ.masterclass.phoebeZh}</p>
              </div>
              <div className="border border-[#00d4ff]/45 bg-[#081934]/85 p-3">
                <div className="font-black text-[#7dd3fc]">
                  {isMinimal ? pick("💡 高频避坑口诀", "💡 Memory Tip") : `🐳 ${pick("汐的防踩坑顺口溜", "Shio's Memory Hook")}`}
                </div>
                <p className="mt-1 text-white/85">{isEn ? curQ.masterclass.shioEn : curQ.masterclass.shioZh}</p>
              </div>
              {curQ.listening && (
                <div className="border border-white/20 bg-white/[0.04] p-3">
                  <div className="font-black text-[#ffe135]">🎧 {pick("听力原声台本", "Listening Script")}</div>
                  <div className="mt-1.5 space-y-1.5">
                    {curQ.listening.turns.map((t, ti) => (
                      <div key={ti} className="jp text-white/85" lang="ja">
                        <span className="font-black text-[#7dd3fc]">{t.speaker === "shio" ? "汐" : "菲比"}：</span>
                        {t.jp}
                        <div className="text-[11px] text-white/60">{isEn ? t.en : t.zh}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ==================== 桌面端完整真题道场（md+ 原样保留） ==================== */}
      <div className="study-page study-page--exam mx-auto hidden max-w-6xl px-4 py-6 md:block lg:px-8 lg:py-8">
      {/* 顶部标题栏 */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {isVocal ? (
            <span className="vocal-chamfer-sm inline-flex items-center gap-1.5 border border-[#39c5bb] bg-[#39c5bb]/18 px-3 py-0.5 font-mono text-[11px] font-black tracking-widest text-[#7ef9ff]">
              <Sparkles className="h-3.5 w-3.5 text-[#ff3b9a]" /> JLPT MASTERCLASS // {pick("N5–N3 真题精讲 · 全语音 · 名师4步拆坑", "N5–N3 REAL-STYLE EXAMS · FULL AUDIO")}
            </span>
          ) : (
            <span className="p5-shadow-sm inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 font-mono text-[11px] font-black tracking-widest text-[#050a18]">
              <span className="inline-flex skew-x-12 items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-[#ff2e5b]" /> JLPT DOJO // {pick("真题精讲道场", "JLPT EXAM DOJO")}
              </span>
            </span>
          )}
          <h1 className="mt-2.5 text-2xl font-black tracking-tight text-white sm:text-4xl">
            {pick("JLPT 真题精讲道场（N5 → N3）", "JLPT Exam Masterclass Dojo (N5 → N3)")}
          </h1>
          <p className="mt-1 text-sm text-white/70">
            {pick(
              "文字词汇 + ★星星排序积木 + 防剧透证据句阅读 + 双声优实景听力，每题自带名师 4 步逐项排雷精讲。",
              "Vocab + interactive ★ star sorting + anti-spoiler evidence reading + dual-voiced listening with 4-step breakdowns."
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleSlow}
          className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-black transition-all ${
            slow
              ? isVocal
                ? "vocal-chamfer-sm border-[#ff3b9a] bg-[#ff3b9a] text-white"
                : "-skew-x-12 border-[#050a18] bg-[#ffe135] text-[#050a18]"
              : isVocal
              ? "vocal-chamfer-sm border-[#39c5bb]/50 bg-[#061822] text-[#7ef9ff]"
              : "-skew-x-12 border-white/45 bg-[#081228] text-white"
          }`}
        >
          <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
            <Snail className="h-3.5 w-3.5" />
            {slow ? pick("0.72× 慢速精听中", "0.72× Slow Audio") : pick("慢速精听", "Slow Audio")}
          </span>
        </button>
      </div>

      {/* 3 套真题卷封面选择卡（N5 / N4 / N3） */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {JLPT_EXAMS.map((ex) => {
          const active = ex.id === level;
          const doneCount = ex.questions.filter((q) => Boolean(saved.results[q.id])).length;
          const okCount = ex.questions.filter((q) => saved.results[q.id] === "correct").length;
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => selectLevel(ex.id)}
              className={`group relative h-28 cursor-pointer overflow-hidden border-2 text-left transition-all duration-200 ${
                isVocal
                  ? `vocal-chamfer ${
                      active
                        ? "vocal-glow-teal -translate-y-0.5 border-[#7ef9ff]"
                        : "border-[#39c5bb]/35 hover:border-[#39c5bb]"
                    }`
                  : active
                  ? "p5-shadow -translate-y-1 border-[#ffe135]"
                  : "border-white/25 hover:-translate-y-0.5 hover:border-white/75"
              }`}
            >
              <img
                src={ex.cover}
                alt={ex.id}
                className={`study-exam-cover-art absolute inset-0 h-full w-full object-cover transition-transform duration-500 ${
                  active ? "scale-105 opacity-70" : "opacity-45 group-hover:scale-105 group-hover:opacity-60"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#050c1d]/95 via-[#050c1d]/75 to-[#050c1d]/30" />
              <div className="relative z-10 flex h-full flex-col justify-between p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ backgroundColor: active ? ex.accent : undefined }}
                    className={`px-2 py-0.5 font-mono text-xs font-black ${
                      active ? "text-[#050a18]" : "bg-white/15 text-white"
                    }`}
                  >
                    JLPT {ex.id}
                  </span>
                  <span className="font-mono text-[11px] font-black text-[#7ef9ff]">
                    {pick(`已刷 ${doneCount}/${ex.questions.length} · 正确 ${okCount}`, `${doneCount}/${ex.questions.length} · ${okCount} OK`)}
                  </span>
                </div>
                <div>
                  <div className="text-base font-black text-white">{isEn ? ex.titleEn : ex.titleZh}</div>
                  <div className="mt-0.5 truncate text-[11px] text-white/70">{isEn ? ex.subtitleEn : ex.subtitleZh}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 题型筛选条 + 题号快切 */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ["all", pick(`全部 (${paper.questions.length})`, `All (${paper.questions.length})`)],
              ["vocab", pick("文字词汇", "Vocab")],
              ["grammar", pick("语法与排序", "Grammar & Ordering")],
              ["reading", pick("阅读理解", "Reading")],
              ["listening", pick("实景听力", "Listening")],
              ["wrong", pick(`错题本（${wrongCountInPaper}）`, `Mistakes (${wrongCountInPaper})`)],
            ] as [FilterKey, string][]
          ).map(([k, label]) => {
            const active = filter === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => selectFilter(k)}
                className={`cursor-pointer border px-3 py-1.5 text-xs font-black transition-all ${
                  active
                    ? isVocal
                      ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                    : "border-white/25 bg-[#081228]/85 text-white/80 hover:border-white/65 hover:text-white"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* 题号快速跳转矩阵 */}
        <div className="flex flex-wrap items-center gap-1">
          {filteredQuestions.map((q, i) => {
            const st = saved.results[q.id];
            const active = i === qIdx;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => jumpToQuestion(i)}
                className={`grid h-7 w-7 cursor-pointer place-items-center border font-mono text-xs font-black transition-all ${
                  active
                    ? isVocal
                      ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                    : st === "correct"
                    ? "border-ok/70 bg-ok/20 text-[#86efac]"
                    : st === "wrong"
                    ? "border-bad/70 bg-bad/20 text-[#fda4af]"
                    : "border-white/25 bg-white/[0.05] text-white/75 hover:border-white"
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== 主做题与精讲区 ==================== */}
      {!curQ ? (
        <div className="mt-8 border-2 border-white/20 bg-[#081228]/90 p-10 text-center">
          <Award className="mx-auto h-10 w-10 text-[#ffe135]" />
          <h2 className="mt-3 text-xl font-black text-white">
            {pick("本套真题暂无错题记录！", "Zero mistakes in this exam paper!")}
          </h2>
          <p className="mt-1 text-sm text-white/65">
            {pick("切回「全部」继续挑战，或切换更高一级 JLPT 真题。", "Switch back to All or try the next JLPT level.")}
          </p>
          <button
            type="button"
            onClick={() => selectFilter("all")}
            className="mt-4 cursor-pointer border-2 border-[#050a18] bg-[#ffe135] px-5 py-2 text-xs font-black text-[#050a18]"
          >
            {pick("返回全部题目", "Show All Questions")}
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <div
            className={`relative overflow-hidden border-2 p-5 backdrop-blur-xl sm:p-6 ${
              isVocal
                ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
                : "p5-shadow-lg border-white bg-[#060d1f]/96"
            }`}
          >
            {isVocal && <div className="vocal-prism-bar pointer-events-none absolute inset-x-0 top-0 h-[3px]" />}

            {/* 题头信息 */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={
                    isVocal
                      ? "vocal-chamfer-sm bg-[#39c5bb] px-2.5 py-0.5 font-mono text-xs font-black text-[#05141c]"
                      : "-skew-x-12 bg-[#ffe135] px-2.5 py-0.5 font-mono text-xs font-black text-[#050a18]"
                  }
                >
                  <span className={isVocal ? "" : "inline-block skew-x-12"}>
                    {curQ.level} · Q{qIdx + 1}/{filteredQuestions.length}
                  </span>
                </span>
                <span className="border border-[#00d4ff]/45 bg-[#00d4ff]/15 px-2.5 py-0.5 text-xs font-black text-[#7dd3fc]">
                  {isEn ? curQ.subTypeEn : curQ.subTypeZh}
                </span>
              </div>
              {saved.wrongBook[curQ.id] && (
                <span className="inline-flex items-center gap-1 border border-bad/60 bg-bad/20 px-2.5 py-0.5 text-[11px] font-black text-[#fda4af]">
                  <AlertTriangle className="h-3 w-3" /> {pick("已收录错题本", "In Mistakes Book")}
                </span>
              )}
            </div>

            <h2 className="mt-4 text-lg font-black text-white sm:text-xl">
              {isEn ? curQ.questionEn : curQ.questionZh}
            </h2>

            {/* -------- 题型 1：文字词汇 / 语法 题干句 -------- */}
            {curQ.promptJp && (
              <div className="mt-4 flex items-center justify-between gap-3 border border-white/20 bg-white/[0.05] p-4 sm:p-5">
                <p className="jp text-xl font-black leading-relaxed text-white sm:text-2xl" lang="ja">
                  <KaraokeSentence
                    text={curQ.promptJp}
                    role="narrator"
                    fallbackNode={renderHighlightedPrompt(curQ.promptJp, curQ.highlightTarget)}
                  />
                </p>
                <button
                  type="button"
                  onClick={() => speakRoleLine("narrator", curQ.promptJp!, slow)}
                  title={pick("点击听旁白朗读题干", "Hear narrator read prompt")}
                  className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-[#00d4ff] bg-[#00d4ff]/20 text-[#7dd3fc] transition-colors hover:bg-[#00d4ff] hover:text-[#050a18]"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>
            )}

            {/* -------- 题型 2：★ 星星排序题互动积木台 -------- */}
            {curQ.kind === "star-sort" && curQ.starSort && (
              <div className="mt-4 space-y-4">
                <div className="border-2 border-[#ffe135]/45 bg-[#0a1632]/90 p-4 sm:p-5">
                  <div className="mb-2 flex items-center justify-between text-xs font-bold text-white/65">
                    <span>
                      {pick("点击下方 4 块积木按顺序填入空格（点已填槽位可撤回）", "Tap the 4 tiles below in order (tap a filled slot to remove)")}
                    </span>
                    {!checked && (
                      <button
                        type="button"
                        onClick={() => setStarSlots([null, null, null, null])}
                        className="inline-flex cursor-pointer items-center gap-1 text-[#7dd3fc] hover:text-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> {pick("重置", "Reset")}
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-lg font-black text-white sm:text-xl">
                    {curQ.starSort.before && (
                      <span className="jp" lang="ja">
                        {curQ.starSort.before}
                      </span>
                    )}
                    {[0, 1, 2, 3].map((slotIdx) => {
                      const tileIdx = starSlots[slotIdx];
                      const isStar = slotIdx === curQ.starSort!.starSlot;
                      const correctTileIdx = curQ.starSort!.correctOrder[slotIdx];
                      const slotRight = checked && tileIdx === correctTileIdx;
                      const slotWrong = checked && tileIdx !== correctTileIdx;
                      return (
                        <button
                          key={slotIdx}
                          type="button"
                          onClick={() => handleClearSlot(slotIdx)}
                          className={`jp relative min-w-[92px] cursor-pointer border-2 px-3 py-2 text-center text-base font-black transition-all sm:min-w-[116px] sm:text-lg ${
                            slotRight
                              ? "border-ok bg-ok/25 text-[#86efac]"
                              : slotWrong
                              ? "border-bad bg-bad/25 text-[#fda4af]"
                              : isStar
                              ? "border-[#ffe135] bg-[#ffe135]/18 text-[#ffe135] shadow-[0_0_16px_rgba(255,225,53,0.3)]"
                              : tileIdx !== null
                              ? "border-[#00d4ff] bg-[#00d4ff]/18 text-white"
                              : "border-dashed border-white/35 bg-white/[0.04] text-white/40"
                          }`}
                          lang="ja"
                        >
                          {isStar && (
                            <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded bg-[#ffe135] px-1.5 text-[10px] font-black text-[#050a18]">
                              ★
                            </span>
                          )}
                          {tileIdx !== null ? curQ.options[tileIdx].label : `${slotIdx + 1}`}
                        </button>
                      );
                    })}
                    {curQ.starSort.after && (
                      <span className="jp" lang="ja">
                        {curQ.starSort.after}
                      </span>
                    )}
                  </div>

                  {checked && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3">
                      <div>
                        <div className="jp text-base font-black text-[#86efac]" lang="ja">
                          ✓ <KaraokeSentence text={curQ.starSort.fullSentenceJp} role="narrator" />
                        </div>
                        <div className="text-xs text-white/75">
                          {isEn ? curQ.starSort.fullSentenceEn : curQ.starSort.fullSentenceZh}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakRoleLine("narrator", curQ.starSort!.fullSentenceJp, slow)}
                        className="inline-flex cursor-pointer items-center gap-1.5 border border-[#00d4ff] bg-[#00d4ff]/20 px-3 py-1.5 text-xs font-black text-[#7dd3fc] hover:bg-[#00d4ff] hover:text-[#050a18]"
                      >
                        <Volume2 className="h-4 w-4" /> {pick("旁白整句朗读", "Play Full Sentence")}
                      </button>
                    </div>
                  )}
                </div>

                {/* 4 块可点击拼装积木（每块点击自动发音！） */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {curQ.options.map((opt, oi) => {
                    const usedPos = starSlots.indexOf(oi);
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() =>
                          checked
                            ? speakRoleLine("narrator", opt.label, slow)
                            : handleTapStarTile(oi)
                        }
                        className={`flex cursor-pointer items-center justify-between gap-2 border-2 px-3.5 py-3 text-left transition-all ${
                          usedPos !== -1
                            ? "border-[#39c5bb] bg-[#39c5bb]/18 text-[#7ef9ff]"
                            : "border-white/30 bg-[#081228] text-white hover:-translate-y-0.5 hover:border-[#ffe135]"
                        }`}
                      >
                        <span className="jp text-base font-black" lang="ja">
                          {opt.label}
                        </span>
                        <span className="flex items-center gap-1">
                          {usedPos !== -1 && (
                            <span className="rounded bg-[#39c5bb] px-1.5 font-mono text-[10px] font-black text-[#05141c]">
                              #{usedPos + 1}
                            </span>
                          )}
                          <Volume2 className="h-3.5 w-3.5 opacity-70" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* -------- 题型 3：防剧透阅读理解卡片（提交后金框高亮答案证据句！） -------- */}
            {curQ.reading && (
              <div className="mt-4 overflow-hidden border-2 border-[#60a5fa]/45 bg-[#09152e]/92">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-white/[0.04] px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#ffe135]" />
                    <span className="jp text-sm font-black text-white" lang="ja">
                      {curQ.reading.titleJp}
                    </span>
                    {checked && (
                      <span className="text-xs font-bold text-white/60">
                        （{isEn ? curQ.reading.titleEn : curQ.reading.titleZh}）
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-bold text-[#7dd3fc]">
                    {checked
                      ? pick("✨ 已标黄答案证据句并解锁双语对照", "✨ Evidence line highlighted & translated")
                      : pick("🔒 防剧透：答题前仅展示日文（点任意行听旁白）", "🔒 Anti-spoiler: Japanese only until submit (tap any line for voice)")}
                  </span>
                </div>
                <div className="space-y-2 p-4">
                  {curQ.reading.lines.map((line, li) => {
                    const isEvidence = checked && li === curQ.reading!.evidenceIdx;
                    return (
                      <div
                        key={li}
                        onClick={() => speakRoleLine("narrator", line.jp, slow)}
                        className={`flex cursor-pointer items-start justify-between gap-3 border p-3 transition-all ${
                          isEvidence
                            ? "border-[#ffe135] bg-[#ffe135]/15 shadow-[0_0_20px_rgba(255,225,53,0.18)]"
                            : "border-white/10 bg-white/[0.03] hover:border-white/35 hover:bg-white/[0.07]"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          {isEvidence && (
                            <span className="mb-1 inline-flex items-center gap-1 bg-[#ffe135] px-2 py-0.5 text-[10px] font-black text-[#050a18]">
                              <Target className="h-3 w-3" /> {pick("答案证据句", "EVIDENCE SENTENCE")}
                            </span>
                          )}
                          <div className="jp text-sm font-bold leading-relaxed text-white sm:text-base" lang="ja">
                            <KaraokeSentence text={line.jp} role="narrator" autoScroll />
                          </div>
                          {checked && (
                            <div className="mt-1 text-xs font-semibold text-white/72">
                              {isEn ? line.en : line.zh}
                            </div>
                          )}
                        </div>
                        <Volume2 className="mt-1 h-4 w-4 shrink-0 text-[#7dd3fc]" />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* -------- 题型 4：双声优实景听力真题播放器 + 陷阱词台本 -------- */}
            {curQ.listening && (
              <div className="mt-4 overflow-hidden border-2 border-[#39c5bb]/55 bg-[#081529]/95">
                <div className="grid sm:grid-cols-[260px_1fr]">
                  <div className="relative aspect-[16/9] overflow-hidden bg-ink sm:aspect-auto sm:min-h-[156px]">
                    <img
                      src={curQ.listening.sceneImage}
                      alt="Listening scene"
                      className="h-full w-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f]/85 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-2.5 bg-[#060d1f]/85 px-2.5 py-0.5 font-mono text-[10px] font-black text-[#7ef9ff]">
                      🎧 Seed-TTS 3.0 · Multi-Voice
                    </span>
                  </div>

                  <div className="flex flex-col justify-between gap-3 p-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-black text-[#ffe135]">
                          {pick("真实考场多角色音频（旁白起题 → 汐 & 菲比对话 → 提问）", "Full JLPT Listening Track (Narrator → Shio & Phoebe → Question)")}
                        </span>
                        {activeTurnIdx !== null && (
                          <span className="animate-pulse rounded bg-[#ff2e5b] px-2 py-0.5 font-mono text-[10px] font-black text-white">
                            ● PLAYING
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                        {isEn ? curQ.listening.introEn : curQ.listening.introZh}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          playingTrack ? stopListeningChain() : playFullListening(curQ)
                        }
                        className={`inline-flex cursor-pointer items-center gap-2 border-2 px-4 py-2 text-xs font-black transition-all ${
                          playingTrack
                            ? "border-[#ff2e5b] bg-[#ff2e5b] text-white"
                            : isVocal
                            ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c] hover:bg-white"
                            : "border-[#050a18] bg-[#ffe135] text-[#050a18] hover:bg-white"
                        }`}
                      >
                        {playingTrack ? <Square className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                        <span>
                          {playingTrack
                            ? pick("停止播放", "Stop Track")
                            : pick("▶ 播放完整真题听力", "▶ Play Full Exam Audio")}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowScript((v) => !v)}
                        className="inline-flex cursor-pointer items-center gap-1.5 border border-white/30 bg-white/8 px-3 py-2 text-xs font-black text-white hover:border-[#00d4ff] hover:text-[#7dd3fc]"
                      >
                        <Headphones className="h-3.5 w-3.5" />
                        {showScript
                          ? pick("收起听力台本", "Hide Transcript")
                          : checked
                          ? pick("展开逐句精听台本（含陷阱标注）", "Open Transcript & Trap Words")
                          : pick("实在听不懂？偷看日文台本", "Peek JP Transcript")}
                      </button>
                    </div>
                  </div>
                </div>

                {/* 逐句可点播台本（答题前只给日文防剧透；提交后解锁双语 + 高亮陷阱转折词！） */}
                {(showScript || checked) && (
                  <div className="space-y-2 border-t border-white/15 bg-[#050d1e]/85 p-4">
                    <div className="text-[11px] font-bold text-[#7dd3fc]">
                      {checked
                        ? pick("🎧 逐句精听台本（点击任意一句重听，红标为听力核心转折/陷阱词）", "🎧 Line-by-line transcript (tap any line to replay; red badges mark JLPT twist words)")
                        : pick("🔒 答题前仅显示日文台本（提交后解锁中文与陷阱词标注）", "🔒 Japanese transcript only until submit")}
                    </div>
                    {curQ.listening.turns.map((turn, ti) => {
                      const isActive = activeTurnIdx === ti;
                      return (
                        <div
                          key={ti}
                          onClick={() => speakRoleLine(turn.speaker, turn.jp, slow)}
                          className={`flex cursor-pointer items-start justify-between gap-3 border p-2.5 transition-all ${
                            isActive
                              ? "border-[#ffe135] bg-[#ffe135]/15"
                              : "border-white/10 bg-white/[0.04] hover:border-white/35"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <span
                              className={`mr-2 text-[11px] font-black ${
                                turn.speaker === "shio" ? "text-[#7dd3fc]" : "text-[#e9d5ff]"
                              }`}
                            >
                              {isEn ? turn.roleEn : turn.roleZh}：
                            </span>
                            <span className="jp text-sm font-bold text-white" lang="ja">
                              <KaraokeSentence
                                text={turn.jp}
                                role={turn.speaker}
                                autoScroll
                                fallbackNode={checked ? renderTrapHighlight(turn.jp, turn.trapWord) : turn.jp}
                              />
                            </span>
                            {checked && (
                              <div className="mt-1 text-xs text-white/68">
                                {isEn ? turn.en : turn.zh}
                              </div>
                            )}
                          </div>
                          <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7dd3fc]" />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* -------- 选择题 4 个选项（每个日语选项点击立刻发声！） -------- */}
            {curQ.kind === "mcq" && (
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {curQ.options.map((opt, oi) => {
                  const isSel = selected === oi;
                  const isAns = oi === curQ.answer;
                  const state = !checked
                    ? isSel
                      ? "selected"
                      : undefined
                    : isAns
                    ? "correct"
                    : isSel
                    ? "wrong"
                    : undefined;
                  const isP5Sel = !isVocal && state === "selected";

                  return (
                    <button
                      key={oi}
                      type="button"
                      onClick={() => {
                        if (opt.ja) speakRoleLine("narrator", opt.label, slow);
                        if (!checked) setSelected(oi);
                      }}
                      className={`group relative flex cursor-pointer items-center gap-3 border-2 px-4 py-3.5 text-left transition-all ${
                        state === "correct"
                          ? "border-ok bg-ok/20 text-white"
                          : state === "wrong"
                          ? "border-bad bg-bad/20 text-white"
                          : isP5Sel
                          ? "-translate-y-0.5 border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[4px_4px_0_#ff2e5b]"
                          : state === "selected"
                          ? "border-[#7ef9ff] bg-[#39c5bb]/22 text-white"
                          : "border-white/25 bg-[#081228]/95 text-white hover:-translate-y-0.5 hover:border-[#ffe135]"
                      }`}
                    >
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center font-mono text-xs font-black ${
                          state === "correct"
                            ? "bg-ok text-[#050a18]"
                            : state === "wrong"
                            ? "bg-bad text-white"
                            : isP5Sel
                            ? "bg-[#050a18] text-[#ffe135]"
                            : "bg-white/12 text-[#00d4ff]"
                        }`}
                      >
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <div className="min-w-0 flex-1 pr-10">
                        <div className="jp text-base font-black leading-snug" lang={opt.ja ? "ja" : undefined}>
                          {opt.ja && (opt.label.length >= 8 || /[。！？!?、]/.test(opt.label)) ? (
                            <KaraokeSentence text={opt.label} role="narrator" seekable={false} />
                          ) : (
                            opt.label
                          )}
                        </div>
                        {checked && (opt.zh || opt.en) && (
                          <div className="mt-0.5 text-xs font-semibold text-white/75">
                            {isEn ? opt.en : opt.zh}
                          </div>
                        )}
                      </div>
                      <span className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
                        {opt.ja && (
                          <span
                            title={pick("点击听旁白朗读该选项", "Tap to hear narrator voice")}
                            className={`grid h-7 w-7 place-items-center rounded-full border ${
                              isP5Sel
                                ? "border-[#050a18]/30 bg-[#050a18]/12 text-[#050a18]"
                                : "border-white/25 bg-white/10 text-[#7dd3fc] group-hover:border-[#ffe135] group-hover:text-[#ffe135]"
                            }`}
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </span>
                        )}
                        {state === "correct" && <Check className="h-4 w-4 text-[#86efac]" strokeWidth={3} />}
                        {state === "wrong" && <X className="h-4 w-4 text-[#fda4af]" strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 提交 / 下一题 操作栏 */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
              <div className="flex items-center gap-2">
                {checked && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm font-black ${
                      isAnswerCorrect ? "text-[#86efac]" : "text-[#fda4af]"
                    }`}
                  >
                    {isAnswerCorrect ? (
                      <>
                        <CheckCircle2 className="h-5 w-5" /> {pick("回答正确！下面看名师 4 步深度复盘", "Correct! Review the 4-step breakdown below")}
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5" /> {pick("差一点！已自动收录进「错题本」，来看排雷精讲", "Missed! Added to Mistakes Book — check the breakdown")}
                      </>
                    )}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {!checked ? (
                  <button
                    type="button"
                    disabled={!canSubmit}
                    onClick={handleSubmit}
                    className={`cursor-pointer border-2 px-6 py-2.5 text-sm font-black transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                      isVocal
                        ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c] hover:bg-white"
                        : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b] hover:bg-white"
                    }`}
                  >
                    {pick("提交答案 & 看名师精讲", "Submit & Reveal Breakdown")}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => jumpToQuestion((qIdx + 1) % filteredQuestions.length)}
                    className={`cursor-pointer border-2 px-6 py-2.5 text-sm font-black transition-all ${
                      isVocal
                        ? "vocal-chamfer-sm border-[#ff85c0] bg-[#ff3b9a] text-white hover:bg-white hover:text-[#05141c]"
                        : "border-[#050a18] bg-[#00d4ff] text-[#050a18] shadow-[3px_3px_0_#ffe135] hover:bg-white"
                    }`}
                  >
                    {qIdx + 1 < filteredQuestions.length ? pick("下一道真题 →", "Next Question →") : pick("回到第 1 题 ↻", "Back to Q1 ↻")}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* ==================== 名师 4 步真题精讲卡（提交后展开） ==================== */}
          {checked && (
            <div
              className={`animate-pop border-2 p-5 backdrop-blur-xl sm:p-6 ${
                isVocal
                  ? "vocal-chamfer border-[#39c5bb] bg-[#061822]/94"
                  : "p5-shadow-cyan border-[#00d4ff] bg-[#060d1f]/96"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 fill-[#ffe135] text-[#ffe135]" />
                  <h3 className="text-lg font-black text-white">
                    {pick("名师 4 步真题精讲", "4-Step Masterclass Breakdown")}
                  </h3>
                </div>
                <span className="border border-[#ffe135]/50 bg-[#ffe135]/15 px-2.5 py-0.5 text-xs font-black text-[#ffe135]">
                  🎯 {isEn ? curQ.masterclass.ruleTagEn : curQ.masterclass.ruleTagZh}
                </span>
              </div>

              {/* Step 1: 考点秒杀口诀 */}
              <div className="mt-4 border-l-4 border-[#ffe135] bg-[#ffe135]/10 px-4 py-3">
                <div className="text-xs font-black text-[#ffe135]">
                  🎯 {pick("STEP 1 · 考点定位 & 3 秒秒杀口诀", "STEP 1 · EXAM SHORTCUT")}
                </div>
                <p className="mt-1 text-sm font-bold leading-relaxed text-white">
                  {isEn ? curQ.masterclass.shortcutEn : curQ.masterclass.shortcutZh}
                </p>
              </div>

              {/* Step 2: 4 选项逐一排雷（每个日语选项都可点听旁白！） */}
              <div className="mt-4">
                <div className="mb-2 text-xs font-black text-[#7dd3fc]">
                  💣 {pick("STEP 2 · 4 选项逐一排雷（点任意选项听旁白对比）", "STEP 2 · OPTION-BY-OPTION EXCLUSION (TAP TO HEAR)")}
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {curQ.options.map((opt, oi) => {
                    const note = curQ.masterclass.optionNotes[oi];
                    const isAns = oi === curQ.answer;
                    return (
                      <div
                        key={oi}
                        onClick={() => opt.ja && speakRoleLine("narrator", opt.label, slow)}
                        className={`flex cursor-pointer items-start justify-between gap-2 border p-3 transition-colors ${
                          isAns
                            ? "border-ok/65 bg-ok/12"
                            : "border-white/15 bg-white/[0.04] hover:border-white/35"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-black text-white/60">
                              {String.fromCharCode(65 + oi)}.
                            </span>
                            <span className="jp text-sm font-black text-white" lang={opt.ja ? "ja" : undefined}>
                              {opt.label}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 text-[10px] font-black ${
                                isAns ? "bg-ok text-[#050a18]" : "bg-bad/25 text-[#fda4af]"
                              }`}
                            >
                              {isEn ? note.tagEn : note.tagZh}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-white/78">
                            {isEn ? note.explainEn : note.explainZh}
                          </p>
                        </div>
                        {opt.ja && <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7dd3fc]" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: 菲比严谨规则解析 + 汐 3 秒防踩坑顺口溜 */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-3 border border-[#c084fc]/45 bg-[#121332]/85 p-3.5">
                  <img
                    src="/art/galgame/phoebe-happy.webp"
                    alt="Phoebe"
                    className="h-10 w-10 shrink-0 rounded-full border-2 border-[#c084fc] bg-white object-cover object-top"
                  />
                  <div>
                    <div className="text-xs font-black text-[#e9d5ff]">
                      👩‍🏫 {pick("STEP 3A · 菲比严谨考点剖析", "STEP 3A · PHOEBE'S RULE BREAKDOWN")}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-white/85">
                      {isEn ? curQ.masterclass.phoebeEn : curQ.masterclass.phoebeZh}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 border border-[#00d4ff]/45 bg-[#081934]/85 p-3.5">
                  <img
                    src="/art/chibi-welcome.webp"
                    alt="Shio"
                    className="h-10 w-10 shrink-0 rounded-full border-2 border-[#00d4ff] bg-white object-cover object-top"
                  />
                  <div>
                    <div className="text-xs font-black text-[#7dd3fc]">
                      🐳 {pick("STEP 3B · 汐的 3 秒防踩坑顺口溜", "STEP 3B · SHIO'S 3-SEC MEMORY HOOK")}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-white/85">
                      {isEn ? curQ.masterclass.shioEn : curQ.masterclass.shioZh}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      </div>
    </>
  );
}

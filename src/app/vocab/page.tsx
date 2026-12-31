"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Headphones,
  LayoutGrid,
  Play,
  RotateCcw,
  Search,
  Snail,
  Sparkles,
  Square,
  Volume2,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import {
  ALL_DAILY_VOCAB,
  DAILY_VOCAB_PACKS,
  type DailyPackId,
  type DailyVocabWord,
} from "@/data/dailyVocabPacks";
import { sfxCorrect, sfxTap, sfxWrong, speakRoleLine, stopJapanese } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import { useHydrated, useProgress } from "@/store/useProgress";
import { isMinimalTheme, useStory } from "@/store/useStory";
import { PitchBadge } from "@/components/story/VocabContextDock";
import KaraokeSentence from "@/components/KaraokeSentence";
import {
  VocabGuidedFlow,
  VocabSurvivalRoleplay,
  VocabSwipeFlow,
} from "@/components/vocab/VocabActiveModes";

const MASTERED_KEY = "kujira-daily-vocab-mastered-v1";

type ViewMode = "study" | "guided" | "swipe" | "survival" | "rush";

interface RushQuestion {
  word: DailyVocabWord;
  options: DailyVocabWord[];
}

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function DailyVocabPage() {
  const hydrated = useHydrated();
  const { isEn, pick } = useI18n();
  const sound = useProgress((s) => s.soundEnabled);
  const slow = useProgress((s) => s.slowSpeech);
  const toggleSlow = useProgress((s) => s.toggleSlowSpeech);
  const lobbyUiTheme = useStory((s) => s.lobbyUiTheme) ?? "paper";
  const isVocal = lobbyUiTheme === "vocal";
  const isMinimal = isMinimalTheme(lobbyUiTheme);

  const [packId, setPackId] = useState<DailyPackId>("konbini");
  const [packGroup, setPackGroup] = useState<"all" | "g1" | "g2">("all");
  const [showSceneDrawer, setShowSceneDrawer] = useState(false);
  const ribbonRef = useRef<HTMLDivElement>(null);
  const [levelFilter, setLevelFilter] = useState<"ALL" | "N5" | "N4" | "N3">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [mode, setMode] = useState<ViewMode>("study");
  const [mastered, setMastered] = useState<Record<string, boolean>>({});
  const [activeVoice, setActiveVoice] = useState<"word" | "shio" | "phoebe" | null>(null);

  // 一键连播磨耳朵（Hands-free Auto-Play Playlist）
  const [autoPlaying, setAutoPlaying] = useState(false);
  const autoRef = useRef(false);

  // 限时听音极速连斩（Speed Rush）
  const [rushQs, setRushQs] = useState<RushQuestion[]>([]);
  const [rushIdx, setRushIdx] = useState(0);
  const [rushPicked, setRushPicked] = useState<string | null>(null);
  const [rushScore, setRushScore] = useState(0);
  const [rushCombo, setRushCombo] = useState(0);
  const [rushDone, setRushDone] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const raw = localStorage.getItem(MASTERED_KEY);
      if (raw) setMastered(JSON.parse(raw));
    } catch {
      // ignore storage read error
    }
  }, [hydrated]);

  const markMastered = useCallback((id: string) => {
    setMastered((prev) => {
      if (prev[id]) return prev;
      const next = { ...prev, [id]: true };
      try {
        localStorage.setItem(MASTERED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleMastered = useCallback(
    (id: string) => {
      sfxTap(sound);
      setMastered((prev) => {
        const next = { ...prev, [id]: !prev[id] };
        if (!next[id]) delete next[id];
        try {
          localStorage.setItem(MASTERED_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [sound]
  );

  const visiblePacks = useMemo(() => {
    if (packGroup === "g1") return DAILY_VOCAB_PACKS.slice(0, 8);
    if (packGroup === "g2") return DAILY_VOCAB_PACKS.slice(8, 16);
    return DAILY_VOCAB_PACKS;
  }, [packGroup]);

  const pack = useMemo(
    () => DAILY_VOCAB_PACKS.find((p) => p.id === packId) ?? DAILY_VOCAB_PACKS[0],
    [packId]
  );

  const displayedWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = q ? ALL_DAILY_VOCAB : pack.words;
    return base.filter((w) => {
      if (levelFilter !== "ALL" && w.level !== levelFilter) return false;
      if (!q) return true;
      return (
        w.jp.toLowerCase().includes(q) ||
        w.kana.toLowerCase().includes(q) ||
        w.romaji.toLowerCase().includes(q) ||
        w.zh.toLowerCase().includes(q) ||
        w.en.toLowerCase().includes(q)
      );
    });
  }, [pack.words, searchQuery, levelFilter]);

  const curWord = displayedWords[wordIdx] ?? displayedWords[0] ?? pack.words[0];
  const totalMastered = Object.keys(mastered).length;

  const stopAutoPlay = useCallback(() => {
    autoRef.current = false;
    setAutoPlaying(false);
    setActiveVoice(null);
    stopJapanese();
  }, []);

  useEffect(() => {
    return () => {
      autoRef.current = false;
      stopJapanese();
    };
  }, []);

  const playWordTrack = useCallback(
    (w: DailyVocabWord, track: "word" | "shio" | "phoebe", onDone?: () => void) => {
      setActiveVoice(track);
      const role = track === "word" ? "narrator" : track;
      const text = track === "word" ? w.jp : track === "shio" ? w.shioLine.jp : w.phoebeLine.jp;
      speakRoleLine(role, text, slow, () => {
        setActiveVoice((cur) => (cur === track ? null : cur));
        onDone?.();
      });
    },
    [slow]
  );

  /** 一键连播磨耳朵：单词旁白 → 汐口语 → 菲比礼貌 → 自动切下一词 */
  const startAutoPlay = useCallback(
    (startIndex: number) => {
      autoRef.current = true;
      setAutoPlaying(true);

      const runWord = (idx: number) => {
        if (!autoRef.current) return;
        const list = displayedWords.length > 0 ? displayedWords : pack.words;
        const safeIdx = idx % list.length;
        const w = list[safeIdx];
        setWordIdx(safeIdx);

        playWordTrack(w, "word", () => {
          if (!autoRef.current) return;
          window.setTimeout(() => {
            if (!autoRef.current) return;
            playWordTrack(w, "shio", () => {
              if (!autoRef.current) return;
              window.setTimeout(() => {
                if (!autoRef.current) return;
                playWordTrack(w, "phoebe", () => {
                  if (!autoRef.current) return;
                  window.setTimeout(() => runWord(safeIdx + 1), 650);
                });
              }, 420);
            });
          }, 420);
        });
      };

      runWord(startIndex);
    },
    [displayedWords, pack.words, playWordTrack]
  );

  /** 启动 10 题「听音极速连斩」 */
  const startRushQuiz = (scope: "pack" | "all", overridePackId?: DailyPackId) => {
    stopAutoPlay();
    sfxTap(sound);
    const activePack = overridePackId
      ? DAILY_VOCAB_PACKS.find((p) => p.id === overridePackId) ?? pack
      : pack;
    const pool = scope === "pack" ? activePack.words : ALL_DAILY_VOCAB;
    const pickedWords = shuffleArr(pool).slice(0, Math.min(10, pool.length));
    const qs: RushQuestion[] = pickedWords.map((w) => {
      const distractors = shuffleArr(ALL_DAILY_VOCAB.filter((x) => x.id !== w.id)).slice(0, 3);
      return { word: w, options: shuffleArr([w, ...distractors]) };
    });
    setRushQs(qs);
    setRushIdx(0);
    setRushPicked(null);
    setRushScore(0);
    setRushCombo(0);
    setRushDone(false);
    setMode("rush");
    if (qs[0]) {
      window.setTimeout(() => speakRoleLine("narrator", qs[0].word.jp, slow), 220);
    }
  };

  const selectPack = (id: DailyPackId) => {
    stopAutoPlay();
    stopJapanese();
    sfxTap(sound);
    setPackId(id);
    setSearchQuery("");
    setLevelFilter("ALL");
    setWordIdx(0);
    // 保持用户当前选中的学习方式，不跳回「自由查词台」；在极速连斩模式下立刻切到新场景开新局
    if (mode === "rush") {
      startRushQuiz("pack", id);
    }
  };

  const handleRushSelect = (opt: DailyVocabWord) => {
    if (rushPicked !== null) return;
    const q = rushQs[rushIdx];
    if (!q) return;
    setRushPicked(opt.id);
    const ok = opt.id === q.word.id;
    if (ok) {
      sfxCorrect(sound);
      setRushScore((s) => s + 1);
      setRushCombo((c) => c + 1);
      if (!mastered[q.word.id]) {
        setMastered((prev) => {
          const next = { ...prev, [q.word.id]: true };
          try {
            localStorage.setItem(MASTERED_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
      }
    } else {
      sfxWrong(sound);
      setRushCombo(0);
    }
    window.setTimeout(() => speakRoleLine("narrator", q.word.shioLine.jp, slow), 320);
  };

  const nextRush = () => {
    stopJapanese();
    if (rushIdx + 1 >= rushQs.length) {
      setRushDone(true);
      return;
    }
    const ni = rushIdx + 1;
    setRushIdx(ni);
    setRushPicked(null);
    window.setTimeout(() => speakRoleLine("narrator", rushQs[ni].word.jp, slow), 200);
  };

  if (!hydrated) {
    return (
      <article className="mx-auto max-w-5xl bg-[#060d1f] px-6 py-10 text-white">
        <h1 className="text-2xl font-black">海街高频常用日语 512 词 · 16 大日本旅游生活实战场景词场</h1>
        <p className="mt-2 text-sm text-white/75">
          覆盖便利店结账、拉面屋点单、东京电车交通、文化娱乐、酒店入住、药妆购物、居酒屋、校园、医院急救与职场敬语等 16 个真实日本生活场景，每词配场景插画、声调核与旁白/口语/礼貌 3 轨离线日语原声。
        </p>
        <ul className="mt-4 grid grid-cols-2 gap-2 text-xs text-white/80 sm:grid-cols-4">
          {DAILY_VOCAB_PACKS.map((p) => (
            <li key={p.id}>
              {p.no} {p.titleZh}（{p.titleEn}）· {p.words.length} 词
            </li>
          ))}
        </ul>
      </article>
    );
  }

  return (
    <>
      {/* ==================== 手机端零滚动常用词单屏工作台（< md） ==================== */}
      <div className="study-page study-page--vocab relative flex h-full flex-col justify-between gap-1.5 overflow-hidden px-3 py-2 md:hidden">
        {/* 顶条：场景选择按钮 + 已掌握 + 慢速 + 磨耳朵 */}
        <div className="flex shrink-0 items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={() => setShowSceneDrawer((v) => !v)}
            aria-label={showSceneDrawer ? pick("收起场景列表", "Hide scene list") : pick("切换实战场景", "Choose practice scene")}
            className={`inline-flex min-w-0 cursor-pointer items-center gap-1.5 border px-2.5 py-1 text-xs font-black ${
              isVocal
                ? "vocal-chamfer-sm border-[#39c5bb] bg-[#061822]/95 text-[#7ef9ff]"
                : "border-[#ffe135] bg-[#081228] text-[#ffe135]"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {pack.emoji} {isEn ? pack.titleEn : pack.titleZh}
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-1">
            <span className="border border-white/25 bg-[#081228] px-2 py-1 font-mono text-[10px] font-black text-white/85">
              {totalMastered}/{ALL_DAILY_VOCAB.length}
            </span>
            <button
              type="button"
              onClick={toggleSlow}
              aria-label="Slow speech"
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
            <button
              type="button"
              onClick={() => (autoPlaying ? stopAutoPlay() : startAutoPlay(wordIdx))}
              aria-label="Auto play"
              className={`inline-flex h-7 cursor-pointer items-center gap-1 border px-2 text-[10px] font-black ${
                autoPlaying
                  ? "border-[#ff2e5b] bg-[#ff2e5b] text-white"
                  : isVocal
                  ? "border-[#39c5bb] bg-[#39c5bb] text-[#05141c]"
                  : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
              }`}
            >
              {autoPlaying ? <Square className="h-3 w-3 fill-current" /> : <Headphones className="h-3 w-3" />}
              <span>{autoPlaying ? pick("停", "Stop") : pick("连播", "Play")}</span>
            </button>
          </div>
        </div>

        {/* 5 模式单行切换条 */}
        <div className="grid shrink-0 grid-cols-5 gap-1">
          {(
            [
              ["study", pick("查词", "Cards")],
              ["guided", pick("带学", "Auto")],
              ["swipe", pick("盲听", "Swipe")],
              ["survival", pick("生存", "Play")],
              ["rush", pick("连斩", "Rush")],
            ] as [ViewMode, string][]
          ).map(([m, label]) => {
            const active = mode === m;
            return (
              <button
                key={`m-mode-${m}`}
                type="button"
                onClick={() => {
                  stopAutoPlay();
                  stopJapanese();
                  if (m === "rush") startRushQuiz("pack");
                  else setMode(m);
                }}
                className={`cursor-pointer border py-1 text-center text-[11px] font-black transition-all ${
                  active
                    ? isVocal
                      ? "vocal-chamfer-sm vocal-glow-teal border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                    : "border-white/20 bg-[#081228]/90 text-white/75"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* 16 场景一键弹层（点击即切，零滚动） */}
        {showSceneDrawer && (
          <div className="absolute inset-0 z-40 flex flex-col justify-between bg-[#050c1d]/96 p-3 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className={`font-mono text-xs font-black ${isVocal ? "text-[#7ef9ff]" : "text-[#ffe135]"}`}>
                {pick("选择 16 大实战场景", "SELECT 16 SCENES")}
              </span>
              <button
                type="button"
                onClick={() => setShowSceneDrawer(false)}
                aria-label={pick("关闭场景列表", "Close scene list")}
                className="grid h-7 w-7 cursor-pointer place-items-center border border-white/30 bg-white/10 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="my-2 grid min-h-0 flex-1 grid-cols-2 gap-1.5">
              {DAILY_VOCAB_PACKS.map((p) => {
                const active = p.id === pack.id;
                const doneInPack = p.words.filter((w) => mastered[w.id]).length;
                return (
                  <button
                    key={`m-pk-${p.id}`}
                    type="button"
                    onClick={() => {
                      selectPack(p.id);
                      setShowSceneDrawer(false);
                    }}
                    className={`flex cursor-pointer items-center justify-between gap-1 border px-2 py-1 text-left text-[11px] font-black ${
                      active
                        ? isVocal
                          ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                          : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                        : "border-white/20 bg-[#081228] text-white"
                    }`}
                  >
                    <span className="truncate">
                      {p.emoji} {isEn ? p.titleEn : p.titleZh}
                    </span>
                    <span className="shrink-0 font-mono text-[9px] opacity-75">
                      {doneInPack}/{p.words.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 主内容区：按模式渲染单屏无滚动界面 */}
        {mode === "study" ? (
          <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden">
            {/* 单屏大词卡：全宽 16:9 动漫插画横幅 + 声调核词头 + 双声优实景例句 + 地道贴士 */}
            <div
              className={`flex min-h-0 flex-1 flex-col justify-between overflow-hidden border-2 backdrop-blur-xl ${
                isVocal
                  ? "vocal-chamfer border-[#39c5bb] bg-[#061822]/94"
                  : "p5-shadow-sm border-white/85 bg-[#060d1f]/95"
              }`}
            >
              {/* 顶头：极简模式用纯排版词典头（无动漫图），二次元模式用全宽 16:9 动漫词图横幅 */}
              {isMinimal ? (
                <div className="shrink-0 border-b border-white/15 bg-[#081228] px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-[#7dd3fc]">
                      {curWord.level} · {isEn ? curWord.posEn : curWord.posZh} · {isEn ? pack.titleEn : pack.titleZh}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleMastered(curWord.id)}
                      className={`inline-flex cursor-pointer items-center gap-1 border px-2 py-0.5 text-[10px] font-black ${
                        mastered[curWord.id]
                          ? "border-ok bg-ok text-white"
                          : "border-white/30 bg-white/5 text-white"
                      }`}
                    >
                      <Check className="h-3 w-3" />
                      {mastered[curWord.id] ? pick("已掌握", "Done") : pick("标掌握", "Mark")}
                    </button>
                  </div>
                  <div className="mt-2 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <PitchBadge pitch={curWord.pitch} />
                        <span className="font-mono text-[10px] font-bold text-white/65">{curWord.romaji}</span>
                      </div>
                      <div className="mt-1 flex items-baseline gap-2">
                        <h2 className="jp truncate text-2xl font-black leading-none text-white" lang="ja">
                          {curWord.jp}
                        </h2>
                        <span className="jp truncate text-xs font-bold text-[#7dd3fc]" lang="ja">
                          {curWord.kana}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => playWordTrack(curWord, "word")}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 border bg-[#00d4ff] px-2.5 py-1.5 text-[11px] font-black text-[#050a18]"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>{pick("朗读", "Say")}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="keep-dark relative h-[22dvh] min-h-[108px] max-h-[176px] w-full shrink-0 overflow-hidden bg-ink">
                  <img
                    src={curWord.image}
                    alt={curWord.jp}
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-[#060d1f]/25 to-black/35" />

                  {/* 左上：场景与级别标签 */}
                  <span className="absolute left-2.5 top-2 bg-[#060d1f]/85 px-2 py-0.5 font-mono text-[10px] font-black text-[#ffe135] backdrop-blur-sm">
                    {curWord.level} · {isEn ? curWord.posEn : curWord.posZh} · {pack.emoji}
                  </span>

                  {/* 右上：已掌握打卡章 */}
                  <button
                    type="button"
                    onClick={() => toggleMastered(curWord.id)}
                    className={`absolute right-2.5 top-2 inline-flex cursor-pointer items-center gap-1 border px-2 py-0.5 text-[10px] font-black backdrop-blur-sm ${
                      mastered[curWord.id]
                        ? "border-ok bg-ok text-white"
                        : "border-white/40 bg-[#060d1f]/80 text-white"
                    }`}
                  >
                    <Check className="h-3 w-3" />
                    {mastered[curWord.id] ? pick("已掌握", "Done") : pick("标掌握", "Mark")}
                  </button>

                  {/* 底部叠印：大字词头 + 假名声调 + 旁白 3.0 朗读大钮 */}
                  <div className="absolute inset-x-2.5 bottom-2 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <PitchBadge pitch={curWord.pitch} />
                        <span className="font-mono text-[10px] font-bold text-white/75">{curWord.romaji}</span>
                      </div>
                      <div className="mt-0.5 flex items-baseline gap-2">
                        <h2 className="jp truncate text-2xl font-black leading-none text-white" lang="ja">
                          {curWord.jp}
                        </h2>
                        <span className="jp truncate text-xs font-bold text-[#7dd3fc]" lang="ja">
                          {curWord.kana}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => playWordTrack(curWord, "word")}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1 border-2 px-2.5 py-1.5 text-[11px] font-black ${
                        activeVoice === "word"
                          ? "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                          : isVocal
                          ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                          : "border-[#050a18] bg-[#00d4ff] text-[#050a18] shadow-[2px_2px_0_#050a18]"
                      }`}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>{pick("朗读", "Say")}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 词义 + 双声优实景例句 + 地道贴士（内部安全滚动兜底 + shrink-0 绝不重叠） */}
              <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto p-2.5">
                <div className="flex shrink-0 items-baseline justify-between gap-2 border-b border-white/12 pb-1">
                  <span className={`truncate text-base font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                    {isEn ? curWord.en : curWord.zh}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-white/55">
                    {wordIdx + 1}/{displayedWords.length}
                  </span>
                </div>

                {/* 中部：双声优实景例句（大屏均匀撑满，矮屏自动防碰撞绝不重叠） */}
                <div className="flex flex-1 flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => playWordTrack(curWord, "shio")}
                    className={`flex shrink-0 flex-1 cursor-pointer items-center gap-2 border px-2.5 py-2 text-left transition-colors ${
                      activeVoice === "shio"
                        ? "border-[#00d4ff] bg-[#00d4ff]/18"
                        : "border-[#00d4ff]/40 bg-[#091730]/90"
                    }`}
                  >
                    {!isMinimal && (
                      <img
                        src="/art/chibi-welcome.webp"
                        alt="Shio"
                        className="h-8 w-8 shrink-0 rounded-full border border-[#00d4ff] bg-white object-cover object-top"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-[10px] font-black text-[#7dd3fc]">
                        <span>{isMinimal ? pick("例句 ① · 日常口语", "Ex.1 · Casual") : pick("汐 · 动漫口语", "Shio · Casual")}</span>
                        <Volume2 className="h-3 w-3" />
                      </div>
                      <div className="jp mt-0.5 line-clamp-2 text-xs font-black text-white" lang="ja">
                        {curWord.shioLine.jp}
                      </div>
                      <div className="mt-0.5 line-clamp-1 text-[11px] text-white/70">
                        {isEn ? curWord.shioLine.en : curWord.shioLine.zh}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => playWordTrack(curWord, "phoebe")}
                    className={`flex shrink-0 flex-1 cursor-pointer items-center gap-2 border px-2.5 py-2 text-left transition-colors ${
                      activeVoice === "phoebe"
                        ? "border-[#c084fc] bg-[#c084fc]/18"
                        : "border-[#c084fc]/40 bg-[#121332]/90"
                    }`}
                  >
                    {!isMinimal && (
                      <img
                        src="/art/galgame/phoebe-happy.webp"
                        alt="Phoebe"
                        className="h-8 w-8 shrink-0 rounded-full border border-[#c084fc] bg-white object-cover object-top"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-[10px] font-black text-[#e9d5ff]">
                        <span>{isMinimal ? pick("例句 ② · 礼貌敬语", "Ex.2 · Polite") : pick("菲比 · 礼貌实战", "Phoebe · Polite")}</span>
                        <Volume2 className="h-3 w-3" />
                      </div>
                      <div className="jp mt-0.5 line-clamp-2 text-xs font-black text-white" lang="ja">
                        {curWord.phoebeLine.jp}
                      </div>
                      <div className="mt-0.5 line-clamp-1 text-[11px] text-white/70">
                        {isEn ? curWord.phoebeLine.en : curWord.phoebeLine.zh}
                      </div>
                    </div>
                  </button>
                </div>

                {/* 底部贴士 */}
                <div className="line-clamp-2 shrink-0 border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-[11px] leading-snug text-white/82">
                  <span className="font-black text-[#ffe135]">💡 </span>
                  {isEn ? curWord.tipEn : curWord.tipZh}
                </div>
              </div>
            </div>

            {/* 底部翻词器 */}
            <div className="flex shrink-0 items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  stopAutoPlay();
                  const ni = (wordIdx - 1 + displayedWords.length) % displayedWords.length;
                  setWordIdx(ni);
                  if (displayedWords[ni]) playWordTrack(displayedWords[ni], "word");
                }}
                className="inline-flex cursor-pointer items-center gap-1 border border-white/30 bg-[#081228] px-3 py-1.5 text-xs font-black text-white"
              >
                <ChevronLeft className="h-4 w-4" /> {pick("上一词", "Prev")}
              </button>
              <span className="font-mono text-xs font-black text-white/80">
                {wordIdx + 1} / {displayedWords.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  stopAutoPlay();
                  const ni = (wordIdx + 1) % displayedWords.length;
                  setWordIdx(ni);
                  if (displayedWords[ni]) playWordTrack(displayedWords[ni], "word");
                }}
                className={`inline-flex cursor-pointer items-center gap-1 border px-3 py-1.5 text-xs font-black ${
                  isVocal
                    ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                }`}
              >
                {pick("下一词", "Next")} <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : mode === "rush" ? (
          <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto border-2 border-white/30 bg-[#060d1f]/95 p-3">
            {rushDone ? (
              <div className="my-auto text-center">
                <div className="text-3xl font-black text-[#ffe135]">{rushScore} / {rushQs.length}</div>
                <p className="mt-1 text-xs text-white/75">{pick("本轮极速听音连斩完成！", "Speed Rush Complete!")}</p>
                <div className="mt-4 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => startRushQuiz("pack")}
                    className="cursor-pointer border-2 border-[#050a18] bg-[#ffe135] px-4 py-2 text-xs font-black text-[#050a18]"
                  >
                    {pick("再来一轮", "Play Again")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("study")}
                    className="cursor-pointer border border-white/30 bg-white/10 px-4 py-2 text-xs font-black text-white"
                  >
                    {pick("回词卡", "Back")}
                  </button>
                </div>
              </div>
            ) : rushQs[rushIdx] ? (
              <>
                {/* 顶部场景横幅 + 进度与连击火焰 */}
                <div className="relative h-[20dvh] min-h-[104px] max-h-[160px] w-full shrink-0 overflow-hidden border border-white/25 bg-ink">
                  <img
                    src={rushPicked ? rushQs[rushIdx].word.image : pack.cover}
                    alt=""
                    className="h-full w-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-[#060d1f]/35 to-black/30" />
                  <div className="absolute inset-x-2.5 top-2 flex items-center justify-between text-xs font-black">
                    <span className="bg-[#060d1f]/85 px-2 py-0.5 font-mono text-[#7dd3fc]">
                      ⚡ {rushIdx + 1} / {rushQs.length}
                    </span>
                    <span className="bg-[#ff2e5b] px-2 py-0.5 font-mono text-[11px] text-white">
                      🔥 COMBO {rushCombo}
                    </span>
                  </div>
                  <div className="absolute inset-x-2.5 bottom-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="jp truncate text-xl font-black text-white" lang="ja">
                        {rushPicked ? rushQs[rushIdx].word.jp : pick("听音盲猜词义", "Listen & Pick")}
                      </div>
                      <div className="truncate text-[11px] font-bold text-[#7dd3fc]">
                        {rushPicked ? `${rushQs[rushIdx].word.kana} · ${rushQs[rushIdx].word.romaji}` : `${pack.emoji} ${isEn ? pack.titleEn : pack.titleZh}`}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakRoleLine("narrator", rushQs[rushIdx].word.jp, slow)}
                      className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 ${
                        isVocal ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]" : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                      }`}
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-2">
                  {rushQs[rushIdx].options.map((opt) => {
                    const isAns = opt.id === rushQs[rushIdx].word.id;
                    const isSel = rushPicked === opt.id;
                    return (
                      <button
                        key={`m-r-${opt.id}`}
                        type="button"
                        onClick={() => handleRushSelect(opt)}
                        className={`flex cursor-pointer items-center justify-center border-2 px-2.5 py-3 text-center text-sm font-black transition-all ${
                          rushPicked === null
                            ? "border-white/25 bg-[#0b1736] text-white active:border-[#ffe135]"
                            : isAns
                            ? "border-ok bg-ok/25 text-[#86efac]"
                            : isSel
                            ? "border-bad bg-bad/25 text-[#fda4af]"
                            : "border-white/10 bg-white/5 text-white/40"
                        }`}
                      >
                        <div className="line-clamp-2">{isEn ? opt.en : opt.zh}</div>
                      </button>
                    );
                  })}
                </div>

                {/* 作答后立即展示例句速览，未作答时展示操作提示，杜绝中间留白 */}
                {rushPicked ? (
                  <button
                    type="button"
                    onClick={() => speakRoleLine("narrator", rushQs[rushIdx].word.shioLine.jp, slow)}
                    className="shrink-0 cursor-pointer border border-[#00d4ff]/45 bg-[#091730]/90 p-2.5 text-left"
                  >
                    <div className="flex items-center justify-between text-[10px] font-black text-[#7dd3fc]">
                      <span>🎙️ {pick("实景例句跟读（点击重听）", "Tap to replay example")}</span>
                      <Volume2 className="h-3.5 w-3.5" />
                    </div>
                    <div className="jp mt-0.5 line-clamp-2 text-xs font-black text-white" lang="ja">
                      {rushQs[rushIdx].word.shioLine.jp}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-[11px] text-white/70">
                      {isEn ? rushQs[rushIdx].word.shioLine.en : rushQs[rushIdx].word.shioLine.zh}
                    </div>
                  </button>
                ) : (
                  <div className="shrink-0 border border-white/15 bg-white/[0.04] px-3 py-2 text-center text-[11px] font-semibold text-white/70">
                    🎧 {pick("点击右上黄/青色喇叭可无限重听，答对自动计入已掌握！", "Tap the speaker anytime to replay. Correct hits auto-save!")}
                  </div>
                )}

                <button
                  type="button"
                  disabled={rushPicked === null}
                  onClick={nextRush}
                  className={`mt-1.5 w-full shrink-0 cursor-pointer border-2 py-2 text-xs font-black disabled:opacity-35 ${
                    isVocal
                      ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                  }`}
                >
                  {rushIdx + 1 >= rushQs.length ? pick("查看成绩", "Finish") : pick("下一题 →", "Next →")}
                </button>
              </>
            ) : null}
          </div>
        ) : (
          /* guided / swipe / survival：手机端紧凑布局 + 内部安全滚动兜底，确保绝不截断 */
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
            {mode === "guided" && (
              <VocabGuidedFlow
                key={`m-g-${pack.id}`}
                pack={pack}
                mastered={mastered}
                slow={slow}
                sound={sound}
                isVocal={isVocal}
                onMarkMastered={markMastered}
                onExit={() => setMode("study")}
              />
            )}
            {mode === "swipe" && (
              <VocabSwipeFlow
                key={`m-sw-${pack.id}`}
                pack={pack}
                slow={slow}
                sound={sound}
                isVocal={isVocal}
                onMarkMastered={markMastered}
              />
            )}
            {mode === "survival" && (
              <VocabSurvivalRoleplay
                key={`m-su-${pack.id}`}
                pack={pack}
                slow={slow}
                sound={sound}
                isVocal={isVocal}
                onMarkMastered={markMastered}
              />
            )}
          </div>
        )}
      </div>

      {/* ==================== 桌面端完整词场（md+ 原样保留） ==================== */}
      <div className="study-page study-page--vocab mx-auto hidden max-w-6xl px-4 py-6 md:block lg:px-8 lg:py-8">
      {/* 顶部标题区 */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {isVocal ? (
            <span className="vocal-chamfer-sm inline-flex items-center gap-1.5 border border-[#39c5bb] bg-[#39c5bb]/18 px-3 py-0.5 font-mono text-[11px] font-black tracking-widest text-[#7ef9ff]">
              <Sparkles className="h-3.5 w-3.5 text-[#ff3b9a]" /> BUZZWORD STAGE // {pick("16 大场景 · 512 高频常用词 · 3 轨原声", "16 SCENES · 512 DAILY WORDS · 3-TRACK VOICE")}
            </span>
          ) : (
            <span className="p5-shadow-sm inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 font-mono text-[11px] font-black tracking-widest text-[#050a18]">
              <span className="inline-flex skew-x-12 items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-[#ff2e5b]" /> DAILY SURVIVAL // {pick("高频常用词特训", "HIGH-FREQUENCY BUZZWORDS")}
              </span>
            </span>
          )}
          <h1 className="mt-2.5 text-2xl font-black tracking-tight text-white sm:text-4xl">
            {pick("海街高频常用词 · 场景词场", "Daily Survival & Anime Buzzwords")}
          </h1>
          <p className="mt-1 text-sm text-white/70">
            {pick(
              "挑一个你明天就能用上的真实场景：每词配专属场景插画 + 旁白/口语/礼貌 3 轨离线 3.0 语音。",
              "Pick any real-life Japan scene: every word includes anime artwork + 3 offline 3.0 voices (Narrator, Shio casual, Phoebe polite)."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`px-3 py-1.5 font-mono text-xs font-black ${
              isVocal
                ? "vocal-chamfer-sm border border-[#39c5bb]/60 bg-[#061822]/90 text-[#7ef9ff]"
                : "-skew-x-12 border-2 border-white bg-[#081228] text-[#ffe135]"
            }`}
          >
            <span className={isVocal ? "" : "inline-block skew-x-12"}>
              {pick(`已掌握 ${totalMastered} / ${ALL_DAILY_VOCAB.length} 词`, `MASTERED ${totalMastered} / ${ALL_DAILY_VOCAB.length}`)}
            </span>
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
              {slow ? pick("0.72× 慢速中", "0.72× Slow") : pick("慢速跟读", "Slow Mode")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => (mode === "rush" ? setMode("study") : startRushQuiz("pack"))}
            className={
              isVocal
                ? "vocal-chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[#ff3b9a] bg-[#ff3b9a] px-3.5 py-1.5 text-xs font-black text-white shadow-[0_0_16px_rgba(255,59,154,0.5)] transition-transform hover:-translate-y-0.5"
                : "p5-shadow-sm inline-flex -skew-x-12 cursor-pointer items-center border-2 border-[#050a18] bg-[#ff2e5b] px-3.5 py-1.5 text-xs font-black text-white transition-transform hover:-translate-y-0.5 hover:bg-[#ffe135] hover:text-[#050a18]"
            }
          >
            <span className={isVocal ? "inline-flex items-center gap-1.5" : "inline-flex skew-x-12 items-center gap-1.5"}>
              <Zap className="h-3.5 w-3.5" />
              {mode === "rush" ? pick("返回刷词台", "Back to Study") : pick("听音极速连斩", "Audio Speed Rush")}
            </span>
          </button>
        </div>
      </div>

      {/* 5 大自主/主动学习模式一键切换栏（全部并存，随心切换！） */}
      <div className="mt-5 flex flex-wrap items-center gap-2 border border-white/15 bg-[#081228]/80 p-2.5 backdrop-blur-xl">
        <span className="px-2 font-mono text-[10px] font-black tracking-widest text-white/55">
          {pick("学习方式", "MODE")}
        </span>
        {(
          [
            ["guided", "", pick("沉浸带学流（零点击）", "Auto Guided Flow")],
            ["swipe", "", pick("刷一刷切词（盲听）", "Swipe Flashcards")],
            ["survival", "", pick("场景生存接龙", "Scene Survival")],
            ["rush", "", pick("听音极速连斩", "Speed Rush")],
            ["study", "", pick("自由查词台", "Free Browse")],
          ] as [ViewMode, string, string][]
        ).map(([m, icon, label]) => {
          const active = mode === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => {
                stopAutoPlay();
                stopJapanese();
                if (m === "rush") {
                  startRushQuiz("pack");
                } else {
                  setMode(m);
                }
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 border-2 px-3 py-1.5 text-xs font-black transition-all ${
                active
                  ? isVocal
                    ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                  : m === "guided" || m === "swipe" || m === "survival"
                  ? "border-[#00d4ff]/35 bg-[#00d4ff]/10 text-[#7dd3fc] hover:border-[#ffe135] hover:text-white"
                  : "border-white/20 bg-white/[0.05] text-white/78 hover:border-white hover:text-white"
              }`}
            >
              {icon && <span>{icon}</span>}
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* 自由查词模式显示完整 16 场景画廊；进入主动带学模式时渲染无滚动条「电影胶片微缩场景轨」+ 左右箭头 + 一键展开 16 场景 */}
      {mode !== "study" ? (
        <div className="mt-3">
          <div
            className={`relative flex items-center gap-1.5 border p-1.5 backdrop-blur-xl ${
              isVocal
                ? "vocal-chamfer-sm border-[#39c5bb]/40 bg-[#061822]/85"
                : "border-white/20 bg-[#081228]/88"
            }`}
          >
            <button
              type="button"
              aria-label={pick("向左滚动场景", "Scroll scenes left")}
              onClick={() => ribbonRef.current?.scrollBy({ left: -340, behavior: "smooth" })}
              className="grid h-10 w-8 shrink-0 cursor-pointer place-items-center border border-white/20 bg-white/[0.06] text-white/80 transition-colors hover:border-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="relative min-w-0 flex-1 overflow-hidden">
              <div
                ref={ribbonRef}
                className="no-scrollbar flex items-center gap-2 overflow-x-auto scroll-smooth px-0.5 py-0.5"
              >
                {DAILY_VOCAB_PACKS.map((p) => {
                  const active = p.id === pack.id;
                  const doneInPack = p.words.filter((w) => mastered[w.id]).length;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        selectPack(p.id);
                        setShowSceneDrawer(false);
                      }}
                      className={`group relative flex h-10 shrink-0 cursor-pointer items-center gap-2 overflow-hidden border px-3 text-left transition-all duration-200 ${
                        active
                          ? isVocal
                            ? "border-[#7ef9ff] shadow-[0_0_16px_rgba(57,197,187,0.45)]"
                            : "border-[#ffe135] shadow-[0_0_16px_rgba(255,225,53,0.38)]"
                          : "border-white/20 opacity-80 hover:border-white/60 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={p.cover}
                        alt=""
                        draggable={false}
                        className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-300 ${
                          active ? "scale-110 opacity-75" : "opacity-45 group-hover:scale-105 group-hover:opacity-65"
                        }`}
                      />
                      <div
                        className={`pointer-events-none absolute inset-0 ${
                          active
                            ? "bg-gradient-to-r from-[#050c1d]/90 via-[#050c1d]/70 to-[#050c1d]/30"
                            : "bg-gradient-to-r from-[#050c1d]/92 via-[#050c1d]/80 to-[#050c1d]/50"
                        }`}
                      />
                      <span
                        className={`relative z-10 font-mono text-[10px] font-black ${
                          active ? "bg-[#ffe135] px-1 text-[#050a18]" : "text-[#7dd3fc]"
                        }`}
                      >
                        {p.no}
                      </span>
                      <span className="relative z-10 text-xs">{p.emoji}</span>
                      <span
                        className={`relative z-10 whitespace-nowrap text-xs font-black ${
                          active ? "text-[#ffe135]" : "text-white"
                        }`}
                      >
                        {isEn ? p.titleEn.split("&")[0].trim() : p.titleZh.split("&")[0].trim()}
                      </span>
                      {doneInPack > 0 && (
                        <span className="relative z-10 rounded bg-ok/25 px-1 font-mono text-[9px] font-black text-[#86efac]">
                          {doneInPack}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#081228] to-transparent" />
            </div>

            <button
              type="button"
              aria-label={pick("向右滚动场景", "Scroll scenes right")}
              onClick={() => ribbonRef.current?.scrollBy({ left: 340, behavior: "smooth" })}
              className="grid h-10 w-8 shrink-0 cursor-pointer place-items-center border border-white/20 bg-white/[0.06] text-white/80 transition-colors hover:border-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowSceneDrawer((v) => !v)}
              aria-label={showSceneDrawer ? pick("收起场景列表", "Hide scene list") : pick("切换实战场景", "Choose practice scene")}
              className={`inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border px-3 text-xs font-black transition-all ${
                showSceneDrawer
                  ? "border-[#ffe135] bg-[#ffe135] text-[#050a18]"
                  : "border-[#00d4ff]/45 bg-[#00d4ff]/15 text-[#7dd3fc] hover:border-[#ffe135] hover:text-white"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{showSceneDrawer ? pick("收起", "Hide") : pick("全部 16", "All 16")}</span>
            </button>
          </div>

          {showSceneDrawer && (
            <div className="animate-pop mt-2 grid grid-cols-2 gap-2 border border-white/20 bg-[#060d1f]/95 p-2.5 sm:grid-cols-4">
              {DAILY_VOCAB_PACKS.map((p) => {
                const active = p.id === pack.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      selectPack(p.id);
                      setShowSceneDrawer(false);
                    }}
                    className={`group relative h-16 cursor-pointer overflow-hidden border text-left transition-all ${
                      active ? "border-[#ffe135]" : "border-white/20 hover:border-white/60"
                    }`}
                  >
                    <img src={p.cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050c1d]/95 via-[#050c1d]/55 to-transparent" />
                    <div className="relative z-10 flex h-full flex-col justify-between p-2">
                      <span className="font-mono text-[10px] font-black text-[#ffe135]">{p.no} · {p.levelRange}</span>
                      <span className="truncate text-xs font-black text-white">
                        {p.emoji} {isEn ? p.titleEn : p.titleZh}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* 16 场景分组切页 + 512 词全库实时搜索 + N5/N4/N3 筛选 */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ["all", pick(`全部 ${DAILY_VOCAB_PACKS.length} 场景 (${ALL_DAILY_VOCAB.length} 词)`, `All ${DAILY_VOCAB_PACKS.length} Packs (${ALL_DAILY_VOCAB.length})`)],
              ["g1", pick("生活出行 01–08", "Travel & Life 01–08")],
              ["g2", pick("文化动漫 09–16", "Culture & Anime 09–16")],
            ] as const
          ).map(([g, label]) => (
            <button
              key={g}
              type="button"
              onClick={() => setPackGroup(g)}
              className={`cursor-pointer border px-3 py-1 text-xs font-black transition-all ${
                packGroup === g
                  ? isVocal
                    ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                  : "border-white/25 bg-[#081228]/85 text-white/75 hover:border-white hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          <div className="relative min-w-[200px] max-w-xs flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setWordIdx(0);
              }}
              placeholder={pick(`全局搜索 ${ALL_DAILY_VOCAB.length} 词（日文/假名/中英）`, `Search all ${ALL_DAILY_VOCAB.length} words...`)}
              className="w-full border border-white/25 bg-[#081228]/90 py-1.5 pl-8 pr-7 text-xs font-semibold text-white placeholder:text-white/45 focus:border-[#00d4ff] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setWordIdx(0);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-white/60 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-1">
            {(["ALL", "N5", "N4", "N3"] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => {
                  setLevelFilter(lv);
                  setWordIdx(0);
                }}
                className={`cursor-pointer border px-2 py-1 font-mono text-[11px] font-black ${
                  levelFilter === lv
                    ? "border-[#00d4ff] bg-[#00d4ff] text-[#050a18]"
                    : "border-white/20 bg-white/[0.05] text-white/70 hover:border-white/50"
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 16 大场景电影级封面画廊（紧凑 4 列网格） */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-2.5">
        {visiblePacks.map((p) => {
          const active = p.id === pack.id && !searchQuery.trim();
          const doneInPack = p.words.filter((w) => mastered[w.id]).length;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => selectPack(p.id)}
              className={`group relative h-20 cursor-pointer overflow-hidden border-2 text-left transition-all duration-200 sm:h-24 ${
                isMinimal
                  ? active
                    ? "rounded-xl border-[#ffe135] bg-[#081228]"
                    : "rounded-xl border-white/25 bg-[#060d1f] hover:border-white/60"
                  : isVocal
                  ? `keep-dark vocal-chamfer-sm ${
                      active
                        ? "vocal-glow-teal -translate-y-0.5 border-[#7ef9ff]"
                        : "border-[#39c5bb]/35 hover:-translate-y-0.5 hover:border-[#39c5bb]"
                    }`
                  : active
                  ? "keep-dark p5-shadow-sm -translate-y-1 border-[#ffe135]"
                  : "keep-dark border-white/25 hover:-translate-y-0.5 hover:border-white/75"
              }`}
            >
              {!isMinimal && (
                <>
                  <img
                    src={p.cover}
                    alt={isEn ? p.titleEn : p.titleZh}
                    draggable={false}
                    className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 ${
                      active ? "scale-105 opacity-75" : "opacity-50 group-hover:scale-105 group-hover:opacity-65"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050c1d]/95 via-[#050c1d]/55 to-[#050c1d]/25" />
                </>
              )}
              <div className="relative z-10 flex h-full flex-col justify-between p-2.5 sm:p-3">
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`px-1.5 py-0.5 font-mono text-[10px] font-black ${
                      active
                        ? isVocal
                          ? "bg-[#39c5bb] text-[#05141c]"
                          : "bg-[#ffe135] text-[#050a18]"
                        : "bg-[#060d1f]/80 text-white/80"
                    }`}
                  >
                    {p.no} · {p.levelRange}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-[#7ef9ff]">
                    {doneInPack}/{p.words.length}
                  </span>
                </div>
                <div>
                  <div className="truncate text-xs font-black text-white sm:text-sm">
                    {p.emoji} {isEn ? p.titleEn : p.titleZh}
                  </div>
                  <div className="mt-1 h-1 w-full overflow-hidden bg-white/15">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${Math.max(active ? 10 : 0, Math.round((doneInPack / p.words.length) * 100))}%`,
                        backgroundColor: isVocal ? "#39c5bb" : "#ffe135",
                      }}
                    />
                  </div>
                </div>
              </div>
            </button>
          );
        })}
          </div>
        </>
      )}

      {/* ==================== 模式 1：🎙️ 3 分钟沉浸带学流 ==================== */}
      {mode === "guided" ? (
        <VocabGuidedFlow
          key={pack.id}
          pack={pack}
          mastered={mastered}
          slow={slow}
          sound={sound}
          isVocal={isVocal}
          onMarkMastered={markMastered}
          onExit={() => setMode("study")}
        />
      ) : mode === "swipe" ? (
        /* ==================== 模式 2：🔥 刷一刷盲听切词流 ==================== */
        <VocabSwipeFlow
          key={pack.id}
          pack={pack}
          slow={slow}
          sound={sound}
          isVocal={isVocal}
          onMarkMastered={markMastered}
        />
      ) : mode === "survival" ? (
        /* ==================== 模式 4：🎬 3 分钟场景生存接龙 ==================== */
        <VocabSurvivalRoleplay
          key={pack.id}
          pack={pack}
          slow={slow}
          sound={sound}
          isVocal={isVocal}
          onMarkMastered={markMastered}
        />
      ) : mode === "study" ? (
        <div className="mt-6 grid gap-5 lg:grid-cols-[340px_1fr]">
          {/* 左栏：当前场景 12 词卡带列表 + 一键连播磨耳朵 */}
          <div
            className={`flex flex-col overflow-hidden border-2 p-3.5 backdrop-blur-xl ${
              isVocal
                ? "vocal-chamfer border-[#39c5bb]/60 bg-[#061822]/92"
                : "p5-shadow border-white/80 bg-[#060d1f]/95"
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-white/15 pb-2.5">
              <div className="min-w-0">
                <div className="font-mono text-[10px] font-black uppercase tracking-widest text-[#7dd3fc]">
                  {searchQuery.trim()
                    ? pick(`全局搜索结果 · ${displayedWords.length} 词`, `SEARCH RESULTS · ${displayedWords.length}`)
                    : `PACK ${pack.no} · ${displayedWords.length} ${pick("词", "WORDS")}`}
                </div>
                <div className="truncate text-sm font-black text-white">
                  {searchQuery.trim() ? `🔍 "${searchQuery}"` : `${pack.emoji} ${isEn ? pack.titleEn : pack.titleZh}`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => (autoPlaying ? stopAutoPlay() : startAutoPlay(wordIdx))}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-[11px] font-black transition-all ${
                  autoPlaying
                    ? "border-[#ff2e5b] bg-[#ff2e5b] text-white"
                    : isVocal
                    ? "vocal-chamfer-sm border-[#39c5bb] bg-[#39c5bb] text-[#05141c] hover:bg-white"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18] hover:bg-white"
                }`}
              >
                {autoPlaying ? <Square className="h-3 w-3 fill-current" /> : <Headphones className="h-3.5 w-3.5" />}
                <span>{autoPlaying ? pick("停止连播", "Stop") : pick("磨耳朵连播", "Auto-Play")}</span>
              </button>
            </div>

            <div className="grid max-h-[540px] grid-cols-1 gap-1.5 overflow-y-auto pr-1">
              {displayedWords.map((w, i) => {
                const isSel = i === wordIdx;
                const isDone = Boolean(mastered[w.id]);
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      stopAutoPlay();
                      setWordIdx(i);
                      playWordTrack(w, "word");
                    }}
                    className={`group flex cursor-pointer items-center gap-2.5 border p-2 text-left transition-all ${
                      isSel
                        ? isVocal
                          ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb]/22 text-white"
                          : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                        : "border-white/12 bg-white/[0.04] text-white hover:border-white/40 hover:bg-white/[0.09]"
                    }`}
                  >
                    <img
                      src={w.image}
                      alt={w.jp}
                      className="h-11 w-11 shrink-0 rounded-md border border-white/20 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="jp truncate text-sm font-black" lang="ja">
                          {w.jp}
                        </span>
                        <span
                          className={`font-mono text-[9px] font-black ${
                            isSel && !isVocal ? "text-[#050a18]/70" : "text-[#7dd3fc]"
                          }`}
                        >
                          {w.level}
                        </span>
                      </div>
                      <div
                        className={`truncate text-xs font-semibold ${
                          isSel && !isVocal ? "text-[#050a18]/80" : "text-white/65"
                        }`}
                      >
                        {isEn ? w.en : w.zh}
                      </div>
                    </div>
                    {isDone && (
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ok text-white">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 右栏：1 词 1 大图 + 旁白/汐/菲比 3 轨语音深度精讲卡 */}
          <div
            className={`relative overflow-hidden border-2 p-5 backdrop-blur-xl sm:p-6 ${
              isVocal
                ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
                : "p5-shadow-lg border-white bg-[#060d1f]/96"
            }`}
          >
            {isVocal && <div className="vocal-prism-bar pointer-events-none absolute inset-x-0 top-0 h-[3px]" />}

            {/* 顶部：高清动漫词图（1:1 词图与 16:9 场景图原生比例自适应） + 大字读音 + 声调核 + 掌握打卡 */}
            <div
              className={`grid items-start gap-5 ${
                curWord.image.startsWith("/art/words/") ? "sm:grid-cols-[208px_1fr]" : "sm:grid-cols-[260px_1fr]"
              }`}
            >
              <div
                className={`relative overflow-hidden border-2 border-white/60 bg-ink shadow-xl ${
                  curWord.image.startsWith("/art/words/") ? "aspect-square" : "aspect-[16/10]"
                }`}
              >
                <img
                  src={curWord.image}
                  alt={curWord.jp}
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent p-2.5">
                  <span className="rounded bg-[#060d1f]/85 px-2 py-0.5 font-mono text-[10px] font-black text-[#ffe135]">
                    {curWord.level} · {isEn ? curWord.posEn : curWord.posZh}
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <PitchBadge pitch={curWord.pitch} />
                      <span className="font-mono text-xs font-bold text-white/55">{curWord.romaji}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleMastered(curWord.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1 text-xs font-black transition-all ${
                        mastered[curWord.id]
                          ? "border-ok bg-ok text-white"
                          : "border-white/35 bg-white/10 text-white hover:border-[#ffe135] hover:text-[#ffe135]"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {mastered[curWord.id] ? pick("已掌握", "Mastered") : pick("标记已掌握", "Mark Mastered")}
                    </button>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <h2 className="jp text-3xl font-black tracking-tight text-white sm:text-4xl" lang="ja">
                      {curWord.jp}
                    </h2>
                    <button
                      type="button"
                      onClick={() => playWordTrack(curWord, "word")}
                      className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-black transition-all ${
                        activeVoice === "word"
                          ? "border-[#ffe135] bg-[#ffe135] text-[#050a18]"
                          : isVocal
                          ? "vocal-chamfer-sm border-[#39c5bb] bg-[#39c5bb]/20 text-[#7ef9ff] hover:bg-[#39c5bb] hover:text-[#05141c]"
                          : "border-[#00d4ff] bg-[#00d4ff]/18 text-[#7dd3fc] hover:bg-[#00d4ff] hover:text-[#050a18]"
                      }`}
                    >
                      <Volume2 className="h-4 w-4" />
                      <span>{pick("旁白 3.0 朗读", "Narrator 3.0")}</span>
                    </button>
                  </div>
                  <div className="jp mt-1 text-sm font-bold text-[#7dd3fc]" lang="ja">
                    {curWord.kana}
                  </div>
                  <div className={`mt-2 text-xl font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                    {isEn ? curWord.en : curWord.zh}
                  </div>
                </div>

                {/* 地道实用小贴士 */}
                <div className="border border-white/15 bg-white/[0.05] px-3.5 py-2.5 text-xs leading-relaxed text-white/85">
                  <span className="mr-1.5 font-black text-[#ffe135]">💡 {pick("地道贴士：", "Real-Japan Tip: ")}</span>
                  {isEn ? curWord.tipEn : curWord.tipZh}
                </div>
              </div>
            </div>

            {/* 下方：双声优真实语境对比（汐·口语动漫版 vs 菲比·礼貌实战版） */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {/* 汐 · 口语版 */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => playWordTrack(curWord, "shio")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    playWordTrack(curWord, "shio");
                  }
                }}
                className={`group cursor-pointer border-2 p-4 transition-all hover:-translate-y-0.5 ${
                  activeVoice === "shio"
                    ? "border-[#00d4ff] bg-[#00d4ff]/16 shadow-[0_0_24px_rgba(0,212,255,0.28)]"
                    : "border-[#00d4ff]/45 bg-[#091730]/90 hover:border-[#00d4ff]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {!isMinimal && (
                      <img
                        src="/art/chibi-welcome.webp"
                        alt="Shio"
                        className="h-8 w-8 rounded-full border-2 border-[#00d4ff] bg-white object-cover object-top"
                      />
                    )}
                    <div>
                      <div className="text-xs font-black text-[#7dd3fc]">
                        {isMinimal ? pick("例句 ① · 日常口语", "Example 1 · Casual") : pick("鲸鱼娘·汐 · 动漫口语版", "Shio · Casual Anime")}
                      </div>
                      <div className="font-mono text-[10px] text-white/55">
                        {isMinimal ? pick("3.0 拟真日语 · 口语轨", "3.0 Native · Casual Track") : "Seed-TTS 3.0 · Tuanzi"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakRoleLine("narrator", curWord.shioLine.jp, slow);
                      }}
                      className="cursor-pointer rounded border border-[#ffe135]/50 bg-[#ffe135]/15 px-2 py-1 text-[10px] font-black text-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]"
                    >
                      🎙️ {pick("旁白", "Narrator")}
                    </button>
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-[#00d4ff]/20 text-[#7dd3fc] group-hover:bg-[#00d4ff] group-hover:text-[#050a18]">
                      <Volume2 className="h-4 w-4" />
                    </span>
                  </div>
                </div>
                <p className="jp mt-3 text-base font-black leading-snug text-white" lang="ja">
                  <KaraokeSentence text={curWord.shioLine.jp} role="shio" />
                </p>
                <p className="jp mt-1 text-[11px] font-semibold text-[#7dd3fc]/85" lang="ja">
                  {curWord.shioLine.kana}
                </p>
                <p className="mt-1.5 text-xs font-bold text-white/80">
                  {isEn ? curWord.shioLine.en : curWord.shioLine.zh}
                </p>
              </div>

              {/* 菲比 · 礼貌实战版 */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => playWordTrack(curWord, "phoebe")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    playWordTrack(curWord, "phoebe");
                  }
                }}
                className={`group cursor-pointer border-2 p-4 transition-all hover:-translate-y-0.5 ${
                  activeVoice === "phoebe"
                    ? "border-[#ff3b9a] bg-[#ff3b9a]/16 shadow-[0_0_24px_rgba(255,59,154,0.28)]"
                    : "border-[#c084fc]/45 bg-[#121332]/90 hover:border-[#ff85c0]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {!isMinimal && (
                      <img
                        src="/art/galgame/phoebe-happy.webp"
                        alt="Phoebe"
                        className="h-8 w-8 rounded-full border-2 border-[#c084fc] bg-white object-cover object-top"
                      />
                    )}
                    <div>
                      <div className="text-xs font-black text-[#e9d5ff]">
                        {isMinimal ? pick("例句 ② · 礼貌敬语", "Example 2 · Polite") : pick("菲比 · 日本实景礼貌版", "Phoebe · Polite Real-Life")}
                      </div>
                      <div className="font-mono text-[10px] text-white/55">
                        {isMinimal ? pick("3.0 拟真日语 · 敬语轨", "3.0 Native · Polite Track") : "Seed-TTS 3.0 · Shirou"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakRoleLine("narrator", curWord.phoebeLine.jp, slow);
                      }}
                      className="cursor-pointer rounded border border-[#ffe135]/50 bg-[#ffe135]/15 px-2 py-1 text-[10px] font-black text-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]"
                    >
                      🎙️ {pick("旁白", "Narrator")}
                    </button>
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-[#c084fc]/20 text-[#e9d5ff] group-hover:bg-[#ff3b9a] group-hover:text-white">
                      <Volume2 className="h-4 w-4" />
                    </span>
                  </div>
                </div>
                <p className="jp mt-3 text-base font-black leading-snug text-white" lang="ja">
                  <KaraokeSentence text={curWord.phoebeLine.jp} role="phoebe" />
                </p>
                <p className="jp mt-1 text-[11px] font-semibold text-[#e9d5ff]/85" lang="ja">
                  {curWord.phoebeLine.kana}
                </p>
                <p className="mt-1.5 text-xs font-bold text-white/80">
                  {isEn ? curWord.phoebeLine.en : curWord.phoebeLine.zh}
                </p>
              </div>
            </div>

            {/* 底部切词 + 直接开启本包速测 */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    stopAutoPlay();
                    const list = displayedWords.length > 0 ? displayedWords : pack.words;
                    const prev = (wordIdx - 1 + list.length) % list.length;
                    setWordIdx(prev);
                    playWordTrack(list[prev], "word");
                  }}
                  className="cursor-pointer border border-white/30 bg-white/8 px-3.5 py-2 text-xs font-black text-white hover:border-white hover:bg-white/15"
                >
                  ← {pick("上一个", "Prev")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAutoPlay();
                    const list = displayedWords.length > 0 ? displayedWords : pack.words;
                    const next = (wordIdx + 1) % list.length;
                    setWordIdx(next);
                    playWordTrack(list[next], "word");
                  }}
                  className={`cursor-pointer border px-4 py-2 text-xs font-black transition-all ${
                    isVocal
                      ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c] hover:bg-white"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18] hover:bg-white"
                  }`}
                >
                  {pick("下一个词", "Next Word")} →
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startRushQuiz("pack")}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#ff2e5b] bg-[#ff2e5b]/20 px-3.5 py-2 text-xs font-black text-[#fda4af] hover:bg-[#ff2e5b] hover:text-white"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {pick("测验本场景 10 题", "Quiz This Pack")}
                </button>
                <button
                  type="button"
                  onClick={() => startRushQuiz("all")}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-white/30 bg-white/8 px-3.5 py-2 text-xs font-black text-white hover:border-[#00d4ff] hover:text-[#7dd3fc]"
                >
                  <Zap className="h-3.5 w-3.5" />
                  {pick(`${ALL_DAILY_VOCAB.length} 词全库大乱斗`, `All ${ALL_DAILY_VOCAB.length} Mix`)}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== 模式 B：「听音极速连斩」Audio Speed Rush ==================== */
        <div
          className={`mx-auto mt-6 max-w-3xl border-2 p-6 backdrop-blur-xl ${
            isVocal
              ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
              : "p5-shadow-lg border-white bg-[#060d1f]/96"
          }`}
        >
          {rushDone ? (
            <div className="py-6 text-center">
              <div className="mb-3 flex justify-center gap-4">
                <img src="/art/reactions/shio-combo.gif" alt="Shio" className="h-24 w-24 object-contain" />
                <img src="/art/reactions/phoebe-combo.gif" alt="Phoebe" className="h-24 w-24 object-contain" />
              </div>
              <h2 className="text-3xl font-black text-[#ffe135]">
                {pick(`连斩通关！答对 ${rushScore} / ${rushQs.length}`, `RUSH CLEAR! ${rushScore} / ${rushQs.length}`)}
              </h2>
              <p className="mt-2 text-sm text-white/75">
                {pick("答对的高频词已自动点亮为「已掌握」！", "Every word you nailed has been marked as Mastered!")}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => startRushQuiz("pack")}
                  className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#050a18] bg-[#ffe135] px-5 py-2.5 text-sm font-black text-[#050a18]"
                >
                  <RotateCcw className="h-4 w-4" /> {pick("再来一局", "Play Again")}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("study")}
                  className="cursor-pointer border border-white/40 bg-white/10 px-5 py-2.5 text-sm font-black text-white"
                >
                  {pick("返回场景刷词台", "Back to Study")}
                </button>
              </div>
            </div>
          ) : (
            rushQs[rushIdx] && (
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-black text-[#7dd3fc]">
                    SPEED RUSH · {rushIdx + 1} / {rushQs.length}
                  </span>
                  {rushCombo >= 2 && (
                    <span className="inline-flex items-center gap-1 bg-[#ffe135] px-2.5 py-0.5 font-mono text-xs font-black text-[#050a18]">
                      <Flame className="h-3.5 w-3.5 fill-current" /> {rushCombo} HIT!
                    </span>
                  )}
                </div>

                {/* 听音播控台（双层声波扩散涟漪 + 动态律动均衡柱） */}
                <div
                  key={`rush-stage-${rushIdx}`}
                  className={`animate-pop relative mt-4 flex flex-col items-center overflow-hidden border border-white/18 bg-gradient-to-b from-[#0b1b3d]/80 to-[#060d1f]/80 p-6 text-center ${
                    rushPicked !== null && rushPicked !== rushQs[rushIdx].word.id ? "animate-hit-shake" : ""
                  }`}
                >
                  {rushPicked !== null && rushPicked === rushQs[rushIdx].word.id && (
                    <div
                      aria-hidden
                      className="animate-slash-beam pointer-events-none absolute inset-y-0 left-0 z-20 w-44 bg-gradient-to-r from-transparent via-[#ffe135]/70 to-transparent"
                    />
                  )}
                  <div className="relative grid place-items-center">
                    <span
                      aria-hidden
                      className="animate-sonar-ring pointer-events-none absolute h-16 w-16 rounded-full border-2 border-[#00d4ff]"
                    />
                    <span
                      aria-hidden
                      style={{ animationDelay: "0.9s" }}
                      className="animate-sonar-ring pointer-events-none absolute h-16 w-16 rounded-full border-2 border-[#ffe135]"
                    />
                    <button
                      type="button"
                      onClick={() => speakRoleLine("narrator", rushQs[rushIdx].word.jp, slow)}
                      className="relative z-10 grid h-16 w-16 cursor-pointer place-items-center rounded-full border-2 border-[#7ef9ff] bg-[#00d4ff] text-[#050a18] shadow-[0_0_28px_rgba(0,212,255,0.65)] transition-transform hover:scale-110 active:scale-95"
                    >
                      <Volume2 className="h-8 w-8" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-sm font-black text-white">
                    <span className="inline-flex h-3.5 items-end gap-[2.5px]">
                      <span className="animate-voice-bar h-3 w-[2.5px] bg-[#00d4ff]" />
                      <span className="animate-voice-bar h-3 w-[2.5px] bg-[#ffe135]" style={{ animationDelay: "0.14s" }} />
                      <span className="animate-voice-bar h-3 w-[2.5px] bg-[#ff2e5b]" style={{ animationDelay: "0.28s" }} />
                    </span>
                    <span>{pick("听旁白读音，选出对应的场景词卡！", "Listen to the narrator and pick the matching word!")}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakRoleLine("narrator", rushQs[rushIdx].word.jp, true)}
                    className="mt-1.5 cursor-pointer text-xs font-bold text-white/60 hover:text-[#ffe135]"
                  >
                    🐢 {pick("0.72× 慢速重听", "Replay Slow (0.72×)")}
                  </button>
                </div>

                {/* 4 张带图选项 */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {rushQs[rushIdx].options.map((opt) => {
                    const isAns = opt.id === rushQs[rushIdx].word.id;
                    const isSel = opt.id === rushPicked;
                    const revealed = rushPicked !== null;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={revealed}
                        onClick={() => handleRushSelect(opt)}
                        className={`flex cursor-pointer items-center gap-3 border-2 p-3 text-left transition-all ${
                          revealed
                            ? isAns
                              ? "border-ok bg-ok/20"
                              : isSel
                              ? "border-bad bg-bad/20"
                              : "border-white/10 bg-white/[0.03] opacity-55"
                            : "border-white/25 bg-white/[0.05] hover:-translate-y-0.5 hover:border-[#ffe135]"
                        }`}
                      >
                        <img src={opt.image} alt={opt.jp} className="h-14 w-14 shrink-0 rounded-md object-cover" />
                        <div className="min-w-0 flex-1">
                          <div className="jp text-base font-black text-white" lang="ja">
                            {opt.jp}
                          </div>
                          <div className="truncate text-xs font-bold text-[#ffe135]">
                            {isEn ? opt.en : opt.zh}
                          </div>
                        </div>
                        {revealed && isAns && <CheckCircle2 className="h-5 w-5 shrink-0 text-ok" />}
                        {revealed && isSel && !isAns && <XCircle className="h-5 w-5 shrink-0 text-bad" />}
                      </button>
                    );
                  })}
                </div>

                {rushPicked !== null && (
                  <div className="animate-pop mt-4 space-y-3 border-t border-white/15 pt-4">
                    {/* 单词旁白独立复听 + 下一题 */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="jp text-lg font-black text-white" lang="ja">
                          {rushQs[rushIdx].word.jp}
                        </span>
                        <span className="jp text-xs font-bold text-[#7dd3fc]" lang="ja">
                          {rushQs[rushIdx].word.kana}
                        </span>
                        <span className="text-xs font-black text-[#ffe135]">
                          {isEn ? rushQs[rushIdx].word.en : rushQs[rushIdx].word.zh}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakRoleLine("narrator", rushQs[rushIdx].word.jp, slow)}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[#ffe135]/70 bg-[#ffe135]/15 px-2.5 py-1 text-[11px] font-black text-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          {pick("旁白读词", "Word Audio")}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={nextRush}
                        className="cursor-pointer border-2 border-[#050a18] bg-[#ffe135] px-5 py-2 text-sm font-black text-[#050a18]"
                      >
                        {rushIdx + 1 >= rushQs.length ? pick("查看成绩", "See Score") : pick("下一题 →", "Next →")}
                      </button>
                    </div>

                    {/* 两条旁白标准例句（点击均用旁白声音朗读 + 逐词卡拉 OK 高亮） */}
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div
                        onClick={() => speakRoleLine("narrator", rushQs[rushIdx].word.shioLine.jp, slow)}
                        className="cursor-pointer border border-[#00d4ff]/35 bg-[#091834]/85 p-3 transition-colors hover:border-[#00d4ff]"
                      >
                        <div className="flex items-center justify-between text-[11px] font-black text-[#7dd3fc]">
                          <span>🎙️ {pick("旁白例句 ① · 日常口语", "Narrator Ex.1 · Casual")}</span>
                          <Volume2 className="h-3.5 w-3.5" />
                        </div>
                        <div className="jp mt-1 text-sm font-black text-white" lang="ja">
                          <KaraokeSentence text={rushQs[rushIdx].word.shioLine.jp} role="narrator" />
                        </div>
                        <div className="mt-0.5 text-xs text-white/70">
                          {isEn ? rushQs[rushIdx].word.shioLine.en : rushQs[rushIdx].word.shioLine.zh}
                        </div>
                      </div>

                      <div
                        onClick={() => speakRoleLine("narrator", rushQs[rushIdx].word.phoebeLine.jp, slow)}
                        className="cursor-pointer border border-[#c084fc]/35 bg-[#121332]/85 p-3 transition-colors hover:border-[#c084fc]"
                      >
                        <div className="flex items-center justify-between text-[11px] font-black text-[#e9d5ff]">
                          <span>🎙️ {pick("旁白例句 ② · 礼貌实战", "Narrator Ex.2 · Polite")}</span>
                          <Volume2 className="h-3.5 w-3.5" />
                        </div>
                        <div className="jp mt-1 text-sm font-black text-white" lang="ja">
                          <KaraokeSentence text={rushQs[rushIdx].word.phoebeLine.jp} role="narrator" />
                        </div>
                        <div className="mt-0.5 text-xs text-white/70">
                          {isEn ? rushQs[rushIdx].word.phoebeLine.en : rushQs[rushIdx].word.phoebeLine.zh}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      )}
      </div>
    </>
  );
}

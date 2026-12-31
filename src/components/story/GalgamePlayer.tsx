"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { QuizReactionPop } from "@/components/QuizReactionPop";
import type { ReactionMood } from "@/data/reactionGifs";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  GraduationCap,
  Headphones,
  Heart,
  History,
  Lightbulb,
  MapPin,
  Play,
  RotateCcw,
  Shirt,
  Snail,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import {
  GAL_CHARACTERS,
  GAL_EPISODES,
  GAL_OUTFITS,
  getBondRank,
  getExprEmote,
  getGalEpisode,
  getOutfitForScene,
  getSceneMeta,
  highlightGifSrc,
  spriteSrc,
  type ExploreHotspot,
  type GalCharId,
  type GalChoiceOption,
  type GalNode,
  type GalWeather,
  type QuizOption,
  type StageChar,
  type VocabPin,
} from "@/data/galgameData";
import { getLiveScreenGlossary } from "@/data/galgameGlossary";
import { sfxComplete, sfxCorrect, sfxTap, sfxWrong, speakGalgame, speakGalgameVocab, stopJapanese } from "@/lib/audio";
import { useProgress } from "@/store/useProgress";
import { isMinimalTheme, useStory } from "@/store/useStory";
import TiltedCard from "@/components/TiltedCard";
import { StageAtmosphere } from "@/components/story/StageAtmosphere";
import { VocabContextDock } from "@/components/story/VocabContextDock";
import { StageCompanionDock } from "@/components/story/StageCompanionDock";
import { CenterStudyCardModal, type CenterStudyTarget } from "@/components/story/CenterStudyCardModal";
import { DeepStudyModal } from "@/components/story/DeepStudyModal";
import KaraokeSentence from "@/components/KaraokeSentence";

interface LogEntry {
  speakerName: string;
  char?: GalCharId | "narrator";
  jp?: string;
  kana?: string;
  zh: string;
}

export function GalgamePlayer({ episodeId }: { episodeId: string }) {
  const episode = getGalEpisode(episodeId);
  const sound = useProgress((s) => s.soundEnabled);
  const slow = useProgress((s) => s.slowSpeech);
  const toggleSlow = useProgress((s) => s.toggleSlowSpeech);

  const { affinity, showKana, showZh, savedVocab, addAffinity, completeEpisode, pinVocab, toggleKana, toggleZh, lobbyUiTheme } =
    useStory();
  const isMinimal = isMinimalTheme(lobbyUiTheme);

  const [idx, setIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const [hideUi, setHideUi] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [showDeep, setShowDeep] = useState(false);
  const [centerStudy, setCenterStudy] = useState<CenterStudyTarget | null>(null);
  const [mobileDockOpen, setMobileDockOpen] = useState(false);
  const [companionDrawerOpen, setCompanionDrawerOpen] = useState(false);
  const [blindMode, setBlindMode] = useState(false);
  const [blindLinePeek, setBlindLinePeek] = useState(false);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [toast, setToast] = useState<{ char: GalCharId; delta: number; key: number } | null>(null);
  const [galReaction, setGalReaction] = useState<{ mood: ReactionMood; seed: number } | null>(null);
  const [activeVocab, setActiveVocab] = useState<VocabPin | null>(null);

  useEffect(() => {
    if (!galReaction) return;
    const t = window.setTimeout(() => setGalReaction(null), 1900);
    return () => window.clearTimeout(t);
  }, [galReaction]);

  // 打字机逐字显示状态
  const [typedLen, setTypedLen] = useState(9999);

  // 盲听掀开字幕开关
  const [blindRevealed, setBlindRevealed] = useState(false);
  // choice 节点回复演出状态
  const [choiceReaction, setChoiceReaction] = useState<GalChoiceOption | null>(null);
  // build 节点拼句状态
  const [picked, setPicked] = useState<number[]>([]);
  const [buildResult, setBuildResult] = useState<"idle" | "wrong" | "done">("idle");
  // quiz 节点快问快答状态
  const [quizPicked, setQuizPicked] = useState<QuizOption | null>(null);
  const [quizDone, setQuizDone] = useState(false);
  // explore 场景探索状态
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [activeHotspot, setActiveHotspot] = useState<ExploreHotspot | null>(null);
  const [exploreRewarded, setExploreRewarded] = useState(false);

  // 舞台持续状态（背景 + 天气粒子 + 场景严格固定服装 + 左右双动态立绘）
  const stageState = useMemo(() => {
    if (!episode) {
      return {
        bg: "/art/galgame/bg/bg-seaside-station.webp",
        weather: "none" as GalWeather,
        outfit: "default" as const,
        left: null as StageChar | null,
        right: null as StageChar | null,
      };
    }
    let bg = episode.cover;
    let weather: GalWeather = "sunbeam";
    let left: StageChar | null = null;
    let right: StageChar | null = null;

    for (let i = 0; i <= Math.min(idx, episode.nodes.length - 1); i++) {
      const n = episode.nodes[i];
      if ("bg" in n && n.bg) bg = n.bg;
      if ("weather" in n && n.weather) weather = n.weather;
      if (n.type === "compare") {
        left = { char: "shio", expr: n.shio.expr };
        right = { char: "phoebe", expr: n.phoebe.expr };
      } else {
        if ("left" in n && n.left !== undefined) left = n.left;
        if ("right" in n && n.right !== undefined) right = n.right;
      }
    }

    // 服装完全由当前场景严格决定，不可错穿！
    const outfit = getOutfitForScene(bg, episode.featuredOutfit);

    // 互动反馈演出时即时切换对应角色动作差分
    const cur = episode.nodes[idx];
    if (choiceReaction) {
      const r = choiceReaction.reaction;
      if (r.speaker === "shio") left = { char: "shio", expr: r.expr };
      else right = { char: "phoebe", expr: r.expr };
    }
    if (cur?.type === "build" && buildResult === "done") {
      const r = cur.reaction;
      if (r.speaker === "shio") left = { char: "shio", expr: r.expr };
      else right = { char: "phoebe", expr: r.expr };
    }
    if (cur?.type === "quiz" && quizDone) {
      const r = cur.reaction;
      if (r.speaker === "shio") left = { char: "shio", expr: r.expr };
      else right = { char: "phoebe", expr: r.expr };
    }
    if (cur?.type === "explore" && activeHotspot) {
      if (activeHotspot.speaker === "shio") {
        left = { char: "shio", expr: activeHotspot.expr };
      } else {
        right = { char: "phoebe", expr: activeHotspot.expr };
      }
    }

    return { bg, weather, outfit, left, right };
  }, [episode, idx, choiceReaction, buildResult, quizDone, activeHotspot]);

  const node: GalNode | undefined = episode?.nodes[idx];

  // 左下角 React Bits Carousel 词汇精讲（严格 1-to-1 实时同步当前中间画面内容）
  const glossaryEntries = useMemo(
    () =>
      getLiveScreenGlossary({
        node,
        activeHotspot,
        choiceReaction,
        quizDone,
        buildDone: buildResult === "done",
      }),
    [node, activeHotspot, choiceReaction, quizDone, buildResult]
  );

  // 特定高光场景触发高帧率（25fps · 30帧 · loop:1）一次性动作 GIF；平时一律使用高清静态立绘绝不抽搐！
  const highlightAction = useMemo(() => {
    const out: Partial<Record<GalCharId, { url: string; key: string }>> = {};
    if (!node) return out;
    const outfit = stageState.outfit;

    // 1. 选项反馈演出
    if (node.type === "choice" && choiceReaction) {
      const r = choiceReaction.reaction;
      const reason = choiceReaction.quality === "retry" ? "shock" : "celebrate";
      const url = highlightGifSrc(r.speaker, r.expr, outfit, reason);
      if (url) out[r.speaker] = { url, key: `${node.id}-choice-${choiceReaction.id}` };
      return out;
    }

    // 2. 拼句成功 / 语法小考满分喝彩演出
    if ((node.type === "build" && buildResult === "done") || (node.type === "quiz" && quizDone)) {
      const r = node.reaction;
      const url = highlightGifSrc(r.speaker, r.expr, outfit, "celebrate");
      if (url) out[r.speaker] = { url, key: `${node.id}-win` };
      return out;
    }

    // 3. 特定剧情高光节点（换装亮相 / 初登场打招呼 / 惊慌冲刺）
    if (node.type === "line") {
      if (node.outfitNotice || node.styleBadge === "换装时刻") {
        if (stageState.left) {
          const u = highlightGifSrc(stageState.left.char, stageState.left.expr, outfit, "outfit");
          if (u) out[stageState.left.char] = { url: u, key: `${node.id}-outfit-l` };
        }
        if (stageState.right) {
          const u = highlightGifSrc(stageState.right.char, stageState.right.expr, outfit, "outfit");
          if (u) out[stageState.right.char] = { url: u, key: `${node.id}-outfit-r` };
        }
        return out;
      }
      if ((node.speaker === "shio" || node.speaker === "phoebe") && idx <= 2) {
        const actor = node.speaker === "shio" ? stageState.left : stageState.right;
        if (actor) {
          const u = highlightGifSrc(actor.char, actor.expr, outfit, "debut");
          if (u) out[actor.char] = { url: u, key: `${node.id}-debut` };
        }
      }
    }

    return out;
  }, [node, idx, stageState.outfit, stageState.left, stageState.right, choiceReaction, buildResult, quizDone]);

  // 当前行逐字打字主文本
  const activeTypeText = useMemo(() => {
    if (!node || node.type !== "line") return "";
    return node.jp || node.zh;
  }, [node]);

  const isTyping = node?.type === "line" && typedLen < activeTypeText.length;

  useEffect(() => {
    if (!node || node.type !== "line") {
      setTypedLen(9999);
      return;
    }
    setTypedLen(0);
    const total = (node.jp || node.zh).length;
    const timer = window.setInterval(() => {
      setTypedLen((prev) => {
        if (prev + 2 >= total) {
          window.clearInterval(timer);
          return total;
        }
        return prev + 2;
      });
    }, 24);
    return () => window.clearInterval(timer);
  }, [node]);

  const buildOrder = useMemo(() => {
    if (!node || node.type !== "build") return [];
    const arr = node.tokens.map((_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (i * 7 + node.id.charCodeAt(node.id.length - 1)) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.every((v, i) => v === i) && arr.length > 1) {
      [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
    }
    return arr;
  }, [node]);

  const autoTimerRef = useRef<number | null>(null);
  const loggedIds = useRef<Set<string>>(new Set());

  const pushLog = useCallback((key: string, entry: LogEntry) => {
    if (loggedIds.current.has(key)) return;
    loggedIds.current.add(key);
    setLog((prev) => [...prev, entry]);
  }, []);

  const triggerAffinityToast = useCallback(
    (char: GalCharId, delta: number) => {
      addAffinity(char, delta);
      setToast({ char, delta, key: Date.now() });
      window.setTimeout(() => setToast((cur) => (cur && Date.now() - cur.key >= 1900 ? null : cur)), 2000);
    },
    [addAffinity]
  );

  const advance = useCallback(() => {
    if (!episode) return;
    stopJapanese();
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    setActiveVocab(null);
    setBlindRevealed(false);
    setBlindLinePeek(false);
    setChoiceReaction(null);
    setPicked([]);
    setBuildResult("idle");
    setQuizPicked(null);
    setQuizDone(false);
    setDiscoveredIds([]);
    setActiveHotspot(null);
    setExploreRewarded(false);

    if (idx + 1 >= episode.nodes.length) {
      setFinished(true);
      completeEpisode(episode.id, episode.rewardCg.id);
      sfxComplete(sound);
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
      return;
    }
    setIdx((i) => i + 1);
  }, [episode, idx, completeEpisode, sound]);

  const handleLineClick = useCallback(() => {
    if (
      blindMode &&
      !blindLinePeek &&
      node?.type === "line" &&
      (node.speaker === "shio" || node.speaker === "phoebe") &&
      node.jp
    ) {
      setBlindLinePeek(true);
      setTypedLen(activeTypeText.length);
      return;
    }
    if (isTyping) {
      setTypedLen(activeTypeText.length);
      return;
    }
    advance();
  }, [blindMode, blindLinePeek, node, isTyping, activeTypeText.length, advance]);

  useEffect(() => {
    if (!node || finished) return;
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }

    if (node.type === "line") {
      const spkName =
        node.speaker === "shio"
          ? GAL_CHARACTERS.shio.name
          : node.speaker === "phoebe"
          ? GAL_CHARACTERS.phoebe.name
          : node.speaker === "player"
          ? "你（第一视角）"
          : "海街旁白";
      pushLog(node.id, {
        speakerName: spkName,
        char:
          node.speaker === "shio" || node.speaker === "phoebe" || node.speaker === "narrator"
            ? node.speaker
            : undefined,
        jp: node.jp,
        kana: node.kana,
        zh: node.zh,
      });

      if ((node.speaker === "shio" || node.speaker === "phoebe") && node.kana) {
        speakGalgame(node.speaker, node.kana, slow, () => {
          if (autoPlay) {
            autoTimerRef.current = window.setTimeout(advance, 950);
          }
        });
      } else if (autoPlay) {
        autoTimerRef.current = window.setTimeout(advance, 2500);
      }
    } else if (node.type === "choice" && node.blindListen) {
      const bl = node.blindListen;
      const t = window.setTimeout(() => speakGalgame(bl.speaker, bl.kana, slow), 250);
      return () => window.clearTimeout(t);
    } else if (node.type === "compare") {
      const t = window.setTimeout(() => speakGalgame("shio", node.shio.kana, slow), 250);
      return () => window.clearTimeout(t);
    }
  }, [node, finished, slow, autoPlay, advance, pushLog]);

  useEffect(() => {
    return () => {
      stopJapanese();
      if (autoTimerRef.current !== null) window.clearTimeout(autoTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showLog || showDeep) {
        if (e.key === "Escape") {
          setShowLog(false);
          setShowDeep(false);
        }
        return;
      }
      if (hideUi) {
        if (e.key === "Escape" || e.key === " ") {
          e.preventDefault();
          setHideUi(false);
        }
        return;
      }
      if (finished || !node) return;
      if (e.key === " " || e.key === "Enter") {
        if (node.type === "line") {
          e.preventDefault();
          handleLineClick();
        } else if (node.type === "compare") {
          e.preventDefault();
          advance();
        } else if (node.type === "choice" && choiceReaction && choiceReaction.quality !== "retry") {
          e.preventDefault();
          advance();
        } else if (node.type === "build" && buildResult === "done") {
          e.preventDefault();
          advance();
        } else if (node.type === "quiz" && quizDone) {
          e.preventDefault();
          advance();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showLog, showDeep, hideUi, finished, node, choiceReaction, buildResult, quizDone, advance, handleLineClick]);

  if (!episode) {
    return (
      <div className="study-page study-page--story-player flex min-h-dvh flex-col items-center justify-center bg-paper p-6 text-center">
        <p className="text-lg font-bold text-ink">找不到这一话剧情</p>
        <Link href="/story" className="btn btn-primary mt-4 px-6">
          返回海街剧场大厅
        </Link>
      </div>
    );
  }

  /* ------------------------------ 通关结算画面（3D TiltedCard 纪念 CG + 动态立绘） ------------------------------ */
  if (finished) {
    const nextEp = GAL_EPISODES.find((e) => e.no === episode.no + 1);
    const shioRank = getBondRank(affinity.shio);
    const phoebeRank = getBondRank(affinity.phoebe);
    const clearOutfit = getOutfitForScene(episode.rewardCg.image, episode.featuredOutfit);

    return (
      <div className="study-page study-page--story-complete relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-ink px-4 py-10 text-center text-white">
        <img src={episode.rewardCg.image} alt="" className="study-story-complete-art absolute inset-0 h-full w-full scale-105 object-cover opacity-30 blur-md" />
        <div className="study-story-complete-overlay absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/82 to-ink/95" />
        <StageAtmosphere weather="stars" />

        <div className="relative z-10 flex w-full max-w-xl flex-col items-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sun px-3.5 py-1 text-xs font-black text-ink shadow-md">
            <Sparkles className="h-3.5 w-3.5" /> 第 {episode.no} 话通关 · 解锁专属纪念 CG
          </span>

          <TiltedCard
            imageSrc={episode.rewardCg.image}
            altText={episode.rewardCg.title}
            captionText={`✨ ${episode.rewardCg.title}`}
            rotateAmplitude={isMinimal ? 2 : 11}
            scaleOnHover={1.03}
            className="study-story-complete-tilt mt-5 h-[250px] w-full sm:h-[290px]"
            innerClassName="overflow-hidden rounded-[28px] border-[5px] border-white bg-ink shadow-[0_24px_60px_-10px_rgba(0,0,0,0.65)]"
            overlayContent={
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-transparent" />
                <div className="absolute inset-x-5 bottom-4 text-left text-white">
                  <div className="text-[11px] font-bold text-sun">
                    MEMORIAL CG · {episode.level} · {GAL_OUTFITS[clearOutfit].name}
                  </div>
                  <h1 className="mt-0.5 text-xl font-black sm:text-2xl">{episode.rewardCg.title}</h1>
                  <p className="mt-0.5 text-xs text-white/85">{episode.rewardCg.caption}</p>
                </div>
              </>
            }
          />

          <div className="mt-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl bg-white/12 p-3.5 ring-1 ring-white/20 backdrop-blur-md">
              <img src={highlightGifSrc("shio", "happy", clearOutfit, "celebrate") ?? spriteSrc("shio", "happy", clearOutfit)} alt="汐" className="h-18 w-18 object-contain" />
              <div className="min-w-0 flex-1 text-left">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-white/85">鲸鱼娘 · 汐</span>
                  <span className="rounded-full bg-brand/80 px-2 py-0.5 text-[10px] font-black text-white">
                    Lv.{shioRank.level} {shioRank.title}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1 text-lg font-black text-[#60a5fa]">
                  <Heart className="h-4 w-4 fill-current" /> {affinity.shio}
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div className="h-full rounded-full bg-[#60a5fa]" style={{ width: `${shioRank.pct}%` }} />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white/12 p-3.5 ring-1 ring-white/20 backdrop-blur-md">
              <img src={highlightGifSrc("phoebe", "happy", clearOutfit, "celebrate") ?? spriteSrc("phoebe", "happy", clearOutfit)} alt="菲比" className="h-18 w-18 object-contain" />
              <div className="min-w-0 flex-1 text-left">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-white/85">菲比</span>
                  <span className="rounded-full bg-[#7c3aed]/80 px-2 py-0.5 text-[10px] font-black text-white">
                    Lv.{phoebeRank.level} {phoebeRank.title}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-1 text-lg font-black text-[#c084fc]">
                  <Heart className="h-4 w-4 fill-current" /> {affinity.phoebe}
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div className="h-full rounded-full bg-[#c084fc]" style={{ width: `${phoebeRank.pct}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* 本话核心知识点复盘 */}
          <div className="mt-5 w-full rounded-2xl bg-white/10 p-4 text-left ring-1 ring-white/20 backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-xs font-black text-sun">
              <GraduationCap className="h-4 w-4" /> 本话掌握核心表达（点击即听 3.0 离线原声）
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {episode.skills.map((sk) => (
                <span key={sk} className="jp rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white" lang="ja">
                  ✓ {sk}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row">
            {nextEp && (
              <Link href={`/story/${nextEp.id}`} className="btn btn-primary h-13 flex-1 text-base">
                下一话：{nextEp.title} <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link
              href="/story"
              className="btn h-13 bg-white/15 px-6 text-sm font-extrabold text-white ring-1 ring-white/30 hover:bg-white/25"
            >
              返回剧场大厅
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeSpeaker: GalCharId | null =
    choiceReaction
      ? choiceReaction.reaction.speaker
      : node?.type === "build" && buildResult === "done"
      ? node.reaction.speaker
      : node?.type === "quiz" && quizDone
      ? node.reaction.speaker
      : node?.type === "explore" && activeHotspot
      ? activeHotspot.speaker
      : node?.type === "line" && (node.speaker === "shio" || node.speaker === "phoebe")
      ? node.speaker
      : node?.type === "choice" && node.blindListen
      ? node.blindListen.speaker
      : null;

  const handlePickOption = (opt: GalChoiceOption) => {
    setChoiceReaction(opt);
    if (opt.quality === "retry") {
      sfxWrong(sound);
      setGalReaction({ mood: "wrong", seed: idx + Date.now() });
    } else {
      sfxCorrect(sound);
      setGalReaction({ mood: opt.quality === "best" ? "combo" : "correct", seed: idx + Date.now() });
      if (opt.affinity) triggerAffinityToast(opt.affinity.char, opt.affinity.delta);
      pushLog(`${node!.id}-player`, {
        speakerName: "你（第一视角）",
        jp: opt.jp,
        kana: opt.kana,
        zh: opt.zh,
      });
      pushLog(`${node!.id}-react`, {
        speakerName: GAL_CHARACTERS[opt.reaction.speaker].name,
        char: opt.reaction.speaker,
        jp: opt.reaction.jp,
        kana: opt.reaction.kana,
        zh: opt.reaction.zh,
      });
    }
    speakGalgame(opt.reaction.speaker, opt.reaction.kana, slow);
  };

  const handleCheckBuild = () => {
    if (!node || node.type !== "build") return;
    const built = picked.map((i) => node.tokens[i].t).join("");
    const expected = node.tokens.map((t) => t.t).join("");
    if (built === expected) {
      setBuildResult("done");
      sfxCorrect(sound);
      setGalReaction({ mood: "combo", seed: idx + Date.now() });
      triggerAffinityToast(node.affinity.char, node.affinity.delta);
      pushLog(`${node.id}-player`, {
        speakerName: "你（第一视角）",
        jp: node.targetJp,
        kana: node.targetKana,
        zh: node.targetZh,
      });
      pushLog(`${node.id}-react`, {
        speakerName: GAL_CHARACTERS[node.reaction.speaker].name,
        char: node.reaction.speaker,
        jp: node.reaction.jp,
        kana: node.reaction.kana,
        zh: node.reaction.zh,
      });
      speakGalgame(node.reaction.speaker, node.reaction.kana, slow);
    } else {
      setBuildResult("wrong");
      sfxWrong(sound);
      setGalReaction({ mood: "wrong", seed: idx + Date.now() });
      window.setTimeout(() => setBuildResult("idle"), 700);
    }
  };

  const handlePickQuiz = (opt: QuizOption) => {
    if (!node || node.type !== "quiz" || quizDone) return;
    setQuizPicked(opt);
    if (opt.correct) {
      setQuizDone(true);
      sfxCorrect(sound);
      setGalReaction({ mood: "correct", seed: idx + Date.now() });
      triggerAffinityToast(node.affinity.char, node.affinity.delta);
      pushLog(`${node.id}-quiz`, {
        speakerName: GAL_CHARACTERS[node.reaction.speaker].name,
        char: node.reaction.speaker,
        jp: node.reaction.jp,
        kana: node.reaction.kana,
        zh: node.reaction.zh,
      });
      speakGalgame(node.reaction.speaker, node.reaction.kana, slow);
    } else {
      sfxWrong(sound);
      setGalReaction({ mood: "wrong", seed: idx + Date.now() });
    }
  };

  const handleClickHotspot = (hs: ExploreHotspot) => {
    if (!node || node.type !== "explore") return;
    sfxTap(sound);
    setActiveHotspot(hs);
    speakGalgame(hs.speaker, hs.lineKana, slow);
    pushLog(`${node.id}-${hs.id}`, {
      speakerName: `${GAL_CHARACTERS[hs.speaker].name} · 场景导览`,
      char: hs.speaker,
      jp: hs.lineJp,
      kana: hs.lineKana,
      zh: hs.lineZh,
    });
    if (!discoveredIds.includes(hs.id)) {
      const next = [...discoveredIds, hs.id];
      setDiscoveredIds(next);
      if (next.length >= node.hotspots.length && !exploreRewarded) {
        setExploreRewarded(true);
        sfxCorrect(sound);
        triggerAffinityToast(node.affinity.char, node.affinity.delta);
      }
    }
  };

  const progressPct = Math.round(((idx + 1) / episode.nodes.length) * 100);
  const sceneOutfit = stageState.outfit;
  const sceneOutfitMeta = GAL_OUTFITS[sceneOutfit];

  return (
    <div
      onClick={() => hideUi && setHideUi(false)}
      className="workspace-story-player study-page study-page--story-player relative flex h-dvh w-full select-none flex-col overflow-hidden bg-ink"
    >
      {/* 顶部极细章节进度条 */}
      {!hideUi && (
        <div className="fixed inset-x-0 top-0 z-40 h-1 bg-white/15">
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${progressPct}%`, backgroundColor: episode.accent }}
          />
        </div>
      )}

      {/* 16:9 电影级动画背景 CG */}
      <img
        key={stageState.bg}
        src={stageState.bg}
        alt=""
        draggable={false}
        className="study-story-player-art pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
      />
      <div className="study-story-player-overlay pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/45 via-transparent to-ink/82" />

      {/* 场景动态环境氛围特效 */}
      <StageAtmosphere weather={stageState.weather} />

      {/* 好感度飘字通知 */}
      {toast && (
        <div key={toast.key} className="animate-pop pointer-events-none fixed left-1/2 top-20 z-50 -translate-x-1/2">
          <div
            className="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-black text-white shadow-xl ring-2 ring-white/70"
            style={{ backgroundColor: GAL_CHARACTERS[toast.char].accent }}
          >
            <Heart className="h-4 w-4 fill-white" />
            <span>
              {GAL_CHARACTERS[toast.char].name} 好感度 +{toast.delta}
            </span>
          </div>
        </div>
      )}

      {/* 剧情答题 / 拼句 / 选择即时 25fps 透明 GIF 反馈浮窗 */}
      {galReaction && (
        <div className="pointer-events-none fixed right-5 top-18 z-50 sm:right-8 sm:top-20">
          <QuizReactionPop mood={galReaction.mood} seed={galReaction.seed} combo={3} compact />
        </div>
      )}

      {/* 顶栏 HUD（自适应流式顶栏，shrink-0 保持清晰不重叠） */}
      {!hideUi && (
        <header className="workspace-story-player-header relative z-30 flex shrink-0 flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-5 sm:pt-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/story"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink/65 px-3.5 text-xs font-bold text-white ring-1 ring-white/25 backdrop-blur-md transition-colors hover:bg-ink/85"
            >
              <ArrowLeft className="h-4 w-4" /> 大厅
            </Link>
            <div className="hidden items-center gap-2 rounded-full bg-ink/65 px-3.5 py-1.5 text-xs font-bold text-white ring-1 ring-white/20 backdrop-blur-md md:flex">
              <span className="rounded bg-sun px-1.5 py-0.5 text-[10px] font-black text-ink">{episode.level}</span>
              <h1 className="text-xs font-bold">
                第 {episode.no} 话 · {episode.title}
              </h1>
              <span className="text-white/65">
                ({idx + 1}/{episode.nodes.length})
              </span>
            </div>
            <div className="hidden items-center gap-1 rounded-full bg-ink/55 px-2.5 py-1 text-[11px] font-bold text-white/85 ring-1 ring-white/20 backdrop-blur-md xl:inline-flex">
              <Shirt className="h-3 w-3 text-[#7dd3fc]" />
              <span>
                {sceneOutfitMeta.emoji} {sceneOutfitMeta.shortName}
              </span>
            </div>
          </div>

          {/* 右侧：双女主实时好感 + Galgame 工具栏 */}
          <div className="workspace-story-player-tools no-scrollbar flex min-w-0 w-full flex-nowrap items-center gap-1 md:gap-1.5 overflow-x-auto md:w-auto md:flex-wrap md:overflow-visible">
            <div className="flex h-8 w-[52px] shrink-0 items-center justify-between gap-0 rounded-full bg-ink/65 px-1 text-[9px] font-black text-white ring-1 ring-white/20 backdrop-blur-md md:h-auto md:w-auto md:gap-2 md:px-3 md:py-1.5 md:text-xs">
              <span className="inline-flex items-center gap-0.5 text-[#7dd3fc] md:gap-1">
                <Heart className="hidden h-3.5 w-3.5 fill-current md:block" /> 汐 {affinity.shio}
              </span>
              <span className="hidden text-white/30 md:inline">|</span>
              <span className="inline-flex items-center gap-0.5 text-[#d8b4fe] md:gap-1">
                <Heart className="hidden h-3.5 w-3.5 fill-current md:block" /> 菲比 {affinity.phoebe}
              </span>
            </div>

            <button
              type="button"
              onClick={toggleKana}
              className={`h-8 cursor-pointer rounded-full px-2.5 text-[11px] font-extrabold backdrop-blur-md transition-colors ${
                showKana ? "bg-white text-ink" : "bg-ink/65 text-white/80 ring-1 ring-white/25"
              }`}
            >
              假名
            </button>
            <button
              type="button"
              onClick={toggleZh}
              className={`h-8 cursor-pointer rounded-full px-2.5 text-[11px] font-extrabold backdrop-blur-md transition-colors ${
                showZh ? "bg-white text-ink" : "bg-ink/65 text-white/80 ring-1 ring-white/25"
              }`}
            >
              中文
            </button>
            <button
              type="button"
              onClick={toggleSlow}
              aria-label="慢速朗读"
              title="0.68× 慢速语音"
              className={`grid h-8 w-8 cursor-pointer place-items-center rounded-full backdrop-blur-md ${
                slow ? "bg-sun text-ink" : "bg-ink/65 text-white/85 ring-1 ring-white/25"
              }`}
            >
              <Snail className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              aria-label="自动推进对话"
              title="自动推进对话"
              className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-extrabold backdrop-blur-md ${
                autoPlay ? "bg-ok text-white" : "bg-ink/65 text-white/85 ring-1 ring-white/25"
              }`}
            >
              <Play className="h-3 w-3 fill-current" /> Auto
            </button>
            <button
              type="button"
              onClick={() => setShowLog(true)}
              aria-label="剧情回看"
              title="剧情回看"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-ink/65 text-white/85 ring-1 ring-white/25 backdrop-blur-md hover:bg-ink/85"
            >
              <History className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setHideUi(true);
              }}
              aria-label="隐藏界面赏图"
              title="隐藏界面赏图"
              className="hidden h-8 w-8 cursor-pointer place-items-center rounded-full bg-ink/65 text-white/85 ring-1 ring-white/25 backdrop-blur-md hover:bg-ink/85 sm:grid"
            >
              <EyeOff className="h-4 w-4" />
            </button>
          </div>
        </header>
      )}

      {/* 场景自动换装提示气泡（绝对定位浮于顶栏下方，绝不挤压下推舞台与立绘） */}
      {!hideUi && node?.type === "line" && node.outfitNotice && (
        <div className="animate-pop pointer-events-none absolute inset-x-0 top-14 z-30 flex justify-center px-3 sm:top-16">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-ink/82 px-4 py-1.5 text-xs font-black text-sun shadow-xl backdrop-blur-md">
            <Shirt className="h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
            <span>{node.outfitNotice}</span>
          </div>
        </div>
      )}

      {/* 上方两侧 Visual Novel 场景铭牌 & 实时语法雷达（优雅充实上方留白，绝不压挡人物与居中卡片） */}
      {!hideUi && node && (() => {
        const sceneMeta = getSceneMeta(stageState.bg);
        const liveGrammar = node.type === "line" ? node.grammar : undefined;
        const focusTitle = liveGrammar
          ? liveGrammar.pattern
          : node.type === "compare"
          ? "双女主语体对比"
          : node.type === "explore"
          ? `实景探索 (${discoveredIds.length}/${node.hotspots.length})`
          : node.type === "choice"
          ? node.badge
          : node.type === "quiz"
          ? node.badge
          : node.type === "build"
          ? node.badge
          : episode.skills[Math.min(idx, episode.skills.length - 1)] ?? episode.subtitle;
        const focusDesc = liveGrammar
          ? `${liveGrammar.meaning} · ${liveGrammar.tip}`
          : node.type === "compare"
          ? "点选左右卡片，细听汐（口语）与菲比（礼貌体）的语气差异"
          : node.type === "explore"
          ? "点击画面闪烁光点，解锁实景高频词与地道原声"
          : node.type === "choice"
          ? "根据当下语境挑选最自然得体的日语回答"
          : node.type === "quiz" || node.type === "build"
          ? node.prompt
          : `核心目标：${episode.skills.slice(0, 2).join(" / ")}`;

        return (
          <>
            {/* 左上角：日系 Visual Novel 实景地标与时间气候铭牌 */}
            <div className="pointer-events-none absolute left-3 top-14 z-20 hidden max-w-[260px] xl:block">
              <div className="rounded-2xl border border-white/22 bg-ink/68 px-3 py-2 text-white shadow-lg backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#7dd3fc]">
                  <MapPin className="h-3 w-3 shrink-0 text-sun" />
                  <span className="truncate">{sceneMeta.time}</span>
                  <span className="text-white/35">·</span>
                  <span className="truncate text-white/85">{sceneMeta.atmosphere}</span>
                </div>
                <div className="jp mt-0.5 truncate text-xs font-black tracking-wide text-white" lang="ja">
                  {sceneMeta.jp}
                </div>
              </div>
            </div>

            {/* 右上角（宽屏 >=1280px）：本幕学习焦点 / 语法雷达卡 */}
            <div className="pointer-events-auto absolute right-3 top-14 z-20 hidden w-[262px] xl:block">
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  if (liveGrammar) setShowDeep(true);
                }}
                className={`rounded-2xl border border-white/22 bg-ink/68 px-3 py-2 text-white shadow-lg backdrop-blur-md transition-colors ${
                  liveGrammar ? "cursor-pointer hover:border-sun/60 hover:bg-ink/82" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-black text-sun">
                    <Lightbulb className="h-3 w-3 shrink-0" />
                    {liveGrammar ? "本幕语法雷达（点看精讲）" : "本幕学习焦点"}
                  </span>
                  {blindMode && (
                    <span className="rounded-full bg-sun px-1.5 py-0.5 text-[9px] font-black text-ink">盲听中</span>
                  )}
                </div>
                <div className="jp mt-0.5 truncate text-xs font-black text-white" lang="ja">
                  {focusTitle}
                </div>
                <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-white/75">{focusDesc}</p>
              </div>
            </div>

            {/* 中等分屏 (768px~1279px)：紧凑左上地标胶囊 + 右上海街手账开关 */}
            <div className="pointer-events-none absolute inset-x-3 top-14 z-20 hidden items-center justify-between gap-2 md:flex xl:hidden">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/22 bg-ink/70 px-3 py-1 text-[11px] font-bold text-white shadow backdrop-blur-md">
                <MapPin className="h-3 w-3 text-sun" />
                <span className="jp font-black" lang="ja">
                  {sceneMeta.jp}
                </span>
                <span className="text-white/45">·</span>
                <span className="text-[#7dd3fc]">{sceneMeta.atmosphere}</span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCompanionDrawerOpen((v) => !v);
                }}
                className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/28 bg-ink/78 px-3 py-1 text-[11px] font-black text-sun shadow-lg backdrop-blur-md hover:bg-ink/90"
              >
                <Heart className="h-3 w-3 fill-current" />
                <span>{companionDrawerOpen ? "收起海街手账" : "海街手账 · 羁绊/词库"}</span>
              </button>
            </div>

            {/* 中等分屏点击展开的右侧「海街手账」悬浮面板 */}
            {companionDrawerOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="animate-pop absolute right-3 top-24 z-40 hidden w-[328px] md:block xl:hidden"
              >
                <StageCompanionDock
                  episode={episode}
                  stepIdx={idx}
                  sceneOutfit={sceneOutfit}
                  affinity={affinity}
                  slow={slow}
                  blindMode={blindMode}
                  savedVocab={savedVocab}
                  onToggleBlindMode={() => {
                    setBlindMode((v) => !v);
                    setBlindLinePeek(false);
                  }}
                  onPin={pinVocab}
                  onOpenStudyCard={(target) => {
                    setCenterStudy(target);
                    setCompanionDrawerOpen(false);
                  }}
                />
              </div>
            )}
          </>
        );
      })()}

      {/* 场景互动探索热点层（提高层级并避开右下角伴学手账，1280×800 零遮挡） */}
      {!hideUi && node?.type === "explore" && (
        <div className="pointer-events-none absolute inset-0 z-[35]">
          {node.hotspots.map((hs) => {
            const found = discoveredIds.includes(hs.id);
            const active = activeHotspot?.id === hs.id;
            const safeTop = hs.x > 66 && hs.y > 50 ? Math.min(hs.y, 46) : hs.y;
            return (
              <button
                key={hs.id}
                type="button"
                onClick={() => handleClickHotspot(hs)}
                style={{ left: `${hs.x}%`, top: `${safeTop}%` }}
                className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-110 ${
                  active ? "z-30 scale-110" : "z-20"
                }`}
              >
                <span
                  className="relative flex items-center gap-1.5 rounded-full border-2 border-white px-3 py-1.5 text-xs font-black shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors sm:text-sm"
                  style={{
                    backgroundColor: found
                      ? "rgba(16,185,129,0.92)"
                      : active
                      ? "rgba(37,99,235,0.95)"
                      : "rgba(15,27,61,0.82)",
                    color: "#ffffff",
                  }}
                >
                  {!found && <span className="absolute -inset-1 -z-10 animate-ping rounded-full bg-sun/60" />}
                  {found ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <Compass className="h-3.5 w-3.5 text-sun" />}
                  <span>{hs.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 中央主舞台（flex-1 min-h-0 自动充满剩余视口高度，随任意屏幕比例丝滑自适应！） */}
      <div className="pointer-events-none relative z-20 min-h-0 w-full flex-1">
        {/* Q 版双立绘：贴合中央舞台底边站立，高度按视口 dvh 比例自适应且跨幕恒定不变 */}
        <div className="pointer-events-none absolute inset-x-0 bottom-1 z-[15] flex items-end justify-center gap-4 px-4 sm:gap-16">
          {stageState.left && (
            <AnimatedStageActor
              actor={stageState.left}
              outfit={sceneOutfit}
              oneShot={highlightAction[stageState.left.char]}
              isSpeaking={!activeSpeaker || activeSpeaker === stageState.left.char}
              showEmote={activeSpeaker === stageState.left.char}
            />
          )}

          {stageState.right && (
            <AnimatedStageActor
              actor={stageState.right}
              outfit={sceneOutfit}
              oneShot={highlightAction[stageState.right.char]}
              isSpeaking={!activeSpeaker || activeSpeaker === stageState.right.char}
              showEmote={activeSpeaker === stageState.right.char}
            />
          )}
        </div>

        {/* 互动浮层专属区：自适应停靠在立绘上方空间（绝不压挡角色，严禁内部滚动条） */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[clamp(152px,26dvh,252px)] top-1 z-20 flex flex-col items-center justify-center px-4">
          <div className="flex w-full max-w-2xl flex-col items-center py-0.5">
        {/* Explore 探索发现悬浮卡片 */}
        {!hideUi && node?.type === "explore" && activeHotspot && (
          <div className="animate-pop pointer-events-auto relative z-30 mx-auto w-full rounded-[24px] border-2 border-white/90 bg-white/95 p-4 shadow-2xl backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-black text-white"
                  style={{ backgroundColor: GAL_CHARACTERS[activeHotspot.speaker].accent }}
                >
                  {GAL_CHARACTERS[activeHotspot.speaker].name} · 发现实景词！
                </span>
                <span className="jp text-lg font-black text-ink" lang="ja">
                  {activeHotspot.jp}
                </span>
                <span className="jp text-xs font-bold text-ink-3" lang="ja">
                  ({activeHotspot.kana})
                </span>
                <span className="text-sm font-black text-brand">{activeHotspot.zh}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => speakGalgame(activeHotspot.speaker, activeHotspot.lineKana, slow)}
                  aria-label="播放词卡发音"
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-brand-50 text-brand hover:bg-brand hover:text-white"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    pinVocab({ jp: activeHotspot.jp, kana: activeHotspot.kana, zh: activeHotspot.zh, note: activeHotspot.note })
                  }
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-paper px-3 text-xs font-extrabold text-ink hover:bg-brand-50 hover:text-brand"
                >
                  {savedVocab.some((v) => v.jp === activeHotspot.jp) ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5 text-ok" /> 已收藏
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="h-3.5 w-3.5" /> 收藏词汇
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveHotspot(null)}
                  aria-label="关闭词卡"
                  className="grid h-7 w-7 cursor-pointer place-items-center rounded-full text-ink-3 hover:bg-paper hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="jp mt-2 text-base font-bold text-ink" lang="ja">
              <KaraokeSentence
                text={activeHotspot.lineJp}
                altMatchText={activeHotspot.lineKana}
                role={activeHotspot.speaker}
                tone="light"
              />
            </p>
            {showZh && <p className="mt-0.5 text-xs font-medium text-ink-2">{activeHotspot.lineZh}</p>}
            <p className="mt-2 rounded-xl bg-paper px-3 py-1.5 text-[11px] font-semibold text-ink-2">
              💡 {activeHotspot.note}
            </p>
          </div>
        )}

        {/* Compare 双语体对照浮层 */}
        {!hideUi && node?.type === "compare" && (
          <div className="animate-pop pointer-events-auto relative z-30 mx-auto w-full max-w-2xl rounded-[22px] border-2 border-white/85 bg-white/95 p-3 shadow-2xl backdrop-blur-md sm:p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-extrabold text-brand">
                  ✨ 双女主语体对比
                </span>
                <h2 className="text-sm font-black text-ink sm:text-base">{node.title}</h2>
              </div>
              <span className="rounded-full bg-paper px-2.5 py-0.5 text-[11px] font-bold text-ink-2">意思：{node.meaning}</span>
            </div>

            <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => speakGalgame("shio", node.shio.kana, slow)}
                className="group flex cursor-pointer items-start gap-2.5 rounded-2xl border-2 border-brand-100 bg-brand-50/70 p-2.5 text-left transition-all hover:border-brand hover:bg-brand-50"
              >
                <img
                  src={spriteSrc("shio", node.shio.expr, sceneOutfit)}
                  alt="汐"
                  className="h-11 w-11 shrink-0 object-contain"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-black text-white">
                      汐 · {node.shio.tag}
                    </span>
                    <Volume2 className="h-3.5 w-3.5 text-brand transition-transform group-hover:scale-110" />
                  </div>
                  <div className="jp mt-1 text-sm font-black leading-snug text-ink sm:text-[15px]" lang="ja">
                    <KaraokeSentence text={node.shio.jp} altMatchText={node.shio.kana} role="shio" tone="light" />
                  </div>
                  {showKana && (
                    <div className="jp mt-0.5 text-[10px] leading-snug text-ink-3" lang="ja">
                      {node.shio.kana}
                    </div>
                  )}
                </div>
              </button>

              <button
                type="button"
                onClick={() => speakGalgame("phoebe", node.phoebe.kana, slow)}
                className="group flex cursor-pointer items-start gap-2.5 rounded-2xl border-2 border-[#e9d5ff] bg-[#f5f3ff]/90 p-2.5 text-left transition-all hover:border-[#7c3aed] hover:bg-[#f5f3ff]"
              >
                <img
                  src={spriteSrc("phoebe", node.phoebe.expr, sceneOutfit)}
                  alt="菲比"
                  className="h-11 w-11 shrink-0 object-contain"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="rounded-full bg-[#7c3aed] px-2 py-0.5 text-[10px] font-black text-white">
                      菲比 · {node.phoebe.tag}
                    </span>
                    <Volume2 className="h-3.5 w-3.5 text-[#7c3aed] transition-transform group-hover:scale-110" />
                  </div>
                  <div className="jp mt-1 text-sm font-black leading-snug text-ink sm:text-[15px]" lang="ja">
                    <KaraokeSentence text={node.phoebe.jp} altMatchText={node.phoebe.kana} role="phoebe" tone="light" />
                  </div>
                  {showKana && (
                    <div className="jp mt-0.5 text-[10px] leading-snug text-ink-3" lang="ja">
                      {node.phoebe.kana}
                    </div>
                  )}
                </div>
              </button>
            </div>

            <div className="mt-2 flex flex-col gap-2 rounded-xl bg-paper px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] leading-snug text-ink-2">💡 {node.takeaway}</p>
              <button type="button" onClick={advance} className="btn btn-primary h-8 shrink-0 px-4 text-xs">
                听懂了，继续剧情 <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Quiz 语法/助词贴身小考浮层 */}
        {!hideUi && node?.type === "quiz" && !quizDone && (
          <div className="animate-pop pointer-events-auto relative z-30 mx-auto w-full max-w-2xl rounded-[22px] border-2 border-white/85 bg-white/95 p-3 shadow-2xl backdrop-blur-md sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#f5f3ff] px-2.5 py-0.5 text-[11px] font-black text-[#7c3aed]">
                🎯 {node.badge}
              </span>
              <span className="text-xs font-bold text-ink-3">语境语法实战</span>
            </div>

            <div className="mt-2 rounded-2xl bg-paper p-3 text-center">
              <div className="jp text-base font-black text-ink sm:text-lg" lang="ja">
                {node.sentenceBefore}
                <span className="mx-1.5 inline-block rounded-xl border-2 border-dashed border-brand bg-brand-50 px-2.5 py-0.5 text-brand">
                  ？
                </span>
                {node.sentenceAfter}
              </div>
              <div className="mt-1 text-xs font-bold text-ink-2">{node.sentenceZh}</div>
              <div className="mt-1.5 inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-ink-3 shadow-xs">
                💡 提示：{node.hint}
              </div>
            </div>

            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {node.options.map((opt) => {
                const isWrongPicked = quizPicked?.id === opt.id && !opt.correct;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handlePickQuiz(opt)}
                    className={`cursor-pointer rounded-2xl border-2 p-2.5 text-center transition-all hover:-translate-y-0.5 ${
                      isWrongPicked
                        ? "animate-shake border-bad bg-bad-50 text-bad"
                        : "border-line bg-white hover:border-brand hover:bg-brand-50/40"
                    }`}
                  >
                    <div className="jp text-sm font-black text-ink sm:text-base" lang="ja">
                      {opt.text}
                    </div>
                    {opt.reading && <div className="mt-0.5 text-[11px] font-semibold text-ink-3">{opt.reading}</div>}
                  </button>
                );
              })}
            </div>

            {quizPicked && !quizPicked.correct && (
              <div className="mt-2.5 rounded-xl bg-bad-50 px-3.5 py-2 text-xs font-bold text-bad">
                ❌ {quizPicked.feedback}
              </div>
            )}
          </div>
        )}

        {/* Choice 浮层 */}
        {!hideUi && node?.type === "choice" && (!choiceReaction || choiceReaction.quality === "retry") && (
          <div className="animate-pop pointer-events-auto relative z-30 mx-auto mb-3 w-full max-w-2xl space-y-2.5">
            {node.blindListen && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/40 bg-ink/82 px-4 py-3 text-white shadow-xl backdrop-blur-md">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => speakGalgame(node.blindListen!.speaker, node.blindListen!.kana, slow)}
                    className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full bg-brand text-white shadow-md hover:bg-brand-dark"
                  >
                    <Headphones className="h-5 w-5" />
                  </button>
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold text-sun">
                      🎧 生肉盲听 · {GAL_CHARACTERS[node.blindListen.speaker].name} 刚才说了什么？
                    </div>
                    {blindRevealed ? (
                      <div className="mt-0.5">
                        <span className="jp text-sm font-black text-white" lang="ja">
                          {node.blindListen.jp}
                        </span>
                        {showZh && <span className="ml-2 text-xs text-white/75">{node.blindListen.zh}</span>}
                      </div>
                    ) : (
                      <div className="text-xs text-white/80">先不看字幕听原声，再从下方选出你的回复！</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakGalgame(node.blindListen!.speaker, node.blindListen!.kana, true)}
                    className="cursor-pointer rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white/25"
                  >
                    🐢 慢速
                  </button>
                  <button
                    type="button"
                    onClick={() => setBlindRevealed((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white/25"
                  >
                    <Eye className="h-3 w-3" /> {blindRevealed ? "隐藏字幕" : "掀开字幕"}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {node.options.map((opt, i) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePickOption(opt)}
                  className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl border-2 border-white/85 bg-white/94 px-4 py-3 text-left shadow-xl backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-brand hover:bg-white"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-brand-50 text-xs font-black text-brand group-hover:bg-brand group-hover:text-white">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="jp text-base font-black text-ink sm:text-[17px]" lang="ja">
                      {opt.jp}
                    </div>
                    {showKana && (
                      <div className="jp text-[11px] text-ink-3" lang="ja">
                        {opt.kana}
                      </div>
                    )}
                    {showZh && <div className="mt-0.5 text-xs font-semibold text-ink-2">{opt.zh}</div>}
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Build 开口造句浮层 */}
        {!hideUi && node?.type === "build" && buildResult !== "done" && (
          <div className="animate-pop pointer-events-auto relative z-30 mx-auto mb-3 w-full max-w-2xl rounded-[24px] border-2 border-white/85 bg-white/95 p-4 shadow-2xl backdrop-blur-md sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="rounded-full bg-sun-50 px-2.5 py-0.5 text-[11px] font-extrabold text-[#996800]">
                  ✨ {node.badge}
                </span>
                <div className="mt-1 text-base font-black text-ink">「{node.targetZh}」</div>
              </div>
              {picked.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPicked([])}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-paper px-3 py-1 text-xs font-bold text-ink-2 hover:text-brand"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> 清空
                </button>
              )}
            </div>

            <div
              className={`mt-3 flex min-h-[68px] flex-wrap items-center gap-2 rounded-2xl border-2 p-3 transition-colors ${
                buildResult === "wrong"
                  ? "animate-shake border-bad bg-bad-50"
                  : "border-dashed border-brand/40 bg-paper/75"
              }`}
            >
              {picked.length === 0 ? (
                <span className="mx-auto text-xs font-semibold text-ink-3">按日语语序依次点选下方词块，把这句话说出来！</span>
              ) : (
                picked.map((ti, pi) => (
                  <button
                    key={`${ti}-${pi}`}
                    type="button"
                    onClick={() => setPicked(picked.filter((_, j) => j !== pi))}
                    className="option px-3 py-1.5"
                  >
                    <span className="jp block text-base font-black text-ink" lang="ja">
                      {node.tokens[ti].t}
                    </span>
                    <span className="block text-[10px] text-ink-3">{node.tokens[ti].zh}</span>
                  </button>
                ))
              )}
            </div>

            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {buildOrder.map((ti) => {
                const used = picked.includes(ti);
                const tk = node.tokens[ti];
                return (
                  <button
                    key={ti}
                    type="button"
                    disabled={used}
                    onClick={() => {
                      sfxTap(sound);
                      speakGalgameVocab(tk.t, slow);
                      setPicked([...picked, ti]);
                    }}
                    className={`option px-3.5 py-2 ${used ? "pointer-events-none opacity-20" : ""}`}
                  >
                    <span className="jp block text-base font-black text-ink" lang="ja">
                      {tk.t}
                    </span>
                    <span className="block text-[10px] text-ink-3">{tk.zh}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                disabled={picked.length !== node.tokens.length}
                onClick={handleCheckBuild}
                className="btn btn-primary h-11 px-6 text-sm"
              >
                大声说出来！
              </button>
            </div>
          </div>
        )}

          </div>
        </div>
      </div>

      {/* 底部对称工作室 HUD：md(768~1279px 含分屏) 两栏 [316px 详细左精讲 | 右主框]；xl(>=1280px 宽屏) 三栏严格对称 [332px 详细左精讲 | 居中主框 | 332px 海街伴学手账] */}
      {!hideUi && node && (
        <div className="workspace-story-player-footer relative z-30 w-full shrink-0 px-3 pb-2.5 pt-1 sm:px-3.5 sm:pb-3">
          {/* 仅手机端 (< md 768px) 显示左下角浮起抽屉开关 */}
          <div className="workspace-story-mobile-dock mb-2 md:hidden">
            {mobileDockOpen ? (
              <div className="space-y-1">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setMobileDockOpen(false)}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full bg-ink/85 px-2.5 text-[11px] font-bold text-white ring-1 ring-white/25"
                  >
                    <X className="h-3 w-3" /> 收起精讲
                  </button>
                </div>
                <VocabContextDock
                  entries={glossaryEntries}
                  slow={slow}
                  savedVocab={savedVocab}
                  onPin={pinVocab}
                  onOpenDeep={() => setShowDeep(true)}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setMobileDockOpen(true)}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-ink/80 px-3 text-xs font-black text-sun shadow-lg backdrop-blur-md"
              >
                <BookOpen className="h-3.5 w-3.5" /> 词句精讲 ({glossaryEntries.length})
              </button>
            )}
          </div>

          <div className="mx-auto w-full max-w-[1780px] md:grid md:grid-cols-[316px_minmax(0,1fr)] md:items-end md:gap-3 xl:grid-cols-[332px_minmax(0,1fr)_332px] xl:gap-3.5 2xl:grid-cols-[360px_minmax(0,1fr)_360px] 2xl:gap-4">
            {/* 左下角：大尺寸详细 React Bits 3D 拖拽精讲轮播（xl 下绝对贴底向上生长，0 向下溢出、绝不压挡居中立绘） */}
            <div className="hidden md:block xl:relative xl:h-[222px]">
              <div className="xl:absolute xl:inset-x-0 xl:bottom-0">
                <VocabContextDock
                  entries={glossaryEntries}
                  slow={slow}
                  savedVocab={savedVocab}
                  onPin={pinVocab}
                  onOpenDeep={() => setShowDeep(true)}
                />
              </div>
            </div>

            {/* 中栏：几何居中主对话框 */}
            <div className="mx-auto w-full max-w-3xl space-y-2">
              {activeVocab && (
                <div className="animate-pop flex items-center justify-between gap-3 rounded-2xl border-2 border-white bg-white/95 px-4 py-2 shadow-xl backdrop-blur-md">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="jp text-base font-black text-ink sm:text-lg" lang="ja">
                        {activeVocab.jp}
                      </span>
                      <span className="jp text-xs font-bold text-ink-3" lang="ja">
                        {activeVocab.kana}
                      </span>
                      <span className="text-sm font-black text-brand">{activeVocab.zh}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakGalgameVocab(activeVocab.kana, slow)}
                      aria-label="播放词汇发音"
                      className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-brand-50 text-brand hover:bg-brand hover:text-white"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => pinVocab(activeVocab)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-paper px-3 text-xs font-extrabold text-ink hover:bg-brand-50 hover:text-brand"
                    >
                      {savedVocab.some((v) => v.jp === activeVocab.jp) ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5 text-ok" /> 已收藏
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3.5 w-3.5" /> 记到生词本
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveVocab(null)}
                      aria-label="关闭词汇卡"
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-full text-ink-3 hover:text-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              <DialogueFooter
                node={node}
                typedLen={typedLen}
                isTyping={isTyping}
                choiceReaction={choiceReaction}
                buildResult={buildResult}
                quizDone={quizDone}
                discoveredCount={discoveredIds.length}
                showKana={showKana}
                showZh={showZh}
                slow={slow}
                blindHidden={
                  blindMode &&
                  !blindLinePeek &&
                  ((node.type === "line" &&
                    (node.speaker === "shio" || node.speaker === "phoebe") &&
                    Boolean(node.jp)) ||
                    (node.type === "choice" && Boolean(choiceReaction?.reaction?.jp)))
                }
                onLineClick={handleLineClick}
                onAdvance={advance}
                onOpenDeep={() => setShowDeep(true)}
                onPickVocab={(v) => {
                  setActiveVocab(v);
                  speakGalgameVocab(v.kana, slow);
                }}
              />
            </div>

            {/* 右下角（宽屏 >=1280px）：「海街伴学手账」（绝对贴底向上生长，0 向下溢出） */}
            <div className="hidden xl:relative xl:block xl:h-[222px]">
              <div className="xl:absolute xl:inset-x-0 xl:bottom-0">
                <StageCompanionDock
                  episode={episode}
                  stepIdx={idx}
                  sceneOutfit={sceneOutfit}
                  affinity={affinity}
                  slow={slow}
                  blindMode={blindMode}
                  savedVocab={savedVocab}
                  onToggleBlindMode={() => {
                    setBlindMode((v) => !v);
                    setBlindLinePeek(false);
                  }}
                  onPin={pinVocab}
                  onOpenStudyCard={(target) => setCenterStudy(target)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 纯享赏图模式：右下角半透明恢复提示胶囊（点击或按 Esc 立刻恢复 UI） */}
      {hideUi && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setHideUi(false);
          }}
          className="fixed bottom-5 right-5 z-50 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-[#060d1f]/75 px-3.5 py-1.5 text-xs font-bold text-white/90 shadow-lg backdrop-blur-md transition hover:border-white hover:bg-[#060d1f]"
        >
          <Eye className="h-3.5 w-3.5 text-sun" />
          <span>恢复界面（或按 Esc）</span>
        </button>
      )}

      {/* 右侧词库 / 语体点击后在正中央弹出的详细学习卡片 */}
      <CenterStudyCardModal
        target={centerStudy}
        sceneOutfit={sceneOutfit}
        savedVocab={savedVocab}
        onPin={pinVocab}
        onSelectVocabEntry={(entry) =>
          setCenterStudy({
            kind: "vocab",
            entry,
            vocabPin: { jp: entry.jp, kana: entry.kana, zh: entry.zh, note: entry.usage },
          })
        }
        onClose={() => setCenterStudy(null)}
      />

      {/* 深度精讲与举一反三演练弹窗 */}
      <DeepStudyModal
        open={showDeep}
        onClose={() => setShowDeep(false)}
        sentence={
          node?.type === "line" && node.jp
            ? {
                speaker: node.speaker === "shio" || node.speaker === "phoebe" ? node.speaker : undefined,
                jp: node.jp,
                kana: node.kana,
                zh: node.zh,
              }
            : node?.type === "choice" && choiceReaction
            ? {
                speaker: choiceReaction.reaction.speaker,
                jp: choiceReaction.reaction.jp,
                kana: choiceReaction.reaction.kana,
                zh: choiceReaction.reaction.zh,
              }
            : node?.type === "build"
            ? { jp: node.targetJp, kana: node.targetKana, zh: node.targetZh }
            : undefined
        }
        entries={glossaryEntries}
        slow={slow}
        savedVocab={savedVocab}
        onPin={pinVocab}
      />

      {/* 剧情回看 Log 弹窗 */}
      {showLog && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowLog(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-pop flex max-h-[82dvh] w-full max-w-xl flex-col overflow-hidden rounded-[26px] border-4 border-white bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <div className="flex items-center gap-2 font-black text-ink">
                <History className="h-4 w-4 text-brand" /> 剧情回看（点任意台词重听）
              </div>
              <button
                type="button"
                onClick={() => setShowLog(false)}
                aria-label="关闭剧情回看"
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-paper text-ink-3 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5 overflow-y-auto p-4">
              {log.map((item, i) => (
                <div
                  key={i}
                  onClick={() => {
                    if ((item.char === "shio" || item.char === "phoebe") && item.kana) {
                      speakGalgame(item.char, item.kana, slow);
                    } else if (item.kana) {
                      speakGalgameVocab(item.kana, slow);
                    }
                  }}
                  className="flex cursor-pointer items-start gap-3 rounded-2xl bg-paper/80 p-3 transition-colors hover:bg-brand-50/50"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-brand">{item.speakerName}</div>
                    {item.jp && (
                      <div className="jp mt-0.5 text-sm font-bold text-ink" lang="ja">
                        {item.jp}
                      </div>
                    )}
                    <div className="mt-0.5 text-xs text-ink-3">{item.zh}</div>
                  </div>
                  {item.kana && <Volume2 className="mt-1 h-4 w-4 shrink-0 text-brand" />}
                </div>
              ))}
              {log.length === 0 && <p className="py-8 text-center text-xs text-ink-3">还没有对话记录哦</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** 舞台角色组件：全场景保持统一饱满比例（绝不忽大忽小），平时高清静态立绘，高光单次播放 25fps GIF */
function AnimatedStageActor({
  actor,
  outfit,
  oneShot,
  isSpeaking,
  showEmote,
}: {
  actor: StageChar;
  outfit: ReturnType<typeof getOutfitForScene>;
  oneShot?: { url: string; key: string };
  isSpeaking: boolean;
  showEmote: boolean;
}) {
  const emote = showEmote ? getExprEmote(actor.expr) : null;
  const imgSrc = oneShot ? `${oneShot.url}?t=${encodeURIComponent(oneShot.key)}` : spriteSrc(actor.char, actor.expr, outfit);

  return (
    <div
      className={`relative transition-all duration-300 ${
        isSpeaking
          ? "scale-[1.02] drop-shadow-[0_14px_24px_rgba(15,27,61,0.45)]"
          : "scale-100 brightness-[0.86]"
      }`}
    >
      {emote && (
        <span
          key={`${actor.char}-${actor.expr}`}
          className={`animate-pop absolute -right-1 top-2 z-10 grid h-8 w-8 place-items-center rounded-full border-2 border-white text-sm font-black shadow-lg sm:right-1 sm:top-3 sm:h-9 sm:w-9 ${emote.bg}`}
        >
          {emote.icon}
        </span>
      )}
      <img
        key={oneShot ? oneShot.key : `${actor.char}-${outfit}-${actor.expr}`}
        src={imgSrc}
        alt={GAL_CHARACTERS[actor.char].name}
        draggable={false}
        className="h-[clamp(140px,24dvh,238px)] w-auto object-contain"
      />
    </div>
  );
}

function DialogueFooter({
  node,
  typedLen,
  isTyping,
  choiceReaction,
  buildResult,
  quizDone,
  discoveredCount,
  showKana,
  showZh,
  slow,
  blindHidden,
  onLineClick,
  onAdvance,
  onOpenDeep,
  onPickVocab,
}: {
  node: GalNode;
  typedLen: number;
  isTyping: boolean;
  choiceReaction: GalChoiceOption | null;
  buildResult: "idle" | "wrong" | "done";
  quizDone: boolean;
  discoveredCount: number;
  showKana: boolean;
  showZh: boolean;
  slow: boolean;
  blindHidden: boolean;
  onLineClick: () => void;
  onAdvance: () => void;
  onOpenDeep: () => void;
  onPickVocab: (v: VocabPin) => void;
}) {
  if (node.type === "choice" && choiceReaction) {
    const r = choiceReaction.reaction;
    const ch = GAL_CHARACTERS[r.speaker];
    const canContinue = choiceReaction.quality !== "retry";
    return (
      <div
        onClick={canContinue ? onAdvance : undefined}
        className={`relative rounded-[26px] border-2 border-white/80 bg-ink/84 p-5 text-white shadow-2xl backdrop-blur-xl ${
          canContinue ? "cursor-pointer" : ""
        }`}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-full px-3 py-0.5 text-xs font-black text-white" style={{ backgroundColor: ch.accent }}>
              {ch.name}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                choiceReaction.quality === "retry"
                  ? "bg-bad/80 text-white"
                  : choiceReaction.quality === "best"
                  ? "bg-ok text-white"
                  : "bg-sun text-ink"
              }`}
            >
              {choiceReaction.quality === "retry" ? "再试一次哦" : choiceReaction.quality === "best" ? "最地道回答 ★" : "不错哦"}
            </span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              speakGalgame(r.speaker, r.kana, slow);
            }}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>

        <p className="jp text-lg font-black leading-relaxed text-white sm:text-xl" lang="ja">
          <KaraokeSentence text={r.jp} altMatchText={r.kana} role={r.speaker} />
        </p>
        {showKana && (
          <p className="jp mt-0.5 text-xs text-white/65" lang="ja">
            {r.kana}
          </p>
        )}
        {showZh && <p className="mt-1 text-sm font-medium text-white/90">{r.zh}</p>}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-2.5">
          <span className="text-xs text-sun">💡 {r.tip}</span>
          {canContinue && (
            <span className="inline-flex animate-pulse items-center gap-1 rounded-full bg-white px-3.5 py-1 text-xs font-black text-ink">
              继续剧情 <ChevronRight className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </div>
    );
  }

  if ((node.type === "build" && buildResult === "done") || (node.type === "quiz" && quizDone)) {
    const r = node.reaction;
    const ch = GAL_CHARACTERS[r.speaker];
    return (
      <div
        onClick={onAdvance}
        className="relative cursor-pointer rounded-[26px] border-2 border-white/80 bg-ink/84 p-5 text-white shadow-2xl backdrop-blur-xl"
      >
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-full px-3 py-0.5 text-xs font-black text-white" style={{ backgroundColor: ch.accent }}>
              {ch.name}
            </span>
            <span className="rounded-full bg-ok px-2.5 py-0.5 text-[11px] font-black text-white">
              {node.type === "quiz" ? "语境小考满分 ★" : "开口造句成功 ★"}
            </span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              speakGalgame(r.speaker, r.kana, slow);
            }}
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>
        <p className="jp text-lg font-black leading-relaxed text-white sm:text-xl" lang="ja">
          <KaraokeSentence text={r.jp} altMatchText={r.kana} role={r.speaker} />
        </p>
        {showKana && (
          <p className="jp mt-0.5 text-xs text-white/65" lang="ja">
            {r.kana}
          </p>
        )}
        {showZh && <p className="mt-1 text-sm text-white/90">{r.zh}</p>}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-2.5">
          <span className="text-xs text-sun">💡 {r.tip}</span>
          <span className="inline-flex animate-pulse items-center gap-1 rounded-full bg-white px-3.5 py-1 text-xs font-black text-ink">
            继续剧情 <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    );
  }

  if (node.type === "explore") {
    const total = node.hotspots.length;
    const allDone = discoveredCount >= total;
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border-2 border-white/60 bg-ink/82 px-5 py-3.5 text-white shadow-xl backdrop-blur-xl">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-sun px-2.5 py-0.5 text-[11px] font-black text-ink">{node.badge}</span>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-[#7dd3fc]">
              已探索 {discoveredCount} / {total}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-white/90 sm:text-sm">{node.prompt}</p>
        </div>
        <button
          type="button"
          onClick={onAdvance}
          className={`btn h-10 shrink-0 px-5 text-xs sm:text-sm ${
            allDone ? "btn-primary" : "bg-white/15 text-white ring-1 ring-white/30 hover:bg-white/25"
          }`}
        >
          {allDone ? "全部探索完毕，继续剧情" : "跳过探索继续"} <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  if (node.type === "choice" || node.type === "build" || node.type === "quiz") {
    return (
      <div className="rounded-[24px] border border-white/30 bg-ink/78 px-5 py-3.5 text-white shadow-xl backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-sun px-2.5 py-0.5 text-[11px] font-black text-ink">{node.badge}</span>
          <span className="text-sm font-bold text-white/95">{node.prompt}</span>
        </div>
      </div>
    );
  }

  if (node.type === "compare") {
    return (
      <div className="rounded-[24px] border border-white/30 bg-ink/78 px-5 py-3 text-center text-xs font-bold text-white/85 backdrop-blur-xl">
        👆 点击上方左右两张卡片对比「汐（动漫口语）」与「菲比（礼貌体）」的情感原声，左下角可左右滑看当前词句精讲
      </div>
    );
  }

  const isChar = node.speaker === "shio" || node.speaker === "phoebe";
  const ch = isChar ? GAL_CHARACTERS[node.speaker as GalCharId] : null;
  const shownJp = node.jp ? node.jp.slice(0, typedLen) : "";
  const shownNarr = !node.jp ? node.zh.slice(0, typedLen) : "";

  return (
    <div
      onClick={onLineClick}
      className="relative flex min-h-[168px] cursor-pointer flex-col justify-between gap-2 rounded-[22px] border-2 border-white/75 bg-ink/86 px-4 py-3.5 text-white shadow-2xl backdrop-blur-xl transition-colors hover:bg-ink/90 md:min-h-[214px] sm:px-5 sm:py-4"
    >
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-3.5 py-0.5 text-xs font-black text-white shadow-sm"
            style={{ backgroundColor: ch ? ch.accent : "#475569" }}
          >
            {ch ? ch.name : node.speaker === "player" ? "你（第一视角）" : "海街旁白"}
          </span>
          {node.styleBadge && (
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-sun ring-1 ring-white/20">
              {node.styleBadge}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {isChar && node.jp && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDeep();
              }}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-sun/20 px-2.5 text-xs font-bold text-sun hover:bg-sun hover:text-ink"
            >
              <GraduationCap className="h-3.5 w-3.5 shrink-0" /> 深度精讲
            </button>
          )}
          {isChar && node.kana && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                speakGalgame(node.speaker as GalCharId, node.kana!, slow);
              }}
              aria-label="重听本句语音"
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-white/15 px-3 text-xs font-bold text-white hover:bg-white/25"
            >
              <Volume2 className="h-3.5 w-3.5 shrink-0" /> 重听
            </button>
          )}
        </div>
      </div>

      <div className="space-y-1">
        {node.jp ? (
          blindHidden ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sun/50 bg-sun/[0.08] px-4 py-3 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-sun">
                <Headphones className="h-4 w-4" /> 盲听特训中 · 先纯听原声理解句意
              </div>
              <p className="mt-1 text-[11px] font-medium text-white/75">
                点右上角「重听」可反复聆听 · 点击此对话框立即揭晓日文与中文
              </p>
            </div>
          ) : (
            <>
              <div className="relative">
                {/* 隐形占位完整句子，打字机逐字显示时对话框高度 0 抖动 */}
                <p className="jp invisible text-base font-black leading-snug sm:text-[18px]" aria-hidden="true" lang="ja">
                  {node.jp}
                </p>
                <p className="jp absolute inset-0 text-base font-black leading-snug text-white sm:text-[18px]" lang="ja">
                  <KaraokeSentence
                    text={node.jp}
                    altMatchText={node.kana}
                    role={isChar ? (node.speaker as GalCharId) : "narrator"}
                    fallbackNode={
                      <>
                        {shownJp}
                        {isTyping && <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-sun align-middle" />}
                      </>
                    }
                  />
                </p>
              </div>
              {showKana && node.kana && (
                <p className="jp text-[11px] leading-snug font-medium text-white/65" lang="ja">
                  {node.kana}
                </p>
              )}
              {showZh && <p className="text-xs leading-relaxed font-medium text-white/92 sm:text-sm">{node.zh}</p>}
            </>
          )
        ) : (
          <div className="relative">
            <p className="invisible text-sm font-medium leading-relaxed sm:text-base" aria-hidden="true">
              {node.zh}
            </p>
            <p className="absolute inset-0 text-sm font-medium leading-relaxed text-white/95 sm:text-base">
              {shownNarr}
              {isTyping && <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-sun align-middle" />}
            </p>
          </div>
        )}
      </div>

      {/* 底部关键词胶囊 + 语法速览标签 + 推进箭头（独立分隔底栏，绝不与正文重叠！） */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5 border-t border-white/12 pt-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {node.grammar && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDeep();
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-sun/45 bg-sun/18 px-2.5 py-0.5 text-[11px] font-black text-sun transition-colors hover:bg-sun hover:text-ink"
            >
              <BookOpen className="h-3 w-3" />
              <span className="jp" lang="ja">
                {node.grammar.pattern}
              </span>
            </button>
          )}
          {node.vocab?.map((v) => (
            <button
              key={v.jp}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPickVocab(v);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-[#93c5fd] ring-1 ring-white/20 transition-colors hover:bg-white hover:text-brand"
            >
              <Sparkles className="h-3 w-3" />
              <span className="jp" lang="ja">
                {v.jp}
              </span>
            </button>
          ))}
        </div>

        <span className="ml-auto inline-flex animate-pulse items-center gap-1 text-xs font-extrabold text-sun">
          {isTyping ? "点击显示全文" : "点击继续 ▾"}
        </span>
      </div>
    </div>
  );
}

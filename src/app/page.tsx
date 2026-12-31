"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  BookOpen,
  ChevronDown,
  Compass,
  Eye,
  EyeOff,
  Film,
  Globe,
  GraduationCap,
  Music2,
  RefreshCw,
  Snail,
  Sparkles,
  Star,
  UserRound,
  Volume2,
  Wand2,
  Zap,
} from "lucide-react";
import { STAGES } from "@/data/course";
import {
  GAL_CHARACTERS,
  GAL_EPISODES,
  GAL_OUTFITS,
  getBondRank,
  getSceneMeta,
  type GalCharId,
  type GalOutfit,
  type GalWeather,
} from "@/data/galgameData";
import {
  getLobbyWardrobe,
  LOBBY_INTERACTION_LINES,
  TOTAL_WARDROBE_COUNT,
  type LobbyInteractionKind,
  type WardrobeVoiceLine,
} from "@/data/lobbyWardrobe";
import {
  EN_CHAR_NAME,
  EN_DAILY_GLOSSARY,
  EN_GLOSSARY_REGISTER,
  EN_INTERACTION_LINES,
  EN_SCENE_SHORT,
  EN_WARDROBE_DATA,
} from "@/data/enLobbyData";
import { GLOSSARY_DB } from "@/data/galgameGlossary";
import {
  sfxDressUp,
  sfxHeart,
  sfxTap,
  speakAudioUrl,
  speakGalgame,
  speakGalgameVocab,
} from "@/lib/audio";
import { useOverview } from "@/lib/useOverview";
import { useI18n } from "@/lib/i18n";
import { useHydrated, useProgress } from "@/store/useProgress";
import { isMinimalTheme, useStory, type LobbyUiTheme } from "@/store/useStory";
import { MinimalHomeDashboard } from "@/components/MinimalHomeDashboard";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { StageAtmosphere } from "@/components/story/StageAtmosphere";
import { Anime25DActor, type RigExpression } from "@/components/rig/Anime25DActor";
import { PitchBadge } from "@/components/story/VocabContextDock";
import { CenterStudyCardModal, type CenterStudyTarget } from "@/components/story/CenterStudyCardModal";
import { LobbyCourseModal } from "@/components/LobbyCourseModal";
import { P5CommandMenu } from "@/components/lobby/P5CommandMenu";
import { VocalCommandMenu } from "@/components/lobby/VocalCommandMenu";
import { VocalStageOverlay } from "@/components/lobby/VocalStageOverlay";
import { SceneSlashWipe, type SceneWipePayload } from "@/components/lobby/SceneSlashWipe";
import KaraokeSentence from "@/components/KaraokeSentence";

interface LobbyTheme {
  id: GalOutfit;
  no: string;
  label: string;
  labelEn: string;
  jpShort: string;
  bg: string;
  weather: GalWeather;
  accent: string;
}

const LOBBY_THEMES: LobbyTheme[] = [
  {
    id: "default",
    no: "01",
    label: "车站日常",
    labelEn: "Station",
    jpShort: "汐見駅",
    bg: "/art/galgame/bg/bg-seaside-station.webp",
    weather: "sakura",
    accent: "#00d4ff",
  },
  {
    id: "school",
    no: "02",
    label: "樱花学园",
    labelEn: "Academy",
    jpShort: "桜花学園",
    bg: "/art/galgame/bg/bg-school-gate.webp",
    weather: "sakura",
    accent: "#ff2e5b",
  },
  {
    id: "cafe",
    no: "03",
    label: "海风咖啡",
    labelEn: "Cafe",
    jpShort: "海風珈琲",
    bg: "/art/galgame/bg/bg-cafe-seaside.webp",
    weather: "sunbeam",
    accent: "#10b981",
  },
  {
    id: "yukata",
    no: "04",
    label: "夏夜烟花",
    labelEn: "Fireworks",
    jpShort: "花火港",
    bg: "/art/galgame/bg/bg-fireworks-harbor.webp",
    weather: "fireworks",
    accent: "#a855f7",
  },
];

const ACTION_KANJI: Record<LobbyInteractionKind, { kanji: string; note: string; en: string; accent: string }> = {
  pat: { kanji: "撫", note: "♪", en: "Headpat", accent: "#00d4ff" },
  praise: { kanji: "褒", note: "✦", en: "Praise", accent: "#ffe135" },
  snack: { kanji: "菓", note: "♡", en: "Treat", accent: "#ff2e5b" },
  cheer: { kanji: "魂", note: "⚡", en: "Cheer", accent: "#a855f7" },
};

const WEEKDAYS_EN = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

/** 每日一句精选池（全部具备 100% 离线 Seed-TTS 3.0 MP3 与权威词典精讲） */
const DAILY_PICKS = GLOSSARY_DB.filter((g) => g.pitch && g.pitch !== "—" && g.example.jp).slice(0, 18);

export default function HomePage() {
  const hydrated = useHydrated();
  const ov = useOverview();
  const { locale, isEn, toggleLocale, pick } = useI18n();
  const sound = useProgress((s) => s.soundEnabled);
  const slow = useProgress((s) => s.slowSpeech);
  const toggleSlow = useProgress((s) => s.toggleSlowSpeech);
  const {
    affinity,
    completedEpisodes,
    unlockedCgs,
    savedVocab,
    lobbyWardrobe,
    triedOutfits,
    lobbyUiTheme,
    addAffinity,
    setLobbyOutfit,
    setLobbyUiTheme,
    pinVocab,
  } = useStory();

  const uiTheme: LobbyUiTheme = lobbyUiTheme ?? "paper";
  const isVocal = uiTheme === "vocal";

  const lobbyRef = useRef<HTMLDivElement>(null);
  const [themeId, setThemeId] = useState<GalOutfit>("default");
  const [sceneWipe, setSceneWipe] = useState<SceneWipePayload | null>(null);
  const [hideUi, setHideUi] = useState(false);
  const [mobileSceneOpen, setMobileSceneOpen] = useState(false);
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [centerStudy, setCenterStudy] = useState<CenterStudyTarget | null>(null);
  const [dailyIdx, setDailyIdx] = useState(0);
  const [dateStamp, setDateStamp] = useState({ month: "12", day: "05", weekday: "SAT" });

  // 看板娘互动状态
  const [live25D, setLive25D] = useState(true);
  const [activeChar, setActiveChar] = useState<GalCharId>("shio");
  const [rigExpr, setRigExpr] = useState<Record<GalCharId, RigExpression>>({ shio: "neutral", phoebe: "neutral" });
  const [oneShotGif, setOneShotGif] = useState<Partial<Record<GalCharId, { url: string; key: string }>>>({});
  const [speakingChar, setSpeakingChar] = useState<GalCharId | null>(null);
  const [speechKey, setSpeechKey] = useState(0);
  const [customSpeech, setCustomSpeech] = useState<{
    char: GalCharId;
    tag: string;
    tagEn: string;
    en: string;
    line: WardrobeVoiceLine;
  } | null>(null);
  const [bursts, setBursts] = useState<{ id: number; char: GalCharId; text: string; tone: "sun" | "crimson" }[]>([]);
  const gifTimerRef = useRef<Partial<Record<GalCharId, number>>>({});
  const burstSeqRef = useRef(0);

  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const wardrobeIdx = lobbyWardrobe;
  const triedCount = triedOutfits?.length ?? 8;

  const spawnBurst = useCallback((char: GalCharId, text: string, tone: "sun" | "crimson" = "crimson") => {
    const id = ++burstSeqRef.current;
    setBursts((prev) => [...prev.slice(-5), { id, char, text, tone }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1350);
  }, []);

  const playCharLine = useCallback(
    (char: GalCharId, line: WardrobeVoiceLine) => {
      setSpeakingChar(char);
      setSpeechKey((k) => k + 1);
      const onEnd = () => setSpeakingChar((cur) => (cur === char ? null : cur));
      if (line.audioUrl) {
        speakAudioUrl(char, line.audioUrl, slow, onEnd, line.jp);
      } else {
        speakGalgame(char, line.kana, slow, onEnd);
      }
    },
    [slow]
  );

  useEffect(() => {
    const timers = gifTimerRef.current;
    return () => {
      if (timers.shio) window.clearTimeout(timers.shio);
      if (timers.phoebe) window.clearTimeout(timers.phoebe);
    };
  }, []);

  useEffect(() => {
    const now = new Date();
    setDateStamp({
      month: String(now.getMonth() + 1).padStart(2, "0"),
      day: String(now.getDate()).padStart(2, "0"),
      weekday: WEEKDAYS_EN[now.getDay()] ?? "SAT",
    });
    setDailyIdx(now.getDate() % Math.max(1, DAILY_PICKS.length));
  }, []);

  // 开场 HUD GSAP 编排（随主题风格微调节奏）
  useEffect(() => {
    if (!hydrated || !lobbyRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".p5-hud-top",
        { x: isVocal ? -36 : -64, y: -14, opacity: 0, skewX: isVocal ? 0 : -12 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          skewX: 0,
          duration: 0.48,
          stagger: 0.055,
          ease: isVocal ? "power3.out" : "back.out(1.4)",
          clearProps: "transform",
        }
      );
      gsap.fromTo(
        ".p5-hud-bottom",
        { y: 36, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.46, delay: 0.12, ease: "power3.out", clearProps: "transform" }
      );
    }, lobbyRef);
    return () => ctx.revert();
  }, [hydrated, isVocal]);

  const theme = useMemo(() => LOBBY_THEMES.find((t) => t.id === themeId) ?? LOBBY_THEMES[0], [themeId]);
  const outfitInfo = GAL_OUTFITS[theme.id];
  const sceneMeta = getSceneMeta(theme.bg);

  const doneEpCount = Object.keys(completedEpisodes).length;
  const nextEp = GAL_EPISODES.find((ep) => !completedEpisodes[ep.id]) ?? GAL_EPISODES[0];
  const nextLesson = ov.nextLesson ?? STAGES[0].lessons[0];
  const shioRank = getBondRank(affinity.shio);
  const phoebeRank = getBondRank(affinity.phoebe);
  const dailyEntry = DAILY_PICKS[dailyIdx % Math.max(1, DAILY_PICKS.length)] ?? GLOSSARY_DB[0];

  const playOutfitGif = useCallback((char: GalCharId, gifUrl: string, tag: string, duration = 2200) => {
    const key = `${char}-${tag}-${Date.now()}`;
    setOneShotGif((prev) => ({ ...prev, [char]: { url: gifUrl, key } }));
    if (gifTimerRef.current[char]) window.clearTimeout(gifTimerRef.current[char]);
    gifTimerRef.current[char] = window.setTimeout(() => {
      setOneShotGif((prev) => ({ ...prev, [char]: undefined }));
      setRigExpr((prev) => ({ ...prev, [char]: "neutral" }));
    }, duration);
  }, []);

  const selectCharOutfit = useCallback(
    (char: GalCharId, nextIdx: number, sceneId: GalOutfit = theme.id, opts?: { silentVoice?: boolean }) => {
      sfxDressUp(sound);
      setActiveChar(char);
      if (sceneId === "default" && live25D) setLive25D(false);
      const list = getLobbyWardrobe(sceneId, char);
      const safeIdx = ((nextIdx % list.length) + list.length) % list.length;
      const item = list[safeIdx];
      const isNewDiscovery = !(triedOutfits ?? []).includes(item.id);
      setLobbyOutfit(sceneId, char, safeIdx, item.id);
      if (isNewDiscovery) {
        addAffinity(char, 2);
        spawnBurst(char, isVocal ? `♪ PERFECT COSTUME +2!` : `★ NEW COSTUME +2!`, "sun");
      } else {
        const displayName = isEn ? (EN_WARDROBE_DATA[item.id]?.name ?? item.name) : item.name;
        spawnBurst(char, isVocal ? `♪ ${displayName}` : `${displayName}!!`, "crimson");
      }
      playOutfitGif(char, item.gif, item.id, 2200);
      if (!opts?.silentVoice) {
        setCustomSpeech(null);
        playCharLine(char, item.line);
      }
    },
    [sound, theme.id, live25D, triedOutfits, setLobbyOutfit, addAffinity, spawnBurst, isVocal, isEn, playOutfitGif, playCharLine]
  );

  const triggerCompanionInteraction = useCallback(
    (kind: LobbyInteractionKind, char: GalCharId = activeChar) => {
      const interact = LOBBY_INTERACTION_LINES[char][kind];
      const interactEn = EN_INTERACTION_LINES[char][kind];
      const displayLabel = isEn ? interactEn.label : interact.label;
      if (kind === "cheer") sfxTap(sound);
      else sfxHeart(sound);

      setActiveChar(char);
      addAffinity(char, interact.affinityDelta);
      spawnBurst(
        char,
        isVocal ? `♪ PERFECT · ${displayLabel} +${interact.affinityDelta}` : `★ ${displayLabel} +${interact.affinityDelta}!`,
        kind === "snack" ? "sun" : "crimson"
      );

      const use25D = live25D && theme.id === "default";
      if (use25D) {
        const expr: RigExpression = kind === "pat" ? "shy" : char === "shio" ? "happy" : "smile";
        setRigExpr((prev) => ({ ...prev, [char]: expr }));
        if (gifTimerRef.current[char]) window.clearTimeout(gifTimerRef.current[char]);
        gifTimerRef.current[char] = window.setTimeout(() => {
          setRigExpr((prev) => ({ ...prev, [char]: "neutral" }));
        }, 2400);
      } else {
        const list = getLobbyWardrobe(theme.id, char);
        const curIdx = wardrobeIdx[theme.id]?.[char] ?? 0;
        const item = list[curIdx % list.length];
        playOutfitGif(char, item.gif, `${item.id}-${kind}`, 2200);
      }

      const line: WardrobeVoiceLine = {
        jp: interact.jp,
        kana: interact.kana,
        zh: interact.zh,
        emotion: interact.emotion,
        audioUrl: interact.audioUrl,
      };
      setCustomSpeech({ char, tag: interact.label, tagEn: interactEn.label, en: interactEn.en, line });
      playCharLine(char, line);
    },
    [activeChar, sound, addAffinity, spawnBurst, isVocal, isEn, live25D, theme.id, wardrobeIdx, playOutfitGif, playCharLine]
  );

  const randomizeSceneOutfits = useCallback(() => {
    if (theme.id === "default" && live25D) setLive25D(false);
    const shioCur = wardrobeIdx[theme.id]?.shio ?? 0;
    const phoebeCur = wardrobeIdx[theme.id]?.phoebe ?? 0;
    const pickNext = (cur: number) => (cur + 1 + Math.floor(Math.random() * 5)) % 6;
    const shioNext = pickNext(shioCur);
    const phoebeNext = pickNext(phoebeCur);
    const other: GalCharId = activeChar === "shio" ? "phoebe" : "shio";
    selectCharOutfit(other, other === "shio" ? shioNext : phoebeNext, theme.id, { silentVoice: true });
    selectCharOutfit(activeChar, activeChar === "shio" ? shioNext : phoebeNext, theme.id);
  }, [theme.id, live25D, wardrobeIdx, activeChar, selectCharOutfit]);

  const triggerHeroineGreeting = useCallback(
    (char: GalCharId, targetOutfit: GalOutfit = theme.id) => {
      const use25D = live25D && targetOutfit === "default";
      if (!use25D) {
        const curIdx = wardrobeIdx[targetOutfit]?.[char] ?? 0;
        selectCharOutfit(char, curIdx + 1, targetOutfit);
        return;
      }

      sfxHeart(sound);
      setActiveChar(char);
      addAffinity(char, 1);
      spawnBurst(char, isVocal ? "♪ SYNC +1!" : "★ HELLO +1!", "crimson");
      setRigExpr((prev) => ({ ...prev, [char]: char === "shio" ? "happy" : "smile" }));
      if (gifTimerRef.current[char]) window.clearTimeout(gifTimerRef.current[char]);
      gifTimerRef.current[char] = window.setTimeout(() => {
        setRigExpr((prev) => ({ ...prev, [char]: "neutral" }));
      }, 2200);
      setCustomSpeech(null);
      const list = getLobbyWardrobe(targetOutfit, char);
      playCharLine(char, list[0].line);
    },
    [sound, theme.id, live25D, wardrobeIdx, addAffinity, spawnBurst, isVocal, selectCharOutfit, playCharLine]
  );

  const handleSwitchTheme = (nextTheme: LobbyTheme) => {
    if (nextTheme.id === themeId) return;
    sfxTap(sound);
    const nextMeta = getSceneMeta(nextTheme.bg);
    setSceneWipe({
      key: Date.now(),
      jpTitle: nextMeta.jp,
      zhLabel: isEn ? nextTheme.labelEn : nextTheme.label,
      accent: nextTheme.accent,
      uiTheme,
    });
    window.setTimeout(() => {
      setThemeId(nextTheme.id);
      setCustomSpeech(null);
      const list = getLobbyWardrobe(nextTheme.id, activeChar);
      const savedIdx = wardrobeIdx[nextTheme.id]?.[activeChar] ?? 0;
      const item = list[savedIdx % list.length];
      playOutfitGif(activeChar, item.gif, item.id, 2200);
      playCharLine(activeChar, item.line);
    }, 170);
  };

  /** 一键切换大厅主题风格：P5 怪盗风 ⇄ 未来电音风（带全屏转场特效！） */
  const handleToggleUiTheme = (target: LobbyUiTheme) => {
    if (target === uiTheme) return;
    sfxTap(sound);
    setSceneWipe({
      key: Date.now(),
      jpTitle: target === "vocal" ? "未来電音・ホロライブステージ" : "怪盗海街・ペルソナステージ",
      zhLabel: target === "vocal" ? pick("未来电音主题", "FUTURE-POP STAGE") : pick("P5 怪盗主题", "PHANTOM STAGE"),
      accent: target === "vocal" ? "#39c5bb" : "#ff2e5b",
      uiTheme: target,
    });
    window.setTimeout(() => {
      setLobbyUiTheme(target);
    }, 170);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx, y: ny });
  };

  if (!hydrated) {
    return (
      <div className="min-h-dvh w-full bg-[#f5f6f8] text-slate-900">
        <header className="border-b border-slate-200 bg-white px-6 py-4">
          <nav aria-label="主导航" className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 text-sm font-bold">
            <Link href="/" className="text-base font-black text-blue-700">鯨語 KUJIRA</Link>
            <div className="flex flex-wrap gap-4 text-slate-600">
              <Link href="/vocab">高频常用词 512</Link>
              <Link href="/grammar">日语语法变形工坊</Link>
              <Link href="/exam">JLPT N5–N3 真题道场</Link>
              <Link href="/story">日文歌 MV 逐拍跟唱</Link>
              <Link href="/library">五十音 104 音图鉴</Link>
              <Link href="/review">SRS 艾宾浩斯复习</Link>
              <Link href="/about">关于我们</Link>
              <Link href="/privacy">隐私政策</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-6 py-10">
          <article className="space-y-6">
            <h1 className="text-3xl font-black tracking-tight text-slate-900">
              鯨語 KUJIRA — 零基础免费学日语平台
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              面向中文与英文学习者的免费互动日语学习平台，涵盖 104 五十音图、73 节零基础到 JLPT N3 系统课程、16 大日本实战场景 512 高频词、动词变形与助词工坊、JLPT N5–N3 真题道场、原版日文 MV 逐拍歌词注音及 SRS 艾宾浩斯遗忘曲线复习。
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              鯨語零基础到 JLPT N3 全链路免费日语课程无需注册登录、无广告干扰，所有进度自动保存在本地浏览器中。每天投入 10 分钟，即可通过真实日本生活插画、3 轨离线日语原声与游戏化互动复习，从零基础稳步提升至 JLPT N5、JLPT N4 与 JLPT N3 水平。
            </p>
            <section>
              <h2 className="text-xl font-black text-blue-700">核心免费学习模块一览</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
                <li>
                  <Link href="/library" className="underline">日语五十音 104 音发音图鉴与资料库</Link>：涵盖清音、浊音、拗音平假名片假名点击发音与记忆口诀，附 367 核心词典、95 语法公式与 12 场日剧动漫名台词。
                </li>
                <li>
                  <Link href="/vocab" className="underline">海街高频常用词（16 大日本真实场景 512 词）</Link>：便利店结账、拉面点餐、电车交通、动漫二次元、酒店温泉、药妆免税与职场敬语，每词配动漫插画、声调核与旁白/汐口语/菲比礼貌 3 轨离线日语原声。
                </li>
                <li>
                  <Link href="/grammar" className="underline">日语语法变形工坊 &amp; 助词全景对比图</Link>：五段动词、一段动词、サ/カ变动词 8 态变色拆解，は/が、に/で、を/へ 等高频助词避坑对比与 60 秒节奏对战。
                </li>
                <li>
                  <Link href="/exam" className="underline">JLPT N5 / N4 / N3 真题精讲道场</Link>：完整覆盖文字词汇、互动式★星星排序积木题、证据句高亮阅读理解与双声优实景听力，每题带 4 步逐项排雷解析与自动错题本。
                </li>
                <li>
                  <Link href="/story" className="underline">日文歌原版 MV 逐拍跟唱 &amp; 海街物语 8 话剧场</Link>：收录 MISIA《Everything》（48 句 442 拍）与 EGOIST《Euterpe》（24 句 209 拍）音频锁拍假名/罗马音/谐音跟唱，以及 8 话双声优互动剧情。
                </li>
              </ul>
            </section>
            <section>
              <h2 className="text-xl font-black text-sky-700">零基础到 JLPT N3 课程路线表</h2>
              <table className="mt-3 w-full border-collapse border border-slate-200 text-left text-xs text-slate-600">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="p-2">阶段</th>
                    <th className="p-2">核心目标</th>
                    <th className="p-2">直达入口</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 font-bold">五十音 104 音</td>
                    <td className="p-2">3–7 天掌握平假名、片假名、浊音与拗音发音及书写</td>
                    <td className="p-2"><Link href="/lesson/hira-1" className="underline">第 1 课：あ行平假名</Link></td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 font-bold">JLPT N5 基础</td>
                    <td className="p-2">24 节入门会话课 + 日常寒暄、点餐、交通与基本助词</td>
                    <td className="p-2"><Link href="/lesson/n5-01" className="underline">N5 第 1 课：初遇与自我介绍</Link></td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 font-bold">JLPT N4–N3 进阶</td>
                    <td className="p-2">24 节进阶语法课 + 动词变形、敬语、动漫表达与真题刷题</td>
                    <td className="p-2"><Link href="/story/ep-1" className="underline">海街物语第 1 话互动剧场</Link></td>
                  </tr>
                </tbody>
              </table>
            </section>
            <section>
              <h2 className="text-xl font-black text-blue-700">常见问题解答（FAQ）</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                <strong>零基础学日语一般需要多久？</strong> 每天学习 10–15 分钟，通常 7–10 天可熟练认读五十音全部 104 音，2–3 个月可完成 JLPT N5 基础会话与核心语法，配合 JLPT 真题道场和日文歌逐拍跟唱可稳步进阶至 N4 与 N3。全站免费开放，电脑与手机浏览器打开即学。
              </p>
            </section>
          </article>
        </main>
        <footer className="border-t border-slate-200 bg-white px-6 py-4 text-xs text-slate-500">
          <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2">
            <span>© 2026 鯨語 KUJIRA — 零基础免费互动日语学习平台 · 作者：KUJIRA 教研团队 · 更新日期 2026-12-07</span>
            <div className="flex flex-wrap gap-4">
              <Link href="/about">关于我们 About</Link>
              <Link href="/privacy">隐私政策 Privacy</Link>
              <a href="mailto:hello@wind7.cn">联系我们 Contact</a>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  if (isMinimalTheme(lobbyUiTheme)) {
    return <MinimalHomeDashboard />;
  }

  const activeWardrobeList = getLobbyWardrobe(theme.id, activeChar);
  const activeOutfitItem = activeWardrobeList[(wardrobeIdx[theme.id]?.[activeChar] ?? 0) % activeWardrobeList.length];
  const activeOutfitEn = EN_WARDROBE_DATA[activeOutfitItem.id];
  const activeSpeech: WardrobeVoiceLine =
    customSpeech && customSpeech.char === activeChar ? customSpeech.line : activeOutfitItem.line;
  const activeSpeechTranslation =
    isEn
      ? customSpeech && customSpeech.char === activeChar
        ? customSpeech.en
        : activeOutfitEn?.en ?? activeSpeech.zh
      : activeSpeech.zh;
  const activeSpeechTag =
    customSpeech && customSpeech.char === activeChar
      ? isEn
        ? customSpeech.tagEn
        : customSpeech.tag
      : isEn
      ? activeOutfitEn?.name ?? activeOutfitItem.name
      : activeOutfitItem.name;
  const activeCharMeta = GAL_CHARACTERS[activeChar];
  const activeCharDisplayName = isEn ? EN_CHAR_NAME[activeChar] : activeCharMeta.name;
  const sceneShortLabel = isEn ? EN_SCENE_SHORT[theme.id] : outfitInfo.shortName;

  return (
    <div
      ref={lobbyRef}
      onPointerMove={handlePointerMove}
      onClick={() => {
        if (hideUi) setHideUi(false);
      }}
      className={`workspace-lobby relative flex h-dvh w-full flex-col overflow-hidden text-white ${
        isVocal ? "bg-[#05131a]" : "bg-[#060d1f]"
      }`}
    >
      {/* 0. 全屏双主题 GSAP 场景/主题转场幕布 */}
      <SceneSlashWipe payload={sceneWipe} />

      {/* 1. 全屏动态海街主舞台背景（带鼠标微视差） */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          key={theme.bg}
          src={theme.bg}
          alt={sceneMeta.zh}
          draggable={false}
          style={{
            transform: `translate3d(${(-parallax.x * 12).toFixed(1)}px, ${(-parallax.y * 8).toFixed(1)}px, 0) scale(1.06)`,
          }}
          className="h-full w-full object-cover transition-transform duration-300 ease-out"
        />
        {isVocal ? (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-[#05161f]/48 via-[#07212b]/18 to-[#05141c]/82" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#041219]/84 via-transparent to-[#05161f]/52" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-[#050a18]/40 via-transparent to-[#050a18]/78" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050a18]/80 via-transparent to-[#050a18]/48" />
          </>
        )}
      </div>

      {/* 气候氛围粒子 + 未来电音模式专属全息舞台氛围层 */}
      <StageAtmosphere weather={theme.weather} />
      {isVocal && <VocalStageOverlay />}

      {/* 赏图模式恢复按钮 */}
      {hideUi && (
        <button
          type="button"
          onClick={() => setHideUi(false)}
          className={
            isVocal
              ? "vocal-chamfer-sm vocal-glow-teal fixed right-6 top-6 z-50 inline-flex cursor-pointer items-center gap-2 border border-[#39c5bb] bg-[#061822]/95 px-4 py-2 text-xs font-black text-[#7ef9ff] transition-transform hover:scale-105 hover:bg-[#39c5bb] hover:text-[#05141c]"
              : "p5-shadow fixed right-6 top-6 z-50 inline-flex -skew-x-12 cursor-pointer items-center gap-2 border-2 border-[#050a18] bg-[#ffe135] px-4 py-2 text-xs font-black text-[#050a18] transition-transform hover:scale-105 hover:bg-white"
          }
        >
          <span className={isVocal ? "inline-flex items-center gap-1.5" : "inline-flex skew-x-12 items-center gap-1.5"}>
            <Eye className="h-4 w-4" /> {pick("恢复舞台界面", "Show HUD")}
          </span>
        </button>
      )}

      {/* ==================== 2M. 手机端零滚动高质感双主题主大厅（md 以下专属，P5怪盗/未来电音风格拉满） ==================== */}
      <div className="workspace-lobby-mobile relative z-20 flex h-full min-h-0 flex-col justify-between overflow-hidden px-3 pb-2.5 pt-2 md:hidden">
        {/* 移动端双主题视觉氛围角标装饰 */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[55%] ${
            isVocal
              ? "bg-gradient-to-t from-[#041219]/92 via-[#061822]/45 to-transparent"
              : "bg-gradient-to-t from-[#050a18]/92 via-[#060d1f]/42 to-transparent"
          }`}
        />

        {/* M1. 标志性双主题单行顶部 HUD（P5 倾斜日历块 OR 未来电音 BPM 棱镜块） */}
        {!hideUi && (
          <header className="workspace-lobby-mobile-header relative z-30 flex shrink-0 items-center justify-between gap-1.5">
            <div className="flex min-w-0 items-center gap-1.5">
              {isVocal ? (
                <div className="vocal-chamfer-sm vocal-glow-teal inline-flex shrink-0 items-center gap-1.5 border border-[#39c5bb] bg-[#061822]/94 px-2 py-1">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ff3b9a] shadow-[0_0_8px_#ff3b9a]" />
                  <span className="font-mono text-xs font-black leading-none text-white">
                    {dateStamp.month}<span className="text-[#39c5bb]">.</span><span className="text-[#5cece6]">{dateStamp.day}</span>
                  </span>
                  <span className="bg-[#ff3b9a] px-1 py-0.5 font-mono text-[8px] font-black text-white">
                    D{Math.max(1, ov.streak)}
                  </span>
                </div>
              ) : (
                <div className="p5-shadow-sm inline-flex shrink-0 -rotate-2 items-baseline gap-1 border-2 border-white bg-[#060d1f] px-2 py-0.5 font-mono font-black italic leading-none">
                  <span className="text-sm text-white">{dateStamp.month}</span>
                  <span className="text-[11px] text-[#ff2e5b]">/</span>
                  <span className="text-sm text-[#ffe135]">{dateStamp.day}</span>
                  <span className="ml-0.5 bg-[#ff2e5b] px-1 py-0.5 text-[8px] not-italic text-white">
                    D{Math.max(1, ov.streak)}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMobileSceneOpen((v) => !v);
                }}
                className={
                  isVocal
                    ? "vocal-chamfer-sm inline-flex min-w-0 cursor-pointer items-center gap-1 border border-[#39c5bb]/65 bg-[#061822]/92 px-2 py-1 text-[11px] font-black text-[#7ef9ff]"
                    : "p5-shadow-sm inline-flex min-w-0 -skew-x-12 cursor-pointer items-center border-2 border-white/80 bg-[#060d1f]/95 px-2.5 py-1 text-[11px] font-black text-white"
                }
              >
                <span className={isVocal ? "inline-flex min-w-0 items-center gap-1" : "inline-flex min-w-0 skew-x-12 items-center gap-1"}>
                  <span className={`font-mono text-[9px] font-black ${isVocal ? "text-[#ff3b9a]" : "text-[#ffe135]"}`}>{theme.no}</span>
                  <span className="truncate">{isEn ? theme.labelEn : theme.label}</span>
                  <ChevronDown className={`h-3 w-3 shrink-0 transition-transform ${mobileSceneOpen ? "rotate-180" : ""}`} />
                </span>
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <ThemeSwitcher compact />

              <button
                type="button"
                onClick={toggleLocale}
                className={
                  isVocal
                    ? "vocal-chamfer-sm inline-flex h-7 cursor-pointer items-center border border-[#ff3b9a]/80 bg-[#061822] px-1.5 font-mono text-[10px] font-black text-white"
                    : "inline-flex h-7 -skew-x-12 cursor-pointer items-center border-2 border-white bg-white px-1.5 font-mono text-[10px] font-black text-[#050a18] shadow-[2px_2px_0_#050a18]"
                }
              >
                <span className={isVocal ? "" : "skew-x-12"}>{locale === "en" ? "EN" : "中"}</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setHideUi(true);
                }}
                aria-label="Hide UI"
                className={
                  isVocal
                    ? "vocal-chamfer-sm grid h-7 w-7 cursor-pointer place-items-center border border-[#39c5bb]/55 bg-[#061822]/90 text-[#7ef9ff]"
                    : "grid h-7 w-7 -skew-x-12 cursor-pointer place-items-center border-2 border-white/60 bg-[#060d1f] text-white shadow-[2px_2px_0_#050a18]"
                }
              >
                <EyeOff className={isVocal ? "h-3.5 w-3.5" : "h-3.5 w-3.5 skew-x-12"} />
              </button>

              <Link
                href="/me"
                aria-label="Profile"
                className={
                  isVocal
                    ? "vocal-chamfer-sm grid h-7 w-7 place-items-center border border-white/85 bg-white text-[#05141c]"
                    : "grid h-7 w-7 -skew-x-12 place-items-center border-2 border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#050a18]"
                }
              >
                <UserRound className={isVocal ? "h-3.5 w-3.5" : "h-3.5 w-3.5 skew-x-12"} />
              </Link>
            </div>

            {/* 场景下拉快捷条 */}
            {mobileSceneOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className={`absolute left-0 right-0 top-9 z-40 grid grid-cols-4 gap-1 border-2 p-1.5 backdrop-blur-xl ${
                  isVocal
                    ? "vocal-chamfer-sm vocal-glow-teal border-[#39c5bb] bg-[#061822]/96"
                    : "p5-shadow border-white bg-[#060d1f]/98"
                }`}
              >
                {LOBBY_THEMES.map((t) => {
                  const active = t.id === theme.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        handleSwitchTheme(t);
                        setMobileSceneOpen(false);
                      }}
                      className={`cursor-pointer border px-1.5 py-1.5 text-center text-[10px] font-black ${
                        active
                          ? isVocal
                            ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                            : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                          : "border-white/25 bg-white/5 text-white/85"
                      }`}
                    >
                      <div className="font-mono text-[9px] opacity-75">{t.no}</div>
                      <div className="truncate">{isEn ? t.labelEn : t.label}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </header>
        )}

        {/* M2. PC 同款高张力动漫对白框（P5 倾斜悬浮铭牌+漫画尖角 OR 未来电音顶部棱镜光带） */}
        {!hideUi && (
          isVocal ? (
            <div
              key={`mv-${speechKey}`}
              onClick={() => playCharLine(activeChar, activeSpeech)}
              role="button"
              tabIndex={0}
              className={`animate-vocal-speech vocal-chamfer relative mt-2 shrink-0 cursor-pointer border bg-[#061822]/92 px-3 pb-2 pt-2.5 backdrop-blur-md ${
                activeChar === "shio" ? "vocal-glow-teal border-[#39c5bb]" : "vocal-glow-pink border-[#ff3b9a]"
              }`}
            >
              <div className="vocal-prism-bar pointer-events-none absolute inset-x-0 top-0 h-[2.5px]" />
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    className={`vocal-chamfer-sm shrink-0 px-1.5 py-0.5 font-mono text-[9px] font-black ${
                      activeChar === "shio" ? "bg-[#39c5bb] text-[#05141c]" : "bg-[#ff3b9a] text-white"
                    }`}
                  >
                    ♪ {activeCharDisplayName}
                  </span>
                  <span className="truncate font-mono text-[10px] font-bold text-[#7ef9ff]">{activeSpeechTag}</span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 border border-[#39c5bb]/50 bg-[#39c5bb]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#7ef9ff]">
                  <Volume2 className="h-2.5 w-2.5 text-[#39c5bb]" />
                  {speakingChar === activeChar ? "ON" : "3.0"}
                </span>
              </div>
              <p className="jp mt-1 line-clamp-1 text-[13px] font-black text-white" lang="ja">
                <KaraokeSentence
                  text={activeSpeech.jp}
                  altMatchText={activeSpeech.kana}
                  role={activeChar}
                  audioUrl={activeSpeech.audioUrl}
                />
              </p>
              <p className="mt-0.5 line-clamp-1 text-[11px] font-semibold text-white/80">
                {activeSpeechTranslation}
              </p>
            </div>
          ) : (
            <div
              key={`mp-${speechKey}`}
              onClick={() => playCharLine(activeChar, activeSpeech)}
              role="button"
              tabIndex={0}
              className={`animate-p5-speech relative mt-3.5 shrink-0 cursor-pointer border-2 border-white bg-[#060d1f]/96 px-3 pb-2 pt-3 ${
                activeChar === "shio" ? "p5-shadow-cyan" : "p5-shadow-crimson"
              }`}
            >
              <div
                style={{ backgroundColor: activeChar === "shio" ? "#00d4ff" : "#ff2e5b" }}
                className="p5-shadow-sm absolute -top-3 left-2.5 -rotate-2 border-2 border-[#050a18] px-2 py-0.5 text-[10px] font-black"
              >
                <span className={activeChar === "phoebe" ? "text-white" : "text-[#050a18]"}>
                  ★ {activeCharDisplayName} // {activeSpeechTag}
                </span>
              </div>
              <div className="absolute -top-2.5 right-2.5 inline-flex -skew-x-12 items-center gap-1 border-2 border-white bg-[#060d1f] px-2 py-0.5 font-mono text-[9px] font-black text-[#ffe135]">
                <span className="inline-flex skew-x-12 items-center gap-1">
                  <Volume2 className="h-2.5 w-2.5 text-[#00d4ff]" />
                  {speakingChar === activeChar ? "VOICE" : "3.0 原声"}
                </span>
              </div>
              <p className="jp line-clamp-1 text-[13px] font-black text-white" lang="ja">
                <KaraokeSentence
                  text={activeSpeech.jp}
                  altMatchText={activeSpeech.kana}
                  role={activeChar}
                  audioUrl={activeSpeech.audioUrl}
                />
              </p>
              <p className="mt-0.5 line-clamp-1 text-[11px] font-bold text-white/82">
                {activeSpeechTranslation}
              </p>
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-[8px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-white bg-[#060d1f]"
              />
            </div>
          )
        )}

        {/* M3. 中央放大主角舞台（42dvh 超大立绘 + 左右羁绊条 + 倾斜换装徽章） */}
        {(() => {
          const char = activeChar;
          const use25D = live25D && theme.id === "default";
          const wardrobe = getLobbyWardrobe(theme.id, char);
          const curOutfitIdx = wardrobeIdx[theme.id]?.[char] ?? 0;
          const curItem = wardrobe[curOutfitIdx % wardrobe.length];
          const gif = oneShotGif[char];
          const gifSrc = gif
            ? `${gif.url}${gif.url.includes("?") ? "&" : "?"}t=${encodeURIComponent(gif.key)}`
            : null;
          const meta = GAL_CHARACTERS[char];
          const charBursts = bursts.filter((b) => b.char === char);

          return (
            <div className="workspace-lobby-stage relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden">
              {/* 主角背后主题光晕舞台 */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background: isVocal
                    ? activeChar === "shio"
                      ? "radial-gradient(65% 65% at 50% 55%, rgba(57,197,187,0.34), transparent 72%)"
                      : "radial-gradient(65% 65% at 50% 55%, rgba(255,59,154,0.32), transparent 72%)"
                    : activeChar === "shio"
                    ? "radial-gradient(65% 65% at 50% 55%, rgba(0,212,255,0.28), transparent 72%)"
                    : "radial-gradient(65% 65% at 50% 55%, rgba(255,46,91,0.28), transparent 72%)",
                }}
              />

              {/* 顶部左右角色切换 + 实时羁绊微进度条 */}
              {!hideUi && (
                <div className="absolute inset-x-0 top-1.5 z-20 flex items-start justify-between gap-2">
                  {(
                    [
                      { id: "shio" as GalCharId, name: pick("汐", "Shio"), rank: shioRank, pts: affinity.shio, p5c: "#00d4ff", vc: "#39c5bb" },
                      { id: "phoebe" as GalCharId, name: pick("菲比", "Phoebe"), rank: phoebeRank, pts: affinity.phoebe, p5c: "#c084fc", vc: "#ff3b9a" },
                    ] as const
                  ).map((c, ci) => {
                    const sel = activeChar === c.id;
                    const barColor = isVocal ? c.vc : c.p5c;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerHeroineGreeting(c.id);
                        }}
                        className={`w-[104px] cursor-pointer px-2 py-1 text-left transition-all ${
                          isVocal
                            ? `vocal-chamfer-sm border ${
                                sel
                                  ? "vocal-glow-teal border-[#7ef9ff] bg-[#061822]/95"
                                  : "border-[#39c5bb]/35 bg-[#061822]/75 opacity-80"
                              }`
                            : `border-2 ${ci === 0 ? "-rotate-1" : "rotate-1"} ${
                                sel
                                  ? "border-white bg-[#060d1f]/96 shadow-[3px_3px_0_#ff2e5b]"
                                  : "border-white/40 bg-[#060d1f]/80 opacity-80"
                              }`
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-black">
                          <span className="text-white">{c.name}</span>
                          <span
                            style={{ backgroundColor: barColor }}
                            className={`px-1 font-mono text-[8px] font-black ${
                              isVocal && c.id === "phoebe" ? "text-white" : "text-[#050a18]"
                            }`}
                          >
                            R{c.rank.level}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5">
                          <div className={`h-1 flex-1 overflow-hidden bg-white/15 ${isVocal ? "rounded-full" : "-skew-x-12"}`}>
                            <div
                              className="h-full transition-all duration-500"
                              style={{ width: `${Math.max(15, c.rank.pct)}%`, backgroundColor: barColor }}
                            />
                          </div>
                          <span className="font-mono text-[8px] text-white/65">{c.pts}pt</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* 飘字反馈 */}
              {charBursts.map((b) => (
                <div
                  key={`mb-${b.id}`}
                  className={
                    isVocal
                      ? `animate-vocal-burst vocal-chamfer-sm pointer-events-none absolute top-11 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap border px-2.5 py-0.5 font-mono text-[11px] font-black ${
                          b.tone === "sun" ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]" : "border-[#ff85c0] bg-[#ff3b9a] text-white"
                        }`
                      : `animate-p5-burst p5-shadow-sm pointer-events-none absolute top-11 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap border-2 border-[#050a18] px-2.5 py-0.5 font-mono text-[11px] font-black italic ${
                          b.tone === "sun" ? "bg-[#ffe135] text-[#050a18]" : "bg-[#ff2e5b] text-white"
                        }`
                  }
                >
                  {b.text}
                </div>
              ))}

              {/* 居中超大主角立绘 / 2.5D 角色 */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerHeroineGreeting(char);
                }}
                className="relative flex h-full max-h-full w-full cursor-pointer items-center justify-center focus:outline-none"
              >
                {use25D ? (
                  <Anime25DActor
                    char={char}
                    psdUrl={`/art/rig/${char}.psd`}
                    expression={rigExpr[char]}
                    className={`aspect-square h-full max-h-[40dvh] w-auto max-w-[84vw] ${
                      isVocal
                        ? "drop-shadow-[0_14px_28px_rgba(57,197,187,0.55)]"
                        : "drop-shadow-[0_16px_28px_rgba(0,212,255,0.48)]"
                    }`}
                  />
                ) : (
                  <img
                    src={gifSrc ?? curItem.sprite}
                    alt={`${meta.name} - ${curItem.name}`}
                    draggable={false}
                    style={{
                      WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 72%, transparent 98%)",
                      maskImage: "linear-gradient(to bottom, #000 0%, #000 72%, transparent 98%)",
                    }}
                    className={`h-full max-h-[40dvh] w-auto max-w-[84vw] object-contain ${
                      isVocal
                        ? "drop-shadow-[0_14px_28px_rgba(57,197,187,0.55)]"
                        : "drop-shadow-[0_16px_28px_rgba(0,212,255,0.48)]"
                    }`}
                  />
                )}
              </button>

              {/* 底部悬浮倾斜换装条 + 🎲随机换装 + 2.5D */}
              {!hideUi && (
                <div className="absolute bottom-1 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectCharOutfit(char, curOutfitIdx + 1, theme.id);
                    }}
                    className={
                      isVocal
                        ? "vocal-chamfer-sm vocal-glow-teal inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap border border-[#7ef9ff] bg-[#39c5bb] px-2.5 py-0.5 text-[10px] font-black text-[#05141c]"
                        : "inline-flex -skew-x-12 cursor-pointer items-center whitespace-nowrap border-2 border-[#050a18] bg-[#ffe135] px-2.5 py-0.5 text-[10px] font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                    }
                  >
                    <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
                      <span>
                        {use25D
                          ? pick(`${char === "shio" ? "汐" : "菲比"}·换装`, `${EN_CHAR_NAME[char]} Outfit`)
                          : isEn
                          ? EN_WARDROBE_DATA[curItem.id]?.name ?? curItem.name
                          : curItem.name}
                      </span>
                      <span className="bg-[#050a18]/85 px-1 font-mono text-[8px] text-[#ffe135]">
                        {curOutfitIdx + 1}/{wardrobe.length}
                      </span>
                    </span>
                  </button>

                  {theme.id === "default" && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLive25D((v) => !v);
                      }}
                      className={
                        isVocal
                          ? `vocal-chamfer-sm inline-flex cursor-pointer items-center gap-1 whitespace-nowrap border px-2 py-0.5 text-[10px] font-black ${
                              live25D ? "border-[#ff85c0] bg-[#ff3b9a] text-white" : "border-[#39c5bb]/50 bg-[#061822]/90 text-[#7ef9ff]"
                            }`
                          : `inline-flex -skew-x-12 cursor-pointer items-center whitespace-nowrap border-2 px-2 py-0.5 text-[10px] font-black shadow-[2px_2px_0_#050a18] ${
                              live25D ? "border-white bg-[#00d4ff] text-[#050a18]" : "border-white/50 bg-[#060d1f] text-white/85"
                            }`
                      }
                    >
                      <span className={isVocal ? "inline-flex items-center gap-0.5" : "inline-flex skew-x-12 items-center gap-0.5"}>
                        <Sparkles className="h-2.5 w-2.5" /> 2.5D
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* M4. 底部高密度双主题战术台：每日精听条 + P5/电音互动键 + 非对称主入口刀锋 */}
        {!hideUi && (
          <div className="workspace-lobby-actions relative z-20 shrink-0 space-y-1.5 pt-0.5">
            {/* 常驻每日精听条（PC 同款高质感压缩版，一进门就能听一词） */}
            <div
              className={
                isVocal
                  ? "vocal-chamfer-sm flex items-center justify-between gap-2 border border-[#39c5bb]/75 bg-[#061822]/92 px-2.5 py-1.5 backdrop-blur-md"
                  : "p5-shadow-sm flex items-center justify-between gap-2 border-2 border-white/85 bg-[#060d1f]/95 px-2.5 py-1.5"
              }
            >
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <span
                  className={
                    isVocal
                      ? "shrink-0 bg-[#39c5bb] px-1.5 py-0.5 font-mono text-[8px] font-black text-[#05141c]"
                      : "shrink-0 -skew-x-12 bg-[#ffe135] px-1.5 py-0.5 font-mono text-[8px] font-black text-[#050a18]"
                  }
                >
                  <span className={isVocal ? "" : "inline-block skew-x-12"}>DAILY</span>
                </span>
                <span className="jp shrink-0 text-xs font-black text-white" lang="ja">
                  {dailyEntry.jp}
                </span>
                <span className="truncate text-[11px] font-bold text-[#ffe135]">
                  {isEn ? EN_DAILY_GLOSSARY[dailyEntry.jp] ?? dailyEntry.zh : dailyEntry.zh}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakGalgameVocab(dailyEntry.kana, slow);
                  }}
                  aria-label="Play daily phrase"
                  className={`grid h-6 w-6 cursor-pointer place-items-center ${
                    isVocal ? "bg-[#39c5bb] text-[#05141c]" : "border border-[#050a18] bg-[#00d4ff] text-[#050a18]"
                  }`}
                >
                  <Volume2 className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDailyIdx((i) => (i + 1) % Math.max(1, DAILY_PICKS.length));
                  }}
                  aria-label="Next daily phrase"
                  className="grid h-6 w-6 cursor-pointer place-items-center border border-white/30 bg-white/10 text-white"
                >
                  <RefreshCw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCenterStudy({
                      kind: "vocab",
                      entry: dailyEntry,
                      vocabPin: { jp: dailyEntry.jp, kana: dailyEntry.kana, zh: dailyEntry.zh, note: dailyEntry.usage },
                    });
                  }}
                  className={`cursor-pointer px-1.5 py-0.5 text-[10px] font-black ${
                    isVocal ? "bg-[#ff3b9a] text-white" : "bg-[#ffe135] text-[#050a18]"
                  }`}
                >
                  {pick("精讲", "Study")}
                </button>
              </div>
            </div>

            {/* 4 个 P5 倾斜汉字战斗键 / 未来电音音游节拍键 */}
            <div className="grid grid-cols-4 gap-1.5">
              {(["pat", "praise", "snack", "cheer"] as LobbyInteractionKind[]).map((kind) => {
                const cfg = LOBBY_INTERACTION_LINES[activeChar][kind];
                const style = ACTION_KANJI[kind];
                return (
                  <button
                    key={`m-act-${kind}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerCompanionInteraction(kind, activeChar);
                    }}
                    className={
                      isVocal
                        ? "vocal-chamfer-sm cursor-pointer border border-[#39c5bb]/65 bg-[#061822]/92 py-1 text-center text-[10px] font-black text-white active:bg-[#39c5bb] active:text-[#05141c]"
                        : "-skew-x-12 cursor-pointer border-2 border-white bg-[#060d1f]/96 py-1 text-center text-[10px] font-black text-white shadow-[2px_2px_0_#050a18] active:bg-[#ffe135] active:text-[#050a18]"
                    }
                  >
                    <span className={isVocal ? "inline-flex items-center gap-0.5" : "inline-flex skew-x-12 items-center gap-0.5"}>
                      <span style={{ color: isVocal ? "#ff3b9a" : style.accent }} className="font-black">
                        {isVocal ? style.note : style.kanji}
                      </span>
                      <span>{isEn ? style.en : cfg.label.slice(0, 2)}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 非对称双主题主指令刀锋：上方 2 大主推刀锋 + 下方 4 战术入口卡片 */}
            <div className="grid grid-cols-2 gap-1.5">
              <Link
                href="/vocab"
                className={
                  isVocal
                    ? "vocal-chamfer-sm vocal-glow-teal relative flex items-center justify-between border border-[#7ef9ff] bg-[#39c5bb] px-3 py-2 text-[#05141c]"
                    : "relative -skew-x-6 flex items-center justify-between border-2 border-[#050a18] bg-[#ffe135] px-3 py-2 text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                }
              >
                <div className={isVocal ? "flex items-center gap-2" : "flex skew-x-6 items-center gap-2"}>
                  <Zap className="h-4 w-4 shrink-0" />
                  <div className="leading-tight">
                    <div className="text-xs font-black">{pick("高频常用词", "Daily Vocab")}</div>
                    <div className="font-mono text-[9px] font-bold opacity-80">{pick("16 场景 · 512 词", "16 Scenes · 512")}</div>
                  </div>
                </div>
                <span className={isVocal ? "font-mono text-[10px] font-black" : "skew-x-6 font-mono text-[10px] font-black"}>→</span>
              </Link>

              <Link
                href="/story"
                className={
                  isVocal
                    ? "vocal-chamfer-sm vocal-glow-pink relative flex items-center justify-between border border-[#ff85c0] bg-[#ff3b9a] px-3 py-2 text-white"
                    : "relative -skew-x-6 flex items-center justify-between border-2 border-white bg-[#ff2e5b] px-3 py-2 text-white shadow-[3px_3px_0_#050a18]"
                }
              >
                <div className={isVocal ? "flex items-center gap-2" : "flex skew-x-6 items-center gap-2"}>
                  <Music2 className="h-4 w-4 shrink-0" />
                  <div className="leading-tight">
                    <div className="text-xs font-black">{pick("音漫解析", "MV Lyrics")}</div>
                    <div className="font-mono text-[9px] font-bold text-white/85">{pick("原版 MV 逐拍唱", "Mora Sync MV")}</div>
                  </div>
                </div>
                <span className={isVocal ? "font-mono text-[10px] font-black" : "skew-x-6 font-mono text-[10px] font-black"}>→</span>
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              <Link
                href="/grammar"
                className={
                  isVocal
                    ? "vocal-chamfer-sm flex flex-col items-center justify-center border border-[#39c5bb]/55 bg-[#061822]/92 py-1.5 text-center"
                    : "flex flex-col items-center justify-center border-2 border-white/65 bg-[#081228]/96 py-1.5 text-center shadow-[2px_2px_0_#050a18]"
                }
              >
                <Compass className={`h-3.5 w-3.5 ${isVocal ? "text-[#39c5bb]" : "text-[#00d4ff]"}`} />
                <span className="mt-0.5 text-[10px] font-black text-white">{pick("语法工坊", "Grammar")}</span>
                <span className="font-mono text-[8px] text-white/55">95 {pick("语法", "Pts")}</span>
              </Link>

              <Link
                href="/exam"
                className={
                  isVocal
                    ? "vocal-chamfer-sm flex flex-col items-center justify-center border border-[#39c5bb]/55 bg-[#061822]/92 py-1.5 text-center"
                    : "flex flex-col items-center justify-center border-2 border-white/65 bg-[#081228]/96 py-1.5 text-center shadow-[2px_2px_0_#050a18]"
                }
              >
                <GraduationCap className={`h-3.5 w-3.5 ${isVocal ? "text-[#ff3b9a]" : "text-[#ffe135]"}`} />
                <span className="mt-0.5 text-[10px] font-black text-white">{pick("JLPT真题", "JLPT")}</span>
                <span className="font-mono text-[8px] text-white/55">N5–N3</span>
              </Link>

              <Link
                href={`/story/${nextEp.id}`}
                className={
                  isVocal
                    ? "vocal-chamfer-sm flex flex-col items-center justify-center border border-[#39c5bb]/55 bg-[#061822]/92 py-1.5 text-center"
                    : "flex flex-col items-center justify-center border-2 border-white/65 bg-[#081228]/96 py-1.5 text-center shadow-[2px_2px_0_#050a18]"
                }
              >
                <Film className={`h-3.5 w-3.5 ${isVocal ? "text-[#7ef9ff]" : "text-[#00d4ff]"}`} />
                <span className="mt-0.5 text-[10px] font-black text-white">{pick("海街剧情", "Story")}</span>
                <span className="font-mono text-[8px] text-white/55">{pick(`第${nextEp.no}话`, `Ep.${nextEp.no}`)}</span>
              </Link>

              <button
                type="button"
                onClick={() => setCourseModalOpen(true)}
                className={
                  isVocal
                    ? "vocal-chamfer-sm flex cursor-pointer flex-col items-center justify-center border border-[#7ef9ff]/60 bg-[#061822]/92 py-1.5 text-center"
                    : "flex cursor-pointer flex-col items-center justify-center border-2 border-[#ffe135]/75 bg-[#081228]/96 py-1.5 text-center shadow-[2px_2px_0_#050a18]"
                }
              >
                <BookOpen className={`h-3.5 w-3.5 ${isVocal ? "text-[#7ef9ff]" : "text-[#ffe135]"}`} />
                <span className="mt-0.5 text-[10px] font-black text-white">{pick("系统课程", "Courses")}</span>
                <span className="font-mono text-[8px] text-[#ffe135]">{ov.doneCount}/{ov.totalLessons}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ==================== 2. 顶部双主题 HUD 栏（桌面端 md+ 完整保留） ==================== */}
      {!hideUi && (
        <header className="relative z-30 hidden shrink-0 flex-wrap items-start justify-between gap-2 px-4 pt-2.5 md:flex lg:flex-nowrap sm:px-5 sm:pt-3">
          {/* 左上：P5 倾斜日历印章 OR 未来电音 BPM 音轨头 */}
          {isVocal ? (
            <div className="p5-hud-top flex items-start gap-2.5">
              {/* 全息葱青 BPM + 日期方块 */}
              <div className="vocal-chamfer vocal-glow-teal relative border border-[#39c5bb] bg-[#061822]/92 px-3 py-1.5 backdrop-blur-md">
                <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold tracking-[0.2em] text-[#5cece6]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ff3b9a] shadow-[0_0_8px_#ff3b9a]" />
                  <span>LIVE · 128 BPM</span>
                </div>
                <div className="mt-0.5 flex items-baseline gap-1 font-mono font-black leading-none">
                  <span className="text-2xl tracking-tight text-white">{dateStamp.month}</span>
                  <span className="text-sm text-[#39c5bb]">.</span>
                  <span className="text-2xl tracking-tight text-[#5cece6]">{dateStamp.day}</span>
                  <span className="ml-1 bg-[#ff3b9a] px-1 py-0.5 text-[9px] text-white">DAY {Math.max(1, ov.streak)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1 pt-0.5">
                <div className="flex shrink-0 items-center gap-1.5">
                  <div className="vocal-chamfer-sm inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#39c5bb]/70 bg-[#061822]/92 py-0.5 pl-1.5 pr-2.5">
                    <span className="shrink-0 overflow-hidden rounded-sm border border-[#39c5bb] bg-white">
                      <img src="/art/chibi-welcome.webp" alt="鯨語" className="h-6 w-6 scale-125 object-cover object-top" />
                    </span>
                    <div className="flex items-baseline gap-1 whitespace-nowrap">
                      <span className="jp text-sm font-black tracking-wide text-white" lang="ja">
                        鯨語
                      </span>
                      <span className="hidden font-mono text-[10px] font-bold tracking-[0.18em] text-[#39c5bb] xl:inline">
                        SYNTH 39
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      randomizeSceneOutfits();
                    }}
                    title={pick("双人随机换装 + 触发全息演出", "Randomize both outfits")}
                    className="vocal-chamfer-sm hidden shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap border border-[#39c5bb] bg-[#39c5bb]/20 px-2 py-1 text-[10px] font-black text-[#7ef9ff] transition-all hover:bg-[#39c5bb] hover:text-[#05141c] sm:inline-flex"
                  >
                    <span>{pick("🎲 随机换装", "🎲 Random")}</span>
                    <span className="bg-[#061822]/85 px-1 font-mono text-[9px] text-[#ff85c0]">
                      {Math.min(TOTAL_WARDROBE_COUNT, triedCount)}/{TOTAL_WARDROBE_COUNT}
                    </span>
                  </button>
                </div>

                {/* 地标音轨条 */}
                <div className="vocal-chamfer-sm inline-flex w-fit items-center gap-2 border-l-2 border-[#39c5bb] bg-[#061822]/90 px-2.5 py-1">
                  <span className="font-mono text-[9px] font-bold text-[#ff3b9a]">STAGE</span>
                  <span className="jp text-xs font-black tracking-wide text-white" lang="ja">
                    {sceneMeta.jp}
                  </span>
                  <span className="h-3 w-px bg-[#39c5bb]/35" />
                  <span className="font-mono text-[10px] font-bold text-[#5cece6]">{sceneShortLabel}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p5-hud-top flex items-start gap-3">
              {/* P5 倾斜黑白高对比日历块 */}
              <div className="p5-shadow relative -rotate-3 border-[2.5px] border-white bg-[#060d1f] px-3 py-1.5">
                <div className="flex items-baseline gap-1 font-mono font-black italic leading-none">
                  <span className="text-2xl tracking-tighter text-white sm:text-[28px]">{dateStamp.month}</span>
                  <span className="text-sm text-[#ff2e5b]">/</span>
                  <span className="text-2xl tracking-tighter text-[#ffe135] sm:text-[28px]">{dateStamp.day}</span>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2 border-t border-white/25 pt-0.5 font-mono text-[9px] font-black tracking-[0.2em]">
                  <span className="text-white/90">{dateStamp.weekday}</span>
                  <span className="bg-[#ff2e5b] px-1 text-white">DAY {Math.max(1, ov.streak)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1 pt-0.5">
                <div className="flex shrink-0 items-center gap-1.5">
                  <div className="p5-shadow-sm inline-flex shrink-0 -skew-x-12 items-center gap-1.5 whitespace-nowrap border-2 border-white bg-[#060d1f] py-0.5 pl-1.5 pr-2.5">
                    <span className="shrink-0 skew-x-12 overflow-hidden border border-[#ffe135] bg-white">
                      <img src="/art/chibi-welcome.webp" alt="鯨語" className="h-6 w-6 scale-125 object-cover object-top" />
                    </span>
                    <div className="skew-x-12 flex items-baseline gap-1 whitespace-nowrap">
                      <span className="jp text-sm font-black tracking-wide text-white" lang="ja">
                        鯨語
                      </span>
                      <span className="hidden font-mono text-[10px] font-black italic tracking-[0.16em] text-[#00d4ff] xl:inline">
                        KUJIRA
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      randomizeSceneOutfits();
                    }}
                    title={pick("同时为汐与菲比随机换装并触发双人动作 GIF + 3.0 原声", "Randomize both outfits with animation & audio")}
                    className="p5-shadow-sm hidden shrink-0 -skew-x-12 cursor-pointer items-center gap-1 whitespace-nowrap border-2 border-[#050a18] bg-[#ffe135] px-2 py-1 text-[10px] font-black text-[#050a18] transition-all hover:-translate-y-0.5 hover:bg-white sm:inline-flex"
                  >
                    <span className="inline-flex skew-x-12 items-center gap-1">
                      <span>{pick("🎲 换装", "🎲 Outfit")}</span>
                      <span className="bg-[#050a18] px-1 font-mono text-[9px] text-[#ffe135]">
                        {Math.min(TOTAL_WARDROBE_COUNT, triedCount)}/{TOTAL_WARDROBE_COUNT}
                      </span>
                    </span>
                  </button>
                </div>

                <div className="p5-shadow-sm inline-flex w-fit rotate-[0.8deg] items-center gap-2 border-l-4 border-[#00d4ff] bg-[#060d1f]/95 px-2.5 py-1">
                  <span className="jp text-xs font-black tracking-wide text-white" lang="ja">
                    {sceneMeta.jp}
                  </span>
                  <span className="h-3 w-px bg-white/25" />
                  <span className="font-mono text-[10px] font-bold text-[#ffe135]">{sceneShortLabel}</span>
                </div>
              </div>
            </div>
          )}

          {/* 中上：4 场景切换器 */}
          <div className="p5-hud-top flex shrink-0 items-center gap-1 pt-0.5">
            {LOBBY_THEMES.map((t) => {
              const active = t.id === theme.id;
              if (isVocal) {
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSwitchTheme(t)}
                    className={`vocal-chamfer-sm relative shrink-0 cursor-pointer whitespace-nowrap border px-2 py-1.5 transition-all duration-150 xl:px-2.5 ${
                      active
                        ? "vocal-glow-teal -translate-y-0.5 border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                        : "border-[#39c5bb]/45 bg-[#061822]/90 text-white/85 hover:-translate-y-0.5 hover:border-[#7ef9ff] hover:text-[#7ef9ff]"
                    }`}
                  >
                    <span className="inline-flex items-baseline gap-1 whitespace-nowrap">
                      <span className={`font-mono text-[9px] font-black ${active ? "text-[#05141c]/75" : "text-[#ff3b9a]"}`}>
                        {t.no}
                      </span>
                      <span className="text-[11px] font-black tracking-wide">{isEn ? t.labelEn : t.label}</span>
                    </span>
                    {active && <span className="absolute inset-x-2 bottom-0 h-[2px] bg-[#ff3b9a]" />}
                  </button>
                );
              }

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSwitchTheme(t)}
                  className={`group relative shrink-0 -skew-x-[14deg] cursor-pointer whitespace-nowrap border-2 px-2 py-1.5 transition-all duration-150 xl:px-2.5 ${
                    active
                      ? "-translate-y-0.5 border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[4px_4px_0_#050a18]"
                      : "border-white/55 bg-[#060d1f]/92 text-white/85 shadow-[3px_3px_0_#050a18] hover:-translate-y-0.5 hover:border-white hover:bg-[#13224a] hover:text-white"
                  }`}
                >
                  <span className="inline-flex skew-x-[14deg] items-baseline gap-1 whitespace-nowrap">
                    <span className={`font-mono text-[9px] font-black ${active ? "text-[#ff2e5b]" : "text-[#00d4ff]"}`}>
                      {t.no}
                    </span>
                    <span className="text-[11px] font-black tracking-wide">{isEn ? t.labelEn : t.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* 右上：4 套主题切换（含一键极简防社死）+ 战术工具栏 */}
          <div className="p5-hud-top flex shrink-0 flex-nowrap items-center gap-1 pt-0.5 xl:gap-1.5">
            {/* 一键直达极简卡片模式（社恐/办公速切） */}
            <button
              type="button"
              onClick={() => handleToggleUiTheme("paper")}
              title={pick("一键切换素雅极简卡片模式（无立绘、办公/地铁隐身）", "Switch to Minimal Stealth Card Mode")}
              className={
                isVocal
                  ? "vocal-chamfer-sm inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap border border-white/60 bg-white/95 px-2 text-[11px] font-black text-[#05141c] transition-all hover:-translate-y-0.5 hover:bg-[#7ef9ff]"
                  : "-skew-x-12 inline-flex h-8 shrink-0 cursor-pointer items-center whitespace-nowrap border-2 border-[#050a18] bg-white px-2 text-[11px] font-black text-[#050a18] shadow-[3px_3px_0_#050a18] transition-all hover:-translate-y-0.5 hover:bg-[#ffe135]"
              }
            >
              <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
                <span>{pick("极简", "Minimal")}</span>
              </span>
            </button>

            <ThemeSwitcher compact />

            {/* 全球一键中/英语言切换 */}
            <button
              type="button"
              onClick={toggleLocale}
              title={pick("Switch UI to English", "切换为中文界面")}
              className={
                isVocal
                  ? "vocal-chamfer-sm inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap border border-[#ff3b9a]/75 bg-[#061822]/90 px-2 font-mono text-[10px] font-black text-white transition-all hover:-translate-y-0.5 hover:bg-[#ff3b9a]"
                  : "-skew-x-12 inline-flex h-8 shrink-0 cursor-pointer items-center whitespace-nowrap border-2 border-white bg-[#060d1f] px-2 font-mono text-[10px] font-black text-[#00d4ff] shadow-[3px_3px_0_#050a18] transition-all hover:-translate-y-0.5 hover:bg-[#00d4ff] hover:text-[#050a18]"
              }
            >
              <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
                <Globe className="h-3 w-3" />
                <span>{locale === "en" ? "EN" : "中"}</span>
              </span>
            </button>

            {theme.id === "default" && (
              <button
                type="button"
                onClick={() => setLive25D((v) => !v)}
                title={pick("切换 2.5D WebGL 活体立绘 / 静态换装立绘", "Toggle 2.5D WebGL Live Rig / Static Outfits")}
                className={
                  isVocal
                    ? `vocal-chamfer-sm shrink-0 cursor-pointer whitespace-nowrap border px-2 py-1.5 text-[11px] font-black transition-all hover:-translate-y-0.5 ${
                        live25D
                          ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c] shadow-[0_0_14px_rgba(57,197,187,0.5)]"
                          : "border-[#39c5bb]/50 bg-[#061822] text-[#7ef9ff]"
                      }`
                    : `-skew-x-12 shrink-0 cursor-pointer whitespace-nowrap border-2 px-2 py-1.5 text-[11px] font-black shadow-[3px_3px_0_#050a18] transition-all hover:-translate-y-0.5 ${
                        live25D
                          ? "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                          : "border-white/60 bg-[#060d1f] text-white hover:border-white"
                      }`
                }
              >
                <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{live25D ? "2.5D" : pick("换装", "Outfits")}</span>
                </span>
              </button>
            )}

            <Link
              href="/rig"
              title={pick("打开 2.5D 动作工坊", "Open 2.5D Motion Studio")}
              aria-label={pick("打开 2.5D 动作工坊", "Open 2.5D Motion Studio")}
              className={
                isVocal
                  ? "vocal-chamfer-sm shrink-0 whitespace-nowrap border border-[#ff3b9a]/75 bg-[#061822]/90 px-2 py-1.5 text-[11px] font-black text-white transition-all hover:-translate-y-0.5 hover:bg-[#ff3b9a]"
                  : "-skew-x-12 shrink-0 whitespace-nowrap border-2 border-[#00d4ff] bg-[#060d1f] px-2 py-1.5 text-[11px] font-black text-white shadow-[3px_3px_0_#050a18] transition-all hover:-translate-y-0.5 hover:bg-[#00d4ff] hover:text-[#050a18]"
              }
            >
              <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
                <Wand2 className={`h-3.5 w-3.5 ${isVocal ? "text-[#39c5bb]" : "text-[#ffe135]"}`} />
                <span className="hidden 2xl:inline">{pick("2.5D 工坊", "2.5D Rig")}</span>
              </span>
            </Link>

            <button
              type="button"
              onClick={toggleSlow}
              title={pick("切换 0.72× 慢速语音", "Toggle 0.72× Slow Audio")}
              aria-label={pick("切换 0.72× 慢速语音", "Toggle 0.72× Slow Audio")}
              className={
                isVocal
                  ? `vocal-chamfer-sm grid h-8 w-8 shrink-0 cursor-pointer place-items-center border transition-all hover:-translate-y-0.5 ${
                      slow
                        ? "border-[#ff3b9a] bg-[#ff3b9a] text-white"
                        : "border-[#39c5bb]/50 bg-[#061822]/90 text-[#7ef9ff] hover:border-[#7ef9ff]"
                    }`
                  : `grid h-8 w-8 shrink-0 -skew-x-12 cursor-pointer place-items-center border-2 shadow-[3px_3px_0_#050a18] transition-all hover:-translate-y-0.5 ${
                      slow
                        ? "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                        : "border-white/55 bg-[#060d1f] text-white hover:border-white"
                    }`
              }
            >
              <Snail className={isVocal ? "h-3.5 w-3.5" : "h-3.5 w-3.5 skew-x-12"} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setHideUi(true);
              }}
              title={pick("纯享赏图模式", "Hide UI (Clean View)")}
              aria-label={pick("纯享赏图模式", "Hide UI (Clean View)")}
              className={
                isVocal
                  ? "vocal-chamfer-sm grid h-8 w-8 shrink-0 cursor-pointer place-items-center border border-[#39c5bb]/50 bg-[#061822]/90 text-[#7ef9ff] transition-all hover:-translate-y-0.5 hover:bg-[#39c5bb] hover:text-[#05141c]"
                  : "grid h-8 w-8 shrink-0 -skew-x-12 cursor-pointer place-items-center border-2 border-white/55 bg-[#060d1f] text-white shadow-[3px_3px_0_#050a18] transition-all hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#050a18]"
              }
            >
              <EyeOff className={isVocal ? "h-3.5 w-3.5" : "h-3.5 w-3.5 skew-x-12"} />
            </button>

            <Link
              href="/me"
              title={pick("我的学习档案", "My Learning Profile")}
              className={
                isVocal
                  ? "vocal-chamfer-sm shrink-0 whitespace-nowrap border border-white/85 bg-white px-2 py-1.5 text-[11px] font-black text-[#05141c] transition-all hover:-translate-y-0.5 hover:border-[#39c5bb] hover:bg-[#39c5bb]"
                  : "-skew-x-12 shrink-0 whitespace-nowrap border-2 border-white bg-white px-2 py-1.5 text-[11px] font-black text-[#050a18] shadow-[3px_3px_0_#050a18] transition-all hover:-translate-y-0.5 hover:bg-[#ffe135]"
              }
            >
              <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
                <UserRound className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">{pick("档案", "Me")}</span>
              </span>
            </Link>
          </div>
        </header>
      )}

      {/* ==================== 3. 核心双栏舞台（桌面端 md+ 完整保留） ==================== */}
      <main className="relative z-20 hidden w-full flex-1 flex-col justify-between gap-4 px-4 pb-4 pt-1 md:flex md:min-h-0 md:flex-row md:items-stretch md:gap-6 sm:px-6 sm:pb-5 2xl:gap-10 2xl:px-8 2xl:pb-7">
        {/* ---------- 左半主舞台 ---------- */}
        <section className="relative flex min-h-[380px] flex-1 flex-col justify-between md:min-h-0">
          {/* 中央前景：对白框 + 双女主立绘 + 互动条 */}
          <div className="relative my-auto flex flex-col items-center justify-center py-1">
            {/* 对白框（双主题差异化形态） */}
            {!hideUi && (
              isVocal ? (
                <div
                  key={speechKey}
                  onClick={() => playCharLine(activeChar, activeSpeech)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      playCharLine(activeChar, activeSpeech);
                    }
                  }}
                  className={`animate-vocal-speech vocal-chamfer group relative mb-4 w-full max-w-[clamp(480px,38vw,720px)] cursor-pointer border bg-[#061822]/92 px-4 pb-3 pt-3.5 backdrop-blur-md transition-transform duration-150 hover:-translate-y-0.5 2xl:mb-6 2xl:px-6 2xl:pb-4 2xl:pt-4 ${
                    activeChar === "shio"
                      ? "vocal-glow-teal border-[#39c5bb]"
                      : "vocal-glow-pink border-[#ff3b9a]"
                  }`}
                >
                  {/* 顶部棱镜全息渐变光带 */}
                  <div className="vocal-prism-bar pointer-events-none absolute inset-x-0 top-0 h-[3px]" />

                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`vocal-chamfer-sm px-2 py-0.5 font-mono text-[10px] font-black tracking-wide ${
                          activeChar === "shio"
                            ? "bg-[#39c5bb] text-[#05141c]"
                            : "bg-[#ff3b9a] text-white"
                        }`}
                      >
                        ♪ VOCAL // {activeCharDisplayName}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-[#7ef9ff]">{activeSpeechTag}</span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 border border-[#39c5bb]/50 bg-[#39c5bb]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#7ef9ff]">
                      {speakingChar === activeChar ? (
                        <span aria-label="Playing voice" className="inline-flex h-3 items-end gap-[2px]">
                          <span className="animate-voice-bar h-2.5 w-[2.5px] bg-[#39c5bb]" />
                          <span className="animate-voice-bar h-2.5 w-[2.5px] bg-white" style={{ animationDelay: "0.14s" }} />
                          <span className="animate-voice-bar h-2.5 w-[2.5px] bg-[#ff3b9a]" style={{ animationDelay: "0.28s" }} />
                        </span>
                      ) : (
                        <Volume2 className="h-3 w-3 text-[#39c5bb]" />
                      )}
                      <span>{speakingChar === activeChar ? "SYNTH ON" : pick("3.0 原声", "3.0 Voice")}</span>
                    </span>
                  </div>

                  <p className="jp text-[15px] font-black leading-snug text-white sm:text-base 2xl:text-xl" lang="ja">
                    <KaraokeSentence
                      text={activeSpeech.jp}
                      altMatchText={activeSpeech.kana}
                      role={activeChar}
                      audioUrl={activeSpeech.audioUrl}
                    />
                  </p>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <span className="jp text-[11px] font-semibold text-[#7ef9ff] 2xl:text-xs" lang="ja">
                      {activeSpeech.kana}
                    </span>
                    <span className="text-xs font-semibold text-white/85 2xl:text-sm">{activeSpeechTranslation}</span>
                  </div>
                </div>
              ) : (
                <div
                  key={speechKey}
                  onClick={() => playCharLine(activeChar, activeSpeech)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      playCharLine(activeChar, activeSpeech);
                    }
                  }}
                  className={`animate-p5-speech group relative mb-4 w-full max-w-[clamp(480px,38vw,720px)] cursor-pointer border-[2.5px] border-white bg-[#060d1f]/96 px-4 pb-3 pt-4 transition-transform duration-150 hover:-translate-y-0.5 2xl:mb-6 2xl:px-6 2xl:pb-4 2xl:pt-5 ${
                    activeChar === "shio" ? "p5-shadow-cyan" : "p5-shadow-crimson"
                  }`}
                >
                  <div
                    style={{ backgroundColor: activeChar === "shio" ? "#00d4ff" : "#ff2e5b" }}
                    className="p5-shadow-sm absolute -top-3.5 left-3 -rotate-2 border-2 border-[#050a18] px-3 py-0.5 text-[11px] font-black tracking-wide"
                  >
                    <span className={activeChar === "phoebe" ? "text-white" : "text-[#050a18]"}>
                      ★ {activeCharDisplayName} // {activeSpeechTag}
                    </span>
                  </div>

                  <div className="absolute -top-3 right-3 inline-flex -skew-x-12 items-center gap-1.5 border-2 border-white bg-[#060d1f] px-2.5 py-0.5 text-[10px] font-black text-[#ffe135]">
                    <span className="inline-flex skew-x-12 items-center gap-1.5">
                      {speakingChar === activeChar ? (
                        <span aria-label="Playing voice" className="inline-flex h-3 items-end gap-[2px]">
                          <span className="animate-voice-bar h-2.5 w-[2.5px] bg-[#00d4ff]" />
                          <span className="animate-voice-bar h-2.5 w-[2.5px] bg-[#ffe135]" style={{ animationDelay: "0.14s" }} />
                          <span className="animate-voice-bar h-2.5 w-[2.5px] bg-[#ff2e5b]" style={{ animationDelay: "0.28s" }} />
                        </span>
                      ) : (
                        <Volume2 className="h-3 w-3 text-[#00d4ff]" />
                      )}
                      <span>{speakingChar === activeChar ? "VOICE ON" : pick("3.0 原声", "3.0 Voice")}</span>
                    </span>
                  </div>

                  <p className="jp text-[15px] font-black leading-snug text-white sm:text-base 2xl:text-xl" lang="ja">
                    <KaraokeSentence
                      text={activeSpeech.jp}
                      altMatchText={activeSpeech.kana}
                      role={activeChar}
                      audioUrl={activeSpeech.audioUrl}
                    />
                  </p>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <span className="jp text-[11px] font-semibold text-[#7dd3fc] 2xl:text-xs" lang="ja">
                      {activeSpeech.kana}
                    </span>
                    <span className="text-xs font-bold text-white/85 2xl:text-sm">{activeSpeechTranslation}</span>
                  </div>

                  <div
                    aria-hidden
                    className={`pointer-events-none absolute -bottom-[11px] h-4 w-4 rotate-45 border-b-[2.5px] border-r-[2.5px] border-white bg-[#060d1f] transition-all duration-300 ${
                      activeChar === "shio" ? "left-[28%]" : "left-[70%]"
                    }`}
                  />
                </div>
              )
            )}

            {/* 双女主高清 Q 版看板娘（原创鲸鱼娘·汐 & 菲比，无任何版权风险角色） */}
            <div
              style={{
                transform: `translate3d(${(parallax.x * 14).toFixed(1)}px, ${(parallax.y * 6).toFixed(1)}px, 0)`,
              }}
              className="flex items-end justify-center gap-4 transition-transform duration-300 ease-out sm:gap-12 2xl:gap-20"
            >
              {(["shio", "phoebe"] as GalCharId[]).map((char) => {
                const isSelected = activeChar === char;
                const use25D = live25D && theme.id === "default";
                const wardrobe = getLobbyWardrobe(theme.id, char);
                const curOutfitIdx = wardrobeIdx[theme.id]?.[char] ?? 0;
                const curItem = wardrobe[curOutfitIdx % wardrobe.length];
                const gif = oneShotGif[char];
                const gifSrc = gif
                  ? `${gif.url}${gif.url.includes("?") ? "&" : "?"}t=${encodeURIComponent(gif.key)}`
                  : null;
                const meta = GAL_CHARACTERS[char];
                const charBursts = bursts.filter((b) => b.char === char);

                return (
                  <div key={char} className="group relative flex flex-col items-center">
                    {/* 互动飘字特效（单角色最多保留最新 1 条，避免连点堆叠撞到对白框） */}
                    {charBursts.slice(-1).map((b) => (
                      <div
                        key={b.id}
                        className={
                          isVocal
                            ? `animate-vocal-burst vocal-chamfer-sm pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap border px-3 py-0.5 font-mono text-xs font-black tracking-wider ${
                                b.tone === "sun"
                                  ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c] shadow-[0_0_20px_rgba(57,197,187,0.8)]"
                                  : "border-[#ff85c0] bg-[#ff3b9a] text-white shadow-[0_0_20px_rgba(255,59,154,0.8)]"
                              }`
                            : `animate-p5-burst p5-shadow-sm pointer-events-none absolute top-4 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap border-2 border-[#050a18] px-3 py-0.5 font-mono text-xs font-black italic tracking-wide ${
                                b.tone === "sun"
                                  ? "bg-[#ffe135] text-[#050a18]"
                                  : "bg-[#ff2e5b] text-white"
                              }`
                        }
                      >
                        {b.text}
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerHeroineGreeting(char);
                      }}
                      title={
                        use25D
                          ? `点击与${meta.name}打招呼`
                          : `点击切换${meta.name}服装（当前：${curItem.name} ${curOutfitIdx + 1}/${wardrobe.length}）`
                      }
                      className="relative flex cursor-pointer flex-col items-center focus:outline-none"
                    >
                      {use25D ? (
                        <Anime25DActor
                          char={char}
                          psdUrl={`/art/rig/${char}.psd`}
                          expression={rigExpr[char]}
                          className={`h-[clamp(210px,38dvh,480px)] w-[clamp(210px,38dvh,480px)] transition-transform duration-300 group-hover:-translate-y-1 ${
                            isSelected
                              ? isVocal
                                ? "drop-shadow-[0_14px_30px_rgba(57,197,187,0.52)]"
                                : "drop-shadow-[0_18px_32px_rgba(0,212,255,0.42)]"
                              : "drop-shadow-[0_14px_24px_rgba(0,0,0,0.5)]"
                          }`}
                        />
                      ) : (
                        <LayeredLobbySprite
                          spriteSrc={curItem.sprite}
                          gifSrc={gifSrc}
                          gifKey={gif?.key}
                          alt={`${meta.name} - ${curItem.name}`}
                          isSelected={isSelected}
                          isVocal={isVocal}
                        />
                      )}
                    </button>

                    {/* 脚下服装铭牌 + 6 套直选指示 */}
                    {!hideUi && (
                      <div className="mt-1 flex flex-col items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            selectCharOutfit(char, curOutfitIdx + 1, theme.id);
                          }}
                          title="点击切换下一套服装并播放专属 GIF"
                          className={
                            isVocal
                              ? `vocal-chamfer-sm cursor-pointer border px-2.5 py-0.5 text-[10px] font-black transition-all hover:-translate-y-0.5 ${
                                  isSelected
                                    ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c] shadow-[0_0_14px_rgba(57,197,187,0.55)]"
                                    : "border-[#39c5bb]/55 bg-[#061822]/90 text-white hover:border-[#7ef9ff]"
                                }`
                              : `-skew-x-12 cursor-pointer border-2 px-2.5 py-0.5 text-[10px] font-black shadow-[3px_3px_0_#050a18] transition-all hover:-translate-y-0.5 ${
                                  isSelected
                                    ? "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                                    : "border-white/70 bg-[#060d1f] text-white hover:border-[#ffe135]"
                                }`
                          }
                        >
                          <span className={isVocal ? "inline-flex items-center gap-1.5" : "inline-flex skew-x-12 items-center gap-1.5"}>
                            <span>
                              {use25D
                                ? isEn
                                  ? `${EN_CHAR_NAME[char]} · Outfit`
                                  : `${char === "shio" ? "汐" : "菲比"} · 换装`
                                : isEn
                                ? EN_WARDROBE_DATA[curItem.id]?.name ?? curItem.name
                                : curItem.name}
                            </span>
                            <span
                              className={`px-1 font-mono text-[9px] ${
                                isVocal
                                  ? isSelected
                                    ? "bg-[#05141c] text-[#7ef9ff]"
                                    : "bg-[#39c5bb]/20 text-[#7ef9ff]"
                                  : isSelected
                                  ? "bg-[#050a18] text-[#ffe135]"
                                  : "bg-white/15 text-[#00d4ff]"
                              }`}
                            >
                              {use25D ? "2.5D" : `${curOutfitIdx + 1}/${wardrobe.length}`}
                            </span>
                          </span>
                        </button>

                        <div className="flex items-center gap-1.5 px-1">
                          {wardrobe.map((w, wi) => {
                            const activeDot = !use25D && wi === curOutfitIdx;
                            if (isVocal) {
                              return (
                                <button
                                  key={w.id}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    selectCharOutfit(char, wi, theme.id);
                                  }}
                                  title={w.name}
                                  aria-label={`切换${meta.name}服装：${w.name}`}
                                  className={`h-1.5 cursor-pointer rounded-full transition-all duration-150 ${
                                    activeDot
                                      ? "w-4 bg-[#39c5bb] shadow-[0_0_10px_#39c5bb]"
                                      : "w-1.5 bg-[#39c5bb]/40 hover:bg-[#ff3b9a]"
                                  }`}
                                />
                              );
                            }
                            return (
                              <button
                                key={w.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectCharOutfit(char, wi, theme.id);
                                }}
                                title={w.name}
                                aria-label={`切换${meta.name}服装：${w.name}`}
                                className={`h-2 w-2 rotate-45 cursor-pointer border transition-all duration-150 ${
                                  activeDot
                                    ? "scale-125 border-[#050a18] bg-[#ffe135] shadow-[1px_1px_0_#ff2e5b]"
                                    : "border-white/60 bg-[#060d1f]/80 hover:scale-125 hover:bg-[#00d4ff]"
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 角色互动指令条（P5 汉字战斗钮 OR 未来电音音游节拍键） */}
            {!hideUi && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                <span
                  className={
                    isVocal
                      ? "vocal-chamfer-sm border border-[#39c5bb]/50 bg-[#061822]/90 px-2.5 py-1 font-mono text-[10px] font-bold text-[#7ef9ff]"
                      : "-skew-x-12 border border-white/40 bg-[#060d1f] px-2.5 py-1 font-mono text-[10px] font-black text-white/90"
                  }
                >
                  <span className={isVocal ? "" : "inline-block skew-x-12"}>
                    {isVocal ? "BEAT // " : "ACT // "}
                    <strong className={isVocal ? "text-[#ff85c0]" : "text-[#ffe135]"}>
                      {activeChar === "shio" ? "SHIO" : "PHOEBE"}
                    </strong>
                  </span>
                </span>
                {(["pat", "praise", "snack", "cheer"] as LobbyInteractionKind[]).map((kind) => {
                  const cfg = LOBBY_INTERACTION_LINES[activeChar][kind];
                  const style = ACTION_KANJI[kind];
                  if (isVocal) {
                    return (
                      <button
                        key={kind}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerCompanionInteraction(kind, activeChar);
                        }}
                        className="vocal-chamfer-sm group cursor-pointer border border-[#39c5bb]/65 bg-[#061822]/92 px-3 py-1 text-[11px] font-black text-white transition-all duration-150 hover:-translate-y-0.5 hover:border-[#7ef9ff] hover:bg-[#39c5bb] hover:text-[#05141c] hover:shadow-[0_0_18px_rgba(57,197,187,0.65)]"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <span className="font-mono text-xs font-black text-[#ff3b9a] group-hover:text-[#05141c]">
                            {style.note}
                          </span>
                          <span>{isEn ? style.en : cfg.label}</span>
                        </span>
                      </button>
                    );
                  }
                  return (
                    <button
                      key={kind}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerCompanionInteraction(kind, activeChar);
                      }}
                      className="group -skew-x-12 cursor-pointer border-2 border-white bg-[#060d1f]/95 px-3 py-1 text-[11px] font-black text-white shadow-[3px_3px_0_#050a18] transition-all duration-150 hover:-translate-y-1 hover:-rotate-1 hover:border-[#050a18] hover:bg-[#ffe135] hover:text-[#050a18] hover:shadow-[4px_4px_0_#ff2e5b]"
                    >
                      <span className="inline-flex skew-x-12 items-center gap-1.5">
                        <span
                          style={{ color: style.accent }}
                          className="jp text-xs font-black group-hover:text-[#ff2e5b]"
                          lang="ja"
                        >
                          {style.kanji}
                        </span>
                        <span>{isEn ? style.en : cfg.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 左下角：羁绊同步条 + 每日精听条 */}
          {!hideUi && (
            <div className="p5-hud-bottom flex w-full max-w-[clamp(500px,38vw,740px)] flex-col gap-2 2xl:gap-3">
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  {
                    id: "shio" as GalCharId,
                    name: pick("汐", "Shio"),
                    rank: shioRank,
                    pts: affinity.shio,
                    p5Color: "#00d4ff",
                    vocalColor: "#39c5bb",
                  },
                  {
                    id: "phoebe" as GalCharId,
                    name: pick("菲比", "Phoebe"),
                    rank: phoebeRank,
                    pts: affinity.phoebe,
                    p5Color: "#c084fc",
                    vocalColor: "#ff3b9a",
                  },
                ].map((c, idx) => {
                  const barColor = isVocal ? c.vocalColor : c.p5Color;
                  return (
                    <div
                      key={c.id}
                      className={
                        isVocal
                          ? "vocal-chamfer-sm border border-[#39c5bb]/55 bg-[#061822]/92 px-3 py-1.5 backdrop-blur-md"
                          : `p5-shadow-sm border-2 border-white/80 bg-[#060d1f]/94 px-3 py-1.5 ${
                              idx === 0 ? "-rotate-[0.8deg]" : "rotate-[0.6deg]"
                            }`
                      }
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-black">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            style={{ backgroundColor: barColor }}
                            className={`px-1 font-mono text-[9px] font-black ${
                              isVocal && c.id === "phoebe" ? "text-white" : "text-[#050a18]"
                            }`}
                          >
                            {isVocal ? `SYNC ${c.rank.level}` : `RANK ${c.rank.level}`}
                          </span>
                          <span className="text-white">{c.name}</span>
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((st) => (
                            <Star
                              key={st}
                              className={`h-2.5 w-2.5 ${
                                st <= c.rank.level
                                  ? isVocal
                                    ? "fill-[#39c5bb] text-[#39c5bb]"
                                    : "fill-[#ffe135] text-[#ffe135]"
                                  : "text-white/25"
                              }`}
                            />
                          ))}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className={`h-1.5 flex-1 overflow-hidden bg-white/15 ${isVocal ? "rounded-full" : "-skew-x-12"}`}>
                          <div
                            className="h-full transition-all duration-500"
                            style={{
                              width: `${Math.max(12, c.rank.pct)}%`,
                              backgroundColor: barColor,
                            }}
                          />
                        </div>
                        <span className="font-mono text-[9px] font-bold text-white/65">{c.pts}pt</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 每日精听栏 */}
              <div
                className={
                  isVocal
                    ? "vocal-chamfer vocal-glow-teal relative flex items-center justify-between gap-3 border border-[#39c5bb] bg-[#061822]/94 px-3.5 py-2 backdrop-blur-md"
                    : "p5-shadow relative flex items-center justify-between gap-3 border-2 border-white bg-[#060d1f]/96 px-3.5 py-2"
                }
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isVocal ? (
                      <span className="vocal-chamfer-sm bg-[#39c5bb] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#05141c]">
                        {pick("♪ DAILY LYRIC // 每日精听", "♪ DAILY LYRIC")}
                      </span>
                    ) : (
                      <span className="-skew-x-12 bg-[#ffe135] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#050a18]">
                        <span className="inline-block skew-x-12">{pick("DAILY // 每日精听", "DAILY PHRASE")}</span>
                      </span>
                    )}
                    <span className={`font-mono text-[10px] font-black ${isVocal ? "text-[#ff85c0]" : "text-[#00d4ff]"}`}>
                      {dailyEntry.level} · {isEn ? EN_GLOSSARY_REGISTER[dailyEntry.register] : dailyEntry.register}
                    </span>
                    <PitchBadge pitch={dailyEntry.pitch} />
                  </div>
                  <div className="mt-1 flex flex-wrap items-baseline gap-2">
                    <span className="jp text-[15px] font-black text-white" lang="ja">
                      {dailyEntry.jp}
                    </span>
                    <span className={`jp text-[11px] font-semibold ${isVocal ? "text-[#7ef9ff]" : "text-[#7dd3fc]"}`} lang="ja">
                      {dailyEntry.kana}
                    </span>
                    <span className={`truncate text-xs font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                      {isEn ? EN_DAILY_GLOSSARY[dailyEntry.jp] ?? dailyEntry.zh : dailyEntry.zh}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakGalgameVocab(dailyEntry.kana, slow)}
                    title="播放离线 3.0 原声"
                    className={
                      isVocal
                        ? "vocal-chamfer-sm grid h-8 w-8 cursor-pointer place-items-center bg-[#39c5bb] text-[#05141c] shadow-[0_0_12px_rgba(57,197,187,0.55)] transition-transform hover:-translate-y-0.5 hover:bg-white"
                        : "grid h-8 w-8 -skew-x-12 cursor-pointer place-items-center border-2 border-[#050a18] bg-[#00d4ff] text-[#050a18] shadow-[2px_2px_0_#050a18] transition-transform hover:-translate-y-0.5 hover:bg-white"
                    }
                  >
                    <Volume2 className={isVocal ? "h-4 w-4" : "h-4 w-4 skew-x-12"} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDailyIdx((i) => (i + 1) % Math.max(1, DAILY_PICKS.length))}
                    title="换一句"
                    className={
                      isVocal
                        ? "vocal-chamfer-sm grid h-8 w-8 cursor-pointer place-items-center border border-[#39c5bb]/60 bg-[#061822] text-[#7ef9ff] transition-transform hover:-translate-y-0.5 hover:border-[#ff3b9a] hover:text-[#ff85c0]"
                        : "grid h-8 w-8 -skew-x-12 cursor-pointer place-items-center border-2 border-white/70 bg-[#060d1f] text-white shadow-[2px_2px_0_#050a18] transition-transform hover:-translate-y-0.5 hover:border-[#ffe135] hover:text-[#ffe135]"
                    }
                  >
                    <RefreshCw className={isVocal ? "h-3.5 w-3.5" : "h-3.5 w-3.5 skew-x-12"} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCenterStudy({
                        kind: "vocab",
                        entry: dailyEntry,
                        vocabPin: { jp: dailyEntry.jp, kana: dailyEntry.kana, zh: dailyEntry.zh, note: dailyEntry.usage },
                      })
                    }
                    className={
                      isVocal
                        ? "vocal-chamfer-sm inline-flex h-8 cursor-pointer items-center gap-1 bg-[#ff3b9a] px-2.5 text-[11px] font-black text-white shadow-[0_0_12px_rgba(255,59,154,0.55)] transition-transform hover:-translate-y-0.5 hover:bg-white hover:text-[#05141c]"
                        : "inline-flex h-8 -skew-x-12 cursor-pointer items-center border-2 border-[#050a18] bg-[#ffe135] px-2.5 text-[11px] font-black text-[#050a18] shadow-[2px_2px_0_#050a18] transition-transform hover:-translate-y-0.5 hover:bg-white"
                    }
                  >
                    <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
                      <BookOpen className="h-3.5 w-3.5" /> {pick("精讲", "Study")}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ---------- 右半舞台：按当前主题切换 P5 斜切主指令 OR 未来电音全息音轨台 ---------- */}
        {!hideUi &&
          (isVocal ? (
            <VocalCommandMenu
              nextEp={nextEp}
              doneEpCount={doneEpCount}
              completedEpisodes={completedEpisodes}
              nextLesson={nextLesson}
              doneLessonCount={ov.doneCount}
              totalLessonCount={ov.totalLessons}
              dueCount={ov.dueCount}
              unlockedCgCount={unlockedCgs.length}
              savedVocabCount={savedVocab.length}
              onOpenCourseModal={() => setCourseModalOpen(true)}
            />
          ) : (
            <P5CommandMenu
              nextEp={nextEp}
              doneEpCount={doneEpCount}
              completedEpisodes={completedEpisodes}
              nextLesson={nextLesson}
              doneLessonCount={ov.doneCount}
              totalLessonCount={ov.totalLessons}
              dueCount={ov.dueCount}
              unlockedCgCount={unlockedCgs.length}
              savedVocabCount={savedVocab.length}
              onOpenCourseModal={() => setCourseModalOpen(true)}
            />
          ))}
      </main>

      {/* 系统课程全量目录：五卷 GSAP 手风琴画廊弹窗 */}
      <LobbyCourseModal open={courseModalOpen} onClose={() => setCourseModalOpen(false)} />

      {/* 每日一句居中深度精讲卡弹窗 */}
      <CenterStudyCardModal
        target={centerStudy}
        sceneOutfit={theme.id}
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
    </div>
  );
}

/**
 * 静态立绘垫底 + 动作 GIF 就绪后无缝切换组件
 */
function LayeredLobbySprite({
  spriteSrc,
  gifSrc,
  gifKey,
  alt,
  isSelected,
  isVocal,
}: {
  spriteSrc: string;
  gifSrc: string | null;
  gifKey?: string;
  alt: string;
  isSelected: boolean;
  isVocal: boolean;
}) {
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const showGif = Boolean(gifSrc && gifKey && loadedKey === gifKey);

  const sharedCls = `h-[clamp(186px,36dvh,460px)] w-auto object-contain transition-all duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.04] ${
    isSelected
      ? isVocal
        ? "scale-[1.03] drop-shadow-[0_14px_28px_rgba(57,197,187,0.52)]"
        : "scale-[1.03] drop-shadow-[0_18px_30px_rgba(0,212,255,0.45)]"
      : "opacity-95 drop-shadow-[0_14px_24px_rgba(0,0,0,0.5)]"
  }`;

  return (
    <div className="relative inline-flex items-end justify-center">
      <img
        src={spriteSrc}
        alt={alt}
        draggable={false}
        className={`${sharedCls} ${showGif ? "opacity-0" : "opacity-100"}`}
      />
      {gifSrc && gifKey && (
        <img
          key={gifKey}
          src={gifSrc}
          alt={alt}
          draggable={false}
          onLoad={() => setLoadedKey(gifKey)}
          onError={() => setLoadedKey(null)}
          className={`pointer-events-none absolute inset-0 mx-auto ${sharedCls} ${
            showGif ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}

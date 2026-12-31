"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronRight,
  FastForward,
  Film,
  ListMusic,
  Maximize2,
  Music2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sliders,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { ANIME_MEDIA_TRACKS, type AnimeMediaTrack, type AnimeStudyAct } from "@/data/animeMediaData";
import { getActiveBeatIndex, parseLrc, splitToMoraBeats, type MoraBeat } from "@/lib/moraEngine";
import { useI18n } from "@/lib/i18n";
import { useStory } from "@/store/useStory";

const CALIBRATION_STORAGE_KEY = "kujira-editorial-cinema-calib-v5";

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function groupBeatsIntoPhrases(beats: MoraBeat[]): { startIdx: number; items: { beat: MoraBeat; idx: number }[] }[] {
  const groups: { startIdx: number; items: { beat: MoraBeat; idx: number }[] }[] = [];
  beats.forEach((beat, idx) => {
    if (groups.length === 0 || beat.gapBefore) {
      groups.push({ startIdx: idx, items: [{ beat, idx }] });
    } else {
      groups[groups.length - 1].items.push({ beat, idx });
    }
  });
  return groups;
}

type SideSheet = "none" | "lyrics" | "grammar" | "calib";

export function AnimeLyricStage({
  onSwitchToGalgame,
}: {
  onSwitchToGalgame?: () => void;
}) {
  const { isEn, pick } = useI18n();
  const lobbyUiTheme = useStory((s) => s.lobbyUiTheme);
  const isVocal = (lobbyUiTheme ?? "paper") === "vocal";
  const [trackIdx, setTrackIdx] = useState(0);
  const baseTrack: AnimeMediaTrack = ANIME_MEDIA_TRACKS[trackIdx] ?? ANIME_MEDIA_TRACKS[0];

  // 本地自定义原片 / LRC 歌词扩展
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [customVideoName, setCustomVideoName] = useState<string | null>(null);
  const [customActs, setCustomActs] = useState<AnimeStudyAct[] | null>(null);
  const [offsetSec, setOffsetSec] = useState(0);

  // 播放器状态
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lyricRowRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [loopLine, setLoopLine] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(429);
  const [selectedIdx, setSelectedIdx] = useState(0);

  // 界面状态
  const [showZhAid, setShowZhAid] = useState(true);
  const [activeSheet, setActiveSheet] = useState<SideSheet>("none");
  const [mobileDockTab, setMobileDockTab] = useState<"grammar" | "nearby">("grammar");
  const [dragHover, setDragHover] = useState(false);
  const [lrcInput, setLrcInput] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2200);
  }, []);

  // 切歌时重置播放状态并加载对应校准偏移
  useEffect(() => {
    setPlaying(false);
    setCurrentTime(0);
    setSelectedIdx(0);
    setLoopLine(false);
    setCustomActs(null);
    if (customVideoUrl) {
      URL.revokeObjectURL(customVideoUrl);
      setCustomVideoUrl(null);
      setCustomVideoName(null);
    }
    try {
      const raw = localStorage.getItem(`${CALIBRATION_STORAGE_KEY}:${baseTrack.id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { offsetSec?: number };
        setOffsetSec(typeof parsed.offsetSec === "number" ? parsed.offsetSec : 0);
      } else {
        setOffsetSec(0);
      }
    } catch {
      setOffsetSec(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseTrack.id]);

  const saveOffset = useCallback(
    (next: number) => {
      setOffsetSec(next);
      try {
        localStorage.setItem(`${CALIBRATION_STORAGE_KEY}:${baseTrack.id}`, JSON.stringify({ offsetSec: next }));
      } catch {
        // ignore
      }
    },
    [baseTrack.id]
  );

  const acts = useMemo<AnimeStudyAct[]>(() => {
    const raw = customActs ?? baseTrack.acts;
    return raw.map((a) => ({
      ...a,
      startSec: Math.max(0, Number((a.startSec + offsetSec).toFixed(2))),
      endSec: Math.max(0.5, Number((a.endSec + offsetSec).toFixed(2))),
      beatTimes: a.beatTimes
        ? a.beatTimes.map((t) => Math.max(0, Number((t + offsetSec).toFixed(2))))
        : undefined,
    }));
  }, [baseTrack.acts, customActs, offsetSec]);

  const activeVideoSrc = customVideoUrl ?? baseTrack.videoSrc;

  // 30ms 渲染帧补偿（仅抵消 React + 60Hz 画面合成延迟，所有起止与逐拍时间戳均已直接精校至真实人声开口点）
  const syncTime = currentTime + 0.03;

  const singingIdx = useMemo(() => {
    return acts.findIndex((a) => syncTime >= a.startSec && syncTime <= a.endSec);
  }, [acts, syncTime]);

  // 下一句即将开唱：在常规句间短换气（≤ 4.5s）期间立刻提前预载下一句，绝不切回“间奏页”也不淡入延迟！
  const nextUpcomingIdx = useMemo(() => {
    if (singingIdx >= 0) return -1;
    return acts.findIndex((a) => a.startSec > syncTime);
  }, [acts, syncTime, singingIdx]);

  const nextUpcomingAct = nextUpcomingIdx >= 0 ? acts[nextUpcomingIdx] : null;
  const isLongInterlude =
    singingIdx < 0 && nextUpcomingAct !== null && nextUpcomingAct.startSec - syncTime > 4.5;

  // 正在唱 -> 显示当前句；短换气(≤4.5s) -> 提前把下一句稳稳挂在屏幕上待唱；长间奏 -> 显示间奏倒计时
  const displayIdx =
    singingIdx >= 0
      ? singingIdx
      : !isLongInterlude && nextUpcomingIdx >= 0
      ? nextUpcomingIdx
      : selectedIdx;
  const currentAct = acts[displayIdx] ?? acts[0];
  const prevAct = displayIdx > 0 ? acts[displayIdx - 1] : null;

  const moraBeats = useMemo(() => splitToMoraBeats(currentAct?.kanaSpaced ?? ""), [currentAct?.kanaSpaced]);
  const phraseGroups = useMemo(() => groupBeatsIntoPhrases(moraBeats), [moraBeats]);

  const activeBeatIdx = useMemo(() => {
    if (singingIdx < 0 || !currentAct) return -1;
    const customBeats =
      currentAct.beatTimes && currentAct.beatTimes.length === moraBeats.length ? currentAct.beatTimes : undefined;
    return getActiveBeatIndex(moraBeats, syncTime, currentAct.startSec, currentAct.endSec, customBeats);
  }, [singingIdx, currentAct, syncTime, moraBeats]);

  useEffect(() => {
    if (singingIdx >= 0) {
      setSelectedIdx(singingIdx);
      if (activeSheet === "lyrics") {
        lyricRowRefs.current[singingIdx]?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [singingIdx, activeSheet]);

  // 60fps 精准同步原片时间与单句循环
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const v = videoRef.current;
      if (v) {
        const t = v.currentTime;
        setCurrentTime(t);
        if (loopLine && !v.paused) {
          const target = acts[selectedIdx];
          if (target && t >= target.endSec) {
            v.currentTime = target.startSec;
          }
        }
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [acts, loopLine, selectedIdx]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = slowMode ? 0.75 : 1.0;
  }, [slowMode]);

  const syncPlay = useCallback(async () => {
    const v = videoRef.current;
    if (!v) return;
    try {
      await v.play();
      setPlaying(true);
    } catch {
      // autoplay blocked
    }
  }, []);

  const syncPause = useCallback(() => {
    videoRef.current?.pause();
    setPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (playing) syncPause();
    else syncPlay();
  }, [playing, syncPause, syncPlay]);

  const seekTo = useCallback(
    (sec: number, autoPlay = true) => {
      const clamped = Math.max(0, Math.min(duration || 430, sec));
      if (videoRef.current) videoRef.current.currentTime = clamped;
      setCurrentTime(clamped);
      if (autoPlay) syncPlay();
    },
    [duration, syncPlay]
  );

  const jumpToLine = useCallback(
    (idx: number) => {
      const act = acts[idx];
      if (!act) return;
      setSelectedIdx(idx);
      seekTo(Math.max(0, act.startSec - 0.06), true);
    },
    [acts, seekTo]
  );

  const jumpToBeat = useCallback(
    (beatIndex: number) => {
      if (!currentAct || moraBeats.length === 0) return;
      if (currentAct.beatTimes && currentAct.beatTimes[beatIndex] !== undefined) {
        seekTo(currentAct.beatTimes[beatIndex], true);
        return;
      }
      const totalW = moraBeats.reduce((s, b) => s + b.weight, 0) || 1;
      let acc = 0;
      for (let i = 0; i < beatIndex; i++) acc += moraBeats[i].weight;
      const targetSec = currentAct.startSec + (acc / totalW) * Math.max(0.5, currentAct.endSec - currentAct.startSec);
      seekTo(targetSec, true);
    },
    [currentAct, moraBeats, seekTo]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeSheet !== "none") {
        e.preventDefault();
        setActiveSheet("none");
        return;
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        jumpToLine(Math.max(0, displayIdx - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        jumpToLine(Math.min(acts.length - 1, displayIdx + 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeSheet, acts.length, displayIdx, jumpToLine, togglePlay]);

  const handleLocalFile = useCallback(
    (file: File) => {
      if (customVideoUrl) URL.revokeObjectURL(customVideoUrl);
      const url = URL.createObjectURL(file);
      setCustomVideoUrl(url);
      setCustomVideoName(file.name.replace(/\.[^.]+$/, ""));
      setPlaying(false);
      showToast(pick(`已载入本地原片：${file.name}`, `Loaded: ${file.name}`));
    },
    [customVideoUrl, pick, showToast]
  );

  const handleImportLrc = () => {
    const parsed = parseLrc(lrcInput);
    if (parsed.length === 0) {
      showToast(pick("未检测到 [mm:ss.xx] 格式时间轴", "No [mm:ss.xx] LRC lines found"));
      return;
    }
    const built: AnimeStudyAct[] = parsed.map((line, i) => {
      const parts = line.text.split("|").map((s) => s.trim());
      const jp = parts[0] || line.text;
      const kanaSpaced = parts[1] || jp;
      const zh = parts[2] || pick("原版歌词跟唱", "Original lyric line");
      const nextTime = parsed[i + 1]?.timeSec ?? line.timeSec + 6.0;
      return {
        id: `lrc-${i + 1}`,
        actNo: i + 1,
        sectionZh: "LRC",
        sectionEn: "LRC",
        labelZh: String(i + 1).padStart(2, "0"),
        labelEn: String(i + 1).padStart(2, "0"),
        startSec: line.timeSec,
        endSec: Math.max(line.timeSec + 1.2, nextTime - 0.12),
        jp,
        kanaSpaced,
        zh,
        en: zh,
        commentaryZh: pick("自定义 LRC 同步句，点任意音拍跳转原曲。", "Custom LRC line."),
        commentaryEn: "Custom LRC line.",
        sceneCaptionZh: customVideoName ?? baseTrack.animeZh,
        sceneCaptionEn: baseTrack.animeEn,
        grammarTitleZh: pick("自定义 LRC", "Custom LRC"),
        grammarTitleEn: "Custom LRC",
        grammarNoteZh: pick("格式：[00:33.80]原文 | 空格假名 | 中文译文", "Format: [00:33.80]JP | spaced kana | meaning"),
        grammarNoteEn: "Format: [00:33.80]JP | spaced kana | meaning",
        vocab: [],
      };
    });
    setCustomActs(built);
    setSelectedIdx(0);
    setActiveSheet("none");
    showToast(pick(`已导入 ${built.length} 句 LRC 歌词`, `Imported ${built.length} LRC lines`));
  };

  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragHover(true);
      }}
      onDragLeave={() => setDragHover(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragHover(false);
        const f = e.dataTransfer.files?.[0];
        if (f && (f.type.startsWith("video/") || f.type.startsWith("audio/"))) handleLocalFile(f);
      }}
      className="workspace-story-stage study-page study-page--story-stage relative mx-auto flex h-full w-full max-w-6xl flex-col justify-between gap-1.5 overflow-hidden px-2.5 py-1.5 text-white select-none md:h-auto md:gap-4 md:overflow-visible md:px-6 md:pb-8 md:pt-5 lg:px-8"
    >
      {/* 拖拽导入提示 */}
      {dragHover && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#040918]/88 backdrop-blur-sm">
          <div
            className={`px-12 py-9 text-center ${
              isVocal
                ? "vocal-chamfer border border-dashed border-[#39c5bb] bg-[#061822]"
                : "border-2 border-dashed border-[#ffe135] bg-[#060d1f]"
            }`}
          >
            <Upload className={`mx-auto h-8 w-8 ${isVocal ? "text-[#39c5bb]" : "text-[#ffe135]"}`} strokeWidth={1.6} />
            <div className="mt-3 text-base font-black text-white">
              {pick("松手载入本地原版视频", "Drop original MV file")}
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div
          className={`fixed left-1/2 top-20 z-50 -translate-x-1/2 px-4 py-2 text-xs font-black text-white shadow-xl ${
            isVocal
              ? "vocal-chamfer-sm border border-[#39c5bb] bg-[#061822]"
              : "p5-shadow-sm border-2 border-[#ffe135] bg-[#060d1f]"
          }`}
        >
          {toastMsg}
        </div>
      )}

      {/* ==================== 1M. 手机端单行曲目与工具条（< md，极简省出空间给常驻词法注记） ==================== */}
      <section className="workspace-story-stage-toolbar flex shrink-0 items-center justify-between gap-1.5 md:hidden">
        <div className="flex min-w-0 items-center gap-1">
          {ANIME_MEDIA_TRACKS.map((t, i) => {
            const active = i === trackIdx;
            return (
              <button
                key={`mt-${t.id}`}
                type="button"
                onClick={() => setTrackIdx(i)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 border px-2 py-1 text-[11px] font-black transition-all ${
                  isVocal ? "vocal-chamfer-sm" : "-skew-x-6 border-2"
                } ${
                  active
                    ? isVocal
                      ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                    : "border-white/25 bg-[#081228]/90 text-white/75"
                }`}
              >
                <span className={isVocal ? "" : "skew-x-6"}>{t.displayTitle}</span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveSheet((s) => (s === "lyrics" ? "none" : "lyrics"))}
            className={`inline-flex h-7 cursor-pointer items-center gap-1 border px-2 text-[10px] font-black ${
              activeSheet === "lyrics"
                ? isVocal
                  ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                  : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                : "border-white/30 bg-[#081228] text-white/85"
            }`}
          >
            <ListMusic className="h-3 w-3" />
            <span>{acts.length}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSheet((s) => (s === "calib" ? "none" : "calib"))}
            aria-label="Timing calibration"
            className="grid h-7 w-7 cursor-pointer place-items-center border border-white/30 bg-[#081228] text-white/80"
          >
            <Sliders className="h-3 w-3" />
          </button>
          {onSwitchToGalgame && (
            <button
              type="button"
              onClick={onSwitchToGalgame}
              className={`inline-flex h-7 cursor-pointer items-center gap-1 border px-2 text-[10px] font-black ${
                isVocal
                  ? "border-[#ff3b9a]/70 bg-[#ff3b9a]/20 text-[#ff85c0]"
                  : "border-[#ff2e5b]/75 bg-[#ff2e5b]/20 text-[#ff8aa3]"
              }`}
            >
              <Film className="h-3 w-3" />
              <span>CG</span>
            </button>
          )}
        </div>
      </section>

      {/* ==================== 1. 桌面端融入主站双主题的曲目与工具条（md+ 原样保留） ==================== */}
      <section className="hidden shrink-0 flex-col gap-2.5 md:flex">
        <div className="flex flex-wrap items-center justify-between gap-1.5 md:items-end md:gap-2.5">
          <div className="hidden md:block">
            <span
              className={
                isVocal
                  ? "vocal-chamfer-sm inline-flex items-center gap-1.5 bg-[#39c5bb] px-2.5 py-0.5 font-mono text-[11px] font-black text-[#05141c]"
                  : "-skew-x-12 inline-flex items-center border-2 border-[#050a18] bg-[#ffe135] px-2.5 py-0.5 font-mono text-[11px] font-black text-[#050a18]"
              }
            >
              <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
                <Music2 className="h-3 w-3" />
                {pick("ANIME & J-POP STAGE // 音漫原片逐拍精听", "ANIME & J-POP STAGE // MORA LYRIC SYNC")}
              </span>
            </span>
            <h1 className="mt-1.5 text-xl font-black tracking-tight text-white sm:text-2xl">
              {pick("原版 MV 逐拍跟唱 · 音漫解析舞台", "Original MV Mora-Sync Stage")}
            </h1>
          </div>

          {/* 快捷工具区（歌词目录 / 词法注记 / 校准 / 本地导入 / 海街 CG） */}
          <div className="flex w-full items-center justify-between gap-1 md:w-auto md:justify-end md:gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*,audio/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleLocalFile(f);
              }}
            />

            <button
              type="button"
              onClick={() => setActiveSheet((s) => (s === "lyrics" ? "none" : "lyrics"))}
              className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-black transition-all ${
                isVocal ? "vocal-chamfer-sm" : "border-2"
              } ${
                activeSheet === "lyrics"
                  ? isVocal
                    ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                  : isVocal
                  ? "border-[#39c5bb]/40 bg-[#061822]/90 text-white/85 hover:border-[#7ef9ff] hover:text-[#7ef9ff]"
                  : "border-white/30 bg-[#081228]/90 text-white/85 hover:border-white hover:text-white"
              }`}
            >
              <ListMusic className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{pick(`歌词 ${acts.length}`, `Lyrics ${acts.length}`)}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet((s) => (s === "grammar" ? "none" : "grammar"))}
              className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-black transition-all ${
                isVocal ? "vocal-chamfer-sm" : "border-2"
              } ${
                activeSheet === "grammar"
                  ? isVocal
                    ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                  : isVocal
                  ? "border-[#39c5bb]/40 bg-[#061822]/90 text-white/85 hover:border-[#7ef9ff] hover:text-[#7ef9ff]"
                  : "border-white/30 bg-[#081228]/90 text-white/85 hover:border-white hover:text-white"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{pick("词法注记", "Notes")}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet((s) => (s === "calib" ? "none" : "calib"))}
              className={`inline-flex cursor-pointer items-center border p-1.5 transition-all ${
                isVocal ? "vocal-chamfer-sm" : "border-2"
              } ${
                activeSheet === "calib"
                  ? isVocal
                    ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                  : isVocal
                  ? "border-[#39c5bb]/40 bg-[#061822]/90 text-white/75 hover:border-[#7ef9ff] hover:text-white"
                  : "border-white/30 bg-[#081228]/90 text-white/75 hover:border-white hover:text-white"
              }`}
              title={pick("时间轴微调 & LRC", "Timing & LRC")}
            >
              <Sliders className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`inline-flex cursor-pointer items-center border p-1.5 transition-all ${
                isVocal
                  ? "vocal-chamfer-sm border-[#39c5bb]/40 bg-[#061822]/90 text-white/75 hover:border-[#7ef9ff] hover:text-white"
                  : "border-2 border-white/30 bg-[#081228]/90 text-white/75 hover:border-white hover:text-white"
              }`}
              title={pick("载入其他本地原片", "Load Local MV")}
            >
              <Upload className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>

            {onSwitchToGalgame && (
              <button
                type="button"
                onClick={onSwitchToGalgame}
                className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-black transition-all ${
                  isVocal
                    ? "vocal-chamfer-sm border-[#ff3b9a]/55 bg-[#ff3b9a]/14 text-[#ff85c0] hover:bg-[#ff3b9a] hover:text-white"
                    : "border-2 border-[#ff2e5b]/70 bg-[#ff2e5b]/15 text-[#ff8aa3] hover:bg-[#ff2e5b] hover:text-white"
                }`}
              >
                <Film className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>{pick("海街 CG", "Story CG")}</span>
              </button>
            )}
          </div>
        </div>

        {/* 曲目选择槽（与 /vocab 场景切条风格完全统一） */}
        <div
          className={`flex items-center justify-between gap-2 px-2 py-1 backdrop-blur-xl md:px-3 md:py-2 ${
            isVocal
              ? "vocal-chamfer-sm border border-[#39c5bb]/40 bg-[#061822]/85"
              : "border-2 border-white/25 bg-[#060d1f]/88"
          }`}
        >
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            <span className="shrink-0 font-mono text-[11px] font-black text-white/50">
              {pick("曲目选择", "TRACKS")}
            </span>
            {ANIME_MEDIA_TRACKS.map((t, i) => {
              const active = i === trackIdx;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTrackIdx(i)}
                  className={`flex shrink-0 cursor-pointer items-center gap-2 border px-3 py-1.5 text-xs font-black transition-all ${
                    isVocal ? "vocal-chamfer-sm" : "border-2"
                  } ${
                    active
                      ? isVocal
                        ? "vocal-glow-teal border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                        : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                      : isVocal
                      ? "border-[#39c5bb]/30 bg-[#05141c]/80 text-white/75 hover:border-[#7ef9ff] hover:text-white"
                      : "border-white/20 bg-[#081228]/85 text-white/75 hover:border-white/60 hover:text-white"
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] font-black ${
                      active ? (isVocal ? "text-[#05141c]/75" : "text-[#050a18]/75") : isVocal ? "text-[#39c5bb]" : "text-[#00d4ff]"
                    }`}
                  >
                    {t.catalogNo}
                  </span>
                  <span>{t.displayTitle}</span>
                  <span
                    className={`hidden text-[11px] font-semibold sm:inline ${
                      active ? (isVocal ? "text-[#05141c]/80" : "text-[#050a18]/80") : "text-white/50"
                    }`}
                  >
                    {t.artist.split("（")[0].split("(")[0].trim()}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="hidden shrink-0 font-mono text-[11px] font-bold text-white/55 md:inline">
            {baseTrack.year} · {baseTrack.studio}
          </span>
        </div>
      </section>

      {/* ==================== 2. 居中原片银幕 + 逐拍注音舞台（移动端一屏适配，桌面端大屏舒展） ==================== */}
      <div className="mx-auto flex min-h-0 w-full max-w-[780px] flex-1 flex-col items-center justify-between gap-1.5 overflow-hidden md:flex-none md:gap-3 md:overflow-visible">
        {/* A. 原片银幕 */}
        <div className="w-full shrink-0">
          <div className="mb-1 hidden items-baseline justify-between gap-2 px-0.5 text-xs text-white/65 md:flex">
            <div className="flex items-baseline gap-2.5 truncate">
              <span className="text-sm font-black text-white">
                {customVideoName ?? baseTrack.displayTitle}
              </span>
              <span className="truncate">{isEn ? baseTrack.subtitleEn : baseTrack.subtitleZh}</span>
            </div>
            <span className={`shrink-0 font-mono text-[11px] font-bold ${isVocal ? "text-[#7ef9ff]" : "text-[#00d4ff]"}`}>
              {acts.length} {pick("句实测逐拍", "SYNCED LINES")}
            </span>
          </div>

          <div
            className={`group relative overflow-hidden bg-black ${
              isVocal
                ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb]/75"
                : "p5-shadow-lg border-2 border-white/85"
            }`}
          >
            <div onClick={togglePlay} className="relative aspect-video max-h-[26dvh] w-full cursor-pointer bg-black md:max-h-[42vh]">
              <video
                ref={videoRef}
                key={activeVideoSrc}
                src={activeVideoSrc}
                muted={muted}
                playsInline
                preload="auto"
                onLoadedMetadata={(e) => {
                  const d = e.currentTarget.duration;
                  if (Number.isFinite(d) && d > 0) setDuration(d);
                }}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => setPlaying(false)}
                className="h-full w-full bg-black object-contain"
              />

              {/* 悬停浮现音量与全屏 */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-3 top-3 z-20 flex items-center gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              >
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label="Mute"
                  className="grid h-8 w-8 cursor-pointer place-items-center border border-white/25 bg-[#060d1f]/80 text-white hover:border-white hover:bg-[#060d1f]"
                >
                  {muted ? (
                    <VolumeX className={`h-4 w-4 ${isVocal ? "text-[#ff3b9a]" : "text-[#ff2e5b]"}`} strokeWidth={1.8} />
                  ) : (
                    <Volume2 className="h-4 w-4" strokeWidth={1.8} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => videoRef.current?.requestFullscreen?.().catch(() => {})}
                  aria-label="Fullscreen"
                  className="grid h-8 w-8 cursor-pointer place-items-center border border-white/25 bg-[#060d1f]/80 text-white hover:border-white hover:bg-[#060d1f]"
                >
                  <Maximize2 className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>

              {/* 暂停时的播放控件 */}
              {!playing && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#040918]/40 transition-colors group-hover:bg-[#040918]/22">
                  <span
                    className={`grid h-14 w-14 place-items-center rounded-full shadow-lg transition-transform duration-200 group-hover:scale-105 ${
                      isVocal ? "bg-[#39c5bb] text-[#05141c]" : "bg-[#ffe135] text-[#050a18]"
                    }`}
                  >
                    <Play className="ml-0.5 h-6 w-6 fill-current" />
                  </span>
                  {currentTime < baseTrack.firstVocalSec && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        jumpToLine(0);
                      }}
                      className={`mt-3.5 inline-flex cursor-pointer items-center gap-1.5 border px-3.5 py-1.5 text-xs font-black transition-all ${
                        isVocal
                          ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#061822]/92 text-[#7ef9ff] hover:bg-[#39c5bb] hover:text-[#05141c]"
                          : "border-2 border-white bg-[#060d1f]/92 text-white hover:border-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]"
                      }`}
                    >
                      <FastForward className="h-3.5 w-3.5" strokeWidth={1.8} />
                      <span>
                        {pick(
                          `跳过前奏 · 从 ${fmtTime(baseTrack.firstVocalSec)} 开唱`,
                          `Skip prelude · ${fmtTime(baseTrack.firstVocalSec)}`
                        )}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* B. 主站同系逐拍歌词舞台卡 */}
        <section
          className={`w-full shrink-0 overflow-hidden px-3 py-2 text-center backdrop-blur-xl md:overflow-visible md:px-7 md:py-3.5 ${
            isVocal
              ? "vocal-chamfer border border-[#39c5bb]/45 bg-[#061822]/90"
              : "p5-shadow-sm border-2 border-white/25 bg-[#060d1f]/92"
          }`}
        >
          {isLongInterlude && nextUpcomingAct ? (
            <div className="flex flex-col items-center py-2">
              <div className="flex items-center gap-2.5 font-mono text-[11px] font-bold tracking-widest text-white/60">
                <span className={`inline-block h-1.5 w-1.5 rounded-full ${isVocal ? "bg-[#39c5bb]" : "bg-[#ffe135]"}`} />
                <span>
                  {currentTime < baseTrack.firstVocalSec
                    ? isEn
                      ? baseTrack.preludeLabelEn
                      : baseTrack.preludeLabelZh
                    : pick("间奏过场", "INTERLUDE")}
                </span>
                <span className="text-white/25">/</span>
                <span className={isVocal ? "text-[#7ef9ff]" : "text-[#ffe135]"}>
                  -{Math.max(0, nextUpcomingAct.startSec - currentTime).toFixed(1)}s
                </span>
              </div>

              <div className="jp mt-2.5 text-xl font-black tracking-wider text-white/90 sm:text-2xl" lang="ja">
                {nextUpcomingAct.jp}
              </div>
              <div className="mt-1 text-xs font-medium text-white/60">{isEn ? nextUpcomingAct.en : nextUpcomingAct.zh}</div>

              <button
                type="button"
                onClick={() => seekTo(nextUpcomingAct.startSec, true)}
                className={`mt-3.5 inline-flex cursor-pointer items-center gap-1 border px-3.5 py-1.5 text-xs font-black transition-all ${
                  isVocal
                    ? "vocal-chamfer-sm border-[#39c5bb]/60 bg-[#05141c] text-[#7ef9ff] hover:bg-[#39c5bb] hover:text-[#05141c]"
                    : "border-2 border-white/35 bg-[#081228] text-white hover:border-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]"
                }`}
              >
                <span>{pick(`跳至 ${fmtTime(nextUpcomingAct.startSec)} 开唱`, `Jump to ${fmtTime(nextUpcomingAct.startSec)}`)}</span>
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              {prevAct && (
                <div className="jp mb-1 text-xs tracking-wide text-white/38" lang="ja">
                  {prevAct.jp}
                </div>
              )}

              <h2 className="jp text-lg font-black tracking-[0.04em] text-white md:text-[30px]" lang="ja">
                {currentAct.jp}
              </h2>
              <p className="mt-0.5 line-clamp-1 text-xs font-medium text-white/68 md:mt-1 md:text-[13px]">{isEn ? currentAct.en : currentAct.zh}</p>

              {/* 零气泡框、主题色逐拍注音行 */}
              <div className="mt-2 flex flex-wrap items-end justify-center gap-x-2.5 gap-y-1.5 md:mt-5 md:gap-x-7 md:gap-y-3">
                {phraseGroups.map((group) => (
                  <div key={`${currentAct.id}-p-${group.startIdx}`} className="flex items-end gap-0.5 md:gap-1.5">
                    {group.items.map(({ beat, idx }) => {
                      const isActive = idx === activeBeatIdx;
                      const isPast = activeBeatIdx >= 0 && idx < activeBeatIdx;
                      return (
                        <button
                          key={`${currentAct.id}-m-${idx}`}
                          type="button"
                          onClick={() => jumpToBeat(idx)}
                          className={`group relative flex min-w-[22px] cursor-pointer flex-col items-center px-1 pb-1.5 pt-0.5 transition-transform duration-150 md:min-w-[36px] md:px-1.5 md:pb-2 md:pt-1 ${
                            isActive ? "-translate-y-0.5" : "hover:-translate-y-0.5"
                          }`}
                        >
                          {/* 假名注音 */}
                          <span
                            className={`jp text-[9px] leading-none transition-colors md:text-[11px] ${
                              isActive
                                ? isVocal
                                  ? "font-black text-[#7ef9ff]"
                                  : "font-black text-[#ffe135]"
                                : isPast
                                ? "text-white/65"
                                : "text-white/38 group-hover:text-white/75"
                            }`}
                            lang="ja"
                          >
                            {beat.kana === "EN" ? "" : beat.kana}
                          </span>

                          {/* 罗马音 / 英文词 */}
                          <span
                            className={`mt-1 font-sans text-[12px] font-bold leading-none tracking-tight transition-colors md:mt-1.5 md:text-[17px] ${
                              isActive
                                ? isVocal
                                  ? "text-[#7ef9ff]"
                                  : "text-[#ffe135]"
                                : isPast
                                ? "text-white/92"
                                : beat.kind === "sokuon"
                                ? isVocal
                                  ? "text-[#ff85c0]/80"
                                  : "text-[#ff6b8b]/80"
                                : "text-white/48 group-hover:text-white/90"
                            }`}
                          >
                            {beat.romaji}
                          </span>

                          {/* 谐音辅助 */}
                          {showZhAid && beat.kana !== "EN" && (
                            <span
                              className={`mt-1 text-[10px] leading-none transition-colors ${
                                isActive
                                  ? "text-white/90"
                                  : isPast
                                  ? "text-white/50"
                                  : beat.kind === "sokuon"
                                  ? isVocal
                                    ? "text-[#ff85c0]/70"
                                    : "text-[#ff6b8b]/70"
                                  : "text-white/32"
                              }`}
                            >
                              {beat.zhAid}
                            </span>
                          )}

                          {/* 底部 2px 实时拍尺 */}
                          <span
                            className={`absolute inset-x-1 bottom-0 h-[2px] transition-colors duration-75 ${
                              isActive
                                ? isVocal
                                  ? "bg-[#39c5bb]"
                                  : "bg-[#ffe135]"
                                : isPast
                                ? isVocal
                                  ? "bg-[#39c5bb]/40"
                                  : "bg-[#00d4ff]/45"
                                : "bg-white/10 group-hover:bg-white/30"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* 一行词法脚注（桌面端显示，移动端已由下方常驻词法注记卡承接） */}
              <button
                type="button"
                onClick={() => setActiveSheet("grammar")}
                className={`mt-4 hidden max-w-full cursor-pointer items-center gap-2 border-b border-transparent pb-0.5 text-xs text-white/65 transition-colors hover:text-white md:inline-flex ${
                  isVocal ? "hover:border-[#39c5bb]" : "hover:border-[#ffe135]"
                }`}
              >
                <span className={`font-mono text-[10px] font-black ${isVocal ? "text-[#39c5bb]" : "text-[#ffe135]"}`}>
                  {currentAct.labelZh}/{acts.length}
                </span>
                <span className="truncate">
                  {currentAct.vocab.length > 0
                    ? currentAct.vocab.map((v) => `${v.jp}·${isEn ? v.en : v.zh}`).join("  /  ") + " — "
                    : ""}
                  {isEn ? currentAct.grammarTitleEn : currentAct.grammarTitleZh}
                </span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              </button>
            </div>
          )}
        </section>

        {/* C. 手机端常驻「实时同步词法注记 / 前后歌词」精讲卡（填满下方空间，矮屏内部安全滚动绝不重叠） */}
        {currentAct && (
          <section
            className={`workspace-story-stage-notes no-scrollbar flex min-h-0 w-full flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-2 backdrop-blur-xl md:hidden ${
              isVocal
                ? "vocal-chamfer-sm border border-[#39c5bb]/45 bg-[#061822]/92"
                : "p5-shadow-sm border-2 border-white/25 bg-[#060d1f]/94"
            }`}
          >
            {/* 顶部迷你切换签 + 单句循环键 */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/12 pb-1.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMobileDockTab("grammar")}
                  className={`cursor-pointer px-2 py-0.5 text-[10px] font-black ${
                    mobileDockTab === "grammar"
                      ? isVocal
                        ? "bg-[#39c5bb] text-[#05141c]"
                        : "bg-[#ffe135] text-[#050a18]"
                      : "bg-white/8 text-white/70"
                  }`}
                >
                  {pick("本句词法", "Grammar")} · {currentAct.labelZh}/{acts.length}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileDockTab("nearby")}
                  className={`cursor-pointer px-2 py-0.5 text-[10px] font-black ${
                    mobileDockTab === "nearby"
                      ? isVocal
                        ? "bg-[#39c5bb] text-[#05141c]"
                        : "bg-[#ffe135] text-[#050a18]"
                      : "bg-white/8 text-white/70"
                  }`}
                >
                  {pick("前后歌词", "Lines")}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setLoopLine(true);
                  jumpToLine(displayIdx);
                }}
                className={`inline-flex cursor-pointer items-center gap-1 border px-2 py-0.5 text-[10px] font-black ${
                  loopLine
                    ? isVocal
                      ? "border-[#ff85c0] bg-[#ff3b9a] text-white"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                    : "border-white/25 bg-white/8 text-white/80"
                }`}
              >
                <Repeat className="h-2.5 w-2.5" />
                <span>{pick("循环本句", "Loop")}</span>
              </button>
            </div>

            {mobileDockTab === "grammar" ? (
              <div className="mt-1.5 flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden text-left">
                {/* 句型标题 + 精炼语法拆解 */}
                <div className="min-h-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`truncate text-xs font-black ${isVocal ? "text-[#7ef9ff]" : "text-[#ffe135]"}`}>
                      ✦ {isEn ? currentAct.grammarTitleEn : currentAct.grammarTitleZh}
                    </span>
                    <span className="shrink-0 font-mono text-[9px] font-bold text-white/50">
                      {currentAct.sectionZh}
                    </span>
                  </div>
                  <p className="line-clamp-3 text-[11px] leading-snug text-white/82">
                    {isEn ? currentAct.grammarNoteEn : currentAct.grammarNoteZh}
                  </p>
                </div>

                {/* 核心词汇胶囊条 */}
                {currentAct.vocab.length > 0 ? (
                  <div className="grid shrink-0 grid-cols-2 gap-1">
                    {currentAct.vocab.slice(0, 4).map((v) => (
                      <div
                        key={`mv-${v.jp}`}
                        className="flex items-center justify-between gap-1 border border-white/15 bg-white/[0.05] px-2 py-1"
                      >
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-1">
                            <span className="jp truncate text-xs font-black text-white" lang="ja">{v.jp}</span>
                            <span className={`jp truncate text-[9px] font-bold ${isVocal ? "text-[#7ef9ff]" : "text-[#00d4ff]"}`} lang="ja">
                              {v.kana}
                            </span>
                          </div>
                          <div className="truncate text-[10px] text-white/70">{isEn ? v.en : v.zh}</div>
                        </div>
                        <span className="shrink-0 bg-white/10 px-1 font-mono text-[8px] font-black text-white/75">
                          {v.level}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={`line-clamp-2 border-l-2 pl-2 text-[11px] text-white/75 ${isVocal ? "border-[#39c5bb]" : "border-[#00d4ff]"}`}>
                    {isEn ? currentAct.commentaryEn : currentAct.commentaryZh}
                  </p>
                )}
              </div>
            ) : (
              /* 前后 4 句快捷跳唱轨 */
              <div className="mt-1.5 flex min-h-0 flex-1 flex-col justify-center gap-1 overflow-hidden">
                {(() => {
                  const start = Math.max(0, Math.min(displayIdx - 1, Math.max(0, acts.length - 4)));
                  return acts.slice(start, start + 4).map((act, offset) => {
                    const realIdx = start + offset;
                    const isCur = realIdx === displayIdx;
                    return (
                      <button
                        key={`mn-${act.id}`}
                        type="button"
                        onClick={() => jumpToLine(realIdx)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 border px-2.5 py-1 text-left transition-colors ${
                          isCur
                            ? isVocal
                              ? "border-[#7ef9ff] bg-[#39c5bb]/22 text-white"
                              : "border-[#ffe135] bg-[#ffe135]/16 text-white"
                            : "border-white/10 bg-white/[0.03] text-white/65"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="jp truncate text-xs font-black" lang="ja">{act.jp}</div>
                          <div className="truncate text-[10px] opacity-75">{isEn ? act.en : act.zh}</div>
                        </div>
                        <span className="shrink-0 font-mono text-[9px] opacity-70">{fmtTime(act.startSec)}</span>
                      </button>
                    );
                  });
                })()}
              </div>
            )}
          </section>
        )}

        {/* ==================== 3. 底部主站同系播控台 ==================== */}
        <footer className="workspace-story-stage-footer w-full shrink-0">
          <div
            className={`px-3 py-2 backdrop-blur-xl md:px-5 md:py-3 ${
              isVocal
                ? "vocal-chamfer-sm border border-[#39c5bb]/45 bg-[#061822]/92"
                : "p5-shadow-sm border-2 border-white/25 bg-[#060d1f]/94"
            }`}
          >
            {/* 精密进度轨 */}
            <div className="flex items-center gap-3">
              <span className="w-9 shrink-0 font-mono text-[11px] font-bold tabular-nums text-white/75">
                {fmtTime(currentTime)}
              </span>

              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  seekTo(ratio * duration, playing);
                }}
                className="group relative flex h-5 flex-1 cursor-pointer items-center"
              >
                <div className="h-[3px] w-full bg-white/18 transition-all group-hover:h-[5px]">
                  <div
                    className={`h-full ${isVocal ? "bg-[#39c5bb]" : "bg-[#00d4ff]"}`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span
                  style={{ left: `${progressPct}%` }}
                  className={`pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform group-hover:scale-125 ${
                    isVocal ? "bg-[#7ef9ff]" : "bg-[#ffe135]"
                  }`}
                />
              </div>

              <span className="w-9 shrink-0 text-right font-mono text-[11px] font-bold tabular-nums text-white/50">
                {fmtTime(duration)}
              </span>
            </div>

            {/* 段落跳转 + 主播控 + 练习选项 */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="no-scrollbar hidden items-center gap-1 overflow-x-auto md:flex">
                {baseTrack.chapters.map((c) => (
                  <button
                    key={c.sec}
                    type="button"
                    onClick={() => seekTo(c.sec, true)}
                    className={`shrink-0 cursor-pointer px-2 py-1 text-[11px] font-bold text-white/65 transition-colors hover:bg-white/[0.08] ${
                      isVocal ? "hover:text-[#7ef9ff]" : "hover:text-[#ffe135]"
                    }`}
                  >
                    {isEn ? c.labelEn : c.labelZh}
                  </button>
                ))}
              </div>

              <div className="mx-auto flex items-center gap-2.5 md:mx-0">
                <button
                  type="button"
                  onClick={() => jumpToLine(Math.max(0, displayIdx - 1))}
                  aria-label="Previous line"
                  className="grid h-8 w-8 cursor-pointer place-items-center text-white/75 transition-colors hover:bg-white/[0.08] hover:text-white"
                >
                  <SkipBack className="h-4 w-4" strokeWidth={1.8} />
                </button>

                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Play or Pause"
                  className={`grid h-9 w-9 cursor-pointer place-items-center rounded-full transition-transform hover:scale-105 active:scale-95 ${
                    isVocal ? "bg-[#39c5bb] text-[#05141c]" : "bg-[#ffe135] text-[#050a18]"
                  }`}
                >
                  {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
                </button>

                <button
                  type="button"
                  onClick={() => jumpToLine(Math.min(acts.length - 1, displayIdx + 1))}
                  aria-label="Next line"
                  className="grid h-8 w-8 cursor-pointer place-items-center text-white/75 transition-colors hover:bg-white/[0.08] hover:text-white"
                >
                  <SkipForward className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const next = !loopLine;
                    setLoopLine(next);
                    if (next && currentAct) seekTo(currentAct.startSec, true);
                  }}
                  aria-label={pick("循环本句", "Loop current line")}
                  title={pick("循环本句", "Loop current line")}
                  className={`inline-flex cursor-pointer items-center gap-1 border px-2.5 py-1 text-[11px] font-black transition-colors ${
                    loopLine
                      ? isVocal
                        ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                        : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                      : "border-white/15 text-white/65 hover:border-white/40 hover:text-white"
                  }`}
                >
                  <Repeat className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span className="hidden sm:inline">{pick("循环", "Loop")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSlowMode((v) => !v)}
                  className={`cursor-pointer border px-2 py-1 font-mono text-[11px] font-black transition-colors ${
                    slowMode
                      ? isVocal
                        ? "border-[#7ef9ff] bg-[#39c5bb]/25 text-[#7ef9ff]"
                        : "border-[#00d4ff] bg-[#00d4ff]/20 text-[#7dd3fc]"
                      : "border-white/15 text-white/65 hover:border-white/40 hover:text-white"
                  }`}
                >
                  0.75×
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowZhAid((v) => {
                      const next = !v;
                      showToast(
                        next
                          ? pick("已开启逐拍中文谐音辅助", "Phonetic aid ON")
                          : pick("已隐藏逐拍中文谐音辅助", "Phonetic aid OFF")
                      );
                      return next;
                    });
                  }}
                  className={`cursor-pointer border px-2 py-1 text-[11px] font-black transition-colors ${
                    showZhAid
                      ? "border-white/30 bg-white/12 text-white"
                      : "border-white/15 text-white/50 hover:border-white/35 hover:text-white"
                  }`}
                >
                  {pick("谐音", "Aid")}
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* ==================== 4. 右侧主站同系侧滑抽屉（带点击空白遮罩 + Esc 关闭，绝不遮挡主导航） ==================== */}
      {activeSheet !== "none" && (
        <>
          <div
            aria-hidden
            onClick={() => setActiveSheet("none")}
            className="fixed inset-x-0 bottom-[56px] top-[46px] z-30 bg-black/45 backdrop-blur-[2px] md:bottom-0 md:top-[62px]"
          />
          <aside
            role="dialog"
            aria-modal="true"
            className={`animate-sheet-in fixed bottom-[56px] right-0 top-[46px] z-40 flex w-[min(390px,100vw)] flex-col backdrop-blur-2xl shadow-[-16px_0_48px_rgba(0,0,0,0.6)] md:bottom-0 md:top-[62px] ${
              isVocal
                ? "border-l border-[#39c5bb]/55 bg-[#061822]/96"
                : "border-l-2 border-white/25 bg-[#060d1f]/97"
            }`}
          >
          <div className="flex items-center justify-between border-b border-white/12 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className={`font-mono text-[10px] font-black ${isVocal ? "text-[#39c5bb]" : "text-[#ffe135]"}`}>
                {baseTrack.catalogNo}
              </span>
              <span className="text-xs font-black tracking-wide text-white">
                {activeSheet === "lyrics"
                  ? pick(`全曲歌词目录 (${acts.length})`, `Lyrics Index (${acts.length})`)
                  : activeSheet === "grammar"
                  ? pick(`第 ${currentAct.labelZh} 句 · 词法注记`, `Line ${currentAct.labelEn} · Notes`)
                  : pick("时间轴偏移 & LRC", "Timing & LRC")}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveSheet("none")}
              aria-label={pick("关闭面板", "Close panel")}
              className="grid h-7 w-7 cursor-pointer place-items-center border border-white/20 text-white/70 hover:border-white hover:text-white"
            >
              <X className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>

          {activeSheet === "lyrics" && (
            <div className="no-scrollbar flex-1 divide-y divide-white/[0.06] overflow-y-auto px-3 py-2">
              {acts.map((act, i) => {
                const isSinging = i === singingIdx;
                return (
                  <button
                    key={act.id}
                    ref={(el) => {
                      lyricRowRefs.current[i] = el;
                    }}
                    type="button"
                    onClick={() => jumpToLine(i)}
                    className={`flex w-full cursor-pointer items-start gap-3 px-2.5 py-2.5 text-left transition-colors ${
                      isSinging
                        ? isVocal
                          ? "bg-[#39c5bb]/18 text-white"
                          : "bg-[#ffe135]/14 text-white"
                        : "text-white/60 hover:bg-white/[0.05] hover:text-white"
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-9 shrink-0 font-mono text-[10px] tabular-nums ${
                        isSinging
                          ? isVocal
                            ? "font-black text-[#7ef9ff]"
                            : "font-black text-[#ffe135]"
                          : "text-white/40"
                      }`}
                    >
                      {fmtTime(act.startSec)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className={`jp ${isSinging ? "text-[15px] font-black text-white" : "text-sm font-semibold"}`} lang="ja">
                        {act.jp}
                      </div>
                      <div className={`mt-0.5 text-xs ${isSinging ? "text-white/80" : "text-white/45"}`}>
                        {isEn ? act.en : act.zh}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {activeSheet === "grammar" && currentAct && (
            <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto p-5">
              <div>
                <div className={`font-mono text-[10px] font-black uppercase tracking-widest ${isVocal ? "text-[#39c5bb]" : "text-[#ffe135]"}`}>
                  {currentAct.sectionZh} · {fmtTime(currentAct.startSec)}
                </div>
                <div className="jp mt-1.5 text-xl font-black text-white" lang="ja">
                  {currentAct.jp}
                </div>
                <div className="mt-1 text-xs text-white/65">{isEn ? currentAct.en : currentAct.zh}</div>
              </div>

              <div
                className={`border-l-2 pl-3.5 text-xs leading-relaxed text-white/85 ${
                  isVocal ? "border-[#39c5bb]" : "border-[#00d4ff]"
                }`}
              >
                {isEn ? currentAct.commentaryEn : currentAct.commentaryZh}
              </div>

              <div className="border border-white/15 bg-white/[0.04] p-4">
                <div className="text-xs font-black text-white">
                  {isEn ? currentAct.grammarTitleEn : currentAct.grammarTitleZh}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                  {isEn ? currentAct.grammarNoteEn : currentAct.grammarNoteZh}
                </p>
              </div>

              {currentAct.vocab.length > 0 && (
                <div className="space-y-2">
                  <div className="font-mono text-[10px] font-black uppercase tracking-widest text-white/50">
                    {pick("词汇注记", "VOCABULARY")}
                  </div>
                  {currentAct.vocab.map((v) => (
                    <div
                      key={v.jp}
                      className="flex items-center justify-between border border-white/12 bg-white/[0.04] px-3.5 py-2.5"
                    >
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="jp text-base font-black text-white" lang="ja">
                            {v.jp}
                          </span>
                          <span className={`jp text-xs font-bold ${isVocal ? "text-[#7ef9ff]" : "text-[#00d4ff]"}`} lang="ja">
                            {v.kana}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-white/80">{isEn ? v.en : v.zh}</div>
                      </div>
                      <span className="border border-white/20 px-2 py-0.5 font-mono text-[10px] font-black text-white/75">
                        {v.level}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setLoopLine(true);
                  seekTo(currentAct.startSec, true);
                }}
                className={`flex w-full cursor-pointer items-center justify-center gap-1.5 py-2.5 text-xs font-black transition-colors ${
                  isVocal
                    ? "vocal-chamfer-sm bg-[#39c5bb] text-[#05141c] hover:bg-[#7ef9ff]"
                    : "border-2 border-[#050a18] bg-[#ffe135] text-[#050a18] hover:bg-white"
                }`}
              >
                <Repeat className="h-3.5 w-3.5" strokeWidth={1.8} />
                {pick("在原片中循环跟唱这一句", "Loop This Line")}
              </button>
            </div>
          )}

          {activeSheet === "calib" && (
            <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto p-5">
              <div>
                <div className="flex items-center justify-between text-xs text-white/80">
                  <span>{pick("时间轴整体微调", "Global Offset")}</span>
                  <span className={`font-mono font-black ${isVocal ? "text-[#7ef9ff]" : "text-[#ffe135]"}`}>
                    {offsetSec > 0 ? `+${offsetSec.toFixed(2)}s` : `${offsetSec.toFixed(2)}s`}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                  {[-0.2, -0.05, 0, 0.05, 0.2].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => saveOffset(d === 0 ? 0 : Number((offsetSec + d).toFixed(2)))}
                      className={`cursor-pointer border border-white/20 bg-white/[0.05] py-2 font-mono text-xs font-bold text-white transition-colors ${
                        isVocal ? "hover:border-[#39c5bb] hover:text-[#7ef9ff]" : "hover:border-[#ffe135] hover:text-[#ffe135]"
                      }`}
                    >
                      {d === 0 ? "0.0s" : d > 0 ? `+${d}s` : `${d}s`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/12 pt-4">
                <div className="text-xs font-black text-white">
                  {pick("导入自定义 .lrc 歌词", "Import Custom .lrc")}
                </div>
                <textarea
                  value={lrcInput}
                  onChange={(e) => setLrcInput(e.target.value)}
                  rows={5}
                  placeholder={"[00:33.80]すれ違う時の中で | すれちがう ときの なかで | 在时光交错的流逝中"}
                  className={`mt-2 w-full border border-white/20 bg-[#040918]/80 p-3 font-mono text-xs text-white placeholder:text-white/30 focus:outline-none ${
                    isVocal ? "focus:border-[#39c5bb]" : "focus:border-[#ffe135]"
                  }`}
                />
                <div className="mt-2.5 flex gap-2">
                  <button
                    type="button"
                    onClick={handleImportLrc}
                    className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 py-2 text-xs font-black ${
                      isVocal
                        ? "vocal-chamfer-sm bg-[#39c5bb] text-[#05141c] hover:bg-[#7ef9ff]"
                        : "bg-[#ffe135] text-[#050a18] hover:bg-white"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    {pick("应用 LRC", "Apply LRC")}
                  </button>
                  {customActs && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomActs(null);
                        setSelectedIdx(0);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 border border-white/25 px-3 py-2 text-xs font-bold text-white/75 hover:border-white hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {pick("还原", "Reset")}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </aside>
        </>
      )}
    </div>
  );
}

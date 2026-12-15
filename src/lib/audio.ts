"use client";

import { useEffect, useState } from "react";
import { AUDIO_FILE_COUNT, AUDIO_MANIFEST } from "@/data/audioManifest";
import { GALGAME_AUDIO_MANIFEST } from "@/data/galgameAudioManifest";
import { VOCAB_EXAM_AUDIO_MANIFEST } from "@/data/vocabExamAudioManifest";

let ctxRef: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctxRef) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) ctxRef = new AudioCtx();
  }
  if (ctxRef && ctxRef.state === "suspended") ctxRef.resume().catch(() => {});
  return ctxRef;
}

function tone(freq: number, dur: number, type: OscillatorType = "sine", vol = 0.1, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0008, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

export function sfxCorrect(enabled = true) {
  if (!enabled) return;
  tone(784, 0.12, "sine", 0.1, 0);
  tone(1175, 0.2, "sine", 0.1, 0.08);
}

export function sfxWrong(enabled = true) {
  if (!enabled) return;
  tone(260, 0.12, "sine", 0.09, 0);
  tone(196, 0.18, "sine", 0.08, 0.09);
}

export function sfxComplete(enabled = true) {
  if (!enabled) return;
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, i === 2 ? "triangle" : "sine", 0.1, i * 0.08));
}

export function sfxTap(enabled = true) {
  if (!enabled) return;
  tone(660, 0.06, "sine", 0.05, 0);
}

/** 换装星光风铃音效（清脆上行分解和弦） */
export function sfxDressUp(enabled = true) {
  if (!enabled) return;
  [659, 880, 1175, 1319].forEach((f, i) => tone(f, 0.16, i === 3 ? "triangle" : "sine", 0.075, i * 0.055));
}

/** 摸摸头 / 夸夸 / 投喂 温馨双音音效 */
export function sfxHeart(enabled = true) {
  if (!enabled) return;
  tone(784, 0.12, "sine", 0.08, 0);
  tone(1047, 0.22, "triangle", 0.085, 0.085);
}

/* ------------------------------ 本地预生成静态 MP3 播放（零运行时 API 请求） ------------------------------ */

export type SpeechRole = "shio" | "phoebe" | "narrator";
export type TimingToken = [string, number, number]; // [text, startMs, endMs]

export interface LiveSpeechSync {
  playing: boolean;
  url: string | null;
  text: string | null;
  role: SpeechRole | null;
  currentTimeMs: number;
  durationMs: number;
  token: number;
}

const AUDIO_CACHE_VER = "v=7";

let activeAudio: HTMLAudioElement | null = null;
let activeSpeaker: SpeechRole | null = null;
let activeUrl: string | null = null;
let activeText: string | null = null;
let activeAnalyser: AnalyserNode | null = null;
let activeAnalyserBuf: Uint8Array<ArrayBuffer> | null = null;
let playToken = 0;
let rafId: number | null = null;

// 全局 60fps 播报同步订阅器（仅活跃播放时触发 rAF，非当前句子零重渲染）
const syncListeners = new Set<(state: LiveSpeechSync) => void>();

// 离线毫秒级词块时间轴缓存（public/audio/sentence-timings.json）
let timingsMap: Record<string, TimingToken[]> | null = null;
let timingsPromise: Promise<void> | null = null;
const timingsReadyListeners = new Set<() => void>();

export function preloadSentenceTimings(): void {
  if (typeof window === "undefined" || timingsMap || timingsPromise) return;
  timingsPromise = fetch(`/audio/sentence-timings.json?${AUDIO_CACHE_VER}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data && typeof data === "object") {
        timingsMap = data as Record<string, TimingToken[]>;
        timingsReadyListeners.forEach((fn) => fn());
      }
    })
    .catch(() => {
      // ignore offline error, fallback estimation handles gracefully
    });
}

export function getSentenceTimings(url: string | null | undefined): TimingToken[] | null {
  if (!url || !timingsMap) return null;
  const clean = url.split("?")[0];
  return timingsMap[clean] ?? null;
}

function getSyncSnapshot(): LiveSpeechSync {
  const playing = Boolean(activeAudio && !activeAudio.paused && !activeAudio.ended);
  const currentTimeMs = activeAudio && Number.isFinite(activeAudio.currentTime) ? activeAudio.currentTime * 1000 : 0;
  const durationMs = activeAudio && Number.isFinite(activeAudio.duration) ? activeAudio.duration * 1000 : 0;
  return {
    playing,
    url: activeUrl,
    text: activeText,
    role: activeSpeaker,
    currentTimeMs,
    durationMs,
    token: playToken,
  };
}

function emitSync() {
  if (syncListeners.size === 0) return;
  const snap = getSyncSnapshot();
  syncListeners.forEach((fn) => fn(snap));
}

function stopSyncLoop() {
  if (rafId !== null && typeof window !== "undefined") {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function startSyncLoop() {
  if (typeof window === "undefined") return;
  stopSyncLoop();
  const tick = () => {
    emitSync();
    if (activeAudio && !activeAudio.paused && !activeAudio.ended) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };
  rafId = window.requestAnimationFrame(tick);
}

/** 播放中点击句子里某个词直接跳到那一毫秒复听 */
export function seekSpeechMs(ms: number) {
  if (!activeAudio || activeAudio.ended) return;
  const targetSec = Math.max(0, ms / 1000);
  if (Number.isFinite(activeAudio.duration) && targetSec < activeAudio.duration) {
    activeAudio.currentTime = targetSec;
    if (activeAudio.paused) {
      activeAudio.play().catch(() => {});
    }
    startSyncLoop();
  }
}

/** 供 2.5D WebGL 引擎 60fps 读取当前发声角色与实时音频响度（0~1），驱动真实对口型！ */
export function getLiveSpeechState(): {
  active: boolean;
  char: SpeechRole | null;
  level: number;
} {
  if (!activeAudio || activeAudio.paused || activeAudio.ended || !activeSpeaker) {
    return { active: false, char: null, level: 0 };
  }
  if (activeAnalyser && activeAnalyserBuf) {
    try {
      activeAnalyser.getByteTimeDomainData(activeAnalyserBuf);
      let sumSq = 0;
      for (let i = 0; i < activeAnalyserBuf.length; i++) {
        const v = (activeAnalyserBuf[i] - 128) / 128;
        sumSq += v * v;
      }
      const rms = Math.sqrt(sumSq / activeAnalyserBuf.length);
      if (rms > 0.008) {
        return { active: true, char: activeSpeaker, level: Math.min(1, Math.max(0, (rms - 0.012) * 5.2)) };
      }
    } catch {
      // fall through to smooth rhythmic envelope
    }
  }
  const t = performance.now() * 0.013;
  const syll = Math.max(0, 0.45 + 0.42 * Math.sin(t) + 0.22 * Math.sin(t * 2.3 + 0.8));
  return { active: true, char: activeSpeaker, level: Math.min(1, syll) };
}

function normalizeKey(s: string): string {
  return s.trim().replace(/\s+/g, " ");
}

function stripEndPunct(s: string): string {
  return s.replace(/[。！？!?]+$/, "");
}

function findNarratorAudio(text: string): string | undefined {
  const k = normalizeKey(text);
  const trimmed = stripEndPunct(k);
  return (
    AUDIO_MANIFEST[k] ??
    AUDIO_MANIFEST[trimmed] ??
    VOCAB_EXAM_AUDIO_MANIFEST[`narrator|${k}`] ??
    VOCAB_EXAM_AUDIO_MANIFEST[`narrator|${trimmed}`] ??
    GALGAME_AUDIO_MANIFEST[`vocab|${k}`] ??
    GALGAME_AUDIO_MANIFEST[`vocab|${trimmed}`] ??
    GALGAME_AUDIO_MANIFEST[`phoebe|${k}`] ??
    GALGAME_AUDIO_MANIFEST[`phoebe|${trimmed}`] ??
    GALGAME_AUDIO_MANIFEST[`shio|${k}`] ??
    GALGAME_AUDIO_MANIFEST[`shio|${trimmed}`]
  );
}

function findLocalAudio(text: string): string | undefined {
  const k = normalizeKey(text);
  const trimmed = stripEndPunct(k);
  return (
    GALGAME_AUDIO_MANIFEST[`vocab|${k}`] ??
    GALGAME_AUDIO_MANIFEST[`vocab|${trimmed}`] ??
    GALGAME_AUDIO_MANIFEST[`phoebe|${k}`] ??
    GALGAME_AUDIO_MANIFEST[`phoebe|${trimmed}`] ??
    GALGAME_AUDIO_MANIFEST[`shio|${k}`] ??
    GALGAME_AUDIO_MANIFEST[`shio|${trimmed}`] ??
    AUDIO_MANIFEST[k] ??
    AUDIO_MANIFEST[trimmed]
  );
}

/** 解析某一句子在各音频清单中可能对应的全部静态 MP3 路径，供 KaraokeSentence 精确绑定 */
export function resolveSpeechUrls(
  text: string,
  role?: SpeechRole,
  explicitUrl?: string,
  altText?: string
): string[] {
  const urls = new Set<string>();
  const add = (u?: string) => {
    if (u) urls.add(u.split("?")[0]);
  };
  add(explicitUrl);
  const candidates = [text, altText].filter((v): v is string => Boolean(v && v.trim()));
  for (const raw of candidates) {
    const k = normalizeKey(raw);
    const trimmed = stripEndPunct(k);
    if (role) {
      add(VOCAB_EXAM_AUDIO_MANIFEST[`${role}|${k}`]);
      add(VOCAB_EXAM_AUDIO_MANIFEST[`${role}|${trimmed}`]);
      add(GALGAME_AUDIO_MANIFEST[`${role}|${k}`]);
      add(GALGAME_AUDIO_MANIFEST[`${role}|${trimmed}`]);
    }
    add(AUDIO_MANIFEST[k]);
    add(AUDIO_MANIFEST[trimmed]);
    add(VOCAB_EXAM_AUDIO_MANIFEST[`narrator|${k}`]);
    add(VOCAB_EXAM_AUDIO_MANIFEST[`narrator|${trimmed}`]);
    add(GALGAME_AUDIO_MANIFEST[`vocab|${k}`]);
    add(GALGAME_AUDIO_MANIFEST[`vocab|${trimmed}`]);
    if (!role) {
      add(GALGAME_AUDIO_MANIFEST[`shio|${k}`]);
      add(GALGAME_AUDIO_MANIFEST[`phoebe|${k}`]);
      add(VOCAB_EXAM_AUDIO_MANIFEST[`shio|${k}`]);
      add(VOCAB_EXAM_AUDIO_MANIFEST[`phoebe|${k}`]);
    }
  }
  return [...urls];
}

export function stopJapanese() {
  playToken += 1;
  stopSyncLoop();
  activeSpeaker = null;
  activeUrl = null;
  activeText = null;
  activeAnalyser = null;
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.src = "";
    activeAudio = null;
  }
  emitSync();
}

function playMp3Internal(
  char: SpeechRole,
  rawUrl: string,
  slow: boolean,
  onEnded?: () => void,
  spokenText?: string,
  slowRate = 0.72
) {
  if (typeof window === "undefined" || !rawUrl) {
    onEnded?.();
    return;
  }
  preloadSentenceTimings();
  stopJapanese();
  const token = playToken;
  const cleanUrl = rawUrl.split("?")[0];
  const audio = new Audio(`${cleanUrl}?${AUDIO_CACHE_VER}`);
  audio.preload = "auto";
  audio.playbackRate = slow ? slowRate : 1.0;
  activeAudio = audio;
  activeSpeaker = char;
  activeUrl = cleanUrl;
  activeText = spokenText ? normalizeKey(spokenText) : null;

  // 手机端/触屏浏览器严禁把 <audio> 劫持到 WebAudio MediaElementSource（极易触发 AudioContext 挂起静默无声）；
  // 手机端改由原生 HTMLAudioElement 直出，并由 getLiveSpeechState 内置节拍包络驱动对口型。
  const isTouchMobile =
    typeof navigator !== "undefined" &&
    (/Mobi|Android|iPhone|iPad|iPod|MicroMessenger|MiuiBrowser|MQQBrowser/i.test(navigator.userAgent) ||
      (typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches));

  if (!isTouchMobile) {
    try {
      audio.crossOrigin = "anonymous";
      const ctx = getCtx();
      if (ctx && ctx.state === "running") {
        const src = ctx.createMediaElementSource(audio);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.45;
        src.connect(analyser);
        analyser.connect(ctx.destination);
        activeAnalyser = analyser;
        activeAnalyserBuf = new Uint8Array(new ArrayBuffer(analyser.fftSize));
      } else {
        activeAnalyser = null;
      }
    } catch {
      activeAnalyser = null;
    }
  } else {
    activeAnalyser = null;
  }

  const clearIfCurrent = () => {
    if (activeAudio === audio) {
      stopSyncLoop();
      activeAudio = null;
      activeSpeaker = null;
      activeUrl = null;
      activeText = null;
      activeAnalyser = null;
      emitSync();
    }
  };

  audio.onplaying = () => {
    if (activeAudio === audio) startSyncLoop();
  };
  audio.onended = () => {
    clearIfCurrent();
    if (token === playToken) onEnded?.();
  };
  audio.onerror = () => {
    clearIfCurrent();
    if (token === playToken) onEnded?.();
  };
  audio
    .play()
    .then(() => {
      if (activeAudio === audio) startSyncLoop();
    })
    .catch(() => {
      clearIfCurrent();
      if (token === playToken) onEnded?.();
    });
}

/** 常用词 & JLPT 真题三声优离线播放（narrator=bv522 / shio=团子 / phoebe=诗柔，100% 离线 MP3） */
export function speakRoleLine(
  role: SpeechRole,
  text: string,
  slow = false,
  onEnded?: () => void
) {
  if (typeof window === "undefined" || !text.trim()) {
    onEnded?.();
    return;
  }
  const k = normalizeKey(text);
  const trimmed = stripEndPunct(k);
  const url =
    VOCAB_EXAM_AUDIO_MANIFEST[`${role}|${k}`] ??
    VOCAB_EXAM_AUDIO_MANIFEST[`${role}|${trimmed}`] ??
    VOCAB_EXAM_AUDIO_MANIFEST[`narrator|${k}`] ??
    VOCAB_EXAM_AUDIO_MANIFEST[`narrator|${trimmed}`] ??
    findNarratorAudio(text);
  if (!url) {
    onEnded?.();
    return;
  }
  playMp3Internal(role, url, slow, onEnded, text, 0.72);
}

/** 100% 离线静态豆包 Seed-TTS 3.0 MP3 播放（绝不调用用户电脑系统语音！） */
export function speakJapanese(text: string, slow = false, onEnded?: () => void) {
  if (typeof window === "undefined" || !text.trim()) {
    onEnded?.();
    return;
  }
  const localUrl = findNarratorAudio(text);
  if (!localUrl) {
    onEnded?.();
    return;
  }
  playMp3Internal("narrator", localUrl, slow, onEnded, text, 0.68);
}

/** 直接播放任意离线静态 MP3 URL（用于首页 48 条衣橱与互动专属 Seed-TTS 3.0 语音，支持 60fps 口型与词同步） */
export function speakAudioUrl(
  char: SpeechRole,
  url: string,
  slow = false,
  onEnded?: () => void,
  spokenText?: string
) {
  playMp3Internal(char, url, slow, onEnded, spokenText, 0.72);
}

/** Galgame 专属离线语音播放（shio = 团子 3.0，phoebe = 诗柔 3.0，narrator = bv522 旁白 3.0） */
export function speakGalgame(
  char: SpeechRole,
  keyText: string,
  slow = false,
  onEnded?: () => void
) {
  if (typeof window === "undefined" || !keyText.trim()) return;
  const k = keyText.trim();
  const url =
    GALGAME_AUDIO_MANIFEST[`${char}|${k}`] ??
    GALGAME_AUDIO_MANIFEST[`vocab|${k}`] ??
    findLocalAudio(k);
  if (!url) {
    onEnded?.();
    return;
  }
  playMp3Internal(char, url, slow, onEnded, keyText, 0.72);
}

/** Galgame 词汇 / 例句 / 词块纯离线朗读（只播本地静态 MP3） */
export function speakGalgameVocab(text: string, slow = false, onEnded?: () => void) {
  if (typeof window === "undefined" || !text.trim()) return;
  const url = findLocalAudio(text);
  if (!url) {
    onEnded?.();
    return;
  }
  playMp3Internal("phoebe", url, slow, onEnded, text, 0.72);
}

/**
 * 精准句子播放同步 Hook：
 * 只有当「当前正在播放的语音」命中本句（URL 或文本匹配）时才触发 60fps 更新，
 * 页面上其余未播放的几十上百个句子 0 重渲染！
 */
export function useSentencePlayback(
  text: string,
  role?: SpeechRole,
  explicitUrl?: string,
  altText?: string
): {
  active: boolean;
  currentTimeMs: number;
  durationMs: number;
  role: SpeechRole;
  matchedUrl: string | null;
  timings: TimingToken[] | null;
} {
  const [snap, setSnap] = useState<{
    active: boolean;
    currentTimeMs: number;
    durationMs: number;
    role: SpeechRole;
    matchedUrl: string | null;
  }>({
    active: false,
    currentTimeMs: 0,
    durationMs: 0,
    role: role ?? "narrator",
    matchedUrl: explicitUrl ? explicitUrl.split("?")[0] : null,
  });
  const [, setTimingVer] = useState(0);

  useEffect(() => {
    preloadSentenceTimings();
    const onTimingReady = () => setTimingVer((v) => v + 1);
    timingsReadyListeners.add(onTimingReady);

    const urls = resolveSpeechUrls(text, role, explicitUrl, altText);
    const normSelf = normalizeKey(text);
    const normAlt = altText ? normalizeKey(altText) : "";
    let wasActive = false;

    const handle = (s: LiveSpeechSync) => {
      const urlHit = Boolean(s.playing && s.url && urls.includes(s.url));
      const textHit = Boolean(
        s.playing &&
          s.text &&
          (s.text === normSelf ||
            stripEndPunct(s.text) === stripEndPunct(normSelf) ||
            (normAlt && s.text === normAlt)) &&
          (!role || !s.role || s.role === role)
      );
      const isHit = urlHit || textHit;
      if (isHit) {
        wasActive = true;
        setSnap({
          active: true,
          currentTimeMs: s.currentTimeMs,
          durationMs: s.durationMs,
          role: s.role ?? role ?? "narrator",
          matchedUrl: s.url,
        });
      } else if (wasActive) {
        wasActive = false;
        setSnap({
          active: false,
          currentTimeMs: 0,
          durationMs: 0,
          role: role ?? "narrator",
          matchedUrl: urls[0] ?? null,
        });
      }
    };

    syncListeners.add(handle);
    handle(getSyncSnapshot());

    return () => {
      syncListeners.delete(handle);
      timingsReadyListeners.delete(onTimingReady);
    };
  }, [text, role, explicitUrl, altText]);

  const timings = snap.active ? getSentenceTimings(snap.matchedUrl) : null;
  return { ...snap, timings };
}

/** 全站 100% 使用预生成离线豆包 Seed-TTS 3.0 音频，完全不依赖用户电脑系统语音 */
export function useJapaneseVoice(): "unknown" | "yes" | "no" {
  const [state] = useState<"unknown" | "yes" | "no">(AUDIO_FILE_COUNT > 0 ? "yes" : "yes");
  useEffect(() => {}, []);
  return state;
}

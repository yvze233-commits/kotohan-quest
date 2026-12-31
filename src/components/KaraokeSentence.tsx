"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  seekSpeechMs,
  SpeechRole,
  TimingToken,
  useSentencePlayback,
} from "@/lib/audio";
import { KaraokeStyle, useProgress } from "@/store/useProgress";
import { useStory } from "@/store/useStory";

const IS_PUNCT_RE = /^[、。！？!?「」『』（）()…・\s　,.;:：；]+$/;

/** 日语自然分词兜底（当 timings 尚未加载或文本略异时，按音拍权重平滑分布到音频总时长） */
function segmentFallback(text: string, durationMs: number): TimingToken[] {
  const segs: string[] = [];
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter("ja", { granularity: "word" });
    for (const part of seg.segment(text)) {
      if (part.segment) segs.push(part.segment);
    }
  } else {
    for (const ch of text) segs.push(ch);
  }
  const weights = segs.map((s) => {
    if (IS_PUNCT_RE.test(s)) return 0.35;
    let w = 0;
    for (const ch of s) {
      if (/[\u4e00-\u9fff]/.test(ch)) w += 1.9;
      else if (/[ぁぃぅぇぉゃゅょァィゥェォャュョ]/.test(ch)) w += 0.25;
      else if (IS_PUNCT_RE.test(ch)) w += 0.3;
      else w += 1.0;
    }
    return Math.max(0.4, w);
  });
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;
  const span = Math.max(600, durationMs || Math.max(1200, text.length * 165));
  let acc = 0;
  return segs.map((s, i) => {
    const st = Math.round((acc / totalW) * span);
    acc += weights[i];
    const ed = Math.round((acc / totalW) * span);
    return [s, st, Math.max(st + 60, ed)];
  });
}

function getPalette(role: SpeechRole, isVocal: boolean, isLight: boolean) {
  if (isLight) {
    if (role === "phoebe") {
      return {
        text: "#6d28d9",
        appleColor: "#7c3aed",
        glow: "rgba(124, 58, 237, 0.25)",
        haloBg: "rgba(124, 58, 237, 0.12)",
        haloBorder: "rgba(124, 58, 237, 0.4)",
        capsuleBg: "#7c3aed",
        capsuleText: "#ffffff",
        capsuleBar: "rgba(255, 255, 255, 0.45)",
        bar: "#7c3aed",
      };
    }
    return {
      text: "#1d4ed8",
      appleColor: "#0369a1",
      glow: "rgba(37, 99, 235, 0.25)",
      haloBg: "rgba(37, 99, 235, 0.12)",
      haloBorder: "rgba(37, 99, 235, 0.38)",
      capsuleBg: "#2563eb",
      capsuleText: "#ffffff",
      capsuleBar: "rgba(255, 255, 255, 0.45)",
      bar: "#2563eb",
    };
  }
  if (role === "shio") {
    return {
      text: "#7ef9ff",
      appleColor: "#7ef9ff",
      glow: "rgba(56, 189, 248, 0.72)",
      haloBg: "rgba(56, 189, 248, 0.24)",
      haloBorder: "rgba(125, 211, 252, 0.6)",
      capsuleBg: "#38bdf8",
      capsuleText: "#041628",
      capsuleBar: "rgba(4, 22, 40, 0.35)",
      bar: "#38bdf8",
    };
  }
  if (role === "phoebe") {
    return {
      text: "#e9d5ff",
      appleColor: "#f0abfc",
      glow: "rgba(192, 132, 252, 0.78)",
      haloBg: "rgba(192, 132, 252, 0.26)",
      haloBorder: "rgba(216, 180, 254, 0.62)",
      capsuleBg: "#d8b4fe",
      capsuleText: "#1a0830",
      capsuleBar: "rgba(26, 8, 48, 0.35)",
      bar: "#c084fc",
    };
  }
  // narrator
  if (isVocal) {
    return {
      text: "#7ef9ff",
      appleColor: "#39c5bb",
      glow: "rgba(57, 197, 187, 0.78)",
      haloBg: "rgba(57, 197, 187, 0.24)",
      haloBorder: "rgba(126, 249, 255, 0.6)",
      capsuleBg: "#39c5bb",
      capsuleText: "#031a18",
      capsuleBar: "rgba(3, 26, 24, 0.35)",
      bar: "#39c5bb",
    };
  }
  return {
    text: "#ffe135",
    appleColor: "#ffe135",
    glow: "rgba(255, 225, 53, 0.78)",
    haloBg: "rgba(255, 225, 53, 0.22)",
    haloBorder: "rgba(255, 225, 53, 0.58)",
    capsuleBg: "#ffe135",
    capsuleText: "#081226",
    capsuleBar: "rgba(8, 18, 38, 0.32)",
    bar: "#ffe135",
  };
}

export interface KaraokeSentenceProps {
  /** 要展示的完整日语句子 */
  text: string;
  /** 说话人音色角色，用于自动匹配对应声优音频与高亮配色 */
  role?: SpeechRole;
  /** 若调用方已知静态音频 URL（如首页 48 套衣橱 MP3），可直接传入实现 100% 绑定 */
  audioUrl?: string;
  /** 备选匹配文本（例如某些旧组件点击播放时传的是 kana 而展示的是 jp） */
  altMatchText?: string;
  /** 可选覆盖高亮风格（学习档案实时试听预览使用） */
  styleOverride?: KaraokeStyle;
  /** 播放激活时是否温和滚动到可视区（适合长对话、JLPT 听力与阅读） */
  autoScroll?: boolean;
  /** 播放中点击句子里的词是否跳转到该毫秒复听（默认开启） */
  seekable?: boolean;
  /** 外层文字类名 */
  className?: string;
  /** 深色/浅色底面适配（默认全站深色玻璃 "dark"） */
  tone?: "dark" | "light";
  /** 可选保留的静态高光前缀（例如五十音动漫台词高亮首假名） */
  leadHighlightCount?: number;
  leadHighlightClassName?: string;
  /** 未播放时可选自定义静态节点（如 JLPT 划线考点词、陷阱词标注等） */
  fallbackNode?: React.ReactNode;
  /** 可选用于静态预览演示（无需真音频播放即可展示某进度状态，仅学习档案样式卡用） */
  demoProgress?: number;
}

export default function KaraokeSentence({
  text,
  role,
  audioUrl,
  altMatchText,
  styleOverride,
  autoScroll = false,
  seekable = true,
  className = "",
  tone = "dark",
  leadHighlightCount = 0,
  leadHighlightClassName = "",
  fallbackNode,
  demoProgress,
}: KaraokeSentenceProps) {
  const storeStyle = useProgress((s) => s.karaokeStyle) ?? "halo";
  const lobbyUiTheme = useStory((s) => s.lobbyUiTheme) ?? "paper";
  const isVocal = lobbyUiTheme === "vocal";
  const isLight = tone === "light" || lobbyUiTheme === "paper";
  const styleMode: KaraokeStyle = styleOverride ?? storeStyle;
  const wrapRef = useRef<HTMLSpanElement | null>(null);

  const playback = useSentencePlayback(text, role, audioUrl, altMatchText);
  const isDemo = typeof demoProgress === "number" && !playback.active;
  const isLive = playback.active || isDemo;

  useEffect(() => {
    if (autoScroll && playback.active && wrapRef.current) {
      wrapRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [autoScroll, playback.active]);

  const tokens = useMemo<TimingToken[] | null>(() => {
    if (!isLive) return null;
    if (playback.active && playback.timings && playback.timings.length > 0) {
      // 如果预生成时间轴的拼接文本与当前展示文本一致，直接使用 0ms 误差真实词块！
      const joined = playback.timings.map((t) => t[0]).join("").replace(/\s+/g, "");
      if (joined === text.replace(/\s+/g, "")) {
        return playback.timings;
      }
      // 若当前展示的是汉字+假名版而时间轴是纯假名版（例如 Galgame），保留真实起止毫秒边界！
      const firstSt = playback.timings[0]?.[1] ?? 0;
      const lastEnd = playback.timings[playback.timings.length - 1]?.[2] ?? playback.durationMs;
      const rawSegs = segmentFallback(text, Math.max(200, (lastEnd || playback.durationMs) - firstSt));
      return rawSegs.map(([s, st, ed]) => [s, st + firstSt, ed + firstSt]);
    }
    return segmentFallback(text, isDemo ? 3000 : playback.durationMs);
  }, [isLive, playback.active, playback.timings, playback.durationMs, text, isDemo]);

  // 未播放时：零额外 DOM、零视觉打扰（保留五十音首字高亮、JLPT 考点词标注等原有样式）
  if (!isLive || !tokens) {
    if (fallbackNode !== undefined) {
      return (
        <span ref={wrapRef} className={className}>
          {fallbackNode}
        </span>
      );
    }
    if (leadHighlightCount > 0 && leadHighlightClassName) {
      return (
        <span ref={wrapRef} className={className}>
          <span className={leadHighlightClassName}>{text.slice(0, leadHighlightCount)}</span>
          {text.slice(leadHighlightCount)}
        </span>
      );
    }
    return (
      <span ref={wrapRef} className={className}>
        {text}
      </span>
    );
  }

  const effectiveTimeMs = isDemo ? demoProgress * 3000 : playback.currentTimeMs;
  const palette = getPalette(playback.active ? playback.role : role ?? "narrator", isVocal, isLight);

  // 找到当前激活的词索引（平滑吸收 <180ms 词间微小辅音空隙，消除闪烁）
  let activeIdx = -1;
  for (let i = 0; i < tokens.length; i++) {
    const [seg, st, ed] = tokens[i];
    if (IS_PUNCT_RE.test(seg)) continue;
    if (effectiveTimeMs >= st && effectiveTimeMs <= ed) {
      activeIdx = i;
      break;
    }
    const nextNonPunct = tokens.slice(i + 1).find(([s]) => !IS_PUNCT_RE.test(s));
    if (
      effectiveTimeMs > ed &&
      nextNonPunct &&
      effectiveTimeMs < nextNonPunct[1] &&
      nextNonPunct[1] - ed <= 220
    ) {
      activeIdx = i;
      break;
    }
  }

  return (
    <span
      ref={wrapRef}
      className={`${className} inline`}
      data-karaoke-active="true"
      data-karaoke-style={styleMode}
    >
      {tokens.map(([seg, st, ed], i) => {
        const isPunct = IS_PUNCT_RE.test(seg);
        const isActive = i === activeIdx;
        const isPast = !isActive && effectiveTimeMs > ed;
        const span = Math.max(80, ed - st);
        const pct = isActive
          ? Math.max(6, Math.min(100, Math.round(((effectiveTimeMs - st) / span) * 100)))
          : isPast
          ? 100
          : 0;

        if (isPunct) {
          return (
            <span
              key={i}
              style={{
                opacity: isPast || effectiveTimeMs >= st ? 0.95 : 0.48,
                transition: "opacity 160ms ease",
              }}
            >
              {seg}
            </span>
          );
        }

        const handleSeek =
          seekable && playback.active
            ? (e: React.MouseEvent) => {
                e.stopPropagation();
                seekSpeechMs(st);
              }
            : undefined;

        /* ==================== 风格 1：动感高光胶囊 (Spotify / P5 风) ==================== */
        if (styleMode === "capsule") {
          return (
            <span
              key={i}
              onClick={handleSeek}
              className={`relative inline-block rounded-md transition-[transform,opacity,background-color,color,box-shadow] duration-150 ease-out ${
                seekable && playback.active ? "cursor-pointer" : ""
              }`}
              style={
                isActive
                  ? {
                      padding: "0 4px",
                      margin: "0 1px",
                      backgroundColor: palette.capsuleBg,
                      color: palette.capsuleText,
                      fontWeight: 900,
                      transform: "translateY(-1px) scale(1.03)",
                      boxShadow: `0 4px 14px ${palette.glow}`,
                      zIndex: 2,
                    }
                  : {
                      opacity: isPast ? 0.96 : 0.5,
                    }
              }
            >
              {seg}
              {isActive && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-0.5 bottom-0 left-0.5 h-[2.5px] overflow-hidden rounded-full"
                  style={{ backgroundColor: "rgba(0,0,0,0.16)" }}
                >
                  <span
                    className="block h-full rounded-full"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: palette.capsuleBar,
                      transition: "width 50ms linear",
                    }}
                  />
                </span>
              )}
            </span>
          );
        }

        /* ==================== 风格 2：纯净柔光歌词 (Apple Music 风) ==================== */
        if (styleMode === "apple") {
          const sweepStop = Math.min(100, pct + 14);
          const appleActive = isLight ? "#1d4ed8" : palette.appleColor;
          const appleTrail = isLight ? "rgba(15,27,61,0.38)" : "rgba(255,255,255,0.42)";
          return (
            <span
              key={i}
              onClick={handleSeek}
              className={`inline-block transition-[transform,opacity,filter] duration-150 ease-out ${
                seekable && playback.active ? "cursor-pointer" : ""
              }`}
              style={
                isActive
                  ? {
                      transform: "translateY(-1.5px) scale(1.06)",
                      backgroundImage: `linear-gradient(90deg, ${appleActive} 0%, ${appleActive} ${pct}%, ${appleTrail} ${sweepStop}%)`,
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                      filter: `drop-shadow(0 0 10px ${palette.glow})`,
                      fontWeight: 900,
                      zIndex: 2,
                    }
                  : {
                      opacity: isPast ? 1 : 0.42,
                    }
              }
            >
              {seg}
            </span>
          );
        }

        /* ==================== 风格 3：星海光晕扫光 (默认平衡态) ==================== */
        return (
          <span
            key={i}
            onClick={handleSeek}
            className={`relative inline-block rounded-md transition-[transform,opacity,background-color,box-shadow] duration-150 ease-out ${
              seekable && playback.active ? "cursor-pointer" : ""
            }`}
            style={
              isActive
                ? {
                    padding: "0 3px",
                    margin: "0 -2px",
                    backgroundColor: tone === "light" ? "rgba(37, 99, 235, 0.14)" : palette.haloBg,
                    color: tone === "light" ? "#1d4ed8" : palette.text,
                    boxShadow: `0 0 14px ${palette.glow}, inset 0 0 0 1px ${palette.haloBorder}`,
                    transform: "translateY(-1.5px) scale(1.05)",
                    fontWeight: 900,
                    zIndex: 2,
                  }
                : {
                    opacity: isPast ? 0.98 : 0.56,
                  }
            }
          >
            {seg}
            {isActive && (
              <span
                aria-hidden
                className="pointer-events-none absolute right-0.5 bottom-0 left-0.5 h-[2px] overflow-hidden rounded-full bg-white/15"
              >
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: palette.bar,
                    boxShadow: `0 0 8px ${palette.glow}`,
                    transition: "width 50ms linear",
                  }}
                />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

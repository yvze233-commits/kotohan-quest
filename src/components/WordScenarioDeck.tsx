"use client";

import { useEffect, useState } from "react";
import { Clapperboard, MessageCircleHeart, Sparkles, Volume2 } from "lucide-react";
import type { StudyItem } from "@/data/course";
import { getWordScenarios } from "@/data/wordScenarios";
import { speakJapanese } from "@/lib/audio";
import { useProgress } from "@/store/useProgress";
import { useI18n } from "@/lib/i18n";
import { SpeakButton } from "@/components/SpeakButton";
import { HighlightText } from "@/components/WhaleCompanion";
import KaraokeSentence from "@/components/KaraokeSentence";

const NUM_BADGE = ["①", "②", "③"];

export interface WordScenarioDeckProps {
  item: StudyItem;
  /** 紧凑模式（用于 3D 翻卡背面等空间较小的卡片） */
  compact?: boolean;
  /** 切换场景标签时是否自动播放该场景的豆包 3.0 语音 */
  autoSpeakOnSwitch?: boolean;
  /** 可选底部轻量提示语 */
  footerHint?: string;
  className?: string;
}

/**
 * 一词多场景交互式教学面板：
 * - 支持在 3 个截然不同的真实日语生活场景之间一键切换
 * - 每个场景配专属高分辨率动漫场景图 + 豆包 Seed-TTS 3.0 离线人声 + 汐老师温暖口语化语感拆解
 */
export function WordScenarioDeck({
  item,
  compact = false,
  autoSpeakOnSwitch = true,
  footerHint,
  className = "",
}: WordScenarioDeckProps) {
  const slow = useProgress((s) => s.slowSpeech);
  const { pick } = useI18n();
  const scenarios = getWordScenarios(item);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [item.id]);

  if (scenarios.length === 0) {
    return (
      <div className={`rounded-2xl border border-white/14 bg-white/[0.05] p-4 text-sm text-white/65 ${className}`}>
        点击词卡多听两遍，建立「画面 → 发音 → 意思」直接反射。
      </div>
    );
  }

  const sc = scenarios[Math.min(activeIdx, scenarios.length - 1)];
  const targets = [item.front, item.reading].filter(Boolean);
  const isSquareArt = sc.image.startsWith("/art/words/") || sc.image.startsWith("/art/kana/");

  const selectScenario = (idx: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIdx(idx);
    const chosen = scenarios[idx];
    if (autoSpeakOnSwitch && chosen) {
      speakJapanese(chosen.kana || chosen.jp, slow);
    }
  };

  const playCurrent = (e?: React.MouseEvent | React.KeyboardEvent) => {
    e?.stopPropagation();
    speakJapanese(sc.kana || sc.jp, slow);
  };

  /* -------------------- 紧凑模式（用于 3D 翻卡背面） -------------------- */
  if (compact) {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className={`mt-2.5 flex flex-col gap-2 text-left ${className}`}
      >
        {/* 场景切换胶囊 */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {scenarios.map((s, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={`${item.id}-c-${idx}`}
                type="button"
                onClick={(e) => selectScenario(idx, e)}
                className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-extrabold transition-all ${
                  active
                    ? "border-sun/70 bg-sun/20 text-white shadow-[0_0_12px_rgba(250,204,21,0.2)]"
                    : "border-white/14 bg-white/[0.05] text-white/65 hover:border-white/30 hover:text-white"
                }`}
              >
                <span className="mr-1 text-sun">{NUM_BADGE[idx] ?? idx + 1}</span>
                {s.scene}
              </button>
            );
          })}
        </div>

        {/* 场景缩略图 + 例句 + 播音 */}
        <div
          role="button"
          tabIndex={0}
          onClick={playCurrent}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              playCurrent(e);
            }
          }}
          className="group flex cursor-pointer items-center gap-2.5 rounded-2xl border border-white/14 bg-white/[0.06] p-2.5 transition-colors hover:border-[#60a5fa]/50 hover:bg-white/[0.11]"
        >
          <div
            className={`relative shrink-0 overflow-hidden rounded-xl border border-white/20 bg-ink ${
              isSquareArt ? "h-16 w-16 aspect-square" : "h-14 w-[98px] aspect-video"
            }`}
          >
            <img
              src={sc.image}
              alt={sc.scene}
              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
              draggable={false}
            />
            <span className="absolute bottom-1 left-1 rounded bg-ink/80 px-1 py-0.5 text-[9px] font-bold text-[#7dd3fc] backdrop-blur-sm">
              {sc.register}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="jp text-[14px] font-black leading-snug text-white" lang="ja">
              <KaraokeSentence
                text={sc.jp}
                altMatchText={sc.kana}
                role="narrator"
                fallbackNode={<HighlightText text={sc.jp} targets={targets} />}
              />
            </div>
            <div className="mt-0.5 text-xs font-semibold text-white/75">{sc.zh}</div>
          </div>
          <SpeakButton text={sc.kana || sc.jp} size="sm" label="播放场景例句" />
        </div>

        {/* 语感贴士 */}
        <div className="flex items-start gap-2 rounded-xl border border-sun/25 bg-sun/[0.07] px-2.5 py-2 text-[11px] leading-relaxed text-white/85">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sun" />
          <p className="line-clamp-2">{sc.nuance}</p>
        </div>
      </div>
    );
  }

  /* -------------------- 完整模式（课堂 WordBatch & 词典抽屉） -------------------- */
  return (
    <div className={`flex flex-col justify-between gap-3 ${className}`}>
      <div>
        {/* 顶栏：标题 + 当前场景语气标签 */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-black text-white">
            <Clapperboard className="h-4 w-4 text-[#7dd3fc]" />
            <span>{pick("一词多场景实战", "Multi-Scenario Usage")}</span>
            <span className="rounded-full bg-brand/30 px-2 py-0.5 text-[11px] font-extrabold text-[#7dd3fc]">
              {pick(`${scenarios.length} 种真实用法`, `${scenarios.length} Real Scenes`)}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-sun/35 bg-sun/15 px-2.5 py-0.5 text-[11px] font-extrabold text-sun">
            <Sparkles className="h-3 w-3" /> {sc.register}
          </span>
        </div>

        {/* 3 个场景切换标签 */}
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
          {scenarios.map((s, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={`${item.id}-sc-${idx}`}
                type="button"
                onClick={(e) => selectScenario(idx, e)}
                className={`group flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-xs font-extrabold transition-all ${
                  active
                    ? "border-sun/70 bg-gradient-to-r from-sun/22 to-brand/25 text-white shadow-[0_6px_18px_rgba(250,204,21,0.16)]"
                    : "border-white/12 bg-white/[0.04] text-white/70 hover:border-white/30 hover:bg-white/[0.09] hover:text-white"
                }`}
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-black ${
                    active ? "bg-sun text-ink" : "bg-white/12 text-white/70 group-hover:bg-white/20"
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="truncate">{s.scene}</span>
              </button>
            );
          })}
        </div>

        {/* 专属动漫场景插画 + 例句叠层（点击整卡播放离线 3.0 语音） */}
        <div
          role="button"
          tabIndex={0}
          onClick={playCurrent}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              playCurrent(e);
            }
          }}
          className="group relative mt-3 cursor-pointer overflow-hidden rounded-2xl border border-white/20 bg-[#081229] shadow-[0_14px_34px_rgba(0,0,0,0.45)] transition-all hover:border-[#60a5fa]/60"
        >
          {isSquareArt ? (
            /* 1:1 词卡原图：模糊氛围底 + 无裁切原生正方形展示框，彻底避免正方形塞进宽屏被切头截尾 */
            <div className="relative overflow-hidden bg-[#081229] px-3.5 py-3.5 sm:px-4">
              <img
                key={`${sc.image}-bg`}
                src={sc.image}
                alt=""
                aria-hidden
                className="pointer-events-none absolute inset-0 h-full w-full scale-115 object-cover opacity-28 blur-md"
                draggable={false}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#081229]/75 via-[#081229]/72 to-[#081229]/90" />

              <div className="relative z-10 flex items-center gap-3.5 sm:gap-4">
                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-white/25 bg-ink shadow-[0_10px_28px_rgba(0,0,0,0.55)] sm:h-32 sm:w-32">
                  <img
                    key={sc.image}
                    src={sc.image}
                    alt={sc.scene}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                    draggable={false}
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 self-stretch py-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#081229]/80 px-2.5 py-0.5 text-[11px] font-extrabold text-white backdrop-blur-md">
                      场景 {activeIdx + 1}/{scenarios.length} · {sc.scene}
                    </span>
                    <div onClick={(e) => e.stopPropagation()}>
                      <SpeakButton text={sc.kana || sc.jp} size="sm" label="播放此场景例句" />
                    </div>
                  </div>

                  <div>
                    <div
                      className="jp text-lg font-black leading-snug text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.9)] sm:text-xl"
                      lang="ja"
                    >
                      <KaraokeSentence
                        text={sc.jp}
                        altMatchText={sc.kana}
                        role="narrator"
                        fallbackNode={<HighlightText text={sc.jp} targets={targets} />}
                      />
                    </div>
                    {sc.kana && sc.kana !== sc.jp && (
                      <div className="jp mt-0.5 text-xs font-semibold text-[#93c5fd] [text-shadow:0_1px_8px_rgba(0,0,0,0.95)]" lang="ja">
                        {sc.kana}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* 16:9 原生电影宽屏场景图：按标准 16:9 宽屏画幅完整铺开 */
            <div className="relative aspect-[16/9] max-h-[250px] w-full overflow-hidden">
              <img
                key={sc.image}
                src={sc.image}
                alt={sc.scene}
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081229] via-[#081229]/45 to-[#081229]/12" />

              {/* 顶部角标 & 播音按钮 */}
              <div className="absolute inset-x-3 top-2.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#081229]/80 px-2.5 py-0.5 text-[11px] font-extrabold text-white backdrop-blur-md">
                  场景 {activeIdx + 1}/{scenarios.length} · {sc.scene}
                </span>
                <div onClick={(e) => e.stopPropagation()}>
                  <SpeakButton text={sc.kana || sc.jp} size="sm" label="播放此场景例句" />
                </div>
              </div>

              {/* 底部日文例句 + 假名 */}
              <div className="absolute inset-x-3.5 bottom-2.5">
                <div
                  className="jp text-lg font-black leading-snug text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.9)] sm:text-xl"
                  lang="ja"
                >
                  <KaraokeSentence
                    text={sc.jp}
                    altMatchText={sc.kana}
                    role="narrator"
                    fallbackNode={<HighlightText text={sc.jp} targets={targets} />}
                  />
                </div>
                {sc.kana && sc.kana !== sc.jp && (
                  <div className="jp mt-0.5 text-xs font-semibold text-[#93c5fd] [text-shadow:0_1px_8px_rgba(0,0,0,0.95)]" lang="ja">
                    {sc.kana}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 译文条 */}
          <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-white/[0.04] px-3.5 py-2.5">
            <span className="text-sm font-bold text-white/95">{sc.zh}</span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#7dd3fc] opacity-85 group-hover:opacity-100">
              <Volume2 className="h-3.5 w-3.5" /> {pick("点击跟读", "Tap to Listen")}
            </span>
          </div>
        </div>

        {/* 汐老师口语化语感细讲 */}
        <div className="mt-3 flex items-start gap-3 rounded-2xl border border-sun/25 bg-gradient-to-br from-sun/[0.09] via-white/[0.04] to-brand/[0.08] p-3.5">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-sun/65 bg-white shadow-md">
            <img src="/art/chibi-study.webp" alt="汐老师" className="h-full w-full object-cover" draggable={false} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-black text-sun">
              <MessageCircleHeart className="h-3.5 w-3.5" />
              <span>{pick("汐 · 语感细讲", "Shio · Nuance Notes")}</span>
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-white/88">{sc.nuance}</p>
          </div>
        </div>
      </div>

      {footerHint && <p className="text-xs text-white/55">{footerHint}</p>}
    </div>
  );
}

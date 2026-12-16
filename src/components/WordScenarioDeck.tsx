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
        {/* 场景切换锐利标签 */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {scenarios.map((s, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={`${item.id}-c-${idx}`}
                type="button"
                onClick={(e) => selectScenario(idx, e)}
                className={`shrink-0 cursor-pointer border px-2.5 py-1 text-[11px] font-black transition-all ${
                  active
                    ? "border-[#ffe135] bg-[#ffe135] text-[#050a18]"
                    : "border-white/20 bg-[#081228] text-white/75 hover:border-white/45 hover:text-white"
                }`}
              >
                <span className="mr-1 font-mono">{NUM_BADGE[idx] ?? idx + 1}</span>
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
          className="group flex cursor-pointer items-center gap-2.5 border-2 border-white/20 bg-[#081228] p-2.5 transition-colors hover:border-[#ffe135]"
        >
          <div
            className={`keep-dark relative shrink-0 overflow-hidden border border-white/25 bg-ink ${
              isSquareArt ? "h-16 w-16 aspect-square" : "h-14 w-[98px] aspect-video"
            }`}
          >
            <img
              src={sc.image}
              alt={sc.scene}
              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
              draggable={false}
            />
            <span className="absolute bottom-1 left-1 bg-[#060d1f]/88 px-1 py-0.5 font-mono text-[9px] font-bold text-[#7dd3fc]">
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
        <div className="flex items-start gap-2 border-l-4 border-[#ffe135] bg-[#081228] px-2.5 py-2 text-[11px] leading-relaxed text-white/85">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ffe135]" />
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
            <span className="border border-[#00d4ff]/45 bg-[#00d4ff]/15 px-2 py-0.5 font-mono text-[11px] font-black text-[#7dd3fc]">
              {pick(`${scenarios.length} 种真实用法`, `${scenarios.length} SCENES`)}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 border border-[#ffe135]/50 bg-[#ffe135]/15 px-2.5 py-0.5 font-mono text-[11px] font-black text-[#ffe135]">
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
                className={`group flex cursor-pointer items-center gap-1.5 border-2 px-2.5 py-2 text-left text-xs font-black transition-all ${
                  active
                    ? "border-[#ffe135] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                    : "border-white/18 bg-[#081228] text-white/75 hover:border-white/45 hover:text-white"
                }`}
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center font-mono text-[11px] font-black ${
                    active ? "bg-[#050a18] text-[#ffe135]" : "bg-white/12 text-white/75"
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
          className="group relative mt-3 cursor-pointer overflow-hidden border-2 border-white/25 bg-[#081228] transition-all hover:border-[#ffe135]"
        >
          {isSquareArt ? (
            /* 1:1 词卡原图：模糊氛围底 + 无裁切原生正方形展示框 */
            <div className="keep-dark relative overflow-hidden bg-[#081228] px-3.5 py-3.5 sm:px-4">
              <img
                key={`${sc.image}-bg`}
                src={sc.image}
                alt=""
                aria-hidden
                className="pointer-events-none absolute inset-0 h-full w-full scale-115 object-cover opacity-28 blur-md"
                draggable={false}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060d1f]/80 via-[#060d1f]/72 to-[#060d1f]/92" />

              <div className="relative z-10 flex items-center gap-3.5 sm:gap-4">
                <div className="relative h-28 w-28 shrink-0 overflow-hidden border-2 border-white/60 bg-ink shadow-[3px_3px_0_#050a18] sm:h-32 sm:w-32">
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
                    <span className="inline-flex items-center gap-1 border border-white/30 bg-[#060d1f]/85 px-2.5 py-0.5 font-mono text-[11px] font-black text-white">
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
            /* 16:9 原生电影宽屏场景图 */
            <div className="keep-dark relative aspect-[16/9] max-h-[250px] w-full overflow-hidden">
              <img
                key={sc.image}
                src={sc.image}
                alt={sc.scene}
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-[#060d1f]/45 to-[#060d1f]/12" />

              {/* 顶部角标 & 播音按钮 */}
              <div className="absolute inset-x-3 top-2.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 border border-white/30 bg-[#060d1f]/85 px-2.5 py-0.5 font-mono text-[11px] font-black text-white">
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
          <div className="flex items-center justify-between gap-2 border-t border-white/15 bg-[#060d1f] px-3.5 py-2.5">
            <span className="text-sm font-bold text-white/95">{sc.zh}</span>
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-black text-[#7dd3fc]">
              <Volume2 className="h-3.5 w-3.5" /> {pick("点击跟读", "TAP TO LISTEN")}
            </span>
          </div>
        </div>

        {/* 汐老师口语化语感细讲 */}
        <div className="mt-3 flex items-start gap-3 border-2 border-[#ffe135]/40 bg-[#081228] p-3.5">
          <div className="h-10 w-10 shrink-0 overflow-hidden border-2 border-[#ffe135] bg-white">
            <img src="/art/chibi-study.webp" alt="汐老师" className="h-full w-full object-cover" draggable={false} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-black text-[#ffe135]">
              <MessageCircleHeart className="h-3.5 w-3.5" />
              <span>{pick("汐 · 语感细讲", "SHIO // NUANCE NOTES")}</span>
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-white/90">{sc.nuance}</p>
          </div>
        </div>
      </div>

      {footerHint && <p className="text-xs text-white/55">{footerHint}</p>}
    </div>
  );
}

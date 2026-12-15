"use client";

import { useEffect, useMemo } from "react";
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  Compass,
  GraduationCap,
  Layers,
  PlayCircle,
  Snail,
  Sparkles,
  Swords,
  Volume2,
  X,
} from "lucide-react";
import { findGlossaryEntriesForText, type GlossaryEntry } from "@/data/galgameGlossary";
import { GAL_CHARACTERS, spriteSrc, type GalCharId, type GalOutfit, type VocabPin } from "@/data/galgameTypes";
import { speakGalgame, speakGalgameVocab } from "@/lib/audio";
import KaraokeSentence from "@/components/KaraokeSentence";
import { PitchBadge, REGISTER_STYLE } from "@/components/story/VocabContextDock";

export interface RegisterPairItem {
  title: string;
  meaning: string;
  shio: { jp: string; kana: string; tag: string };
  phoebe: { jp: string; kana: string; tag: string };
  takeaway: string;
}

export type CenterStudyTarget =
  | {
      kind: "vocab";
      entry: GlossaryEntry;
      vocabPin: VocabPin;
      sourceLine?: { speaker?: GalCharId; jp: string; kana: string; zh: string };
    }
  | {
      kind: "register";
      pair: RegisterPairItem;
    };

/**
 * 居中详细学习卡片弹窗：
 * 点击右侧「词库」任意词汇 或 「语体」任意对照卡时，在舞台正中央弹出完整权威的日语精讲卡。
 */
export function CenterStudyCardModal({
  target,
  sceneOutfit,
  savedVocab,
  onPin,
  onSelectVocabEntry,
  onClose,
}: {
  target: CenterStudyTarget | null;
  sceneOutfit: GalOutfit;
  savedVocab: VocabPin[];
  onPin: (v: VocabPin) => void;
  onSelectVocabEntry: (entry: GlossaryEntry) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [target, onClose]);

  const relatedGlossary = useMemo(() => {
    if (!target || target.kind !== "register") return [];
    const text = `${target.pair.title} ${target.pair.shio.jp} ${target.pair.phoebe.jp} ${target.pair.takeaway}`;
    return findGlossaryEntriesForText(text, 4);
  }, [target]);

  if (!target) return null;

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={target.kind === "vocab" ? `词汇深度精讲：${target.entry.jp}` : `语体深度精讲：${target.pair.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/65 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-pop relative w-full max-w-[720px] rounded-[26px] border-2 border-white/30 bg-[#0d1834]/95 p-5 text-white shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-2xl sm:p-6"
      >
        {/* 关闭按钮 */}
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭学习卡片"
          className="absolute right-4 top-4 grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-white/12 text-white/80 transition-colors hover:bg-white/25 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {target.kind === "vocab" ? (
          <VocabDetailContent
            entry={target.entry}
            vocabPin={target.vocabPin}
            sourceLine={target.sourceLine}
            sceneOutfit={sceneOutfit}
            saved={savedVocab.some((v) => v.jp === target.vocabPin.jp || v.jp === target.entry.jp)}
            onPin={onPin}
          />
        ) : (
          <RegisterDetailContent
            pair={target.pair}
            sceneOutfit={sceneOutfit}
            relatedGlossary={relatedGlossary}
            onSelectVocabEntry={onSelectVocabEntry}
          />
        )}
      </div>
    </div>
  );
}

function VocabDetailContent({
  entry,
  vocabPin,
  sourceLine,
  sceneOutfit,
  saved,
  onPin,
}: {
  entry: GlossaryEntry;
  vocabPin: VocabPin;
  sourceLine?: { speaker?: GalCharId; jp: string; kana: string; zh: string };
  sceneOutfit: GalOutfit;
  saved: boolean;
  onPin: (v: VocabPin) => void;
}) {
  return (
    <div className="space-y-3.5">
      {/* 1. 顶部词头 + 声调折线 + 常速/慢速/收藏 */}
      <div className="pr-10">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-black text-white">
            <GraduationCap className="h-3 w-3" /> 词汇深度精讲卡
          </span>
          <span className="rounded bg-sun px-2 py-0.5 text-[11px] font-black text-ink">{entry.level}</span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-black ${REGISTER_STYLE[entry.register]}`}>
            {entry.register}
          </span>
          <span className="rounded bg-white/12 px-2 py-0.5 text-[11px] font-bold text-white/85">{entry.pos}</span>
          <PitchBadge pitch={entry.pitch} />
        </div>

        <div className="mt-2.5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="jp text-2xl font-black tracking-wide text-white sm:text-[26px]" lang="ja">
                {entry.jp}
              </h2>
              <span className="jp text-sm font-bold text-[#93c5fd]" lang="ja">
                {entry.kana}
              </span>
              {entry.romaji && <span className="text-xs font-medium text-white/55">[{entry.romaji}]</span>}
            </div>
            <p className="mt-1 text-base font-black text-sun">{entry.zh}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => speakGalgameVocab(entry.kana, false)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-brand px-3 text-xs font-black text-white shadow hover:bg-brand/90"
            >
              <Volume2 className="h-3.5 w-3.5" /> 常速原声
            </button>
            <button
              type="button"
              onClick={() => speakGalgameVocab(entry.kana, true)}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-white/14 px-3 text-xs font-bold text-white hover:bg-white/24"
            >
              <Snail className="h-3.5 w-3.5 text-sun" /> 0.72× 慢速
            </button>
            <button
              type="button"
              onClick={() => onPin(vocabPin)}
              className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-black transition-colors ${
                saved ? "bg-ok text-white" : "bg-white/12 text-white hover:bg-white/22"
              }`}
            >
              {saved ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5" /> 已收藏
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-3.5 w-3.5" /> 收藏词汇
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2. 双列核心解析：结构拆解 + 真实场景 / 专业语感 + 语体避坑 */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2.5">
          <div className="rounded-2xl border border-sun/30 bg-sun/[0.09] p-3">
            <div className="flex items-center gap-1.5 text-xs font-black text-sun">
              <Layers className="h-3.5 w-3.5" /> 构词与语法公式
            </div>
            <p className="mt-1 text-xs leading-relaxed text-white/95">{entry.structure}</p>
          </div>

          <div className="rounded-2xl border border-[#38bdf8]/30 bg-[#0ea5e9]/[0.09] p-3">
            <div className="flex items-center gap-1.5 text-xs font-black text-[#7dd3fc]">
              <Compass className="h-3.5 w-3.5" /> 真实使用场景
            </div>
            <p className="mt-1 text-xs leading-relaxed text-white/92">{entry.scene}</p>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="rounded-2xl border border-[#c084fc]/30 bg-[#7c3aed]/[0.12] p-3">
            <div className="flex items-center gap-1.5 text-xs font-black text-[#d8b4fe]">
              <Sparkles className="h-3.5 w-3.5" /> 语感 nuance 与用法精讲
            </div>
            <p className="mt-1 text-xs leading-relaxed text-white/92">{entry.usage}</p>
          </div>

          {(entry.contrast.casual || entry.contrast.polite || entry.contrast.avoid) && (
            <div className="space-y-1.5 rounded-2xl border border-white/15 bg-white/[0.05] p-3">
              <div className="text-[11px] font-black text-white/80">语体对照 & 避坑提示</div>
              <div className="flex flex-wrap gap-1.5">
                {entry.contrast.casual && (
                  <span className="rounded-lg bg-[#2563eb]/30 px-2 py-1 text-[11px] text-[#bfdbfe] ring-1 ring-[#60a5fa]/35">
                    口语：{entry.contrast.casual}
                  </span>
                )}
                {entry.contrast.polite && (
                  <span className="rounded-lg bg-[#7c3aed]/30 px-2 py-1 text-[11px] text-[#e9d5ff] ring-1 ring-[#a78bfa]/35">
                    礼貌：{entry.contrast.polite}
                  </span>
                )}
              </div>
              {entry.contrast.avoid && (
                <div className="flex items-start gap-1.5 rounded-lg bg-bad/25 px-2.5 py-1.5 text-[11px] font-bold text-[#fecaca] ring-1 ring-bad/40">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{entry.contrast.avoid}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3. 本话剧情原句实景（含角色立绘与 3.0 情感原声） */}
      {sourceLine && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/18 bg-white/[0.07] p-3">
          <div className="flex min-w-0 items-center gap-3">
            {sourceLine.speaker && (
              <img
                src={spriteSrc(sourceLine.speaker, "smile", sceneOutfit)}
                alt={GAL_CHARACTERS[sourceLine.speaker].name}
                className="h-12 w-12 shrink-0 rounded-xl bg-white/10 object-contain p-0.5"
              />
            )}
            <div className="min-w-0">
              <div className="text-[10px] font-black text-sun">
                🎬 本话剧情原句{sourceLine.speaker ? ` · ${GAL_CHARACTERS[sourceLine.speaker].name}` : ""}
              </div>
              <div className="jp mt-0.5 text-sm font-black text-white" lang="ja">
                <KaraokeSentence
                  text={sourceLine.jp}
                  altMatchText={sourceLine.kana}
                  role={sourceLine.speaker ?? "phoebe"}
                />
              </div>
              <div className="mt-0.5 text-xs text-white/75">{sourceLine.zh}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              sourceLine.speaker
                ? speakGalgame(sourceLine.speaker, sourceLine.kana, false)
                : speakGalgameVocab(sourceLine.kana, false)
            }
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white/15 px-3 text-xs font-black text-white hover:bg-brand"
          >
            <Volume2 className="h-3.5 w-3.5" /> 听原句
          </button>
        </div>
      )}

      {/* 4. 地道例句 + 举一反三演练（均可点击听离线原声） */}
      <div className="rounded-2xl border border-white/15 bg-black/28 p-3">
        <div className="text-[11px] font-black text-[#7dd3fc]">🗣️ 地道例句与举一反三（点击任意句听原声）</div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => speakGalgameVocab(entry.example.kana, false)}
            className="flex cursor-pointer items-center justify-between gap-2 rounded-xl bg-white/[0.08] px-3 py-2 text-left transition-colors hover:bg-white/16"
          >
            <div className="min-w-0">
              <div className="jp text-xs font-bold text-white" lang="ja">
                <KaraokeSentence text={entry.example.jp} altMatchText={entry.example.kana} role="phoebe" />
              </div>
              <div className="mt-0.5 text-[11px] text-white/70">{entry.example.zh}</div>
            </div>
            <Volume2 className="h-4 w-4 shrink-0 text-[#7dd3fc]" />
          </button>

          {entry.drills.slice(0, 3).map((d, i) => (
            <button
              key={i}
              type="button"
              onClick={() => speakGalgameVocab(d.kana, false)}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-xl bg-white/[0.06] px-3 py-2 text-left transition-colors hover:bg-white/14"
            >
              <div className="min-w-0">
                <div className="jp text-xs font-bold text-white" lang="ja">
                  {d.jp}
                </div>
                <div className="mt-0.5 text-[11px] text-white/70">{d.zh}</div>
              </div>
              <Volume2 className="h-4 w-4 shrink-0 text-sun" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RegisterDetailContent({
  pair,
  sceneOutfit,
  relatedGlossary,
  onSelectVocabEntry,
}: {
  pair: RegisterPairItem;
  sceneOutfit: GalOutfit;
  relatedGlossary: GlossaryEntry[];
  onSelectVocabEntry: (entry: GlossaryEntry) => void;
}) {
  const playSequentialCompare = () => {
    speakGalgame("shio", pair.shio.kana, false, () => {
      window.setTimeout(() => {
        speakGalgame("phoebe", pair.phoebe.kana, false);
      }, 320);
    });
  };

  return (
    <div className="space-y-4">
      {/* 1. 头部：标题 + 含义 + 一键连续对比听 */}
      <div className="pr-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#7c3aed] px-2.5 py-0.5 text-[11px] font-black text-white">
            <Swords className="h-3 w-3" /> 语体对照深度精讲卡
          </span>
          <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-bold text-sun">
            核心意思：{pair.meaning}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-black text-white sm:text-2xl">{pair.title}</h2>
          <button
            type="button"
            onClick={playSequentialCompare}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#7c3aed] px-4 text-xs font-black text-white shadow-lg transition-transform hover:scale-[1.02]"
          >
            <PlayCircle className="h-4 w-4" /> 一键连听：先汐（口语）→ 后菲比（礼貌）
          </button>
        </div>
      </div>

      {/* 2. 双女主并排深度精读卡 */}
      <div className="grid gap-3 sm:grid-cols-2">
        {/* 汐 · 动漫口语卡 */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-[#38bdf8]/40 bg-[#2563eb]/18 p-3.5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src={spriteSrc("shio", "happy", sceneOutfit)}
                  alt="汐"
                  className="h-14 w-14 shrink-0 rounded-2xl bg-white/10 object-contain p-0.5"
                />
                <div>
                  <span className="rounded-full bg-[#2563eb] px-2.5 py-0.5 text-[11px] font-black text-white">
                    汐 · {pair.shio.tag}
                  </span>
                  <div className="mt-1 text-[11px] font-bold text-[#bfdbfe]">动漫口语 / 同龄熟人普通体</div>
                </div>
              </div>
            </div>

            <div className="jp mt-3 text-base font-black leading-relaxed text-white sm:text-[17px]" lang="ja">
              <KaraokeSentence text={pair.shio.jp} altMatchText={pair.shio.kana} role="shio" />
            </div>
            <div className="jp mt-1 text-xs text-[#93c5fd]" lang="ja">
              {pair.shio.kana}
            </div>
          </div>

          <div className="mt-3 space-y-2 border-t border-white/15 pt-2.5">
            <p className="text-[11px] leading-snug text-white/80">
              🎯 适用对象：好朋友、同班同学、动漫日常轻松互动，语气直率亲切。
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakGalgame("shio", pair.shio.kana, false)}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-[#2563eb] px-3 text-xs font-black text-white hover:bg-[#1d4ed8]"
              >
                <Volume2 className="h-3.5 w-3.5" /> 常速听汐
              </button>
              <button
                type="button"
                onClick={() => speakGalgame("shio", pair.shio.kana, true)}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-white/14 px-2.5 text-xs font-bold text-white hover:bg-white/24"
              >
                <Snail className="h-3.5 w-3.5 text-sun" /> 慢速
              </button>
            </div>
          </div>
        </div>

        {/* 菲比 · 礼貌敬语卡 */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-[#c084fc]/40 bg-[#7c3aed]/18 p-3.5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src={spriteSrc("phoebe", "explain", sceneOutfit)}
                  alt="菲比"
                  className="h-14 w-14 shrink-0 rounded-2xl bg-white/10 object-contain p-0.5"
                />
                <div>
                  <span className="rounded-full bg-[#7c3aed] px-2.5 py-0.5 text-[11px] font-black text-white">
                    菲比 · {pair.phoebe.tag}
                  </span>
                  <div className="mt-1 text-[11px] font-bold text-[#e9d5ff]">礼貌体 / 职场前辈敬语表达</div>
                </div>
              </div>
            </div>

            <div className="jp mt-3 text-base font-black leading-relaxed text-white sm:text-[17px]" lang="ja">
              <KaraokeSentence text={pair.phoebe.jp} altMatchText={pair.phoebe.kana} role="phoebe" />
            </div>
            <div className="jp mt-1 text-xs text-[#d8b4fe]" lang="ja">
              {pair.phoebe.kana}
            </div>
          </div>

          <div className="mt-3 space-y-2 border-t border-white/15 pt-2.5">
            <p className="text-[11px] leading-snug text-white/80">
              🎯 适用对象：初次见面、长辈上司、店员顾客与正式社交，委婉得体有分寸。
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakGalgame("phoebe", pair.phoebe.kana, false)}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-[#7c3aed] px-3 text-xs font-black text-white hover:bg-[#6d28d9]"
              >
                <Volume2 className="h-3.5 w-3.5" /> 常速听菲比
              </button>
              <button
                type="button"
                onClick={() => speakGalgame("phoebe", pair.phoebe.kana, true)}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-white/14 px-2.5 text-xs font-bold text-white hover:bg-white/24"
              >
                <Snail className="h-3.5 w-3.5 text-sun" /> 慢速
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. 核心语感与切换法则 */}
      <div className="rounded-2xl border border-sun/35 bg-sun/[0.1] p-3.5">
        <div className="flex items-center gap-1.5 text-xs font-black text-sun">
          <Sparkles className="h-3.5 w-3.5" /> 语体切换核心心法
        </div>
        <p className="mt-1 text-xs leading-relaxed text-white/95">{pair.takeaway}</p>
      </div>

      {/* 4. 关联核心词卡直达 */}
      {relatedGlossary.length > 0 && (
        <div className="rounded-2xl border border-white/15 bg-black/28 p-3">
          <div className="text-[11px] font-black text-[#7dd3fc]">🔍 句中核心词条（点击切换详细词卡）</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {relatedGlossary.map((g) => (
              <button
                key={g.jp}
                type="button"
                onClick={() => onSelectVocabEntry(g)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.08] px-3 py-1.5 text-left transition-colors hover:border-sun/60 hover:bg-white/16"
              >
                <span className="rounded bg-sun px-1.5 py-0.5 text-[10px] font-black text-ink">{g.level}</span>
                <span className="jp text-xs font-black text-white" lang="ja">
                  {g.jp}
                </span>
                <span className="text-[11px] text-white/75">{g.zh}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

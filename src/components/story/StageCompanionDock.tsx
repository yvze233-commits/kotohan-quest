"use client";

import { useMemo, useState } from "react";
import {
  BookmarkCheck,
  BookmarkPlus,
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Headphones,
  Heart,
  Sparkles,
  Swords,
  Volume2,
} from "lucide-react";
import { lookupGlossaryForVocab } from "@/data/galgameGlossary";
import {
  GAL_OUTFITS,
  getBondRank,
  spriteSrc,
  type GalCharId,
  type GalEpisode,
  type GalOutfit,
  type VocabPin,
} from "@/data/galgameTypes";
import { speakGalgame, speakGalgameVocab } from "@/lib/audio";
import type { CenterStudyTarget, RegisterPairItem } from "@/components/story/CenterStudyCardModal";

type CompanionTab = "bond" | "vocab" | "register";

interface EpisodeVocabItem {
  vocab: VocabPin;
  sourceLine?: { speaker?: GalCharId; jp: string; kana: string; zh: string };
}

const VOCAB_PAGE_SIZE = 5;
const REGISTER_PAGE_SIZE = 2;

/**
 * 右下角「海街伴学手账」互动面板（贴底向上自然延展，严禁内部滚动条！）：
 * - 羁绊任务：双女主实时好感度 + 语音问候 + 本话目标清单 + 一键盲听特训
 * - 词库：点击任意词条立即在屏幕正中央弹出详细词汇精讲卡
 * - 语体：点击任意语体卡片立即在屏幕正中央弹出双女主语体对比精讲卡
 */
export function StageCompanionDock({
  episode,
  stepIdx,
  sceneOutfit,
  affinity,
  slow,
  blindMode,
  savedVocab,
  onToggleBlindMode,
  onPin,
  onOpenStudyCard,
}: {
  episode: GalEpisode;
  stepIdx: number;
  sceneOutfit: GalOutfit;
  affinity: Record<GalCharId, number>;
  slow: boolean;
  blindMode: boolean;
  savedVocab: VocabPin[];
  onToggleBlindMode: () => void;
  onPin: (v: VocabPin) => void;
  onOpenStudyCard: (target: CenterStudyTarget) => void;
}) {
  const [tab, setTab] = useState<CompanionTab>("bond");
  const [vocabPage, setVocabPage] = useState(0);
  const [registerPage, setRegisterPage] = useState(0);

  const shioRank = getBondRank(affinity.shio);
  const phoebeRank = getBondRank(affinity.phoebe);
  const outfitInfo = GAL_OUTFITS[sceneOutfit];
  const progressRatio = episode.nodes.length > 0 ? (stepIdx + 1) / episode.nodes.length : 0;

  // 提取本话全部出现的核心词汇与探索实景词（附带本话出处原句）
  const episodeVocab = useMemo<EpisodeVocabItem[]>(() => {
    const map = new Map<string, EpisodeVocabItem>();
    for (const n of episode.nodes) {
      if (n.type === "line" && n.vocab) {
        const spk = n.speaker === "shio" || n.speaker === "phoebe" ? n.speaker : undefined;
        const src = n.jp && n.kana ? { speaker: spk, jp: n.jp, kana: n.kana, zh: n.zh } : undefined;
        for (const v of n.vocab) {
          if (!map.has(v.jp)) map.set(v.jp, { vocab: v, sourceLine: src });
        }
      } else if (n.type === "explore") {
        for (const hs of n.hotspots) {
          if (!map.has(hs.jp)) {
            map.set(hs.jp, {
              vocab: { jp: hs.jp, kana: hs.kana, zh: hs.zh, note: hs.note },
              sourceLine: { speaker: hs.speaker, jp: hs.lineJp, kana: hs.lineKana, zh: hs.lineZh },
            });
          }
        }
      }
    }
    return Array.from(map.values());
  }, [episode]);

  // 提取本话双女主语体对比
  const registerPairs = useMemo<RegisterPairItem[]>(() => {
    const pairs: RegisterPairItem[] = [];
    for (const n of episode.nodes) {
      if (n.type === "compare") {
        pairs.push({
          title: n.title,
          meaning: n.meaning,
          shio: { jp: n.shio.jp, kana: n.shio.kana, tag: n.shio.tag },
          phoebe: { jp: n.phoebe.jp, kana: n.phoebe.kana, tag: n.phoebe.tag },
          takeaway: n.takeaway,
        });
      }
    }
    if (pairs.length === 0) {
      const shioLine = episode.nodes.find((n) => n.type === "line" && n.speaker === "shio" && n.jp && n.kana);
      const phoebeLine = episode.nodes.find((n) => n.type === "line" && n.speaker === "phoebe" && n.jp && n.kana);
      if (shioLine && shioLine.type === "line" && phoebeLine && phoebeLine.type === "line") {
        pairs.push({
          title: `第 ${episode.no} 话 · 实景语气对照`,
          meaning: `${episode.title}中的口语与礼貌体表达`,
          shio: { jp: shioLine.jp!, kana: shioLine.kana!, tag: shioLine.styleBadge || "动漫口语" },
          phoebe: { jp: phoebeLine.jp!, kana: phoebeLine.kana!, tag: phoebeLine.styleBadge || "礼貌体" },
          takeaway: "对比本话汐的元气口语（普通体＋感叹语尾）与菲比的温柔礼貌体（です・ます体），感受日语在不同关系下的语气温度。",
        });
      }
    }
    pairs.push({
      title: `${outfitInfo.shortName} · 招牌语气`,
      meaning: "同一场景下「亲近口语」vs「礼貌体」",
      shio: {
        jp: outfitInfo.previewLine.shio.jp,
        kana: outfitInfo.previewLine.shio.kana,
        tag: "元气口语",
      },
      phoebe: {
        jp: outfitInfo.previewLine.phoebe.jp,
        kana: outfitInfo.previewLine.phoebe.kana,
        tag: "优雅礼貌",
      },
      takeaway: "朋友间用汐的普通体更显亲近活泼；对陌生人、前辈或客人用菲比的礼貌/敬语体更稳重得体。",
    });
    return pairs;
  }, [episode, outfitInfo]);

  const totalVocabPages = Math.max(1, Math.ceil(episodeVocab.length / VOCAB_PAGE_SIZE));
  const safeVocabPage = Math.min(vocabPage, totalVocabPages - 1);
  const visibleVocab = episodeVocab.slice(
    safeVocabPage * VOCAB_PAGE_SIZE,
    safeVocabPage * VOCAB_PAGE_SIZE + VOCAB_PAGE_SIZE
  );

  const totalRegisterPages = Math.max(1, Math.ceil(registerPairs.length / REGISTER_PAGE_SIZE));
  const safeRegisterPage = Math.min(registerPage, totalRegisterPages - 1);
  const visibleRegisters = registerPairs.slice(
    safeRegisterPage * REGISTER_PAGE_SIZE,
    safeRegisterPage * REGISTER_PAGE_SIZE + REGISTER_PAGE_SIZE
  );

  return (
    <aside
      aria-label="海街伴学手账：羁绊、任务与词库"
      onClick={(e) => e.stopPropagation()}
      className="pointer-events-auto relative z-30 w-full"
    >
      <div className="overflow-hidden rounded-[22px] border border-white/25 bg-ink/78 text-white shadow-[0_16px_44px_rgba(0,0,0,0.48)] backdrop-blur-xl">
        {/* 顶部三标签导航 */}
        <div className="flex items-center justify-between gap-1 border-b border-white/15 bg-white/[0.06] px-2.5 py-1.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTab("bond")}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-black transition-colors ${
                tab === "bond" ? "bg-sun text-ink shadow-xs" : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Heart className="h-3 w-3" /> 羁绊任务
            </button>
            <button
              type="button"
              onClick={() => setTab("vocab")}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-black transition-colors ${
                tab === "vocab" ? "bg-brand text-white shadow-xs" : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              <BookMarked className="h-3 w-3" /> 词库
              <span className="rounded-full bg-black/25 px-1.5 text-[9px]">{episodeVocab.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("register")}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-black transition-colors ${
                tab === "register" ? "bg-[#7c3aed] text-white shadow-xs" : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Swords className="h-3 w-3" /> 语体
            </button>
          </div>
          <span className="text-[10px] font-bold text-white/55">{Math.round(progressRatio * 100)}%</span>
        </div>

        {/* 主体区：自然向上延展，严禁内部滚动条 */}
        <div className="space-y-2 p-2.5">
          {tab === "bond" && (
            <>
              {/* 1. 双女主实时羁绊卡片 */}
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    {
                      id: "shio" as GalCharId,
                      name: "汐",
                      role: "动漫口语",
                      rank: shioRank,
                      pts: affinity.shio,
                      barBg: "from-[#38bdf8] to-[#2563eb]",
                      border: "border-[#38bdf8]/35 bg-[#2563eb]/14",
                    },
                    {
                      id: "phoebe" as GalCharId,
                      name: "菲比",
                      role: "礼貌敬语",
                      rank: phoebeRank,
                      pts: affinity.phoebe,
                      barBg: "from-[#c084fc] to-[#7c3aed]",
                      border: "border-[#c084fc]/35 bg-[#7c3aed]/14",
                    },
                  ] as const
                ).map((c) => (
                  <div key={c.id} className={`rounded-2xl border p-2 ${c.border}`}>
                    <div className="flex items-center gap-2">
                      <img
                        src={spriteSrc(c.id, "smile", sceneOutfit)}
                        alt={c.name}
                        className="h-10 w-10 shrink-0 rounded-xl bg-white/10 object-contain p-0.5"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-black text-white">{c.name}</span>
                          <button
                            type="button"
                            onClick={() => speakGalgame(c.id, outfitInfo.previewLine[c.id].kana, slow)}
                            title={`听听${c.name}的${outfitInfo.shortName}问候`}
                            className="grid h-5 w-5 cursor-pointer place-items-center rounded-full bg-white/15 text-white hover:bg-white/30"
                          >
                            <Volume2 className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="truncate text-[10px] font-bold text-white/75">
                          Lv.{c.rank.level} {c.rank.title}
                        </div>
                      </div>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between text-[9px] font-bold text-white/75">
                      <span>{c.role}</span>
                      <span className="text-sun">♥ {c.pts}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-black/35">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${c.barBg} transition-all duration-500`}
                        style={{ width: `${Math.max(8, c.rank.pct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* 2. 本话学习目标实时清单（全部自然展开，0 滚动条） */}
              <div className="rounded-2xl border border-white/12 bg-black/28 px-2.5 py-2">
                <div className="flex items-center justify-between text-[10px] font-black text-[#7dd3fc]">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-sun" /> 本话核心修炼目标
                  </span>
                  <span className="text-white/60">
                    第 {stepIdx + 1}/{episode.nodes.length} 幕
                  </span>
                </div>
                <ul className="mt-1.5 space-y-1.5">
                  {episode.skills.map((skill, idx) => {
                    const threshold = (idx + 1) / Math.max(1, episode.skills.length);
                    const done = progressRatio >= threshold;
                    const active = !done && progressRatio >= idx / Math.max(1, episode.skills.length);
                    return (
                      <li key={skill} className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="flex min-w-0 items-center gap-1.5">
                          {done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-ok" />
                          ) : (
                            <Circle
                              className={`h-3.5 w-3.5 shrink-0 ${active ? "text-sun" : "text-white/35"}`}
                            />
                          )}
                          <span className={`truncate font-bold ${done ? "text-white/75 line-through" : "text-white/95"}`}>
                            {skill}
                          </span>
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-black ${
                            done
                              ? "bg-ok/25 text-[#86efac]"
                              : active
                              ? "bg-sun/25 text-sun"
                              : "bg-white/10 text-white/55"
                          }`}
                        >
                          {done ? "已达成" : active ? "修炼中" : "待解锁"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* 3. 一键盲听挑战开关 */}
              <button
                type="button"
                onClick={onToggleBlindMode}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-all ${
                  blindMode
                    ? "border-sun bg-sun/22 text-sun shadow-[0_0_16px_rgba(251,191,36,0.25)]"
                    : "border-white/15 bg-white/[0.07] text-white/90 hover:bg-white/14"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Headphones className="h-4 w-4 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-black leading-tight">
                      {blindMode ? "盲听特训已开启（隐藏台词）" : "开启盲听特训模式"}
                    </div>
                    <div className="truncate text-[9px] opacity-75">
                      {blindMode ? "先纯听原声，点击对话框即可揭晓日文" : "遮罩日文与翻译，专注训练耳朵反应"}
                    </div>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black ${
                    blindMode ? "bg-sun text-ink" : "bg-white/15 text-white/80"
                  }`}
                >
                  {blindMode ? "ON" : "OFF"}
                </span>
              </button>
            </>
          )}

          {tab === "vocab" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-1 text-[10px] font-bold text-[#7dd3fc]">
                <span>点击任意词条弹出详细学习卡片</span>
                {totalVocabPages > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={safeVocabPage === 0}
                      onClick={() => setVocabPage((p) => Math.max(0, p - 1))}
                      aria-label="上一页词库"
                      className="grid h-5 w-5 cursor-pointer place-items-center rounded-full bg-white/10 text-white hover:bg-white/22 disabled:opacity-30"
                    >
                      <ChevronLeft className="h-3 w-3" />
                    </button>
                    <span className="text-[10px] text-white/75">
                      {safeVocabPage + 1}/{totalVocabPages}
                    </span>
                    <button
                      type="button"
                      disabled={safeVocabPage >= totalVocabPages - 1}
                      onClick={() => setVocabPage((p) => Math.min(totalVocabPages - 1, p + 1))}
                      aria-label="下一页词库"
                      className="grid h-5 w-5 cursor-pointer place-items-center rounded-full bg-white/10 text-white hover:bg-white/22 disabled:opacity-30"
                    >
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>

              {visibleVocab.map(({ vocab, sourceLine }) => {
                const isSaved = savedVocab.some((s) => s.jp === vocab.jp);
                return (
                  <div
                    key={vocab.jp}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      const entry = lookupGlossaryForVocab(vocab, sourceLine);
                      onOpenStudyCard({ kind: "vocab", entry, vocabPin: vocab, sourceLine });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        const entry = lookupGlossaryForVocab(vocab, sourceLine);
                        onOpenStudyCard({ kind: "vocab", entry, vocabPin: vocab, sourceLine });
                      }
                    }}
                    className="group flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/12 bg-white/[0.06] px-2.5 py-2 transition-all hover:border-sun/60 hover:bg-white/[0.13]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-1.5 truncate">
                        <span className="jp text-xs font-black text-white group-hover:text-sun" lang="ja">
                          {vocab.jp}
                        </span>
                        <span className="jp text-[10px] text-[#93c5fd]" lang="ja">
                          {vocab.kana}
                        </span>
                      </div>
                      <div className="truncate text-[10px] font-semibold text-sun/95">{vocab.zh}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <span className="hidden rounded bg-brand/30 px-1.5 py-0.5 text-[9px] font-black text-[#bfdbfe] group-hover:inline">
                        精讲
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakGalgameVocab(vocab.kana, slow);
                        }}
                        title="离线原声朗读"
                        className="grid h-6 w-6 cursor-pointer place-items-center rounded-full bg-white/15 text-white hover:bg-brand"
                      >
                        <Volume2 className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPin(vocab);
                        }}
                        title={isSaved ? "已收藏" : "加入生词本"}
                        className={`grid h-6 w-6 cursor-pointer place-items-center rounded-full ${
                          isSaved ? "bg-ok text-white" : "bg-white/12 text-white/80 hover:bg-white/25"
                        }`}
                      >
                        {isSaved ? <BookmarkCheck className="h-3 w-3" /> : <BookmarkPlus className="h-3 w-3" />}
                      </button>
                    </div>
                  </div>
                );
              })}

              {episodeVocab.length === 0 && (
                <p className="py-6 text-center text-xs text-white/60">推进剧情即可解锁本话核心词汇</p>
              )}
            </div>
          )}

          {tab === "register" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1 text-[10px] font-bold text-[#d8b4fe]">
                <span>点击任意卡片弹出语体精讲卡</span>
                {totalRegisterPages > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={safeRegisterPage === 0}
                      onClick={() => setRegisterPage((p) => Math.max(0, p - 1))}
                      aria-label="上一页语体"
                      className="grid h-5 w-5 cursor-pointer place-items-center rounded-full bg-white/10 text-white hover:bg-white/22 disabled:opacity-30"
                    >
                      <ChevronLeft className="h-3 w-3" />
                    </button>
                    <span className="text-[10px] text-white/75">
                      {safeRegisterPage + 1}/{totalRegisterPages}
                    </span>
                    <button
                      type="button"
                      disabled={safeRegisterPage >= totalRegisterPages - 1}
                      onClick={() => setRegisterPage((p) => Math.min(totalRegisterPages - 1, p + 1))}
                      aria-label="下一页语体"
                      className="grid h-5 w-5 cursor-pointer place-items-center rounded-full bg-white/10 text-white hover:bg-white/22 disabled:opacity-30"
                    >
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>

              {visibleRegisters.map((pair, idx) => (
                <div
                  key={`${pair.title}-${idx}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => onOpenStudyCard({ kind: "register", pair })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onOpenStudyCard({ kind: "register", pair });
                    }
                  }}
                  className="group cursor-pointer rounded-2xl border border-white/14 bg-black/28 p-2.5 transition-all hover:border-[#c084fc]/70 hover:bg-white/[0.08]"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-black text-sun">
                    <span className="truncate">{pair.title}</span>
                    <span className="shrink-0 rounded-full bg-[#7c3aed]/40 px-2 py-0.5 text-[9px] text-[#e9d5ff] group-hover:bg-[#7c3aed] group-hover:text-white">
                      详细精讲 ›
                    </span>
                  </div>
                  <div className="mt-1.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#38bdf8]/30 bg-[#2563eb]/20 px-2.5 py-1.5">
                      <div className="min-w-0">
                        <span className="rounded bg-[#2563eb] px-1.5 py-0.5 text-[9px] font-black text-white">
                          汐 · {pair.shio.tag}
                        </span>
                        <div className="jp mt-0.5 line-clamp-1 text-[11px] font-bold text-white" lang="ja">
                          {pair.shio.jp}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakGalgame("shio", pair.shio.kana, slow);
                        }}
                        title="播放汐的口语原声"
                        className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15 text-[#7dd3fc] hover:bg-[#2563eb] hover:text-white"
                      >
                        <Volume2 className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#c084fc]/30 bg-[#7c3aed]/20 px-2.5 py-1.5">
                      <div className="min-w-0">
                        <span className="rounded bg-[#7c3aed] px-1.5 py-0.5 text-[9px] font-black text-white">
                          菲比 · {pair.phoebe.tag}
                        </span>
                        <div className="jp mt-0.5 line-clamp-1 text-[11px] font-bold text-white" lang="ja">
                          {pair.phoebe.jp}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakGalgame("phoebe", pair.phoebe.kana, slow);
                        }}
                        title="播放菲比的礼貌原声"
                        className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15 text-[#d8b4fe] hover:bg-[#7c3aed] hover:text-white"
                      >
                        <Volume2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

"use client";

import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  Compass,
  GraduationCap,
  Layers,
  Repeat,
  Snail,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import type { GlossaryEntry } from "@/data/galgameGlossary";
import type { GalCharId, VocabPin } from "@/data/galgameTypes";
import { speakGalgame, speakGalgameVocab } from "@/lib/audio";
import { useStory } from "@/store/useStory";
import KaraokeSentence from "@/components/KaraokeSentence";

/**
 * 深度学习精讲实验室弹窗：逐词结构拆解、语体梯度对照、避坑警示与举一反三场景演练（全离线 3.0 MP3 原声）
 */
export function DeepStudyModal({
  open,
  onClose,
  sentence,
  entries,
  slow,
  savedVocab,
  onPin,
}: {
  open: boolean;
  onClose: () => void;
  sentence?: { speaker?: GalCharId; jp: string; kana?: string; zh: string };
  entries: GlossaryEntry[];
  slow: boolean;
  savedVocab: VocabPin[];
  onPin: (v: VocabPin) => void;
}) {
  const isVocal = (useStory((s) => s.lobbyUiTheme) ?? "paper") === "vocal";
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="日语深度精讲与句型演练"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040918]/80 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-pop flex max-h-[86dvh] w-full max-w-2xl flex-col overflow-hidden text-white ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/96"
            : "p5-shadow-lg border-2 border-white bg-[#060d1f]/98"
        }`}
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between border-b-2 border-white/15 bg-[#081228] px-5 py-3.5">
          <div className="flex items-center gap-2 font-black text-white">
            <GraduationCap className="h-5 w-5 text-[#ffe135]" />
            <span>本幕深度精讲・结构拆解与演练</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭深度精讲"
            className="grid h-8 w-8 cursor-pointer place-items-center border border-white/30 bg-[#060d1f] text-white/80 hover:border-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5">
          {/* 当前原句精听 */}
          {sentence && sentence.jp && (
            <div className="border-2 border-white/25 bg-[#081228] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="bg-[#ffe135] px-2.5 py-0.5 font-mono text-[10px] font-black text-[#050a18]">当前原句精读</span>
                {sentence.kana && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        sentence.speaker
                          ? speakGalgame(sentence.speaker, sentence.kana!, false)
                          : speakGalgameVocab(sentence.kana!, false)
                      }
                      className="inline-flex h-7 cursor-pointer items-center gap-1 border border-white/25 bg-[#060d1f] px-2.5 text-[11px] font-bold text-white hover:border-[#00d4ff] hover:text-[#7dd3fc]"
                    >
                      <Volume2 className="h-3.5 w-3.5" /> 常速原声
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        sentence.speaker
                          ? speakGalgame(sentence.speaker, sentence.kana!, true)
                          : speakGalgameVocab(sentence.kana!, true)
                      }
                      className="inline-flex h-7 cursor-pointer items-center gap-1 border border-[#ffe135]/60 bg-[#ffe135]/15 px-2.5 text-[11px] font-bold text-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]"
                    >
                      <Snail className="h-3.5 w-3.5" /> 0.72× 慢速跟读
                    </button>
                  </div>
                )}
              </div>
              <p className="jp mt-2 text-lg font-black text-white" lang="ja">
                <KaraokeSentence
                  text={sentence.jp}
                  altMatchText={sentence.kana}
                  role={sentence.speaker ?? "phoebe"}
                />
              </p>
              {sentence.kana && (
                <p className="jp mt-0.5 text-xs text-[#7dd3fc]" lang="ja">
                  {sentence.kana}
                </p>
              )}
              <p className="mt-1 text-sm text-white/85">{sentence.zh}</p>
            </div>
          )}

          {/* 逐词/句型深度精讲列表 */}
          {entries.map((item) => {
            const saved = savedVocab.some((v) => v.jp === item.jp);
            return (
              <div key={item.jp} className="space-y-2.5 border-2 border-white/20 bg-[#081228] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="bg-[#ffe135] px-1.5 py-0.5 font-mono text-[10px] font-black text-[#050a18]">{item.level}</span>
                      <span className="border border-[#00d4ff]/50 bg-[#00d4ff]/15 px-2 py-0.5 text-[10px] font-black text-[#7dd3fc]">
                        {item.register}
                      </span>
                      <span className="border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/80">
                        {item.pos}
                      </span>
                      {item.pitch && item.pitch !== "—" && (
                        <span className="border border-[#ffe135]/40 bg-[#ffe135]/12 px-1.5 py-0.5 font-mono text-[10px] font-black text-[#ffe135]">
                          音调核 {item.pitch}
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                      <span className="jp text-xl font-black text-white" lang="ja">
                        {item.jp}
                      </span>
                      <span className="jp text-xs text-[#7dd3fc]" lang="ja">
                        {item.kana}
                      </span>
                      {item.romaji && <span className="font-mono text-xs text-white/55">[{item.romaji}]</span>}
                    </div>
                    <div className="mt-0.5 text-sm font-black text-[#ffe135]">{item.zh}</div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakGalgameVocab(item.kana, slow)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 border border-white/25 bg-[#060d1f] px-3 text-xs font-bold text-white hover:border-[#00d4ff] hover:text-[#7dd3fc]"
                    >
                      <Volume2 className="h-3.5 w-3.5" /> 朗读
                    </button>
                    <button
                      type="button"
                      onClick={() => onPin({ jp: item.jp, kana: item.kana, zh: item.zh, note: item.usage })}
                      className={`inline-flex h-8 cursor-pointer items-center gap-1 border px-3 text-xs font-bold ${
                        saved ? "border-emerald-300 bg-ok text-white" : "border-white/25 bg-[#060d1f] text-white hover:border-white/50"
                      }`}
                    >
                      {saved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" /> 已收藏
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3.5 w-3.5" /> 收藏
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* 词形/语法构成公式 */}
                <div className="border-l-4 border-[#ffe135] bg-[#060d1f] px-3 py-2 text-xs">
                  <div className="flex items-center gap-1 font-black text-[#ffe135]">
                    <Layers className="h-3.5 w-3.5" /> 结构与变形公式
                  </div>
                  <p className="mt-0.5 leading-relaxed text-white/92">{item.structure}</p>
                </div>

                {/* 使用场景 + 语用 */}
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="border border-white/15 bg-[#060d1f] px-3 py-2 text-xs">
                    <div className="flex items-center gap-1 font-black text-[#7dd3fc]">
                      <Compass className="h-3.5 w-3.5" /> 真实使用场景
                    </div>
                    <p className="mt-0.5 leading-relaxed text-white/88">{item.scene}</p>
                  </div>
                  <div className="border border-white/15 bg-[#060d1f] px-3 py-2 text-xs">
                    <div className="flex items-center gap-1 font-black text-[#ffe135]">
                      <Sparkles className="h-3.5 w-3.5" /> 语感与用法精讲
                    </div>
                    <p className="mt-0.5 leading-relaxed text-white/88">{item.usage}</p>
                  </div>
                </div>

                {/* 语体对比 + 避坑提示 */}
                {(item.contrast.casual || item.contrast.polite || item.contrast.avoid) && (
                  <div className="space-y-1 border border-white/15 bg-[#060d1f] px-3 py-2 text-xs">
                    {item.contrast.casual && (
                      <div>
                        <span className="font-black text-[#7dd3fc]">动漫 / 口语：</span>
                        <span className="jp text-white/90" lang="ja">
                          {item.contrast.casual}
                        </span>
                      </div>
                    )}
                    {item.contrast.polite && (
                      <div>
                        <span className="font-black text-[#c084fc]">礼貌 / 敬语：</span>
                        <span className="jp text-white/90" lang="ja">
                          {item.contrast.polite}
                        </span>
                      </div>
                    )}
                    {item.contrast.avoid && (
                      <div className="flex items-start gap-1 text-[#fca5a5]">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span className="font-bold">{item.contrast.avoid}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* 举一反三场景替换演练 */}
                {item.drills.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1 font-mono text-[11px] font-black text-[#7dd3fc]">
                      <Repeat className="h-3.5 w-3.5" /> 举一反三・场景替换跟读（点按即听 3.0 原声）
                    </div>
                    <div className="grid gap-1.5 sm:grid-cols-2">
                      {item.drills.map((d) => (
                        <button
                          key={d.jp}
                          type="button"
                          onClick={() => speakGalgameVocab(d.kana, slow)}
                          className="group flex cursor-pointer items-center justify-between gap-2 border border-white/15 bg-[#060d1f] px-3 py-2 text-left transition-colors hover:border-[#ffe135]"
                        >
                          <div className="min-w-0">
                            <div className="jp text-xs font-bold text-white" lang="ja">
                              {d.jp}
                            </div>
                            <div className="text-[10.5px] text-white/70">{d.zh}</div>
                          </div>
                          <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#7dd3fc] group-hover:scale-110" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

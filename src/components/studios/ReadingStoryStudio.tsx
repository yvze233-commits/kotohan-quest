"use client";

import { useState } from "react";
import { Volume2, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { READING_DIALOGUES, SentenceToken } from "@/data/n5Curriculum";
import { useLearningStore } from "@/store/useLearningStore";
import { playDiscoveryChime, playSoftOops, playWaterDrop, speakJapanese } from "@/lib/audio";
import { burstMiniConfetti } from "@/lib/confetti";

export function ReadingStoryStudio() {
  const { soundEnabled, slowSpeech, recordReview, setWhale } = useLearningStore();

  const [storyIdx, setStoryIdx] = useState(0);
  const [showZh, setShowZh] = useState(false);
  const [inspected, setInspected] = useState<SentenceToken | null>(null);
  const [pickedOption, setPickedOption] = useState<number | null>(null);

  const story = READING_DIALOGUES[storyIdx];

  return (
    <div className="space-y-6">
      {/* Story Selector + Translation Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {READING_DIALOGUES.map((d, i) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setStoryIdx(i);
                setInspected(null);
                setPickedOption(null);
              }}
              className={`cursor-pointer rounded-xl border px-4 py-2 text-xs font-bold transition ${
                i === storyIdx
                  ? "border-white bg-white text-[#120f17]"
                  : "border-[#2f293a] bg-[#14111a] text-[#a1a1aa] hover:border-sky-400/50 hover:text-white"
              }`}
            >
              第 {i + 1} 篇 · {d.title}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowZh((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#2f293a] bg-[#14111a] px-3.5 py-2 text-xs font-bold text-[#e4e4e7] hover:border-white/25"
        >
          {showZh ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {showZh ? "隐藏中文译文（沉浸阅读）" : "显示全文中文对照"}
        </button>
      </div>

      {/* Illustrated Scene Banner */}
      <div className="overflow-hidden rounded-3xl border border-[#2f293a] bg-[#14111a]">
        <div className="relative h-56 w-full overflow-hidden sm:h-64">
          <img
            src={storyIdx === 0 ? "/art/card-reading-story.png" : "/art/card-sentence-lab.png"}
            alt={story.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14111a] via-[#14111a]/45 to-transparent" />
          <div className="absolute inset-x-6 bottom-5 text-white">
            <div className="font-mono-idx text-[10px] uppercase tracking-widest text-sky-300">
              CONTEXTUAL READING · {story.unitId.toUpperCase()}
            </div>
            <h3 className="font-serif-jp mt-0.5 text-2xl font-extrabold">{story.title}</h3>
            <p className="mt-1 text-xs text-white/80">{story.setting}</p>
          </div>
        </div>

        {/* Interactive Click-to-Inspect Dialogue Lines */}
        <div className="space-y-4 p-6">
          <div className="text-xs text-[#a1a1aa]">
            先尝试不看中文直接读！点击任意一个日语词块即可即时查读音和语法，点击右侧喇叭听整句：
          </div>

          {inspected && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-sky-400/35 bg-sky-500/10 p-3.5 text-xs">
              <div>
                <span className="font-jp mr-2 text-base font-black text-white">
                  {inspected.surface}
                </span>
                <span className="font-mono-idx mr-2 text-sky-300">
                  {inspected.reading} ({inspected.romaji})
                </span>
                <span className="mr-2 rounded border border-white/15 bg-white/10 px-2 py-0.5 font-bold text-white">
                  {inspected.role}
                </span>
                <span className="font-bold text-[#e4e4e7]">→ {inspected.zh}</span>
              </div>
              <button
                type="button"
                onClick={() => speakJapanese(inspected.surface, slowSpeech, soundEnabled)}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-sky-500 text-[#0d0b10]"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="space-y-3">
            {story.lines.map((line, li) => (
              <div
                key={li}
                className="flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-[#1b1724] p-4"
              >
                <div className="flex-1 space-y-2">
                  <div className="text-[11px] font-black text-sky-400">{line.speaker}</div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {line.tokens.map((tok, ti) => (
                      <button
                        key={ti}
                        type="button"
                        onClick={() => {
                          playWaterDrop(ti, soundEnabled);
                          setInspected(tok);
                          speakJapanese(tok.surface, slowSpeech, soundEnabled);
                        }}
                        className={`font-jp cursor-pointer rounded-lg border px-2.5 py-1 text-base font-bold transition sm:text-lg ${
                          inspected === tok
                            ? "border-sky-400 bg-sky-500 text-[#0d0b10]"
                            : "border-white/10 bg-[#14111a] text-white hover:border-sky-400/50"
                        }`}
                      >
                        {tok.surface}
                      </button>
                    ))}
                  </div>
                  {showZh && <div className="pt-1 text-xs text-[#a1a1aa]">{line.zh}</div>}
                </div>

                <button
                  type="button"
                  onClick={() => speakJapanese(line.jp, slowSpeech, soundEnabled)}
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-sky-300 transition hover:bg-sky-500 hover:text-[#0d0b10]"
                  title="朗读整句"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Reading Comprehension Check */}
          <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
            <div className="text-sm font-black text-white">{story.checkQuestion.prompt}</div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {story.checkQuestion.options.map((opt, oi) => {
                const picked = pickedOption === oi;
                return (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => {
                      setPickedOption(oi);
                      if (opt.correct) {
                        playDiscoveryChime(soundEnabled);
                        burstMiniConfetti("tokyo", 0.5, 0.6);
                        recordReview(story.id, "grammar", 4, 30);
                        setWhale("すごい！ぜんぶ わかったね！", opt.feedback);
                      } else {
                        playSoftOops(soundEnabled);
                      }
                    }}
                    className={`cursor-pointer rounded-2xl border p-4 text-left text-xs font-bold transition sm:text-sm ${
                      picked && opt.correct
                        ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                        : picked && !opt.correct
                        ? "border-rose-400/60 bg-rose-500/15 text-rose-200"
                        : "border-[#2f293a] bg-[#1b1724] text-[#e4e4e7] hover:border-sky-400/50"
                    }`}
                  >
                    <div>{opt.label}</div>
                    {picked && (
                      <div className="mt-1.5 flex items-start gap-1.5 text-xs font-normal opacity-90">
                        {opt.correct && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        )}
                        <span>{opt.feedback}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

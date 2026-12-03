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
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                i === storyIdx
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:border-blue-400"
              }`}
            >
              第 {i + 1} 篇 · {d.title}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowZh((v) => !v)}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-50"
        >
          {showZh ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showZh ? "隐藏中文译文（沉浸阅读）" : "显示全文中文对照"}
        </button>
      </div>

      {/* Illustrated Scene Banner */}
      <div className="rounded-3xl overflow-hidden bg-white border border-slate-200">
        <div className="relative h-52 sm:h-60 w-full overflow-hidden">
          <img src={story.sceneBg} alt={story.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
          <div className="absolute inset-x-6 bottom-5 text-white">
            <div className="font-mono-idx text-[10px] uppercase tracking-widest text-sky-300">
              CONTEXTUAL READING · {story.unitId.toUpperCase()}
            </div>
            <h3 className="font-serif-jp text-2xl font-extrabold mt-0.5">{story.title}</h3>
            <p className="text-xs text-white/85 mt-1">{story.setting}</p>
          </div>
        </div>

        {/* Interactive Click-to-Inspect Dialogue Lines */}
        <div className="p-6 space-y-4">
          <div className="text-xs text-slate-400">
            先尝试不看中文直接读！点击任意一个日语词块即可即时查读音和语法，点击右侧喇叭听整句：
          </div>

          {inspected && (
            <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-jp text-base font-black text-slate-900 mr-2">
                  {inspected.surface}
                </span>
                <span className="font-mono-idx text-blue-700 mr-2">
                  {inspected.reading} ({inspected.romaji})
                </span>
                <span className="px-2 py-0.5 rounded bg-white text-blue-700 font-bold mr-2">
                  {inspected.role}
                </span>
                <span className="font-bold text-slate-800">→ {inspected.zh}</span>
              </div>
              <button
                type="button"
                onClick={() => speakJapanese(inspected.surface, slowSpeech, soundEnabled)}
                className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="space-y-3">
            {story.lines.map((line, li) => (
              <div
                key={li}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="text-[11px] font-black text-blue-600">{line.speaker}</div>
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
                        className={`px-2.5 py-1 rounded-lg border font-jp text-base sm:text-lg font-bold transition cursor-pointer ${
                          inspected === tok
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-slate-900 border-slate-200 hover:border-blue-400"
                        }`}
                      >
                        {tok.surface}
                      </button>
                    ))}
                  </div>
                  {showZh && <div className="text-xs text-slate-500 pt-1">{line.zh}</div>}
                </div>

                <button
                  type="button"
                  onClick={() => speakJapanese(line.jp, slowSpeech, soundEnabled)}
                  className="w-9 h-9 rounded-xl bg-white hover:bg-blue-600 text-blue-600 hover:text-white border border-slate-200 flex items-center justify-center shrink-0 transition cursor-pointer"
                  title="朗读整句"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Reading Comprehension Check */}
          <div className="pt-4 mt-4 border-t border-slate-200 space-y-3">
            <div className="text-sm font-black text-slate-900">{story.checkQuestion.prompt}</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                    className={`p-4 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold transition cursor-pointer ${
                      picked && opt.correct
                        ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                        : picked && !opt.correct
                        ? "bg-rose-50 border-rose-400 text-rose-800"
                        : "bg-white border-slate-200 hover:border-blue-400 text-slate-800"
                    }`}
                  >
                    <div>{opt.label}</div>
                    {picked && (
                      <div className="text-xs font-normal mt-1.5 opacity-90 flex items-start gap-1.5">
                        {opt.correct && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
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

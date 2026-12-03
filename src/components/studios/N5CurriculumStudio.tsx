"use client";

import { useMemo, useState } from "react";
import { Volume2, BookOpen, CheckCircle2, Sparkles, Search } from "lucide-react";
import { N5_GRAMMAR, N5_UNITS, N5_WORDS, N5Word } from "@/data/n5Curriculum";
import { useLearningStore } from "@/store/useLearningStore";
import { playDiscoveryChime, playWaterDrop, speakJapanese } from "@/lib/audio";

export function N5CurriculumStudio() {
  const { records, soundEnabled, slowSpeech, recordReview, setWhale } = useLearningStore();

  const [selectedUnitId, setSelectedUnitId] = useState(N5_UNITS[0].id);
  const [subTab, setSubTab] = useState<"vocab" | "grammar">("vocab");
  const [query, setQuery] = useState("");

  const activeUnit = N5_UNITS.find((u) => u.id === selectedUnitId) || N5_UNITS[0];

  const unitWords = useMemo(() => {
    const base = N5_WORDS.filter((w) => w.unitId === selectedUnitId);
    if (!query.trim()) return base;
    const q = query.trim().toLowerCase();
    return base.filter(
      (w) =>
        w.kanji.includes(q) ||
        w.kana.includes(q) ||
        w.romaji.toLowerCase().includes(q) ||
        w.zh.includes(q)
    );
  }, [selectedUnitId, query]);

  const unitGrammar = useMemo(
    () => N5_GRAMMAR.filter((g) => g.unitId === selectedUnitId),
    [selectedUnitId]
  );

  const handleMarkWord = (word: N5Word, grade: 2 | 4) => {
    recordReview(word.id, "word", grade, grade === 4 ? 15 : 8);
    if (grade === 4) {
      playDiscoveryChime(soundEnabled);
      setWhale(`${word.kana}！おぼえたね！`, `已将「${word.kanji} (${word.zh})」计入 SRS 复习计划！`);
    } else {
      playWaterDrop(1, soundEnabled);
      setWhale(`${word.kana}`, `已将「${word.kanji}」加入重点巩固队列，稍后复习中心会提醒你！`);
    }
    speakJapanese(word.kana, slowSpeech, soundEnabled);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left 4 Cols: 6-Unit Structured JLPT N5 Path */}
      <div className="lg:col-span-4 space-y-2.5">
        <div className="font-mono-idx text-[11px] uppercase tracking-widest text-slate-400 px-1 mb-2">
          JLPT N5 · 6 大系统课程单元 (90 词 + 12 语法)
        </div>
        {N5_UNITS.map((unit) => {
          const words = N5_WORDS.filter((w) => w.unitId === unit.id);
          const mastered = words.filter((w) => (records[w.id]?.mastery ?? 0) >= 60).length;
          const pct = Math.round((mastered / words.length) * 100);
          const active = unit.id === selectedUnitId;

          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => {
                playWaterDrop(0, soundEnabled);
                setSelectedUnitId(unit.id);
              }}
              className={`w-full p-4 rounded-2xl border text-left transition cursor-pointer ${
                active
                  ? "bg-slate-900 text-white border-slate-900 shadow-md"
                  : "bg-white text-slate-800 border-slate-200 hover:border-blue-400"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono-idx">
                <span className={active ? "text-sky-300" : "text-blue-600 font-semibold"}>
                  {unit.num}
                </span>
                <span className={active ? "text-slate-300" : "text-slate-400"}>
                  {mastered}/{words.length} 词
                </span>
              </div>
              <div className="font-serif-jp font-bold text-base mt-1">{unit.title}</div>
              <div className={`text-xs mt-0.5 ${active ? "text-slate-300" : "text-slate-500"}`}>
                {unit.jpTitle}
              </div>
              <div className={`mt-2.5 h-1.5 rounded-full overflow-hidden ${active ? "bg-white/15" : "bg-slate-100"}`}>
                <div
                  style={{ width: `${Math.max(pct, 4)}%` }}
                  className={`h-full ${active ? "bg-sky-400" : "bg-blue-600"}`}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Right 8 Cols: Selected Unit Vocab & Grammar */}
      <div className="lg:col-span-8 space-y-5">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono-idx text-xs text-blue-600 font-semibold">
              {activeUnit.num} · {activeUnit.jpTitle}
            </div>
            <h3 className="font-serif-jp text-xl font-extrabold text-slate-900 mt-0.5">
              {activeUnit.title}
            </h3>
            <p className="text-xs text-slate-500 mt-1">{activeUnit.goal}</p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-slate-100 text-xs font-bold">
            <button
              type="button"
              onClick={() => setSubTab("vocab")}
              className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                subTab === "vocab" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
              }`}
            >
              核心词库 (15)
            </button>
            <button
              type="button"
              onClick={() => setSubTab("grammar")}
              className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                subTab === "grammar" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
              }`}
            >
              核心语法 ({unitGrammar.length})
            </button>
          </div>
        </div>

        {subTab === "vocab" ? (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索本单元汉字、假名、罗马音或中文..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {unitWords.map((w) => {
                const rec = records[w.id];
                const mastery = rec?.mastery ?? 0;
                return (
                  <div
                    key={w.id}
                    className="p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-blue-300 transition flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="font-jp text-2xl font-black text-slate-900">
                              {w.kanji}
                            </span>
                            {w.kanji !== w.kana && (
                              <span className="font-jp text-xs font-bold text-blue-600">
                                {w.kana}
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-500">
                              {w.pos}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-slate-800 mt-1">
                            {w.zh}{" "}
                            <span className="font-mono-idx text-xs font-normal text-slate-400 ml-1">
                              /{w.romaji}/
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => speakJapanese(w.kana, slowSpeech, soundEnabled)}
                          className="w-9 h-9 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                          title="朗读单词"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Real Example Sentence */}
                      <button
                        type="button"
                        onClick={() => speakJapanese(w.exampleJp, slowSpeech, soundEnabled)}
                        className="mt-3 w-full p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50/60 text-left transition cursor-pointer group"
                      >
                        <div className="font-jp text-xs font-bold text-slate-800 group-hover:text-blue-700">
                          {w.exampleJp}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{w.exampleZh}</div>
                      </button>
                    </div>

                    {/* SRS Mastery + Quick Actions */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1">
                        <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            style={{ width: `${mastery}%` }}
                            className={`h-full ${mastery >= 60 ? "bg-emerald-500" : "bg-blue-500"}`}
                          />
                        </div>
                        <span className="font-mono-idx text-[10px] text-slate-400">
                          {mastery}%
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleMarkWord(w, 2)}
                          className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-[11px] font-bold cursor-pointer"
                        >
                          加入复习
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMarkWord(w, 4)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" /> 记住了
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {unitGrammar.map((g) => (
              <div
                key={g.id}
                className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-jp text-sm font-black">
                      <BookOpen className="w-3.5 h-3.5" />
                      {g.pattern}
                    </div>
                    <h4 className="font-serif-jp text-lg font-extrabold text-slate-900 mt-2">
                      {g.title}
                    </h4>
                    <p className="text-xs font-semibold text-slate-600 mt-0.5">{g.meaning}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      recordReview(g.id, "grammar", 4, 20);
                      playDiscoveryChime(soundEnabled);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {(records[g.id]?.mastery ?? 0) >= 60 ? "已掌握 ✓" : "打卡这条语法"}
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-1.5">
                  <div className="font-mono-idx font-bold text-slate-700">
                    结构公式：{g.structure}
                  </div>
                  <p className="text-slate-600 leading-relaxed">{g.explanation}</p>
                </div>

                <div className="space-y-2">
                  <div className="font-mono-idx text-[10px] uppercase tracking-wider text-slate-400">
                    例句朗读（点击整句听原生发音）
                  </div>
                  {g.examples.map((ex, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => speakJapanese(ex.jp, slowSpeech, soundEnabled)}
                      className="w-full p-3 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200/70 flex items-center justify-between gap-3 text-left transition cursor-pointer"
                    >
                      <div>
                        <div className="font-jp text-sm font-bold text-slate-900">{ex.jp}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {ex.kana} · {ex.zh}
                        </div>
                      </div>
                      <Volume2 className="w-4 h-4 text-blue-600 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

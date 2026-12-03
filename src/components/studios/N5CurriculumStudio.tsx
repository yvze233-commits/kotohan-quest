"use client";

import { useMemo, useState } from "react";
import { Volume2, BookOpen, CheckCircle2, Sparkles, Search } from "lucide-react";
import SpotlightCard from "@/components/SpotlightCard";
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
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left 4 Cols: 6-Unit Structured JLPT N5 Path */}
      <div className="space-y-2.5 lg:col-span-4">
        <div className="font-mono-idx mb-2 px-1 text-[11px] uppercase tracking-widest text-[#71717a]">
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
              className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-sky-400/60 bg-[#1c1829] text-white shadow-md"
                  : "border-[#2f293a] bg-[#14111a] text-[#d4d4d8] hover:border-white/25 hover:text-white"
              }`}
            >
              <div className="font-mono-idx flex items-center justify-between text-[11px]">
                <span className={active ? "font-bold text-sky-400" : "text-sky-400/80"}>
                  {unit.num}
                </span>
                <span className="text-[#a1a1aa]">
                  {mastered}/{words.length} 词
                </span>
              </div>
              <div className="font-serif-jp mt-1 text-base font-bold">{unit.title}</div>
              <div className="mt-0.5 text-xs text-[#a1a1aa]">{unit.jpTitle}</div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  style={{ width: `${Math.max(pct, 4)}%` }}
                  className={`h-full ${active ? "bg-sky-400" : "bg-sky-500/70"}`}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Right 8 Cols: Selected Unit Vocab & Grammar */}
      <div className="space-y-5 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#2f293a] bg-[#14111a] p-5">
          <div>
            <div className="font-mono-idx text-xs font-semibold text-sky-400">
              {activeUnit.num} · {activeUnit.jpTitle}
            </div>
            <h3 className="font-serif-jp mt-0.5 text-xl font-extrabold text-white">
              {activeUnit.title}
            </h3>
            <p className="mt-1 text-xs text-[#a1a1aa]">{activeUnit.goal}</p>
          </div>

          <div className="inline-flex rounded-xl border border-[#2f293a] bg-[#0d0b10] p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setSubTab("vocab")}
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 transition ${
                subTab === "vocab" ? "bg-white text-[#120f17]" : "text-[#a1a1aa] hover:text-white"
              }`}
            >
              核心词库 (15)
            </button>
            <button
              type="button"
              onClick={() => setSubTab("grammar")}
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 transition ${
                subTab === "grammar" ? "bg-white text-[#120f17]" : "text-[#a1a1aa] hover:text-white"
              }`}
            >
              核心语法 ({unitGrammar.length})
            </button>
          </div>
        </div>

        {subTab === "vocab" ? (
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#71717a]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索本单元汉字、假名、罗马音或中文..."
                className="w-full rounded-xl border border-[#2f293a] bg-[#14111a] py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-[#71717a] outline-none focus:border-sky-400"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {unitWords.map((w) => {
                const rec = records[w.id];
                const mastery = rec?.mastery ?? 0;
                return (
                  <SpotlightCard
                    key={w.id}
                    theme="dark"
                    spotlightColor="#38bdf8"
                    intensity={0.12}
                    borderGlow={0.5}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[#2f293a] p-4"
                    style={{ backgroundColor: "#14111a" }}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-jp text-2xl font-black text-white">
                              {w.kanji}
                            </span>
                            {w.kanji !== w.kana && (
                              <span className="font-jp text-xs font-bold text-sky-400">
                                {w.kana}
                              </span>
                            )}
                            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-bold text-[#a1a1aa]">
                              {w.pos}
                            </span>
                          </div>
                          <div className="mt-1 text-sm font-bold text-[#f4f4f5]">
                            {w.zh}{" "}
                            <span className="font-mono-idx ml-1 text-xs font-normal text-[#71717a]">
                              /{w.romaji}/
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => speakJapanese(w.kana, slowSpeech, soundEnabled)}
                          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-sky-300 transition hover:bg-sky-500 hover:text-[#0d0b10]"
                          title="朗读单词"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => speakJapanese(w.exampleJp, slowSpeech, soundEnabled)}
                        className="group mt-3 w-full cursor-pointer rounded-xl border border-white/5 bg-white/[0.03] p-2.5 text-left transition hover:border-sky-400/30 hover:bg-sky-500/10"
                      >
                        <div className="font-jp text-xs font-bold text-[#e4e4e7] group-hover:text-sky-300">
                          {w.exampleJp}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#a1a1aa]">{w.exampleZh}</div>
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                      <div className="flex flex-1 items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
                          <div
                            style={{ width: `${mastery}%` }}
                            className={`h-full ${mastery >= 60 ? "bg-emerald-400" : "bg-sky-400"}`}
                          />
                        </div>
                        <span className="font-mono-idx text-[10px] text-[#a1a1aa]">
                          {mastery}%
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleMarkWord(w, 2)}
                          className="cursor-pointer rounded-lg border border-amber-400/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25"
                        >
                          加入复习
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMarkWord(w, 4)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25"
                        >
                          <CheckCircle2 className="h-3 w-3" /> 记住了
                        </button>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {unitGrammar.map((g) => (
              <SpotlightCard
                key={g.id}
                theme="dark"
                spotlightColor="#a78bfa"
                intensity={0.12}
                className="space-y-4 rounded-2xl border border-[#2f293a] p-6"
                style={{ backgroundColor: "#14111a" }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-jp inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 text-sm font-black text-sky-300">
                      <BookOpen className="h-3.5 w-3.5" />
                      {g.pattern}
                    </div>
                    <h4 className="font-serif-jp mt-2 text-lg font-extrabold text-white">
                      {g.title}
                    </h4>
                    <p className="mt-0.5 text-xs font-semibold text-[#a1a1aa]">{g.meaning}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      recordReview(g.id, "grammar", 4, 20);
                      playDiscoveryChime(soundEnabled);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {(records[g.id]?.mastery ?? 0) >= 60 ? "已掌握 ✓" : "打卡这条语法"}
                  </button>
                </div>

                <div className="space-y-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-xs">
                  <div className="font-mono-idx font-bold text-white">
                    结构公式：{g.structure}
                  </div>
                  <p className="leading-relaxed text-[#a1a1aa]">{g.explanation}</p>
                </div>

                <div className="space-y-2">
                  <div className="font-mono-idx text-[10px] uppercase tracking-wider text-[#71717a]">
                    例句朗读（点击整句听原生发音）
                  </div>
                  {g.examples.map((ex, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => speakJapanese(ex.jp, slowSpeech, soundEnabled)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:border-sky-400/40 hover:bg-sky-500/10"
                    >
                      <div>
                        <div className="font-jp text-sm font-bold text-white">{ex.jp}</div>
                        <div className="mt-0.5 text-xs text-[#a1a1aa]">
                          {ex.kana} · {ex.zh}
                        </div>
                      </div>
                      <Volume2 className="h-4 w-4 shrink-0 text-sky-400" />
                    </button>
                  ))}
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

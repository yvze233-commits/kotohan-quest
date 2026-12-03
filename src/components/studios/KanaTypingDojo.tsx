"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Keyboard, Grid3X3, Eye, EyeOff, RotateCcw, Flame } from "lucide-react";
import {
  ALL_KANA,
  CONFUSABLE_KANA_IDS,
  DAKUON_LIST,
  KanaEntry,
  SEION_LIST,
  YOON_LIST,
} from "@/data/gojuonFull";
import { useLearningStore } from "@/store/useLearningStore";
import { playSoftOops, playWaterDrop, speakJapanese } from "@/lib/audio";

type ScopeKey = "seion" | "dakuon" | "yoon" | "confusable" | "all";
type ScriptMode = "hiragana" | "katakana" | "mixed";

export function KanaTypingDojo() {
  const {
    records,
    soundEnabled,
    slowSpeech,
    bestWpm,
    recordReview,
    updateBestWpm,
    setWhale,
  } = useLearningStore();

  const [tab, setTab] = useState<"typing" | "chart">("typing");
  const [scope, setScope] = useState<ScopeKey>("seion");
  const [script, setScript] = useState<ScriptMode>("hiragana");
  const [blindAudio, setBlindAudio] = useState(false);

  const pool = useMemo(() => {
    if (scope === "seion") return SEION_LIST;
    if (scope === "dakuon") return DAKUON_LIST;
    if (scope === "yoon") return YOON_LIST;
    if (scope === "confusable")
      return ALL_KANA.filter((k) => CONFUSABLE_KANA_IDS.includes(k.id));
    return ALL_KANA;
  }, [scope]);

  const [current, setCurrent] = useState<KanaEntry>(() => pool[0]);
  const [displayKatakana, setDisplayKatakana] = useState(false);
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [combo, setCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [liveWpm, setLiveWpm] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [chartGroup, setChartGroup] = useState<"seion" | "dakuon" | "yoon">("seion");

  const inputRef = useRef<HTMLInputElement | null>(null);

  const pickNext = useCallback(
    (avoidId?: string) => {
      // Weight slightly toward less-mastered Kana!
      const candidates = pool.filter((k) => k.id !== avoidId);
      const weighted: KanaEntry[] = [];
      for (const c of candidates) {
        const m = records[c.id]?.mastery ?? 0;
        const weight = m < 40 ? 3 : m < 80 ? 2 : 1;
        for (let i = 0; i < weight; i++) weighted.push(c);
      }
      const next =
        weighted[Math.floor(Math.random() * weighted.length)] || pool[0];
      setCurrent(next);
      setDisplayKatakana(
        script === "katakana" ? true : script === "mixed" ? Math.random() > 0.5 : false
      );
      setTyped("");
      setShowHint(false);
      setStatus("idle");
      if (blindAudio) {
        speakJapanese(next.hiragana, slowSpeech, soundEnabled);
      }
    },
    [pool, records, script, blindAudio, slowSpeech, soundEnabled]
  );

  useEffect(() => {
    pickNext();
  }, [scope, script]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (tab === "typing") {
      inputRef.current?.focus();
    }
  }, [tab, current]);

  const handleInputChange = (val: string) => {
    const clean = val.toLowerCase().replace(/[^a-z]/g, "");
    if (!startTime && clean.length > 0) setStartTime(Date.now());
    setTyped(clean);

    // Instant zero-latency match (like Monkeytype / KanaDojo)
    if (current.accepted.includes(clean)) {
      const nextHits = hits + 1;
      const nextCombo = combo + 1;
      setHits(nextHits);
      setCombo(nextCombo);
      setStatus("correct");
      playWaterDrop(nextCombo, soundEnabled);
      speakJapanese(current.hiragana, slowSpeech, soundEnabled);
      recordReview(current.id, "kana", showHint ? 2 : 4, 8);

      if (startTime) {
        const mins = Math.max((Date.now() - startTime) / 60000, 0.03);
        const cpm = Math.round(nextHits / mins);
        setLiveWpm(cpm);
        if (nextHits >= 5) updateBestWpm(cpm);
      }

      if (nextCombo > 0 && nextCombo % 10 === 0) {
        setWhale(
          `すごい！${nextCombo} れんぞく！`,
          `五十音打字达成 ${nextCombo} 连击！肌肉记忆正在飞速形成！`
        );
      }

      setTimeout(() => pickNext(current.id), 160);
      return;
    }

    // Check if current typed prefix cannot match ANY accepted romaji
    const isValidPrefix = current.accepted.some((acc) => acc.startsWith(clean));
    if (clean.length > 0 && !isValidPrefix) {
      setStatus("wrong");
      setCombo(0);
      setMisses((m) => m + 1);
      setShowHint(true);
      playSoftOops(soundEnabled);
      recordReview(current.id, "kana", 1, 2);
      setTimeout(() => {
        setTyped("");
        setStatus("idle");
      }, 320);
    }
  };

  const accuracy =
    hits + misses === 0 ? 100 : Math.round((hits / (hits + misses)) * 100);
  const masteredKanaCount = ALL_KANA.filter(
    (k) => (records[k.id]?.mastery ?? 0) >= 60
  ).length;

  const displayChar = displayKatakana ? current.katakana : current.hiragana;

  const chartList =
    chartGroup === "seion"
      ? SEION_LIST
      : chartGroup === "dakuon"
      ? DAKUON_LIST
      : YOON_LIST;

  return (
    <div className="space-y-6">
      {/* Mode Switch + Stats Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex p-1 rounded-2xl bg-slate-200/70">
          <button
            type="button"
            onClick={() => setTab("typing")}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              tab === "typing"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Keyboard className="w-4 h-4 text-blue-600" />
            罗马音实战打字
          </button>
          <button
            type="button"
            onClick={() => setTab("chart")}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
              tab === "chart"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Grid3X3 className="w-4 h-4 text-blue-600" />
            104 五十音全表 ({masteredKanaCount}/104 掌握)
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono-idx text-slate-600">
          <span>
            速度 <strong className="text-slate-900">{liveWpm}</strong> 字/分
          </span>
          <span>
            准确率 <strong className="text-emerald-600">{accuracy}%</strong>
          </span>
          {bestWpm > 0 && (
            <span className="hidden sm:inline">
              最高 <strong className="text-blue-600">{bestWpm}</strong>
            </span>
          )}
        </div>
      </div>

      {tab === "typing" ? (
        <div className="space-y-5">
          {/* Training Filters (KanaDojo Style) */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ["seion", "清音 46"],
                  ["dakuon", "浊音/半浊音 25"],
                  ["yoon", "拗音 33"],
                  ["confusable", "易混音专项 16"],
                  ["all", "全部 104 音"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setScope(k)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    scope === k
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex p-0.5 rounded-xl bg-slate-100 text-xs font-bold">
                {(
                  [
                    ["hiragana", "平假名"],
                    ["katakana", "片假名"],
                    ["mixed", "混合"],
                  ] as const
                ).map(([s, label]) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScript(s)}
                    className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                      script === s ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = !blindAudio;
                  setBlindAudio(next);
                  if (next) speakJapanese(current.hiragana, slowSpeech, soundEnabled);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition cursor-pointer ${
                  blindAudio
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
                title="隐藏假名，纯听原生语音盲打"
              >
                {blindAudio ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                听音盲打
              </button>
            </div>
          </div>

          {/* Focused Typing Stage */}
          <div
            onClick={() => inputRef.current?.focus()}
            className="p-8 sm:p-12 rounded-3xl bg-white border border-slate-200/90 shadow-xs flex flex-col items-center justify-center relative cursor-text min-h-[380px]"
          >
            {combo >= 2 && (
              <motion.div
                key={combo}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                className="absolute top-5 right-6 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 font-mono-idx text-xs font-bold inline-flex items-center gap-1"
              >
                <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                {combo} combo
              </motion.div>
            )}

            <div className="font-mono-idx text-[11px] uppercase tracking-widest text-slate-400 mb-3">
              {current.row} · {displayKatakana ? "KATAKANA 片假名" : "HIRAGANA 平假名"}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${current.id}-${displayKatakana}`}
                initial={{ opacity: 0, y: 12, scale: 0.92 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  x: status === "wrong" ? [-8, 8, -5, 5, 0] : 0,
                }}
                exit={{ opacity: 0, y: -12, scale: 0.92 }}
                transition={{ duration: 0.16 }}
                className="my-2 flex flex-col items-center"
              >
                {blindAudio && !showHint ? (
                  <button
                    type="button"
                    onClick={() => speakJapanese(current.hiragana, slowSpeech, soundEnabled)}
                    className="w-36 h-36 rounded-full bg-blue-50 hover:bg-blue-100 border-2 border-blue-200 text-blue-600 flex flex-col items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <Volume2 className="w-10 h-10" />
                    <span className="text-xs font-bold">点击重听发音</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => speakJapanese(current.hiragana, slowSpeech, soundEnabled)}
                    className={`font-jp text-8xl sm:text-9xl font-black leading-none cursor-pointer transition-colors ${
                      status === "correct"
                        ? "text-emerald-500"
                        : status === "wrong"
                        ? "text-rose-500"
                        : "text-slate-900 hover:text-blue-600"
                    }`}
                    title="点击朗读"
                  >
                    {displayChar}
                  </button>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Direct Romaji Input Field */}
            <div className="mt-7 w-full max-w-xs relative">
              <input
                ref={inputRef}
                type="text"
                value={typed}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    setShowHint(true);
                    speakJapanese(current.hiragana, slowSpeech, soundEnabled);
                  }
                }}
                placeholder="直接敲键盘输入罗马音..."
                autoComplete="off"
                spellCheck={false}
                className={`w-full text-center font-mono-idx text-2xl font-bold py-3 px-4 rounded-2xl border-2 outline-none transition ${
                  status === "correct"
                    ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                    : status === "wrong"
                    ? "border-rose-400 bg-rose-50 text-rose-700"
                    : "border-slate-200 focus:border-blue-500 bg-slate-50/70 text-slate-900"
                }`}
              />
            </div>

            {/* Instant Tip / Hint Row */}
            <div className="mt-4 min-h-[28px] text-center">
              {showHint ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                  <span className="font-mono-idx uppercase">{current.romaji}</span>
                  <span className="opacity-50">|</span>
                  <span>{current.tip}</span>
                </div>
              ) : (
                <span className="text-xs text-slate-400">
                  输入正确自动跳转 · 按 <kbd className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono-idx">Space</kbd> 偷看提示并听发音
                </span>
              )}
            </div>

            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakJapanese(current.hiragana, slowSpeech, soundEnabled)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                朗读
              </button>
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                显示提示
              </button>
              <button
                type="button"
                onClick={() => {
                  setHits(0);
                  setMisses(0);
                  setCombo(0);
                  setStartTime(null);
                  setLiveWpm(0);
                  pickNext(current.id);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重置统计
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Complete 104-Kana Mastery Chart */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(
                [
                  ["seion", "清音 (46)"],
                  ["dakuon", "浊音 / 半浊音 (25)"],
                  ["yoon", "拗音 (33)"],
                ] as const
              ).map(([g, label]) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setChartGroup(g)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    chartGroup === g
                      ? "bg-slate-900 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" /> 未练
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> 巩固中
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> 已掌握
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
            {chartList.map((k) => {
              const mastery = records[k.id]?.mastery ?? 0;
              const badgeColor =
                mastery >= 60
                  ? "border-emerald-300 bg-emerald-50/70"
                  : mastery > 0
                  ? "border-amber-300 bg-amber-50/60"
                  : "border-slate-200 bg-white";
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => {
                    playWaterDrop(0, soundEnabled);
                    speakJapanese(k.hiragana, slowSpeech, soundEnabled);
                    setWhale(`${k.hiragana} / ${k.katakana} (${k.romaji})`, k.tip);
                  }}
                  className={`p-3 rounded-2xl border text-center hover:border-blue-500 hover:shadow-xs transition cursor-pointer group ${badgeColor}`}
                >
                  <div className="flex items-baseline justify-center gap-1.5">
                    <span className="font-jp text-2xl font-black text-slate-900 group-hover:text-blue-600">
                      {k.hiragana}
                    </span>
                    <span className="font-jp text-sm font-bold text-slate-400">
                      {k.katakana}
                    </span>
                  </div>
                  <div className="font-mono-idx text-xs text-blue-600 font-semibold mt-1">
                    {k.romaji}
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-slate-200/80 overflow-hidden">
                    <div
                      style={{ width: `${mastery}%` }}
                      className={`h-full ${mastery >= 60 ? "bg-emerald-500" : "bg-amber-400"}`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Volume2, Keyboard, Grid3X3, Eye, EyeOff, RotateCcw, Flame } from "lucide-react";
import SpotlightCard from "@/components/SpotlightCard";
import Counter from "@/components/Counter";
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
    kanaInitialTab,
    records,
    soundEnabled,
    slowSpeech,
    bestWpm,
    recordReview,
    updateBestWpm,
    setWhale,
  } = useLearningStore();

  const [tab, setTab] = useState<"typing" | "chart">(
    kanaInitialTab === "table" ? "chart" : "typing"
  );
  const [scope, setScope] = useState<ScopeKey>("seion");
  const [script, setScript] = useState<ScriptMode>("hiragana");
  const [blindAudio, setBlindAudio] = useState(false);

  useEffect(() => {
    setTab(kanaInitialTab === "table" ? "chart" : "typing");
  }, [kanaInitialTab]);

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
      const candidates = pool.filter((k) => k.id !== avoidId);
      const weighted: KanaEntry[] = [];
      for (const c of candidates) {
        const m = records[c.id]?.mastery ?? 0;
        const weight = m < 40 ? 3 : m < 80 ? 2 : 1;
        for (let i = 0; i < weight; i++) weighted.push(c);
      }
      const next = weighted[Math.floor(Math.random() * weighted.length)] || pool[0];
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
    <div className="space-y-5">
      {/* Mode Switch + Official Counter Stats Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-xl border border-[#2f293a] bg-[#16121d] p-1">
          <button
            type="button"
            onClick={() => setTab("typing")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === "typing"
                ? "bg-white text-[#120f17] shadow-xs"
                : "text-[#a1a1aa] hover:text-white"
            }`}
          >
            <Keyboard className="h-4 w-4" />
            罗马音实战打字
          </button>
          <button
            type="button"
            onClick={() => setTab("chart")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === "chart"
                ? "bg-white text-[#120f17] shadow-xs"
                : "text-[#a1a1aa] hover:text-white"
            }`}
          >
            <Grid3X3 className="h-4 w-4" />
            104 五十音全表 ({masteredKanaCount}/104)
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#a1a1aa]">
          <div className="flex items-center gap-1.5">
            <span>速度</span>
            <Counter value={liveWpm} fontSize={15} fontWeight={700} textColor="#ffffff" />
            <span>字/分</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span>准确率</span>
            <Counter value={accuracy} fontSize={15} fontWeight={700} textColor="#34d399" suffix="%" />
          </div>
          {bestWpm > 0 && (
            <div className="hidden items-center gap-1.5 sm:flex">
              <span>最高</span>
              <Counter value={bestWpm} fontSize={15} fontWeight={700} textColor="#38bdf8" />
            </div>
          )}
        </div>
      </div>

      {tab === "typing" ? (
        <div className="space-y-4">
          {/* Training Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2f293a] bg-[#14111a] p-3.5">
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
                  className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    scope === k
                      ? "bg-sky-500 text-[#0d0b10]"
                      : "bg-[#1d1826] text-[#a1a1aa] hover:bg-[#262032] hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-xl border border-[#2f293a] bg-[#0d0b10] p-0.5 text-xs font-bold">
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
                    className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
                      script === s ? "bg-white text-[#120f17]" : "text-[#a1a1aa] hover:text-white"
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
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  blindAudio
                    ? "border-sky-400/60 bg-sky-500/20 text-sky-300"
                    : "border-[#2f293a] bg-[#1d1826] text-[#a1a1aa] hover:text-white"
                }`}
                title="隐藏假名，纯听原生语音盲打"
              >
                {blindAudio ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                听音盲打
              </button>
            </div>
          </div>

          {/* Focused Typing Stage — Official React Bits SpotlightCard */}
          <SpotlightCard
            theme="dark"
            spotlightColor="#38bdf8"
            intensity={0.14}
            borderGlow={0.7}
            onClick={() => inputRef.current?.focus()}
            className="relative flex min-h-[380px] cursor-text flex-col items-center justify-center rounded-3xl border border-[#2f293a] p-8 sm:p-12"
            style={{ backgroundColor: "#14111a" }}
          >
            {combo >= 2 && (
              <motion.div
                key={combo}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                className="font-mono-idx absolute top-5 right-6 inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300"
              >
                <Flame className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {combo} combo
              </motion.div>
            )}

            <div className="font-mono-idx mb-3 text-[11px] uppercase tracking-widest text-[#71717a]">
              {current.row} · {displayKatakana ? "KATAKANA 片假名" : "HIRAGANA 平假名"}
            </div>

            <motion.div
              key={`${current.id}-${displayKatakana}`}
              initial={{ opacity: 0.5, y: 6, scale: 0.94 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                x: status === "wrong" ? [-8, 8, -5, 5, 0] : 0,
              }}
              transition={{ duration: 0.14 }}
              className="my-2 flex flex-col items-center"
            >
              {blindAudio && !showHint ? (
                <button
                  type="button"
                  onClick={() => speakJapanese(current.hiragana, slowSpeech, soundEnabled)}
                  className="flex h-36 w-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-full border-2 border-sky-400/40 bg-sky-500/10 text-sky-300 transition hover:bg-sky-500/20"
                >
                  <Volume2 className="h-10 w-10" />
                  <span className="text-xs font-bold">点击重听发音</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => speakJapanese(current.hiragana, slowSpeech, soundEnabled)}
                  className={`font-jp cursor-pointer text-8xl font-black leading-none transition-colors sm:text-9xl ${
                    status === "correct"
                      ? "text-emerald-400"
                      : status === "wrong"
                      ? "text-rose-400"
                      : "text-white hover:text-sky-300"
                  }`}
                  title="点击朗读"
                >
                  {displayChar}
                </button>
              )}
            </motion.div>

            {/* Direct Romaji Input Field */}
            <div className="relative mt-7 w-full max-w-xs">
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
                className={`font-mono-idx w-full rounded-2xl border-2 px-4 py-3 text-center text-2xl font-bold outline-none transition ${
                  status === "correct"
                    ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-300"
                    : status === "wrong"
                    ? "border-rose-400/70 bg-rose-500/15 text-rose-300"
                    : "border-[#2f293a] bg-[#0d0b10] text-white placeholder:text-sm placeholder:text-[#71717a] focus:border-sky-400"
                }`}
              />
            </div>

            {/* Instant Tip / Hint Row */}
            <div className="mt-4 min-h-[28px] text-center">
              {showHint ? (
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/15 px-3.5 py-1 text-xs font-bold text-sky-200">
                  <span className="font-mono-idx uppercase">{current.romaji}</span>
                  <span className="opacity-40">|</span>
                  <span>{current.tip}</span>
                </div>
              ) : (
                <span className="text-xs text-[#71717a]">
                  输入正确自动跳转 · 按{" "}
                  <kbd className="font-mono-idx rounded border border-[#2f293a] bg-[#1d1826] px-1.5 py-0.5 text-[#f4f4f5]">
                    Space
                  </kbd>{" "}
                  偷看提示并听发音
                </span>
              )}
            </div>

            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakJapanese(current.hiragana, slowSpeech, soundEnabled)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#2f293a] bg-[#1d1826] px-3.5 py-1.5 text-xs font-bold text-[#f4f4f5] hover:border-sky-400/40"
              >
                <Volume2 className="h-3.5 w-3.5 text-sky-400" />
                朗读
              </button>
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="cursor-pointer rounded-xl border border-[#2f293a] bg-[#1d1826] px-3.5 py-1.5 text-xs font-bold text-[#f4f4f5] hover:border-sky-400/40"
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
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#2f293a] bg-[#1d1826] px-3.5 py-1.5 text-xs font-bold text-[#a1a1aa] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                重置统计
              </button>
            </div>
          </SpotlightCard>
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
                  className={`cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                    chartGroup === g
                      ? "border-white bg-white text-[#120f17]"
                      : "border-[#2f293a] bg-[#14111a] text-[#a1a1aa] hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold text-[#a1a1aa]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2f293a]" /> 未练
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> 巩固中
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> 已掌握
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6">
            {chartList.map((k) => {
              const mastery = records[k.id]?.mastery ?? 0;
              const badgeColor =
                mastery >= 60
                  ? "border-emerald-400/40 bg-emerald-500/10"
                  : mastery > 0
                  ? "border-amber-400/40 bg-amber-500/10"
                  : "border-[#2f293a] bg-[#14111a]";
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => {
                    playWaterDrop(0, soundEnabled);
                    speakJapanese(k.hiragana, slowSpeech, soundEnabled);
                    setWhale(`${k.hiragana} / ${k.katakana} (${k.romaji})`, k.tip);
                  }}
                  className={`group cursor-pointer rounded-2xl border p-3 text-center transition hover:border-sky-400/60 ${badgeColor}`}
                >
                  <div className="flex items-baseline justify-center gap-1.5">
                    <span className="font-jp text-2xl font-black text-white group-hover:text-sky-300">
                      {k.hiragana}
                    </span>
                    <span className="font-jp text-sm font-bold text-[#71717a]">
                      {k.katakana}
                    </span>
                  </div>
                  <div className="font-mono-idx mt-1 text-xs font-semibold text-sky-400">
                    {k.romaji}
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      style={{ width: `${mastery}%` }}
                      className={`h-full ${mastery >= 60 ? "bg-emerald-400" : "bg-amber-400"}`}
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

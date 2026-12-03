"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Sparkles, RotateCcw } from "lucide-react";
import { COGNATE_TRIPLETS, CognateTriplet } from "@/data/cognatesData";
import { playCorrect, playSnap, playTap, playWrong, speakNative } from "@/lib/audio";
import { burstMiniConfetti } from "@/lib/confetti";
import { useQuestStore } from "@/store/useQuestStore";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function CognateMatchGame() {
  const {
    city,
    soundEnabled,
    slowSpeech,
    combo,
    addXp,
    incrementCombo,
    resetCombo,
    setMascot,
    unlockStamp,
  } = useQuestStore();

  const [roundSeed, setRoundSeed] = useState(0);
  const roundItems = useMemo(() => {
    const start = (roundSeed * 4) % COGNATE_TRIPLETS.length;
    const picked: CognateTriplet[] = [];
    for (let i = 0; i < 4; i++) {
      picked.push(COGNATE_TRIPLETS[(start + i) % COGNATE_TRIPLETS.length]);
    }
    return picked;
  }, [roundSeed]);

  const jpOrder = useMemo(() => shuffle(roundItems), [roundItems]);
  const krOrder = useMemo(() => shuffle(roundItems), [roundItems]);

  const [selZh, setSelZh] = useState<string | null>(null);
  const [selJp, setSelJp] = useState<string | null>(null);
  const [selKr, setSelKr] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [lastMatched, setLastMatched] = useState<CognateTriplet | null>(null);
  const [shakeWrong, setShakeWrong] = useState(false);

  const tryEvaluate = (zhId: string | null, jpId: string | null, krId: string | null) => {
    if (!zhId || !jpId || !krId) return;

    if (zhId === jpId && jpId === krId) {
      const found = roundItems.find((r) => r.id === zhId)!;
      const nextMatched = [...matchedIds, zhId];
      setMatchedIds(nextMatched);
      setLastMatched(found);
      setSelZh(null);
      setSelJp(null);
      setSelKr(null);

      incrementCombo();
      addXp(30, `cog:${found.zh}`);
      playCorrect(combo + 1, soundEnabled);
      burstMiniConfetti(city, 0.5, 0.5);
      speakNative(found.jp, "ja-JP", slowSpeech, soundEnabled);

      setMascot("happy", `三语同源暴击！「${found.zh}」= ${found.jp} = ${found.kr}！`);

      if (nextMatched.length === roundItems.length) {
        setTimeout(() => unlockStamp("stamp-cognate-genius"), 650);
      }
    } else {
      setShakeWrong(true);
      resetCombo();
      playWrong(soundEnabled);
      setTimeout(() => {
        setShakeWrong(false);
        setSelZh(null);
        setSelJp(null);
        setSelKr(null);
      }, 440);
    }
  };

  const handleNextRound = () => {
    playTap(soundEnabled);
    setRoundSeed((s) => s + 1);
    setMatchedIds([]);
    setSelZh(null);
    setSelJp(null);
    setSelKr(null);
    setLastMatched(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1">
          <span className="text-xs font-black text-[var(--ink-muted)] whitespace-nowrap">
            三消进度 {matchedIds.length}/{roundItems.length}
          </span>
          <div className="flex-1 max-w-xs h-3.5 rounded-full bg-white border border-[var(--border-subtle)] overflow-hidden">
            <motion.div
              animate={{ width: `${Math.max((matchedIds.length / roundItems.length) * 100, 8)}%` }}
              className="h-full bg-[var(--sky)] shimmer-bar rounded-full"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleNextRound}
          className="btn-3d btn-3d-white px-4 py-2 text-xs gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          换一组词
        </button>
      </div>

      {/* Fun Fact Discovery Bar */}
      <AnimatePresence mode="wait">
        {lastMatched && (
          <motion.div
            key={lastMatched.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 rounded-3xl bg-[var(--mint-soft)] border-2 border-[var(--mint)] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 text-emerald-950">
              <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-sm font-bold">
                <span className="font-black">
                  {lastMatched.emoji} {lastMatched.zh} ＝ {lastMatched.jp} ＝ {lastMatched.kr}：
                </span>
                {lastMatched.funFact}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakNative(lastMatched.jp, "ja-JP", slowSpeech, soundEnabled)}
                className="btn-3d btn-3d-white px-3 py-1.5 text-xs gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" /> 🇯🇵 日语
              </button>
              <button
                type="button"
                onClick={() => speakNative(lastMatched.kr, "ko-KR", slowSpeech, soundEnabled)}
                className="btn-3d btn-3d-white px-3 py-1.5 text-xs gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" /> 🇰🇷 韩语
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3-Column 3D Tile Board */}
      <motion.div
        animate={shakeWrong ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {/* Chinese */}
        <div className="clay-card p-4 space-y-3">
          <div className="text-xs font-black uppercase tracking-wider text-center py-1.5 rounded-xl bg-[var(--gold-soft)] text-amber-800">
            🇨🇳 中文含义
          </div>
          {roundItems.map((item) => {
            const matched = matchedIds.includes(item.id);
            const selected = selZh === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={matched}
                onClick={() => {
                  playSnap(soundEnabled);
                  setSelZh(item.id);
                  tryEvaluate(item.id, selJp, selKr);
                }}
                className={`btn-3d w-full p-4 justify-start gap-3 !rounded-2xl ${
                  matched
                    ? "bg-[var(--mint-soft)] text-emerald-700 opacity-55 line-through"
                    : selected
                    ? "btn-3d-gold"
                    : "btn-3d-white"
                }`}
              >
                <span className="text-2xl">{item.emoji}</span>
                <span className="text-lg font-black">{item.zh}</span>
              </button>
            );
          })}
        </div>

        {/* Japanese */}
        <div className="clay-card p-4 space-y-3">
          <div className="text-xs font-black uppercase tracking-wider text-center py-1.5 rounded-xl bg-[#FFE3EC] text-[#D6336C]">
            🇯🇵 日语（点选听发音）
          </div>
          {jpOrder.map((item) => {
            const matched = matchedIds.includes(item.id);
            const selected = selJp === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={matched}
                onClick={() => {
                  playSnap(soundEnabled);
                  speakNative(item.jp, "ja-JP", slowSpeech, soundEnabled);
                  setSelJp(item.id);
                  tryEvaluate(selZh, item.id, selKr);
                }}
                className={`btn-3d w-full p-4 justify-between !rounded-2xl text-left ${
                  matched
                    ? "bg-[var(--mint-soft)] text-emerald-700 opacity-55"
                    : selected
                    ? "btn-3d-brand"
                    : "btn-3d-white"
                }`}
              >
                <div>
                  <div className="font-jp text-lg font-black leading-tight">{item.jp}</div>
                  <div className={`text-xs font-bold mt-0.5 ${selected ? "text-white/90" : "text-[var(--ink-muted)]"}`}>
                    {item.jpReading}
                  </div>
                </div>
                <Volume2 className="w-4 h-4 shrink-0 opacity-75" />
              </button>
            );
          })}
        </div>

        {/* Korean */}
        <div className="clay-card p-4 space-y-3">
          <div className="text-xs font-black uppercase tracking-wider text-center py-1.5 rounded-xl bg-[#DFF7F4] text-[#138779]">
            🇰🇷 韩语（点选听发音）
          </div>
          {krOrder.map((item) => {
            const matched = matchedIds.includes(item.id);
            const selected = selKr === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={matched}
                onClick={() => {
                  playSnap(soundEnabled);
                  speakNative(item.kr, "ko-KR", slowSpeech, soundEnabled);
                  setSelKr(item.id);
                  tryEvaluate(selZh, selJp, item.id);
                }}
                className={`btn-3d w-full p-4 justify-between !rounded-2xl text-left ${
                  matched
                    ? "bg-[var(--mint-soft)] text-emerald-700 opacity-55"
                    : selected
                    ? "btn-3d-sky"
                    : "btn-3d-white"
                }`}
              >
                <div>
                  <div className="font-kr text-xl font-black leading-tight">{item.kr}</div>
                  <div className={`text-xs font-bold mt-0.5 ${selected ? "text-white/90" : "text-[var(--ink-muted)]"}`}>
                    {item.krReading}
                  </div>
                </div>
                <Volume2 className="w-4 h-4 shrink-0 opacity-75" />
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

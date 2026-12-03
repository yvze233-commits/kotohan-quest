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

      setMascot("happy", `三语同源：${found.zh} = ${found.jp} = ${found.kr}`);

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
          <span className="font-mono-code text-xs text-zinc-400">
            MATCHED {matchedIds.length} / {roundItems.length}
          </span>
          <div className="flex-1 max-w-xs h-2 rounded-full bg-white/[0.06] overflow-hidden">
            <motion.div
              animate={{ width: `${Math.max((matchedIds.length / roundItems.length) * 100, 6)}%` }}
              className="h-full bg-gradient-to-r from-purple-400 to-[#39C5BB] rounded-full"
            />
          </div>
        </div>

        <button type="button" onClick={handleNextRound} className="rb-btn-ghost px-4 py-2 text-xs">
          <RotateCcw className="w-3.5 h-3.5" />
          换一组词
        </button>
      </div>

      <AnimatePresence mode="wait">
        {lastMatched && (
          <motion.div
            key={lastMatched.id}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 rounded-2xl bg-[#39C5BB]/10 border border-[#39C5BB]/35 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 text-zinc-200">
              <Sparkles className="w-4 h-4 text-[#39C5BB] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm">
                <span className="font-bold text-white">
                  {lastMatched.emoji} {lastMatched.zh} ＝ {lastMatched.jp} ＝ {lastMatched.kr}：
                </span>
                {lastMatched.funFact}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakNative(lastMatched.jp, "ja-JP", slowSpeech, soundEnabled)}
                className="rb-btn-ghost px-3 py-1.5 text-xs"
              >
                <Volume2 className="w-3.5 h-3.5" /> 日语
              </button>
              <button
                type="button"
                onClick={() => speakNative(lastMatched.kr, "ko-KR", slowSpeech, soundEnabled)}
                className="rb-btn-ghost px-3 py-1.5 text-xs"
              >
                <Volume2 className="w-3.5 h-3.5" /> 韩语
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        animate={shakeWrong ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {/* Chinese */}
        <div className="rb-well p-4 space-y-2.5">
          <div className="font-mono-code text-[11px] uppercase tracking-widest text-zinc-400 text-center pb-1">
            ZH · 中文含义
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
                className={`w-full p-3.5 rounded-xl border text-left flex items-center gap-3 transition cursor-pointer ${
                  matched
                    ? "bg-emerald-500/10 border-emerald-400/25 text-emerald-300/60 line-through cursor-default"
                    : selected
                    ? "bg-white text-[#09080f] border-white"
                    : "bg-[#0b0912] text-zinc-100 border-white/[0.07] hover:border-white/25"
                }`}
              >
                <span className="text-xl">{item.emoji}</span>
                <span className="text-base font-bold">{item.zh}</span>
              </button>
            );
          })}
        </div>

        {/* Japanese */}
        <div className="rb-well p-4 space-y-2.5">
          <div className="font-mono-code text-[11px] uppercase tracking-widest text-pink-400 text-center pb-1">
            JP · 日语（点击发声）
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
                className={`w-full p-3.5 rounded-xl border text-left flex items-center justify-between transition cursor-pointer ${
                  matched
                    ? "bg-emerald-500/10 border-emerald-400/25 text-emerald-300/60 cursor-default"
                    : selected
                    ? "bg-[#FF3E9D] text-white border-pink-300"
                    : "bg-[#0b0912] text-zinc-100 border-white/[0.07] hover:border-pink-400/40"
                }`}
              >
                <div>
                  <div className="font-jp text-base font-bold leading-tight">{item.jp}</div>
                  <div className={`font-mono-code text-[11px] mt-0.5 ${selected ? "text-white/90" : "text-zinc-500"}`}>
                    {item.jpReading}
                  </div>
                </div>
                <Volume2 className="w-4 h-4 shrink-0 opacity-70" />
              </button>
            );
          })}
        </div>

        {/* Korean */}
        <div className="rb-well p-4 space-y-2.5">
          <div className="font-mono-code text-[11px] uppercase tracking-widest text-[#39C5BB] text-center pb-1">
            KR · 韩语（点击发声）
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
                className={`w-full p-3.5 rounded-xl border text-left flex items-center justify-between transition cursor-pointer ${
                  matched
                    ? "bg-emerald-500/10 border-emerald-400/25 text-emerald-300/60 cursor-default"
                    : selected
                    ? "bg-[#39C5BB] text-[#09080f] border-[#7BF1EA]"
                    : "bg-[#0b0912] text-zinc-100 border-white/[0.07] hover:border-[#39C5BB]/45"
                }`}
              >
                <div>
                  <div className="font-kr text-lg font-bold leading-tight">{item.kr}</div>
                  <div className={`font-mono-code text-[11px] mt-0.5 ${selected ? "text-[#09080f]/80" : "text-zinc-500"}`}>
                    {item.krReading}
                  </div>
                </div>
                <Volume2 className="w-4 h-4 shrink-0 opacity-70" />
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

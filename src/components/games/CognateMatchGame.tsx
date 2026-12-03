"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, RotateCcw } from "lucide-react";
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

      setMascot("happy", `三语同源：${found.zh} ＝ ${found.jp} ＝ ${found.kr}`);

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--rule)]">
        <div className="flex items-center gap-3 flex-1">
          <span className="font-mono-idx text-xs text-[var(--ink-faint)]">
            MATCHED {matchedIds.length} / {roundItems.length}
          </span>
          <div className="flex-1 max-w-xs h-1.5 bg-[#111827]/10 overflow-hidden">
            <motion.div
              animate={{ width: `${Math.max((matchedIds.length / roundItems.length) * 100, 6)}%` }}
              className="h-full bg-[var(--cobalt)]"
            />
          </div>
        </div>

        <button type="button" onClick={handleNextRound} className="ed-btn-outline px-4 py-2 text-xs">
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
            className="p-4 bg-[var(--cobalt-soft)] border-l-2 border-[var(--cobalt)] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="text-xs sm:text-sm text-[#111827]">
              <strong className="mr-1.5">
                {lastMatched.zh} ＝ {lastMatched.jp} ＝ {lastMatched.kr}：
              </strong>
              <span className="text-[var(--ink-muted)]">{lastMatched.funFact}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakNative(lastMatched.jp, "ja-JP", slowSpeech, soundEnabled)}
                className="ed-btn-outline px-3 py-1.5 text-xs bg-white"
              >
                <Volume2 className="w-3.5 h-3.5" /> 日语
              </button>
              <button
                type="button"
                onClick={() => speakNative(lastMatched.kr, "ko-KR", slowSpeech, soundEnabled)}
                className="ed-btn-outline px-3 py-1.5 text-xs bg-white"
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
        className="grid grid-cols-1 md:grid-cols-3 gap-5"
      >
        <div className="p-5 bg-white border border-[var(--rule)] space-y-2.5">
          <div className="font-mono-idx text-[11px] uppercase tracking-widest text-[var(--ink-faint)] pb-2 border-b border-[var(--rule)]">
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
                className={`w-full p-3.5 border text-left flex items-center justify-between transition cursor-pointer ${
                  matched
                    ? "bg-[var(--sea-mint-soft)] border-[var(--sea-mint)]/30 text-[var(--sea-mint)] line-through cursor-default"
                    : selected
                    ? "bg-[#111827] text-white border-[#111827]"
                    : "bg-[#FBFBF9] text-[#111827] border-[var(--rule)] hover:border-[#111827]"
                }`}
              >
                <span className="text-base font-bold">{item.zh}</span>
                <span className="text-lg">{item.emoji}</span>
              </button>
            );
          })}
        </div>

        <div className="p-5 bg-white border border-[var(--rule)] space-y-2.5">
          <div className="font-mono-idx text-[11px] uppercase tracking-widest text-[var(--cobalt)] pb-2 border-b border-[var(--rule)]">
            JP · 日语（点选发声）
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
                className={`w-full p-3.5 border text-left flex items-center justify-between transition cursor-pointer ${
                  matched
                    ? "bg-[var(--sea-mint-soft)] border-[var(--sea-mint)]/30 text-[var(--sea-mint)] cursor-default"
                    : selected
                    ? "bg-[var(--cobalt)] text-white border-[var(--cobalt)]"
                    : "bg-[#FBFBF9] text-[#111827] border-[var(--rule)] hover:border-[var(--cobalt)]"
                }`}
              >
                <div>
                  <div className="font-jp text-base font-bold leading-tight">{item.jp}</div>
                  <div className={`font-mono-idx text-[11px] mt-0.5 ${selected ? "text-white/85" : "text-[var(--ink-faint)]"}`}>
                    {item.jpReading}
                  </div>
                </div>
                <Volume2 className="w-4 h-4 shrink-0 opacity-70" />
              </button>
            );
          })}
        </div>

        <div className="p-5 bg-white border border-[var(--rule)] space-y-2.5">
          <div className="font-mono-idx text-[11px] uppercase tracking-widest text-[#0D9488] pb-2 border-b border-[var(--rule)]">
            KR · 韩语（点选发声）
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
                className={`w-full p-3.5 border text-left flex items-center justify-between transition cursor-pointer ${
                  matched
                    ? "bg-[var(--sea-mint-soft)] border-[var(--sea-mint)]/30 text-[var(--sea-mint)] cursor-default"
                    : selected
                    ? "bg-[#0D9488] text-white border-[#0D9488]"
                    : "bg-[#FBFBF9] text-[#111827] border-[var(--rule)] hover:border-[#0D9488]"
                }`}
              >
                <div>
                  <div className="font-kr text-lg font-bold leading-tight">{item.kr}</div>
                  <div className={`font-mono-idx text-[11px] mt-0.5 ${selected ? "text-white/85" : "text-[var(--ink-faint)]"}`}>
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

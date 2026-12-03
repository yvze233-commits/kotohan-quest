"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Sparkles, RotateCcw } from "lucide-react";
import { COGNATE_TRIPLETS, CognateTriplet } from "@/data/cognatesData";
import { playCorrect, playSnap, playTap, playWrong, speakNative } from "@/lib/audio";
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
      speakNative(found.jp, "ja-JP", slowSpeech, soundEnabled);

      setMascot("happy", `三语同源暴击！「${found.zh}」= ${found.jp} = ${found.kr}！`);

      if (nextMatched.length === roundItems.length) {
        setTimeout(() => unlockStamp("stamp-cognate-genius"), 650);
      }
    } else {
      setShakeWrong(true);
      resetCombo();
      playWrong(soundEnabled);
      setMascot("oops", "差一点点！仔细听读音或看汉字线索，把意思一样的三个连起来哦～");
      setTimeout(() => {
        setShakeWrong(false);
        setSelZh(null);
        setSelJp(null);
        setSelKr(null);
      }, 460);
    }
  };

  const handleSelectZh = (id: string) => {
    if (matchedIds.includes(id)) return;
    playSnap(soundEnabled);
    setSelZh(id);
    tryEvaluate(id, selJp, selKr);
  };

  const handleSelectJp = (item: CognateTriplet) => {
    if (matchedIds.includes(item.id)) return;
    playSnap(soundEnabled);
    speakNative(item.jp, "ja-JP", slowSpeech, soundEnabled);
    setSelJp(item.id);
    tryEvaluate(selZh, item.id, selKr);
  };

  const handleSelectKr = (item: CognateTriplet) => {
    if (matchedIds.includes(item.id)) return;
    playSnap(soundEnabled);
    speakNative(item.kr, "ko-KR", slowSpeech, soundEnabled);
    setSelKr(item.id);
    tryEvaluate(selZh, selJp, item.id);
  };

  const handleNextRound = () => {
    playTap(soundEnabled);
    setRoundSeed((s) => s + 1);
    setMatchedIds([]);
    setSelZh(null);
    setSelJp(null);
    setSelKr(null);
    setLastMatched(null);
    setMascot("idle", "新一轮汉字同源词来啦！点一下日语或韩语卡片都能先偷听发音哦～");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <span>⚡</span> 中日韩“同源词”暴击连连看
          </h2>
          <p className="text-sm font-bold text-[var(--ink-muted)]">
            利用中文母语者的天然外挂：每列各选 1 张，把意思相同的「中文 + 日语 + 韩语」连成三消！
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-full bg-[var(--gold-soft)] border-2 border-[var(--ink)] text-xs font-black">
            本轮配对：{matchedIds.length} / {roundItems.length}
          </span>
          <button
            type="button"
            onClick={handleNextRound}
            className="sticker-btn px-4 py-1.5 bg-white text-xs font-black inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            换一组词
          </button>
        </div>
      </div>

      {/* Fun Fact Toast */}
      <AnimatePresence mode="wait">
        {lastMatched && (
          <motion.div
            key={lastMatched.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="sticker-card p-4 bg-[var(--mint-soft)] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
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
                className="px-3 py-1 rounded-full bg-white border-2 border-[var(--ink)] text-xs font-black inline-flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> 🇯🇵 日语
              </button>
              <button
                type="button"
                onClick={() => speakNative(lastMatched.kr, "ko-KR", slowSpeech, soundEnabled)}
                className="px-3 py-1 rounded-full bg-white border-2 border-[var(--ink)] text-xs font-black inline-flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> 🇰🇷 韩语
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3-Column Matching Board */}
      <motion.div
        animate={shakeWrong ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {/* Column 1: Chinese */}
        <div className="sticker-card p-4 bg-white space-y-2.5">
          <div className="text-xs font-black uppercase tracking-wider text-center py-1 rounded-full bg-[var(--gold-soft)] border border-[var(--ink)]/15">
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
                onClick={() => handleSelectZh(item.id)}
                className={`w-full p-3.5 rounded-2xl border-2 border-[var(--ink)] text-left flex items-center gap-3 transition cursor-pointer ${
                  matched
                    ? "bg-[var(--mint-soft)] opacity-55 line-through cursor-default"
                    : selected
                    ? "bg-[var(--gold)] shadow-[0_4px_0_var(--ink)] -translate-y-0.5"
                    : "bg-[var(--bg-paper)] hover:bg-[var(--gold-soft)]"
                }`}
              >
                <span className="text-2xl">{item.emoji}</span>
                <span className="text-lg font-black">{item.zh}</span>
              </button>
            );
          })}
        </div>

        {/* Column 2: Japanese */}
        <div className="sticker-card p-4 bg-white space-y-2.5">
          <div className="text-xs font-black uppercase tracking-wider text-center py-1 rounded-full bg-[#FFE2E9] border border-[var(--ink)]/15">
            🇯🇵 日语（点击发声）
          </div>
          {jpOrder.map((item) => {
            const matched = matchedIds.includes(item.id);
            const selected = selJp === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={matched}
                onClick={() => handleSelectJp(item)}
                className={`w-full p-3.5 rounded-2xl border-2 border-[var(--ink)] text-left flex items-center justify-between transition cursor-pointer ${
                  matched
                    ? "bg-[var(--mint-soft)] opacity-55 cursor-default"
                    : selected
                    ? "bg-[#FF6B8B] text-white shadow-[0_4px_0_var(--ink)] -translate-y-0.5"
                    : "bg-[#FFF5F7] hover:bg-[#FFE2E9]"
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

        {/* Column 3: Korean */}
        <div className="sticker-card p-4 bg-white space-y-2.5">
          <div className="text-xs font-black uppercase tracking-wider text-center py-1 rounded-full bg-[#DFF4F1] border border-[var(--ink)]/15">
            🇰🇷 韩语（点击发声）
          </div>
          {krOrder.map((item) => {
            const matched = matchedIds.includes(item.id);
            const selected = selKr === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={matched}
                onClick={() => handleSelectKr(item)}
                className={`w-full p-3.5 rounded-2xl border-2 border-[var(--ink)] text-left flex items-center justify-between transition cursor-pointer ${
                  matched
                    ? "bg-[var(--mint-soft)] opacity-55 cursor-default"
                    : selected
                    ? "bg-[#2A9D8F] text-white shadow-[0_4px_0_var(--ink)] -translate-y-0.5"
                    : "bg-[#EFFAF8] hover:bg-[#DFF4F1]"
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

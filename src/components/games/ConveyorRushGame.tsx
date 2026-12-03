"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Play, Flame, Eye, EyeOff } from "lucide-react";
import { CONVEYOR_ITEMS, ConveyorItem } from "@/data/conveyorData";
import { playCorrect, playTap, playWrong, speakNative } from "@/lib/audio";
import { burstMiniConfetti } from "@/lib/confetti";
import { useQuestStore } from "@/store/useQuestStore";

interface ActivePlate {
  uid: number;
  item: ConveyorItem;
  lane: 0 | 1;
}

export function ConveyorRushGame() {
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

  const pool = useMemo(() => CONVEYOR_ITEMS.filter((i) => i.city === city), [city]);

  const [playing, setPlaying] = useState(false);
  const [target, setTarget] = useState<ConveyorItem>(pool[0]);
  const [plates, setPlates] = useState<ActivePlate[]>([]);
  const [score, setScore] = useState(0);
  const [showReadingHint, setShowReadingHint] = useState(true);
  const [poppedText, setPoppedText] = useState<string | null>(null);
  const [stampAwarded, setStampAwarded] = useState(false);

  const lang = city === "tokyo" ? "ja-JP" : "ko-KR";

  const pickNextTarget = useCallback(
    (currentId?: string) => {
      const candidates = pool.filter((p) => p.id !== currentId);
      const next = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
      setTarget(next);
      speakNative(next.native, lang, slowSpeech, soundEnabled);
      return next;
    },
    [pool, lang, slowSpeech, soundEnabled]
  );

  useEffect(() => {
    setPlaying(false);
    setPlates([]);
    setScore(0);
    setTarget(pool[0]);
  }, [city, pool]);

  useEffect(() => {
    if (!playing) return;
    let uidCounter = Date.now();

    const spawnBatch = (forceTarget = false) => {
      const lane: 0 | 1 = Math.random() > 0.5 ? 0 : 1;
      const shouldUseTarget = forceTarget || Math.random() < 0.44;
      const chosen = shouldUseTarget
        ? target
        : pool[Math.floor(Math.random() * pool.length)];

      uidCounter += 1;
      setPlates((prev) => [...prev.slice(-9), { uid: uidCounter, item: chosen, lane }]);
    };

    spawnBatch(true);
    const intervalMs = Math.max(1020, 1620 - combo * 65);
    const id = setInterval(() => spawnBatch(false), intervalMs);
    return () => clearInterval(id);
  }, [playing, target, pool, combo]);

  const startGame = () => {
    playTap(soundEnabled);
    setScore(0);
    resetCombo();
    setPlates([]);
    setPlaying(true);
    pickNextTarget();
  };

  const handleGrabPlate = (plate: ActivePlate) => {
    setPlates((prev) => prev.filter((p) => p.uid !== plate.uid));

    if (plate.item.id === target.id) {
      const nextScore = score + 1;
      setScore(nextScore);
      incrementCombo();
      addXp(18, `${city}:${plate.item.native}`);
      playCorrect(combo + 1, soundEnabled);
      burstMiniConfetti(city, 0.5, 0.55);
      setPoppedText(`+18 XP · ${plate.item.native}!`);
      setTimeout(() => setPoppedText(null), 900);

      setMascot(
        combo + 1 >= 3 ? "fever" : "happy",
        `抓得太准了！「${plate.item.native}」就是「${plate.item.meaning}」${plate.item.emoji}`
      );

      if (nextScore >= 5 && !stampAwarded) {
        setStampAwarded(true);
        setTimeout(() => unlockStamp("stamp-conveyor-chef"), 500);
      }

      setTimeout(() => pickNextTarget(plate.item.id), 350);
    } else {
      resetCombo();
      playWrong(soundEnabled);
      speakNative(plate.item.native, lang, slowSpeech, soundEnabled);
      setMascot(
        "oops",
        `抓到的是「${plate.item.native} (${plate.item.meaning})」，再听听「${target.meaning}」哦～`
      );
    }
  };

  return (
    <div className="space-y-5">
      {/* Order Callout Bar */}
      <div className="clay-card p-5 bg-[var(--bg-soft)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => speakNative(target.native, lang, slowSpeech, soundEnabled)}
            className="btn-3d btn-3d-brand w-14 h-14 !rounded-2xl shrink-0"
            title="重听点单发音"
          >
            <Volume2 className="w-6 h-6" />
          </button>
          <div>
            <div className="text-xs font-black text-[var(--brand)] uppercase">
              {playing ? "🎧 主厨喊单中 · 抓起对应美食盘子！" : "点击启动双城美食传送带"}
            </div>
            <div className="text-2xl font-black flex items-center gap-2 mt-0.5">
              <span>{playing ? target.meaning : "测试你的听音瞬间反应！"}</span>
              {playing && showReadingHint && (
                <span className="text-xs font-black px-2.5 py-1 rounded-full bg-white text-[var(--ink-muted)] shadow-xs">
                  /{target.reading}/
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setShowReadingHint((v) => !v);
            }}
            className="btn-3d btn-3d-white px-3.5 py-2.5 text-xs gap-1.5"
          >
            {showReadingHint ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {showReadingHint ? "注音开" : "纯盲听"}
          </button>
          <button
            type="button"
            onClick={startGame}
            className="btn-3d btn-3d-sky px-6 py-2.5 text-sm gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            {playing ? "重新开局" : "启动传送带！"}
          </button>
        </div>
      </div>

      {/* Progress bar to 5 catches */}
      <div className="flex items-center gap-3 px-1">
        <span className="text-xs font-black text-[var(--ink-muted)]">
          印章目标：{score} / 5 盘
        </span>
        <div className="flex-1 h-3 rounded-full bg-white border border-[var(--border-subtle)] overflow-hidden">
          <motion.div
            animate={{ width: `${Math.min(100, (score / 5) * 100)}%` }}
            className="h-full bg-[var(--gold)] shimmer-bar rounded-full"
          />
        </div>
      </div>

      {/* Conveyor Belt Arena */}
      <div className="clay-card p-6 bg-white relative overflow-hidden min-h-[280px] flex flex-col justify-center gap-6">
        {combo >= 3 && (
          <div className="absolute top-3 right-4 z-20 px-3 py-1 rounded-full bg-[var(--gold)] text-amber-950 font-black text-xs inline-flex items-center gap-1 shadow-sm animate-bounce">
            <Flame className="w-3.5 h-3.5" />
            FEVER 加速中!
          </div>
        )}

        <AnimatePresence>
          {poppedText && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.8 }}
              animate={{ opacity: 1, y: -14, scale: 1.06 }}
              exit={{ opacity: 0, y: -32 }}
              className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-[var(--mint)] text-white font-black text-sm shadow-md"
            >
              {poppedText}
            </motion.div>
          )}
        </AnimatePresence>

        {[0, 1].map((lane) => (
          <div
            key={lane}
            className="relative h-24 rounded-2xl border-2 border-[#E6DCCE] conveyor-track overflow-hidden flex items-center shadow-inner"
          >
            {!playing && lane === 0 && (
              <div className="w-full text-center text-sm font-black text-[var(--ink-muted)]">
                点击右上角「启动传送带！」，热腾腾的美食盘子马上滑出来～
              </div>
            )}

            <AnimatePresence>
              {plates
                .filter((p) => p.lane === lane)
                .map((plate) => (
                  <motion.button
                    key={plate.uid}
                    type="button"
                    initial={{ x: -140, opacity: 0.9 }}
                    animate={{ x: 960, opacity: 1 }}
                    exit={{ scale: 1.35, y: -36, opacity: 0 }}
                    transition={{
                      x: {
                        duration: Math.max(4.6, 7.6 - combo * 0.35),
                        ease: "linear",
                      },
                    }}
                    onAnimationComplete={() => {
                      setPlates((prev) => prev.filter((p) => p.uid !== plate.uid));
                    }}
                    onClick={() => handleGrabPlate(plate)}
                    whileHover={{ scale: 1.08, y: -4 }}
                    whileTap={{ scale: 0.92 }}
                    style={{
                      backgroundColor: plate.item.plateColor,
                      boxShadow: "0 6px 0 rgba(36,34,48,0.16), 0 10px 18px -8px rgba(0,0,0,0.2)",
                    }}
                    className="absolute left-0 px-5 py-2.5 rounded-full border-2 border-white flex items-center gap-2.5 cursor-pointer select-none whitespace-nowrap"
                  >
                    <span className="text-2xl">{plate.item.emoji}</span>
                    <div className="text-left">
                      <div
                        className={`text-lg font-black leading-none ${
                          city === "tokyo" ? "font-jp" : "font-kr"
                        }`}
                      >
                        {plate.item.native}
                      </div>
                      {showReadingHint && (
                        <div className="text-[10px] font-bold text-[var(--ink-muted)] mt-0.5">
                          {plate.item.reading}
                        </div>
                      )}
                    </div>
                  </motion.button>
                ))}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

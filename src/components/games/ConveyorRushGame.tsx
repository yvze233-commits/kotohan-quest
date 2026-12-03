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
      setPoppedText(`+18 XP · ${plate.item.native}`);
      setTimeout(() => setPoppedText(null), 900);

      setMascot("happy", `抓到了「${plate.item.native}」(${plate.item.meaning})！`);

      if (nextScore >= 5 && !stampAwarded) {
        setStampAwarded(true);
        setTimeout(() => unlockStamp("stamp-conveyor-chef"), 500);
      }

      setTimeout(() => pickNextTarget(plate.item.id), 350);
    } else {
      resetCombo();
      playWrong(soundEnabled);
      speakNative(plate.item.native, lang, slowSpeech, soundEnabled);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-5 bg-white border border-[var(--rule)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => speakNative(target.native, lang, slowSpeech, soundEnabled)}
            className="ed-btn-cobalt w-12 h-12 shrink-0"
            title="重听发音"
          >
            <Volume2 className="w-5 h-5" />
          </button>
          <div>
            <div className="font-mono-idx text-[10px] uppercase tracking-widest text-[var(--cobalt)] font-semibold">
              {playing ? "LISTENING TARGET" : "READY TO START"}
            </div>
            <div className="font-serif-jp text-2xl font-extrabold text-[#111827] flex items-center gap-2.5 mt-0.5">
              <span>{playing ? target.meaning : "海街听音反应挑战"}</span>
              {playing && showReadingHint && (
                <span className="font-mono-idx text-xs px-2.5 py-0.5 bg-[var(--paper-subtle)] text-[var(--ink-muted)] font-normal">
                  /{target.reading}/
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setShowReadingHint((v) => !v);
            }}
            className="ed-btn-outline px-3.5 py-2 text-xs"
          >
            {showReadingHint ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {showReadingHint ? "注音开" : "纯盲听"}
          </button>
          <button type="button" onClick={startGame} className="ed-btn-ink px-5 py-2.5 text-xs">
            <Play className="w-3.5 h-3.5 fill-current" />
            {playing ? "重新开局" : "启动传送带"}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="font-mono-idx text-xs text-[var(--ink-faint)]">PROGRESS {score} / 5</span>
        <div className="flex-1 h-1.5 bg-[#111827]/10 overflow-hidden">
          <motion.div
            animate={{ width: `${Math.min(100, (score / 5) * 100)}%` }}
            className="h-full bg-[var(--cobalt)]"
          />
        </div>
      </div>

      <div className="p-6 bg-white border border-[var(--rule)] relative overflow-hidden min-h-[280px] flex flex-col justify-center gap-5">
        {combo >= 3 && (
          <div className="absolute top-3 right-4 z-20 px-3 py-1 bg-[var(--cobalt)] text-white font-mono-idx text-xs inline-flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" />
            FEVER {combo}x
          </div>
        )}

        <AnimatePresence>
          {poppedText && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: -10, scale: 1 }}
              exit={{ opacity: 0, y: -24 }}
              className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 z-30 px-4 py-1.5 bg-[#111827] text-white font-mono-idx text-xs font-bold"
            >
              {poppedText}
            </motion.div>
          )}
        </AnimatePresence>

        {[0, 1].map((lane) => (
          <div
            key={lane}
            className="relative h-24 border border-[var(--rule)] paper-belt overflow-hidden flex items-center"
          >
            {!playing && lane === 0 && (
              <div className="w-full text-center text-sm text-[var(--ink-muted)]">
                点击右上角「启动传送带」，听读音在盘子滑出前点击抓取
              </div>
            )}

            <AnimatePresence>
              {plates
                .filter((p) => p.lane === lane)
                .map((plate) => (
                  <motion.button
                    key={plate.uid}
                    type="button"
                    initial={{ x: -140, opacity: 0.95 }}
                    animate={{ x: 960, opacity: 1 }}
                    exit={{ scale: 1.25, y: -28, opacity: 0 }}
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
                    whileHover={{ scale: 1.06, y: -3 }}
                    whileTap={{ scale: 0.95 }}
                    className="absolute left-0 px-4 py-2.5 bg-white hover:bg-[var(--cobalt)] hover:text-white border border-[#111827]/20 shadow-sm flex items-center gap-2.5 cursor-pointer select-none whitespace-nowrap group transition-colors"
                  >
                    <span className="text-xl">{plate.item.emoji}</span>
                    <div className="text-left">
                      <div
                        className={`text-base font-bold leading-none ${
                          city === "tokyo" ? "font-jp" : "font-kr"
                        }`}
                      >
                        {plate.item.native}
                      </div>
                      {showReadingHint && (
                        <div className="font-mono-idx text-[10px] text-[var(--ink-faint)] group-hover:text-white/80 mt-1">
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

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Play, Flame, Eye, EyeOff } from "lucide-react";
import { CONVEYOR_ITEMS, ConveyorItem } from "@/data/conveyorData";
import { playCorrect, playTap, playWrong, speakNative } from "@/lib/audio";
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

  const pool = useMemo(
    () => CONVEYOR_ITEMS.filter((i) => i.city === city),
    [city]
  );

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

  // Reset cleanly when switching city
  useEffect(() => {
    setPlaying(false);
    setPlates([]);
    setScore(0);
    setTarget(pool[0]);
  }, [city, pool]);

  // Spawn plates continuously while playing
  useEffect(() => {
    if (!playing) return;
    let uidCounter = Date.now();

    const spawnBatch = (forceTarget = false) => {
      const lane: 0 | 1 = Math.random() > 0.5 ? 0 : 1;
      const shouldUseTarget = forceTarget || Math.random() < 0.42;
      const chosen = shouldUseTarget
        ? target
        : pool[Math.floor(Math.random() * pool.length)];

      uidCounter += 1;
      const newPlate: ActivePlate = { uid: uidCounter, item: chosen, lane };
      setPlates((prev) => [...prev.slice(-9), newPlate]);
    };

    spawnBatch(true);
    const intervalMs = Math.max(1050, 1650 - combo * 65);
    const id = setInterval(() => spawnBatch(false), intervalMs);
    return () => clearInterval(id);
  }, [playing, target, pool, combo]);

  const startGame = () => {
    playTap(soundEnabled);
    setScore(0);
    resetCombo();
    setPlates([]);
    setPlaying(true);
    const first = pickNextTarget();
    setMascot(
      "happy",
      `传送带启动！竖起耳朵听：「${first.meaning}」的盘子在哪里？`
    );
  };

  const handleGrabPlate = (plate: ActivePlate) => {
    setPlates((prev) => prev.filter((p) => p.uid !== plate.uid));

    if (plate.item.id === target.id) {
      const nextScore = score + 1;
      setScore(nextScore);
      incrementCombo();
      addXp(18, `${city}:${plate.item.native}`);
      playCorrect(combo + 1, soundEnabled);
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
        `哎呀！你抓到的是「${plate.item.native} (${plate.item.meaning})」，我们要找的是「${target.meaning}」哦～`
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <span>{city === "tokyo" ? "🍣" : "🍢"}</span>
            {city === "tokyo" ? "东京回转寿司 · 听音抢盘子" : "首尔街头小食 · 听音传送带"}
          </h2>
          <p className="text-sm font-bold text-[var(--ink-muted)]">
            听原生发音，在盘子滑出传送带前抓起正确词汇！连抓 5 盘解锁纪念印章。
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setShowReadingHint((v) => !v);
            }}
            className="sticker-btn px-3.5 py-1.5 bg-white text-xs font-black inline-flex items-center gap-1.5"
          >
            {showReadingHint ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {showReadingHint ? "注音提示：开" : "纯盲听模式"}
          </button>
          <div className="px-3.5 py-1.5 rounded-full bg-[var(--gold-soft)] border-2 border-[var(--ink)] text-xs font-black">
            已抓：{score} 盘 {combo >= 2 && `· ${combo} 连击🔥`}
          </div>
        </div>
      </div>

      {/* Order Callout Bar */}
      <div className="sticker-card p-4 bg-[var(--bg-tint)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => speakNative(target.native, lang, slowSpeech, soundEnabled)}
            className="sticker-btn w-14 h-14 bg-[var(--accent)] text-white flex items-center justify-center shrink-0"
            title="重听点单发音"
          >
            <Volume2 className="w-6 h-6" />
          </button>
          <div>
            <div className="text-xs font-black text-[var(--accent-deep)] uppercase">
              {playing ? "🎧 主厨喊单中 · 请抓起对应盘子！" : "点击开始启动美食传送带"}
            </div>
            <div className="text-xl font-black flex items-center gap-2 mt-0.5">
              <span>{playing ? target.meaning : "准备好测试听力反应了吗？"}</span>
              {playing && showReadingHint && (
                <span className="text-sm font-bold px-2.5 py-0.5 rounded-full bg-white border border-[var(--ink)]/20 text-[var(--ink-muted)]">
                  /{target.reading}/
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={startGame}
          className="sticker-btn px-6 py-2.5 bg-[var(--secondary)] text-white font-black text-sm inline-flex items-center gap-2"
        >
          <Play className="w-4 h-4 fill-current" />
          {playing ? "重新开局" : "启动传送带！"}
        </button>
      </div>

      {/* Conveyor Belt Arena */}
      <div className="sticker-card p-5 bg-[#FFFDF9] relative overflow-hidden min-h-[270px] flex flex-col justify-center gap-5">
        {/* Fever Indicator */}
        {combo >= 3 && (
          <div className="absolute top-3 right-4 z-20 px-3 py-1 rounded-full bg-[var(--gold)] border-2 border-[var(--ink)] text-xs font-black inline-flex items-center gap-1 animate-bounce">
            <Flame className="w-3.5 h-3.5 text-orange-600" />
            FEVER 加速中!
          </div>
        )}

        {/* Popped XP Toast */}
        <AnimatePresence>
          {poppedText && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.8 }}
              animate={{ opacity: 1, y: -16, scale: 1.05 }}
              exit={{ opacity: 0, y: -32 }}
              className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-[var(--mint)] text-white border-2 border-[var(--ink)] font-black text-sm shadow-md"
            >
              {poppedText}
            </motion.div>
          )}
        </AnimatePresence>

        {[0, 1].map((lane) => (
          <div
            key={lane}
            className="relative h-24 rounded-2xl border-2 border-[var(--ink)] bg-[#F3EDE3] conveyor-track overflow-hidden flex items-center"
          >
            {!playing && lane === 0 && (
              <div className="w-full text-center text-sm font-black text-[var(--ink-muted)]">
                点击右上角「启动传送带！」，美食盘子就会源源不断滑出来～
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
                    whileTap={{ scale: 0.9 }}
                    style={{ backgroundColor: plate.item.plateColor }}
                    className="absolute left-0 px-4 py-2 rounded-full border-2.5 border-[var(--ink)] shadow-[0_4px_0_var(--ink)] flex items-center gap-2.5 cursor-pointer select-none whitespace-nowrap"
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

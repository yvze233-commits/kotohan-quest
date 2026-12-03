"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Volume2 } from "lucide-react";
import { useQuestStore } from "@/store/useQuestStore";
import { playTap, speakNative } from "@/lib/audio";

const TOKYO_CHEERS = [
  { text: "がんばって！", zh: "加油！(ganbatte!)" },
  { text: "すごいね！", zh: "好厉害呀！(sugoi ne!)" },
  { text: "いっしょに あそぼう！", zh: "一起玩吧！(issho ni asobou!)" },
  { text: "たのしい！", zh: "好开心！(tanoshii!)" },
];

const SEOUL_CHEERS = [
  { text: "파이팅!", zh: "加油！(hwaiting!)" },
  { text: "최고예요!", zh: "太棒了！(choegoyeyo!)" },
  { text: "재미있어요!", zh: "真好玩！(jaemiisseoyo!)" },
  { text: "잘하고 있어요!", zh: "你做得超好！(jalhago isseoyo!)" },
];

export function MascotCompanion() {
  const { city, mascotMood, mascotMessage, combo, soundEnabled, slowSpeech, setMascot } =
    useQuestStore();

  const handlePokeMascot = () => {
    playTap(soundEnabled);
    const list = city === "tokyo" ? TOKYO_CHEERS : SEOUL_CHEERS;
    const pick = list[Math.floor(Math.random() * list.length)];
    setMascot("happy", `${pick.text} —— ${pick.zh}`);
    speakNative(pick.text, city === "tokyo" ? "ja-JP" : "ko-KR", slowSpeech, soundEnabled);
  };

  const mascotAnimation =
    mascotMood === "fever"
      ? { y: [0, -10, 0], rotate: [-4, 4, -4], scale: [1, 1.06, 1] }
      : mascotMood === "happy"
      ? { y: [0, -8, 0], scale: [1, 1.04, 1] }
      : mascotMood === "oops"
      ? { x: [-4, 4, -3, 3, 0], rotate: [-3, 3, 0] }
      : { y: [0, -4, 0] };

  return (
    <div className="sticker-card px-4 py-3 flex items-center gap-3.5 relative overflow-visible">
      {/* Fever aura */}
      {mascotMood === "fever" && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="absolute -left-2 -top-2 w-20 h-20 rounded-full border-2 border-dashed border-[var(--gold)] opacity-70 pointer-events-none"
        />
      )}

      {/* Interactive Hand-Drawn SVG Mascot */}
      <motion.button
        type="button"
        onClick={handlePokeMascot}
        animate={mascotAnimation}
        transition={{
          duration: mascotMood === "idle" ? 2.6 : 0.75,
          repeat: mascotMood === "idle" || mascotMood === "fever" ? Infinity : 1,
          ease: "easeInOut",
        }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        className="relative shrink-0 w-16 h-16 rounded-2xl bg-[var(--bg-tint)] border-2 border-[var(--ink)] flex items-center justify-center cursor-pointer"
        title="戳我听一句鼓励！"
      >
        {city === "tokyo" ? (
          /* Mochi Shiba with cute Kitsune Mask */
          <svg viewBox="0 0 80 80" className="w-14 h-14">
            {/* Ears */}
            <path d="M18 34 L14 14 L32 24 Z" fill="#F4B266" stroke="#2A2738" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M62 34 L66 14 L48 24 Z" fill="#F4B266" stroke="#2A2738" strokeWidth="2.8" strokeLinejoin="round" />
            {/* Face */}
            <ellipse cx="40" cy="46" rx="25" ry="22" fill="#F6BE78" stroke="#2A2738" strokeWidth="2.8" />
            {/* Cream cheeks */}
            <ellipse cx="40" cy="52" rx="19" ry="14" fill="#FFF7EB" />
            {/* Tiny Kitsune mask tilted on forehead */}
            <g transform="translate(46, 14) rotate(18)">
              <path d="M0 10 L5 0 L10 7 L15 0 L20 10 Q10 18 0 10 Z" fill="#FFFFFF" stroke="#2A2738" strokeWidth="2" />
              <path d="M5 10 L8 11 M12 11 L15 10" stroke="#E0486C" strokeWidth="2" strokeLinecap="round" />
            </g>
            {/* Eyes by mood */}
            {mascotMood === "happy" || mascotMood === "fever" ? (
              <>
                <path d="M26 44 Q30 39 34 44" fill="none" stroke="#2A2738" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M46 44 Q50 39 54 44" fill="none" stroke="#2A2738" strokeWidth="2.8" strokeLinecap="round" />
              </>
            ) : mascotMood === "oops" ? (
              <>
                <path d="M27 42 L33 46 M33 42 L27 46" stroke="#2A2738" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M47 42 L53 46 M53 42 L47 46" stroke="#2A2738" strokeWidth="2.4" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="30" cy="43" r="3" fill="#2A2738" />
                <circle cx="50" cy="43" r="3" fill="#2A2738" />
                <circle cx="31" cy="42" r="1" fill="#FFF" />
                <circle cx="51" cy="42" r="1" fill="#FFF" />
              </>
            )}
            {/* Nose & Smile */}
            <ellipse cx="40" cy="49" rx="3.2" ry="2.2" fill="#2A2738" />
            <path d="M35 53 Q40 57 45 53" fill="none" stroke="#2A2738" strokeWidth="2.3" strokeLinecap="round" />
            {/* Rosy blush */}
            <ellipse cx="22" cy="50" rx="4.2" ry="2.6" fill="#FF8FA8" opacity="0.65" />
            <ellipse cx="58" cy="50" rx="4.2" ry="2.6" fill="#FF8FA8" opacity="0.65" />
          </svg>
        ) : (
          /* Seoul Tteok Cat with Persimmon Beret */
          <svg viewBox="0 0 80 80" className="w-14 h-14">
            {/* Ears */}
            <path d="M18 35 L17 16 L34 25 Z" fill="#FFFDF9" stroke="#2E2420" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M62 35 L63 16 L46 25 Z" fill="#FFFDF9" stroke="#2E2420" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M21 30 L21 21 L29 26 Z" fill="#FFB5A0" />
            <path d="M59 30 L59 21 L51 26 Z" fill="#FFB5A0" />
            {/* Face */}
            <ellipse cx="40" cy="47" rx="25" ry="21" fill="#FFFDF9" stroke="#2E2420" strokeWidth="2.8" />
            {/* Stylish Seoul Beret */}
            <path
              d="M22 25 Q40 10 62 24 Q55 31 24 29 Z"
              fill="#FF7A3D"
              stroke="#2E2420"
              strokeWidth="2.4"
            />
            <circle cx="42" cy="14" r="3" fill="#2A9D8F" stroke="#2E2420" strokeWidth="1.8" />
            {/* Eyes */}
            {mascotMood === "happy" || mascotMood === "fever" ? (
              <>
                <path d="M26 45 Q30 40 34 45" fill="none" stroke="#2E2420" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M46 45 Q50 40 54 45" fill="none" stroke="#2E2420" strokeWidth="2.8" strokeLinecap="round" />
              </>
            ) : mascotMood === "oops" ? (
              <>
                <circle cx="30" cy="44" r="3.4" fill="none" stroke="#2E2420" strokeWidth="2.2" />
                <circle cx="50" cy="44" r="3.4" fill="none" stroke="#2E2420" strokeWidth="2.2" />
              </>
            ) : (
              <>
                <circle cx="30" cy="44" r="3.1" fill="#2E2420" />
                <circle cx="50" cy="44" r="3.1" fill="#2E2420" />
                <circle cx="31" cy="43" r="1.1" fill="#FFF" />
                <circle cx="51" cy="43" r="1.1" fill="#FFF" />
              </>
            )}
            {/* Cat mouth & whiskers */}
            <path d="M36 51 Q38 54 40 51 Q42 54 44 51" fill="none" stroke="#2E2420" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M12 47 L20 48 M13 53 L20 52 M60 48 L68 47 M60 52 L67 53" stroke="#2E2420" strokeWidth="1.8" strokeLinecap="round" />
            <ellipse cx="23" cy="51" rx="4" ry="2.5" fill="#FF9F68" opacity="0.55" />
            <ellipse cx="57" cy="51" rx="4" ry="2.5" fill="#FF9F68" opacity="0.55" />
          </svg>
        )}

        {/* Combo badge */}
        {combo >= 2 && (
          <motion.span
            key={combo}
            initial={{ scale: 0.4, rotate: -14 }}
            animate={{ scale: 1, rotate: -8 }}
            className="absolute -right-2.5 -top-2.5 px-2 py-0.5 text-xs font-black rounded-full bg-[var(--gold)] text-[var(--ink)] border-2 border-[var(--ink)] shadow-sm"
          >
            {combo}🔥
          </motion.span>
        )}
      </motion.button>

      {/* Speech Bubble */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-black tracking-wide uppercase px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--ink)]">
            {city === "tokyo" ? "麻薯柴犬 · Mochi" : "年糕小猫 · Tteok"}
          </span>
          <button
            type="button"
            onClick={handlePokeMascot}
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--accent-deep)] transition cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            戳我说话
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={mascotMessage}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="text-sm md:text-base font-bold text-[var(--ink)] leading-snug"
          >
            {mascotMessage}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

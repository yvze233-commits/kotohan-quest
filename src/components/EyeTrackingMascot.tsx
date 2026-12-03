"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { Volume2 } from "lucide-react";
import { useQuestStore } from "@/store/useQuestStore";
import { playTap, speakNative } from "@/lib/audio";

const TOKYO_LINES = [
  { text: "いっしょに ぼうけんしよう！", zh: "一起去东京街角冒险吧！" },
  { text: "すごいね！がんばって！", zh: "太棒啦！继续加油哦～" },
  { text: "さくらが きれいだよ！", zh: "下北泽的樱花真好看！" },
  { text: "おつかれさま！", zh: "辛苦啦，来碗热拉面吗？" },
];

const SEOUL_LINES = [
  { text: "같이 놀면서 배워요!", zh: "一起边玩边学韩语吧！" },
  { text: "파이팅! 최고예요!", zh: "加油！你是最棒的！" },
  { text: "아이스 아메리카노 한 잔?", zh: "来杯圣水洞冰美式吗？" },
  { text: "정말 잘하고 있어요!", zh: "学得真的超级快呀！" },
];

interface EyeTrackingMascotProps {
  compact?: boolean;
}

export function EyeTrackingMascot({ compact = false }: EyeTrackingMascotProps) {
  const { city, mascotMood, mascotMessage, soundEnabled, slowSpeech, setMascot } =
    useQuestStore();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLButtonElement | null>(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);

  // Rive-inspired cursor eye tracking across the viewport
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(Math.hypot(dx, dy) / 65, 1);
      setEyeOffset({
        x: Math.cos(angle) * 3.4 * dist,
        y: Math.sin(angle) * 2.6 * dist,
      });
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Natural blinking loop
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const scheduleBlink = () => {
      timer = setTimeout(() => {
        setBlinking(true);
        setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 140);
      }, 2600 + Math.random() * 2600);
    };
    scheduleBlink();
    return () => clearTimeout(timer);
  }, []);

  // GSAP idle floating & mood reaction choreography
  useEffect(() => {
    if (!bodyRef.current) return;
    const ctx = gsap.context(() => {
      gsap.killTweensOf(bodyRef.current);
      if (mascotMood === "fever") {
        gsap.to(bodyRef.current, {
          y: -12,
          scaleY: 1.07,
          scaleX: 0.96,
          rotation: 4,
          duration: 0.28,
          repeat: -1,
          yoyo: true,
          ease: "power1.inOut",
        });
      } else if (mascotMood === "happy") {
        gsap.fromTo(
          bodyRef.current,
          { scaleY: 0.86, scaleX: 1.12, y: 4 },
          {
            scaleY: 1,
            scaleX: 1,
            y: -10,
            duration: 0.42,
            ease: "elastic.out(1.2, 0.4)",
            onComplete: () => {
              gsap.to(bodyRef.current, {
                y: 0,
                duration: 0.35,
                ease: "bounce.out",
              });
            },
          }
        );
      } else if (mascotMood === "oops") {
        gsap.fromTo(
          bodyRef.current,
          { x: -6, rotation: -5 },
          { x: 0, rotation: 0, duration: 0.55, ease: "elastic.out(1.4, 0.3)" }
        );
      } else {
        gsap.to(bodyRef.current, {
          y: -6,
          duration: 1.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, [mascotMood, city]);

  const handlePoke = () => {
    playTap(soundEnabled);
    if (bodyRef.current) {
      gsap.fromTo(
        bodyRef.current,
        { scaleX: 1.18, scaleY: 0.82 },
        { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1.2, 0.35)" }
      );
    }
    const list = city === "tokyo" ? TOKYO_LINES : SEOUL_LINES;
    const pick = list[Math.floor(Math.random() * list.length)];
    setMascot("happy", `${pick.text}（${pick.zh}）`);
    speakNative(pick.text, city === "tokyo" ? "ja-JP" : "ko-KR", slowSpeech, soundEnabled);
  };

  const sizeClass = compact ? "w-20 h-20" : "w-32 h-32";

  return (
    <div ref={containerRef} className="flex flex-col items-center select-none">
      {/* Floating Speech Bubble */}
      <AnimatePresence mode="wait">
        <motion.div
          key={mascotMessage}
          initial={{ opacity: 0, y: 8, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 380, damping: 24 }}
          className={`relative mb-3 px-4 py-2.5 rounded-2xl bg-white border-2 border-[var(--border-subtle)] shadow-[0_6px_18px_-6px_rgba(36,34,48,0.14)] text-center ${
            compact ? "max-w-[240px]" : "max-w-[220px]"
          }`}
        >
          <p className="text-xs font-extrabold leading-relaxed text-[var(--ink)]">
            {mascotMessage}
          </p>
          <button
            type="button"
            onClick={handlePoke}
            className="mt-1 inline-flex items-center gap-1 text-[10px] font-black text-[var(--brand)] hover:underline cursor-pointer"
          >
            <Volume2 className="w-3 h-3" /> 戳我打招呼
          </button>
          {/* Bubble pointer */}
          <div className="w-3 h-3 bg-white border-r-2 border-b-2 border-[var(--border-subtle)] rotate-45 absolute -bottom-[7px] left-1/2 -translate-x-1/2" />
        </motion.div>
      </AnimatePresence>

      {/* Interactive Hand-Crafted Mascot with Live Eye Tracking */}
      <button
        ref={bodyRef}
        type="button"
        onClick={handlePoke}
        className={`relative ${sizeClass} cursor-pointer focus:outline-none group`}
        title="点击与伴学伙伴互动！"
      >
        {/* Ground shadow */}
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-20 h-3.5 rounded-full bg-[var(--ink)]/10 blur-[2px] group-hover:scale-110 transition-transform" />

        {/* Fever sparkles */}
        {mascotMood === "fever" && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-2 rounded-full border-2 border-dashed border-[var(--gold)]/80 pointer-events-none"
          />
        )}

        {city === "tokyo" ? (
          /* High-Craft Tokyo Mochi Shiba */
          <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_10px_14px_rgba(255,93,143,0.18)]">
            {/* Soft body */}
            <ellipse cx="60" cy="96" rx="30" ry="18" fill="#F5B870" />
            <ellipse cx="60" cy="98" rx="18" ry="12" fill="#FFF7EB" />
            {/* Red Japanese neckerchief */}
            <path d="M36 86 Q60 98 84 86 L78 96 Q60 105 42 96 Z" fill="#FF5D8F" />
            <circle cx="60" cy="96" r="4.5" fill="#FFD166" />

            {/* Ears */}
            <path d="M26 52 L20 18 L48 34 Z" fill="#F2A957" />
            <path d="M29 45 L26 26 L42 35 Z" fill="#FFD4DC" />
            <path d="M94 52 L100 18 L72 34 Z" fill="#F2A957" />
            <path d="M91 45 L94 26 L78 35 Z" fill="#FFD4DC" />

            {/* Plump Shiba head */}
            <ellipse cx="60" cy="60" rx="38" ry="33" fill="#F8C27D" />
            {/* Cream cheek mask */}
            <path d="M26 66 Q42 54 60 66 Q78 54 94 66 Q90 91 60 92 Q30 91 26 66 Z" fill="#FFF8EE" />

            {/* Miniature Kitsune Mask tilted on ear */}
            <g transform="translate(70, 14) rotate(20)">
              <path d="M0 15 L8 0 L15 11 L22 0 L30 15 Q15 27 0 15 Z" fill="#FFFFFF" stroke="#E8DFD5" strokeWidth="1.5" />
              <path d="M7 15 L12 17 M18 17 L23 15" stroke="#FF5D8F" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="15" cy="9" r="2" fill="#FF5D8F" />
            </g>

            {/* Cute Eyebrow dots */}
            <ellipse cx="44" cy="46" rx="4" ry="2.2" fill="#FFF7EB" />
            <ellipse cx="76" cy="46" rx="4" ry="2.2" fill="#FFF7EB" />

            {/* Eyes with Live Cursor Tracking */}
            {mascotMood === "happy" || mascotMood === "fever" ? (
              <>
                <path d="M38 58 Q44 50 50 58" fill="none" stroke="#2C2638" strokeWidth="3.6" strokeLinecap="round" />
                <path d="M70 58 Q76 50 82 58" fill="none" stroke="#2C2638" strokeWidth="3.6" strokeLinecap="round" />
              </>
            ) : blinking ? (
              <>
                <line x1="38" y1="58" x2="50" y2="58" stroke="#2C2638" strokeWidth="3.2" strokeLinecap="round" />
                <line x1="70" y1="58" x2="82" y2="58" stroke="#2C2638" strokeWidth="3.2" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="44" cy="58" r="7.5" fill="#FFFFFF" />
                <circle cx="76" cy="58" r="7.5" fill="#FFFFFF" />
                <circle cx={44 + eyeOffset.x} cy={58 + eyeOffset.y} r="4.8" fill="#242230" />
                <circle cx={76 + eyeOffset.x} cy={58 + eyeOffset.y} r="4.8" fill="#242230" />
                <circle cx={45.8 + eyeOffset.x * 0.6} cy={56.2 + eyeOffset.y * 0.6} r="1.8" fill="#FFFFFF" />
                <circle cx={77.8 + eyeOffset.x * 0.6} cy={56.2 + eyeOffset.y * 0.6} r="1.8" fill="#FFFFFF" />
              </>
            )}

            {/* Nose & Smile */}
            <ellipse cx="60" cy="67" rx="4.5" ry="3.2" fill="#2C2638" />
            <path d="M52 73 Q56 78 60 73 Q64 78 68 73" fill="none" stroke="#2C2638" strokeWidth="2.8" strokeLinecap="round" />

            {/* Soft Rosy Blush */}
            <ellipse cx="33" cy="68" rx="6.5" ry="3.8" fill="#FF759F" opacity="0.42" />
            <ellipse cx="87" cy="68" rx="6.5" ry="3.8" fill="#FF759F" opacity="0.42" />
          </svg>
        ) : (
          /* High-Craft Seoul Tteok Cat with Persimmon Artist Beret */
          <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_10px_14px_rgba(255,123,59,0.2)]">
            {/* Soft body + Teal scarf */}
            <ellipse cx="60" cy="97" rx="28" ry="17" fill="#FFFDF9" stroke="#EAE2D8" strokeWidth="2" />
            <path d="M37 86 Q60 98 83 86 L78 96 Q60 105 42 96 Z" fill="#1FB5A3" />
            <rect x="65" y="92" width="10" height="14" rx="4" fill="#138779" />

            {/* Cat Ears */}
            <path d="M26 52 L24 20 L50 35 Z" fill="#FFFDF9" stroke="#EAE2D8" strokeWidth="2" strokeLinejoin="round" />
            <path d="M30 46 L29 28 L44 37 Z" fill="#FFBDAA" />
            <path d="M94 52 L96 20 L70 35 Z" fill="#FFFDF9" stroke="#EAE2D8" strokeWidth="2" strokeLinejoin="round" />
            <path d="M90 46 L91 28 L76 37 Z" fill="#FFBDAA" />

            {/* Mochi Cat Head */}
            <ellipse cx="60" cy="62" rx="38" ry="32" fill="#FFFDF9" stroke="#EAE2D8" strokeWidth="2" />

            {/* Stylish Seoul Persimmon Beret */}
            <path d="M30 33 Q62 11 94 31 Q84 42 34 39 Z" fill="#FF7B3B" />
            <path d="M36 35 Q62 20 88 32" fill="none" stroke="#FFA45C" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
            <circle cx="63" cy="18" r="4.5" fill="#1FB5A3" />

            {/* Eyes with Live Cursor Tracking */}
            {mascotMood === "happy" || mascotMood === "fever" ? (
              <>
                <path d="M38 60 Q44 52 50 60" fill="none" stroke="#29201C" strokeWidth="3.6" strokeLinecap="round" />
                <path d="M70 60 Q76 52 82 60" fill="none" stroke="#29201C" strokeWidth="3.6" strokeLinecap="round" />
              </>
            ) : blinking ? (
              <>
                <line x1="38" y1="60" x2="50" y2="60" stroke="#29201C" strokeWidth="3.2" strokeLinecap="round" />
                <line x1="70" y1="60" x2="82" y2="60" stroke="#29201C" strokeWidth="3.2" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="44" cy="60" r="7.5" fill="#F5F0EB" />
                <circle cx="76" cy="60" r="7.5" fill="#F5F0EB" />
                <circle cx={44 + eyeOffset.x} cy={60 + eyeOffset.y} r="4.8" fill="#29201C" />
                <circle cx={76 + eyeOffset.x} cy={60 + eyeOffset.y} r="4.8" fill="#29201C" />
                <circle cx={45.8 + eyeOffset.x * 0.6} cy={58.2 + eyeOffset.y * 0.6} r="1.8" fill="#FFFFFF" />
                <circle cx={77.8 + eyeOffset.x * 0.6} cy={58.2 + eyeOffset.y * 0.6} r="1.8" fill="#FFFFFF" />
              </>
            )}

            {/* Whiskers & Mouth */}
            <path d="M53 71 Q56.5 75 60 71 Q63.5 75 67 71" fill="none" stroke="#29201C" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M18 62 L29 64 M19 70 L29 69 M102 62 L91 64 M101 70 L91 69" stroke="#B6A89E" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="34" cy="70" rx="6.5" ry="3.8" fill="#FF8E58" opacity="0.4" />
            <ellipse cx="86" cy="70" rx="6.5" ry="3.8" fill="#FF8E58" opacity="0.4" />
          </svg>
        )}
      </button>
    </div>
  );
}

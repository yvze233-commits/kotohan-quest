"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Volume2, RefreshCw } from "lucide-react";
import { BUBBLE_DISTRACTORS, BUBBLE_WORDS, BubbleWord } from "@/data/japaneseWorld";
import { useKujiraStore } from "@/store/useKujiraStore";
import {
  playDiscoveryChime,
  playSoftOops,
  playWaterDrop,
  speakJapanese,
} from "@/lib/audio";
import { burstMiniConfetti } from "@/lib/confetti";

interface SimBubble {
  id: number;
  char: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: string;
  wobblePhase: number;
}

interface BurstDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

export function PhysicsBubbleWorld() {
  const { soundEnabled, slowSpeech, collectWord, setWhaleSpeech } = useKujiraStore();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bubblesRef = useRef<SimBubble[]>([]);
  const burstsRef = useRef<BurstDot[]>([]);
  const mouseRef = useRef({ x: -999, y: -999 });

  const [wordIdx, setWordIdx] = useState(0);
  const [matchedCount, setMatchedCount] = useState(0);
  const [clearedWords, setClearedWords] = useState(0);

  const word: BubbleWord = BUBBLE_WORDS[wordIdx % BUBBLE_WORDS.length];
  const matchedRef = useRef(matchedCount);
  matchedRef.current = matchedCount;
  const wordRef = useRef(word);
  wordRef.current = word;

  const spawnWave = useCallback((targetWord: BubbleWord) => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1200;
    const h = typeof window !== "undefined" ? window.innerHeight : 800;

    // Include every required kana + playful physics distractors
    const distractors = [...BUBBLE_DISTRACTORS]
      .filter((c) => !targetWord.chars.includes(c))
      .sort(() => Math.random() - 0.5)
      .slice(0, 7);

    const allChars = [...targetWord.chars, ...distractors].sort(() => Math.random() - 0.5);
    const hues = ["#38BDF8", "#60A5FA", "#818CF8", "#2DD4BF"];

    bubblesRef.current = allChars.map((char, idx) => ({
      id: Date.now() + idx,
      char,
      x: 110 + Math.random() * Math.max(w - 220, 300),
      y: 160 + Math.random() * Math.max(h - 320, 260),
      vx: (Math.random() - 0.5) * 2.2,
      vy: (Math.random() - 0.5) * 1.8,
      r: 42 + Math.random() * 10,
      hue: hues[idx % hues.length],
      wobblePhase: Math.random() * Math.PI * 2,
    }));
  }, []);

  useEffect(() => {
    spawnWave(word);
    setMatchedCount(0);
    speakJapanese(word.kana, slowSpeech, soundEnabled);
    setWhaleSpeech(
      `${word.kana}（${word.zh}）`,
      `按顺序戳破「${word.chars.join(" → ")}」气泡！鼠标滑过还能拨动气泡哦～`
    );
  }, [wordIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  // Real 2D Physics Simulation Loop (elastic collisions + buoyancy + mouse wave repulsion)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let frame = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: PointerEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });

    const tick = () => {
      frame += 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const topWall = 132;
      const bottomWall = h - 104;
      const bubbles = bubblesRef.current;

      ctx.clearRect(0, 0, w, h);

      // Physics integration
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];

        // Gentle ocean current buoyancy
        b.vx += Math.sin(frame * 0.015 + b.wobblePhase) * 0.018;
        b.vy += Math.cos(frame * 0.013 + b.wobblePhase) * 0.016;

        // Cursor gentle water swirl push
        const mdx = b.x - mouseRef.current.x;
        const mdy = b.y - mouseRef.current.y;
        const mDist = Math.hypot(mdx, mdy);
        if (mDist < b.r + 70 && mDist > 1) {
          const force = (1 - mDist / (b.r + 70)) * 0.55;
          b.vx += (mdx / mDist) * force;
          b.vy += (mdy / mDist) * force;
        }

        // Speed damping
        b.vx *= 0.992;
        b.vy *= 0.992;

        b.x += b.vx;
        b.y += b.vy;

        // Elastic wall bounce
        if (b.x - b.r < 24) {
          b.x = 24 + b.r;
          b.vx = Math.abs(b.vx) * 0.9;
        } else if (b.x + b.r > w - 24) {
          b.x = w - 24 - b.r;
          b.vx = -Math.abs(b.vx) * 0.9;
        }
        if (b.y - b.r < topWall) {
          b.y = topWall + b.r;
          b.vy = Math.abs(b.vy) * 0.9;
        } else if (b.y + b.r > bottomWall) {
          b.y = bottomWall - b.r;
          b.vy = -Math.abs(b.vy) * 0.9;
        }
      }

      // Circle-circle elastic collisions
      for (let i = 0; i < bubbles.length; i++) {
        for (let j = i + 1; j < bubbles.length; j++) {
          const a = bubbles[i];
          const b = bubbles[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r + 4;
          if (dist < minDist && dist > 0.01) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const dvx = a.vx - b.vx;
            const dvy = a.vy - b.vy;
            const impact = dvx * nx + dvy * ny;
            if (impact > 0) {
              a.vx -= impact * nx * 0.92;
              a.vy -= impact * ny * 0.92;
              b.vx += impact * nx * 0.92;
              b.vy += impact * ny * 0.92;
            }
          }
        }
      }

      // Render luminous glass ocean bubbles
      const nextNeeded = wordRef.current.chars[matchedRef.current];
      for (const b of bubbles) {
        const isNextHint = b.char === nextNeeded;
        const grad = ctx.createRadialGradient(
          b.x - b.r * 0.3,
          b.y - b.r * 0.35,
          b.r * 0.1,
          b.x,
          b.y,
          b.r
        );
        grad.addColorStop(0, "rgba(255, 255, 255, 0.82)");
        grad.addColorStop(0.55, isNextHint ? "rgba(56, 189, 248, 0.42)" : "rgba(186, 230, 253, 0.25)");
        grad.addColorStop(1, "rgba(37, 99, 235, 0.36)");

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.lineWidth = isNextHint ? 2.6 : 1.6;
        ctx.strokeStyle = isNextHint
          ? "rgba(255, 255, 255, 0.95)"
          : "rgba(255, 255, 255, 0.48)";
        ctx.stroke();

        // Specular crescent highlight
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.16, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
        ctx.fill();

        // Crisp Hiragana text inside bubble
        ctx.font = `900 ${Math.round(b.r * 0.76)}px "Zen Maru Gothic", "Noto Sans JP", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#FFFFFF";
        ctx.shadowColor = "rgba(7, 21, 37, 0.45)";
        ctx.shadowBlur = 8;
        ctx.fillText(b.char, b.x, b.y + 2);
        ctx.shadowBlur = 0;
      }

      // Render burst droplets
      for (let i = burstsRef.current.length - 1; i >= 0; i--) {
        const d = burstsRef.current[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vy += 0.08;
        d.alpha -= 0.025;
        if (d.alpha <= 0) {
          burstsRef.current.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(224, 242, 254, ${d.alpha})`;
        ctx.fill();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cx = e.clientX;
    const cy = e.clientY;
    const bubbles = bubblesRef.current;

    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      if (Math.hypot(cx - b.x, cy - b.y) <= b.r + 6) {
        const expected = word.chars[matchedCount];
        if (b.char === expected) {
          // Pop bubble & apply physical shockwave to neighbors!
          bubbles.splice(i, 1);
          for (const other of bubbles) {
            const dx = other.x - b.x;
            const dy = other.y - b.y;
            const dist = Math.max(Math.hypot(dx, dy), 20);
            if (dist < 260) {
              const push = (1 - dist / 260) * 11;
              other.vx += (dx / dist) * push;
              other.vy += (dy / dist) * push;
            }
          }
          for (let k = 0; k < 14; k++) {
            const ang = (Math.PI * 2 * k) / 14;
            const spd = 2 + Math.random() * 4;
            burstsRef.current.push({
              x: b.x,
              y: b.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              r: 2.5 + Math.random() * 3,
              alpha: 1,
            });
          }

          playWaterDrop(matchedCount + 2, soundEnabled);
          const nextCount = matchedCount + 1;
          setMatchedCount(nextCount);

          if (nextCount >= word.chars.length) {
            playDiscoveryChime(soundEnabled);
            burstMiniConfetti("tokyo", b.x / window.innerWidth, b.y / window.innerHeight);
            speakJapanese(word.kana, slowSpeech, soundEnabled);
            collectWord({
              id: word.id,
              jp: word.jp,
              kana: word.kana,
              romaji: word.romaji,
              zh: word.zh,
              scene: "bubbles",
              note: word.note,
            });
            setClearedWords((c) => c + 1);
            setWhaleSpeech(
              `やった！${word.kana}！`,
              `太棒了！拼出「${word.jp} (${word.zh})」— ${word.note}`
            );
            setTimeout(() => setWordIdx((idx) => idx + 1), 1350);
          } else {
            speakJapanese(b.char, slowSpeech, soundEnabled);
          }
        } else {
          // Wrong bubble bounces away playfully with gentle boop
          playSoftOops(soundEnabled);
          speakJapanese(b.char, slowSpeech, soundEnabled);
          b.vx = (b.x - cx) * 0.28 + (Math.random() - 0.5) * 4;
          b.vy = (b.y - cy) * 0.28 - 3;
          setWhaleSpeech(
            `それは「${b.char}」だよ！`,
            `那个是「${b.char}」哦，我们下一个要找发着白光的「${expected}」气泡！`
          );
        }
        return;
      }
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#071525]">
      {/* Dreamy Soft-Focus Underwater / Sky Ocean Background */}
      <img
        src="/art/scene-coastal-tokyo.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-105 blur-[6px] brightness-[0.65] saturate-125"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06182c]/70 via-[#0b345b]/40 to-[#06182c]/80" />

      {/* Live 2D Physics Bubble Canvas */}
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="relative z-10 w-full h-full cursor-pointer"
      />

      {/* Top-Center Target Word Floating Bar */}
      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
        <div className="px-5 py-2.5 rounded-full bg-[#071525]/76 backdrop-blur-xl border border-white/25 shadow-2xl flex items-center gap-4">
          <button
            type="button"
            onClick={() => speakJapanese(word.kana, slowSpeech, soundEnabled)}
            className="w-9 h-9 rounded-full bg-[#38BDF8] hover:bg-sky-300 text-[#071525] flex items-center justify-center cursor-pointer transition"
            title="再听一遍"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5">
            <span className="text-sm font-bold text-white">{word.zh}</span>
            <span className="font-mono-idx text-xs text-sky-200/80">/{word.romaji}/</span>
          </div>

          <div className="flex items-center gap-1.5">
            {word.chars.map((ch, idx) => {
              const done = idx < matchedCount;
              const current = idx === matchedCount;
              return (
                <motion.span
                  key={`${word.id}-${idx}`}
                  animate={done ? { scale: [1.3, 1] } : {}}
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-jp font-black text-base border transition ${
                    done
                      ? "bg-[#38BDF8] text-[#071525] border-sky-200"
                      : current
                      ? "bg-white/20 text-white border-white"
                      : "bg-white/5 text-white/40 border-white/20"
                  }`}
                >
                  {ch}
                </motion.span>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setWordIdx((i) => i + 1)}
            className="text-white/65 hover:text-white transition cursor-pointer"
            title="换一个词"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {clearedWords > 0 && (
            <span className="hidden sm:inline font-mono-idx text-xs text-sky-300">
              ★ {clearedWords}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

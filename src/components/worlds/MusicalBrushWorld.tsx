"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Volume2, Eraser, Play, Sparkles } from "lucide-react";
import { BRUSH_KANA_LIST } from "@/data/japaneseWorld";
import { useKujiraStore } from "@/store/useKujiraStore";
import {
  playBrushNote,
  playDiscoveryChime,
  playWaterDrop,
  speakJapanese,
} from "@/lib/audio";
import { burstMiniConfetti } from "@/lib/confetti";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

export function MusicalBrushWorld() {
  const { soundEnabled, slowSpeech, collectWord, setWhaleSpeech } = useKujiraStore();

  const [idx, setIdx] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const [strokeCount, setStrokeCount] = useState(0);

  const inkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const sparksRef = useRef<Spark[]>([]);
  const lastNoteTimeRef = useRef(0);

  const kana = BRUSH_KANA_LIST[idx];

  const clearPad = () => {
    const c = inkCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    ctx?.clearRect(0, 0, c.width, c.height);
    setStrokeCount(0);
  };

  useEffect(() => {
    clearPad();
    speakJapanese(kana.hiragana, slowSpeech, soundEnabled);
    setWhaleSpeech(
      `「${kana.hiragana}」— ${kana.word} (${kana.wordMeaning})`,
      kana.poeticHint
    );
  }, [idx]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ambient stardust spark loop over the brush pad
  useEffect(() => {
    const fx = fxCanvasRef.current;
    if (!fx) return;
    const ctx = fx.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, fx.width, fx.height);
      const list = sparksRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const s = list[i];
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= 0.024;
        if (s.alpha <= 0) {
          list.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * s.alpha, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(125, 211, 252, ${s.alpha})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = inkCanvasRef.current!;
    const r = c.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (c.width / r.width),
      y: (e.clientY - r.top) * (c.height / r.height),
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = inkCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    c.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    setStrokeCount((n) => n + 1);

    const { x, y } = getPos(e);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#E0F2FE";
    ctx.shadowColor = "#38BDF8";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(x, y);
    playBrushNote(y / c.height, soundEnabled);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const c = inkCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();

    // Emit luminous ocean-light particles from pen tip
    for (let i = 0; i < 2; i++) {
      sparksRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 2.2,
        vy: (Math.random() - 0.5) * 2.2 - 0.6,
        r: 2 + Math.random() * 3,
        alpha: 0.95,
      });
    }

    const now = performance.now();
    if (now - lastNoteTimeRef.current > 170) {
      lastNoteTimeRef.current = now;
      playBrushNote(1 - y / c.height, soundEnabled);
    }
  };

  const onUp = () => {
    drawingRef.current = false;
  };

  const handleSaveKana = () => {
    playDiscoveryChime(soundEnabled);
    burstMiniConfetti("tokyo", 0.5, 0.52);
    speakJapanese(`${kana.hiragana}、${kana.word}`, slowSpeech, soundEnabled);
    collectWord({
      id: kana.id,
      jp: `${kana.hiragana} / ${kana.katakana}`,
      kana: kana.word,
      romaji: kana.romaji,
      zh: `${kana.word}（${kana.wordMeaning}）`,
      scene: "brush",
      note: kana.poeticHint,
    });
    setWhaleSpeech(
      `きれい！「${kana.hiragana}」を おぼえたよ！`,
      `写得像海面星光一样漂亮！「${kana.hiragana}」与例词「${kana.word}」已收进拍立得图鉴！`
    );
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#061526] flex items-center justify-center p-6">
      {/* Subtle twilight sea background */}
      <img
        src="/art/scene-coastal-tokyo.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-xl opacity-30 scale-110"
      />
      <div className="pointer-events-none absolute inset-0 bg-radial from-[#123d68]/45 via-[#061526]/85 to-[#040d1a]" />

      {/* Center Luminous Calligraphy Studio */}
      <div className="relative z-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-8 items-center pb-14">
        {/* Left: Kana Selector & Poetic Story */}
        <div className="md:col-span-5 space-y-5">
          <div className="flex flex-wrap gap-2">
            {BRUSH_KANA_LIST.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playWaterDrop(i, soundEnabled);
                  setIdx(i);
                  setReplayKey((k) => k + 1);
                }}
                className={`w-12 h-12 rounded-2xl font-jp text-xl font-black border transition cursor-pointer ${
                  i === idx
                    ? "bg-white text-[#071525] border-white shadow-[0_0_24px_rgba(56,189,248,0.5)]"
                    : "bg-white/8 text-white/80 border-white/15 hover:bg-white/16"
                }`}
              >
                {item.hiragana}
              </button>
            ))}
          </div>

          <div className="p-6 rounded-3xl bg-white/8 backdrop-blur-xl border border-white/15 space-y-4">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-3">
                <span className="font-jp text-6xl font-black text-white">{kana.hiragana}</span>
                <span className="font-jp text-2xl font-bold text-sky-300">{kana.katakana}</span>
              </div>
              <button
                type="button"
                onClick={() => speakJapanese(kana.hiragana, slowSpeech, soundEnabled)}
                className="w-10 h-10 rounded-full bg-[#38BDF8] text-[#071525] flex items-center justify-center cursor-pointer hover:bg-sky-300 transition"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 font-mono-idx text-xs">
              <span className="px-2.5 py-1 rounded-full bg-sky-400/20 text-sky-200">
                /{kana.romaji}/
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-white/80">
                汉字源流：{kana.origin}
              </span>
            </div>

            <p className="text-sm text-sky-100/85 leading-relaxed">{kana.poeticHint}</p>

            <button
              type="button"
              onClick={() => speakJapanese(kana.word, slowSpeech, soundEnabled)}
              className="w-full p-3.5 rounded-2xl bg-white/10 hover:bg-white/16 border border-white/12 flex items-center justify-between text-left cursor-pointer transition"
            >
              <div>
                <div className="font-jp text-lg font-bold text-white">{kana.word}</div>
                <div className="text-xs text-sky-200/75">{kana.wordMeaning}</div>
              </div>
              <Volume2 className="w-4 h-4 text-sky-300" />
            </button>
          </div>
        </div>

        {/* Right: Musical Stardust Brush Canvas */}
        <div className="md:col-span-7 flex flex-col items-center gap-4">
          <div className="relative w-80 h-80 sm:w-96 sm:h-96 rounded-[2rem] bg-[#07192e]/85 border border-sky-300/30 shadow-[0_24px_70px_rgba(0,0,0,0.55)] overflow-hidden touch-none">
            {/* Crosshair */}
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute left-1/2 top-0 bottom-0 border-l border-dashed border-white/10" />
              <div className="absolute top-1/2 left-0 right-0 border-t border-dashed border-white/10" />
            </div>

            {/* Faint Watermark */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-jp text-[15rem] font-black text-white/[0.06] leading-none">
              {kana.hiragana}
            </div>

            {/* Animated Glowing Stroke Path */}
            <svg
              key={`${kana.id}-${replayKey}`}
              viewBox="0 0 100 100"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              {kana.strokes.map((d, i) => (
                <motion.path
                  key={i}
                  d={d}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="0.45"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, delay: i * 0.65, ease: "easeInOut" }}
                />
              ))}
            </svg>

            <canvas
              ref={inkCanvasRef}
              width={384}
              height={384}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerLeave={onUp}
              className="relative z-10 w-full h-full cursor-crosshair"
            />
            <canvas
              ref={fxCanvasRef}
              width={384}
              height={384}
              className="pointer-events-none absolute inset-0 z-20 w-full h-full"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playWaterDrop(0, soundEnabled);
                setReplayKey((k) => k + 1);
              }}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <Play className="w-3.5 h-3.5 text-sky-300" />
              重播光轨
            </button>
            <button
              type="button"
              onClick={() => {
                playWaterDrop(1, soundEnabled);
                clearPad();
              }}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <Eraser className="w-3.5 h-3.5" />
              清空画布
            </button>
            <button
              type="button"
              onClick={handleSaveKana}
              className="px-5 py-2 rounded-full bg-white text-[#071525] hover:bg-sky-200 text-xs font-black inline-flex items-center gap-1.5 shadow-lg cursor-pointer transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              {strokeCount > 0 ? "完成写字 · 收录图鉴" : "收录这枚假名"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

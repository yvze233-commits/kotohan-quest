"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Volume2, Eraser, Play, CheckCircle2 } from "lucide-react";
import { KANA_DECK } from "@/data/kanaData";
import { playCorrect, playTap, speakNative } from "@/lib/audio";
import { burstMiniConfetti } from "@/lib/confetti";
import { useQuestStore } from "@/store/useQuestStore";

export function KanaDojoGame() {
  const { city, soundEnabled, slowSpeech, addXp, incrementCombo, setMascot, unlockStamp } =
    useQuestStore();

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [practicedIds, setPracticedIds] = useState<string[]>([]);
  const [strokeReplayKey, setStrokeReplayKey] = useState(0);
  const [hasDrawn, setHasDrawn] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const card = KANA_DECK[selectedIdx];

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  useEffect(() => {
    clearCanvas();
  }, [selectedIdx]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    setHasDrawn(true);

    const { x, y } = getPointerPos(e);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#111827";
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleCompleteKana = () => {
    playCorrect(practicedIds.length + 1, soundEnabled);
    burstMiniConfetti(city, 0.6, 0.55);
    speakNative(`${card.hiragana}、${card.exampleWord}`, "ja-JP", slowSpeech, soundEnabled);
    addXp(25, `jp:${card.hiragana}`);
    incrementCombo();

    const nextPracticed = practicedIds.includes(card.id)
      ? practicedIds
      : [...practicedIds, card.id];
    setPracticedIds(nextPracticed);

    setMascot("happy", `「${card.hiragana} (${card.romaji})」已打卡：${card.exampleWord} = ${card.exampleMeaning}`);

    if (nextPracticed.length === 3) {
      setTimeout(() => unlockStamp("stamp-kana-master"), 600);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-[var(--rule)]">
        {KANA_DECK.map((item, idx) => {
          const active = idx === selectedIdx;
          const done = practicedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setSelectedIdx(idx);
                setStrokeReplayKey((k) => k + 1);
                speakNative(item.hiragana, "ja-JP", slowSpeech, soundEnabled);
              }}
              className={`shrink-0 px-4 py-2 border transition cursor-pointer flex flex-col items-center ${
                active
                  ? "bg-[var(--cobalt)] text-white border-[var(--cobalt)]"
                  : done
                  ? "bg-[var(--sea-mint-soft)] text-[var(--sea-mint)] border-[var(--sea-mint)]/40"
                  : "bg-white text-[#111827] border-[var(--rule)] hover:border-[var(--cobalt)]"
              }`}
            >
              <span className="font-jp text-2xl font-black leading-none">{item.hiragana}</span>
              <span className={`font-mono-idx text-[10px] mt-1 ${active ? "text-white/85" : "text-[var(--ink-faint)]"}`}>
                {item.romaji} {done ? "✓" : ""}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 bg-white border border-[var(--rule)] flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-start justify-between">
              <div className="flex items-baseline gap-4">
                <span className="font-jp text-7xl font-black text-[#111827]">{card.hiragana}</span>
                <div>
                  <div className="font-mono-idx text-[10px] text-[var(--ink-faint)]">片假名</div>
                  <div className="font-jp text-3xl font-black text-[var(--cobalt)]">{card.katakana}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => speakNative(card.hiragana, "ja-JP", slowSpeech, soundEnabled)}
                className="ed-btn-outline w-11 h-11"
                title="朗读假名"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-4 font-mono-idx text-xs">
              <span className="px-2.5 py-1 bg-[var(--cobalt-soft)] text-[var(--cobalt)] font-semibold">
                /{card.romaji}/
              </span>
              <span className="px-2.5 py-1 bg-[var(--paper-subtle)] text-[var(--ink-muted)]">
                谐音：{card.zhSound}
              </span>
              <span className="px-2.5 py-1 bg-[var(--paper-subtle)] text-[var(--ink-muted)]">
                汉字源流：{card.originKanji}
              </span>
            </div>

            <div className="mt-5 p-4 bg-[var(--paper-subtle)] border-l-2 border-[var(--cobalt)]">
              <div className="font-mono-idx text-[10px] uppercase tracking-widest text-[var(--cobalt)] font-semibold mb-1">
                MEMORY NOTE · 画面联想
              </div>
              <p className="text-sm text-[#111827] leading-relaxed">{card.mnemonic}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              speakNative(card.exampleWord, "ja-JP", slowSpeech, soundEnabled);
            }}
            className="w-full p-4 bg-[#FBFBF9] border border-[var(--rule)] hover:border-[var(--cobalt)] flex items-center justify-between transition cursor-pointer text-left"
          >
            <div>
              <div className="font-mono-idx text-[10px] text-[var(--ink-faint)]">EXAMPLE WORD</div>
              <div className="font-jp text-xl font-bold text-[#111827] mt-0.5">{card.exampleWord}</div>
              <div className="text-xs text-[var(--ink-muted)]">
                {card.exampleReading} · {card.exampleMeaning}
              </div>
            </div>
            <Volume2 className="w-4 h-4 text-[var(--cobalt)] shrink-0" />
          </button>
        </div>

        {/* Right: Japanese Washi Calligraphy Pad */}
        <div className="lg:col-span-7 p-6 bg-white border border-[var(--rule)] flex flex-col items-center">
          <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="font-mono-idx text-xs text-[var(--ink-muted)]">
              和纸描红板 · 印章进度 {practicedIds.length}/3
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playTap(soundEnabled);
                  setStrokeReplayKey((k) => k + 1);
                }}
                className="ed-btn-outline px-3 py-1.5 text-xs"
              >
                <Play className="w-3.5 h-3.5" />
                重播笔顺
              </button>
              <button
                type="button"
                onClick={() => {
                  playTap(soundEnabled);
                  clearCanvas();
                }}
                className="ed-btn-outline px-3 py-1.5 text-xs"
              >
                <Eraser className="w-3.5 h-3.5" />
                清空
              </button>
            </div>
          </div>

          <div className="relative w-72 h-72 sm:w-80 sm:h-80 border border-[var(--rule-strong)] bg-[#FBFBF9] overflow-hidden select-none touch-none">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute left-1/2 top-0 bottom-0 border-l border-dashed border-[#111827]/12" />
              <div className="absolute top-1/2 left-0 right-0 border-t border-dashed border-[#111827]/12" />
            </div>

            <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-jp text-[13rem] font-black text-[#111827]/[0.06] leading-none">
              {card.hiragana}
            </div>

            <svg
              key={`${card.id}-${strokeReplayKey}`}
              viewBox="0 0 100 100"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              {card.strokes.map((d, i) => (
                <motion.path
                  key={i}
                  d={d}
                  fill="none"
                  stroke="#2454E8"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="0.45"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.72, delay: i * 0.62, ease: "easeInOut" }}
                />
              ))}
            </svg>

            <canvas
              ref={canvasRef}
              width={320}
              height={320}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative z-10 w-full h-full cursor-crosshair"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={handleCompleteKana}
              className="ed-btn-cobalt px-6 py-2.5 text-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              {hasDrawn ? "写好啦 · 打卡 +25 XP" : "读熟啦 · 打卡 +25 XP"}
            </button>
            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setSelectedIdx((i) => (i + 1) % KANA_DECK.length);
                setStrokeReplayKey((k) => k + 1);
              }}
              className="ed-btn-outline px-5 py-2.5 text-sm"
            >
              下一个假名 →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

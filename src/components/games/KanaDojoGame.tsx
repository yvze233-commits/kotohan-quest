"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Volume2, Eraser, Play, CheckCircle2, Sparkles } from "lucide-react";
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
    ctx.lineWidth = 15;
    ctx.strokeStyle = "#242230";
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

    setMascot(
      "happy",
      `笔触超漂亮！「${card.hiragana} (${card.romaji})」记住啦：${card.exampleWord} = ${card.exampleMeaning}！`
    );

    if (nextPracticed.length === 3) {
      setTimeout(() => unlockStamp("stamp-kana-master"), 600);
    }
  };

  return (
    <div className="space-y-5">
      {/* Kana Picker Strip */}
      <div className="flex gap-2.5 overflow-x-auto pb-2">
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
              className={`btn-3d shrink-0 px-4 py-2.5 flex-col !rounded-2xl ${
                active
                  ? "btn-3d-brand"
                  : done
                  ? "btn-3d-mint"
                  : "btn-3d-white"
              }`}
            >
              <span className="font-jp text-2xl font-black leading-none">{item.hiragana}</span>
              <span className={`text-[11px] font-bold mt-1 ${active || done ? "text-white/90" : "text-[var(--ink-muted)]"}`}>
                {item.romaji} {done ? "✓" : ""}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split: Mnemonic Card + Brush Tracing Pad */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <motion.div
          key={card.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5 clay-card p-6 bg-white flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-start justify-between">
              <div className="flex items-baseline gap-4">
                <span className="font-jp text-7xl font-black text-[var(--ink)]">
                  {card.hiragana}
                </span>
                <div>
                  <div className="text-[11px] font-black text-[var(--ink-muted)]">片假名</div>
                  <div className="font-jp text-3xl font-black text-[var(--brand)]">
                    {card.katakana}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => speakNative(card.hiragana, "ja-JP", slowSpeech, soundEnabled)}
                className="btn-3d btn-3d-brand w-12 h-12 !rounded-2xl"
                title="朗读假名"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              <span className="px-3 py-1 rounded-full bg-[var(--brand-soft)] text-[var(--brand-lip)] text-xs font-black">
                罗马音：{card.romaji}
              </span>
              <span className="px-3 py-1 rounded-full bg-[var(--gold-soft)] text-amber-800 text-xs font-black">
                谐音：「{card.zhSound}」
              </span>
              <span className="px-3 py-1 rounded-full bg-[var(--sky-soft)] text-[var(--sky-lip)] text-xs font-black">
                汉字源流：「{card.originKanji}」
              </span>
            </div>

            <div className="mt-4 p-4 rounded-2xl bg-[var(--bg-soft)]">
              <div className="text-xs font-black text-[var(--brand)] mb-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> 趣味画面联想
              </div>
              <p className="text-sm font-bold leading-relaxed">
                {card.emoji} {card.mnemonic}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              speakNative(card.exampleWord, "ja-JP", slowSpeech, soundEnabled);
            }}
            className="btn-3d btn-3d-white w-full p-4 justify-between !rounded-2xl text-left"
          >
            <div>
              <div className="text-[11px] font-black text-[var(--ink-muted)]">点击听地道例词</div>
              <div className="font-jp text-xl font-black mt-0.5">
                {card.emoji} {card.exampleWord}
              </div>
              <div className="text-xs font-bold text-[var(--ink-muted)]">
                {card.exampleReading} · {card.exampleMeaning}
              </div>
            </div>
            <Volume2 className="w-5 h-5 text-[var(--brand)] shrink-0" />
          </button>
        </motion.div>

        {/* Right: Interactive Brush Tracing Pad */}
        <div className="lg:col-span-7 clay-card p-6 bg-white flex flex-col items-center">
          <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="text-sm font-black">✍️ 和纸毛笔描红板（已打卡 {practicedIds.length}/3）</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playTap(soundEnabled);
                  setStrokeReplayKey((k) => k + 1);
                }}
                className="btn-3d btn-3d-sky px-3.5 py-1.5 text-xs gap-1"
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
                className="btn-3d btn-3d-white px-3.5 py-1.5 text-xs gap-1"
              >
                <Eraser className="w-3.5 h-3.5" />
                清空
              </button>
            </div>
          </div>

          <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-3xl border-2 border-[var(--border-subtle)] bg-[#FFFDF9] overflow-hidden shadow-inner select-none touch-none">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute left-1/2 top-0 bottom-0 border-l-2 border-dashed border-slate-200" />
              <div className="absolute top-1/2 left-0 right-0 border-t-2 border-dashed border-slate-200" />
            </div>

            <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-jp text-[13rem] font-black text-slate-900/6 leading-none">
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
                  stroke="var(--brand)"
                  strokeWidth="4.4"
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
              className="btn-3d btn-3d-mint px-6 py-3 text-sm gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              {hasDrawn ? "写好啦！打卡 +25 XP" : "读熟啦！直接打卡 +25 XP"}
            </button>
            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setSelectedIdx((i) => (i + 1) % KANA_DECK.length);
                setStrokeReplayKey((k) => k + 1);
              }}
              className="btn-3d btn-3d-white px-5 py-3 text-sm"
            >
              下一个假名 →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

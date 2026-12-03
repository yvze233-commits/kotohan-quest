"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Volume2, Eraser, Play, CheckCircle2, Sparkles } from "lucide-react";
import { KANA_DECK } from "@/data/kanaData";
import { playCorrect, playTap, speakNative } from "@/lib/audio";
import { useQuestStore } from "@/store/useQuestStore";

export function KanaDojoGame() {
  const { soundEnabled, slowSpeech, addXp, incrementCombo, setMascot, unlockStamp } =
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
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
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
    ctx.strokeStyle = "#2A2738";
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
      {/* Title & Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <span>🖌️</span> 日文五十音手写道场
          </h2>
          <p className="text-sm font-bold text-[var(--ink-muted)]">
            边看音形联想故事、边跟着发光笔顺描红，练完 3 个假名即盖下东京印章！
          </p>
        </div>
        <div className="px-3.5 py-1.5 rounded-full bg-[var(--accent-soft)] border-2 border-[var(--ink)] text-xs font-black">
          已打卡假名：{practicedIds.length} / 3 印章进度
        </div>
      </div>

      {/* Kana Picker Strip */}
      <div className="flex gap-2 overflow-x-auto pb-2">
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
              className={`shrink-0 px-4 py-2 rounded-2xl border-2 border-[var(--ink)] flex flex-col items-center cursor-pointer transition ${
                active
                  ? "bg-[var(--accent)] text-white shadow-[0_4px_0_var(--ink)] -translate-y-0.5"
                  : done
                  ? "bg-[var(--mint-soft)] text-[var(--ink)]"
                  : "bg-white text-[var(--ink)] hover:bg-[var(--bg-tint)]"
              }`}
            >
              <span className="font-jp text-2xl font-black leading-none">{item.hiragana}</span>
              <span className={`text-[11px] font-bold mt-1 ${active ? "text-white/90" : "text-[var(--ink-muted)]"}`}>
                {item.romaji} {done ? "✓" : ""}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Split: Mnemonic Card + Brush Tracing Pad */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Mnemonic & Vocabulary Card */}
        <motion.div
          key={card.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5 sticker-card p-6 bg-white flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-start justify-between">
              <div className="flex items-baseline gap-3">
                <span className="font-jp text-7xl font-black text-[var(--ink)]">
                  {card.hiragana}
                </span>
                <div>
                  <div className="text-xs font-black text-[var(--ink-muted)]">片假名</div>
                  <div className="font-jp text-3xl font-black text-[var(--secondary)]">
                    {card.katakana}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => speakNative(card.hiragana, "ja-JP", slowSpeech, soundEnabled)}
                className="sticker-btn w-12 h-12 bg-[var(--accent)] text-white flex items-center justify-center"
                title="朗读假名"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-3">
              <span className="px-3 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--ink)]/20 text-xs font-black">
                罗马音：{card.romaji}
              </span>
              <span className="px-3 py-1 rounded-full bg-[var(--gold-soft)] border border-[var(--ink)]/20 text-xs font-black">
                谐音近似：「{card.zhSound}」
              </span>
              <span className="px-3 py-1 rounded-full bg-[var(--secondary-soft)] border border-[var(--ink)]/20 text-xs font-black">
                汉字源流：「{card.originKanji}」
              </span>
            </div>

            {/* Visual Story Mnemonic */}
            <div className="mt-4 p-4 rounded-2xl bg-[var(--bg-tint)] border-2 border-dashed border-[var(--ink)]/25">
              <div className="text-xs font-black text-[var(--accent-deep)] mb-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> 趣味画面联想
              </div>
              <p className="text-sm font-bold leading-relaxed">
                {card.emoji} {card.mnemonic}
              </p>
            </div>
          </div>

          {/* Example Word Button */}
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              speakNative(card.exampleWord, "ja-JP", slowSpeech, soundEnabled);
            }}
            className="w-full p-4 rounded-2xl bg-[var(--bg-paper)] border-2 border-[var(--ink)] flex items-center justify-between hover:bg-[var(--secondary-soft)] transition cursor-pointer text-left"
          >
            <div>
              <div className="text-xs font-black text-[var(--ink-muted)]">点击听地道例词</div>
              <div className="font-jp text-xl font-black mt-0.5">
                {card.emoji} {card.exampleWord}
              </div>
              <div className="text-xs font-bold text-[var(--ink-muted)]">
                {card.exampleReading} · {card.exampleMeaning}
              </div>
            </div>
            <Volume2 className="w-5 h-5 text-[var(--secondary)] shrink-0" />
          </button>
        </motion.div>

        {/* Right: Interactive Brush Tracing Pad */}
        <div className="lg:col-span-7 sticker-card p-6 bg-white flex flex-col items-center">
          <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-sm font-black">✍️ 和纸描红练习板（支持鼠标 / 触控笔）</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playTap(soundEnabled);
                  setStrokeReplayKey((k) => k + 1);
                }}
                className="sticker-btn px-3 py-1 bg-[var(--secondary-soft)] text-xs font-black inline-flex items-center gap-1"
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
                className="sticker-btn px-3 py-1 bg-white text-xs font-black inline-flex items-center gap-1"
              >
                <Eraser className="w-3.5 h-3.5" />
                清空
              </button>
            </div>
          </div>

          {/* Paper Grid + Animated SVG Stroke Guides + Live Drawing Canvas */}
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-3xl border-3 border-[var(--ink)] bg-[#FFFDF8] overflow-hidden shadow-inner select-none touch-none">
            {/* Traditional Japanese 田-grid crosshairs */}
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute left-1/2 top-0 bottom-0 border-l-2 border-dashed border-[var(--ink)]/12" />
              <div className="absolute top-1/2 left-0 right-0 border-t-2 border-dashed border-[var(--ink)]/12" />
            </div>

            {/* Faint watermark character */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center font-jp text-[13rem] font-black text-[var(--ink)]/7 leading-none">
              {card.hiragana}
            </div>

            {/* Animated Stroke Guide Layer */}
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
                  stroke="var(--accent)"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="0.42"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    duration: 0.75,
                    delay: i * 0.65,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </svg>

            {/* Interactive Canvas */}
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

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleCompleteKana}
              className="sticker-btn px-6 py-2.5 bg-[var(--mint)] text-white font-black text-sm inline-flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              {hasDrawn ? "写好啦！打卡领取 +25 XP" : "读熟啦！直接打卡 +25 XP"}
            </button>
            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setSelectedIdx((i) => (i + 1) % KANA_DECK.length);
                setStrokeReplayKey((k) => k + 1);
              }}
              className="sticker-btn px-4 py-2.5 bg-white font-black text-sm"
            >
              下一个假名 →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

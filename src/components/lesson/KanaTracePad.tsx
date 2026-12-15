"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser, Sparkles, Volume2 } from "lucide-react";
import { speakJapanese } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";

interface KanaTracePadProps {
  glyph: string;
  romaji: string;
  targetStrokes: number;
  isVocal?: boolean;
}

/**
 * 趣味指尖/鼠标假名临摹田字格：
 * 让零基础用户亲手描一遍假名，系统实时计数笔数并在完成笔数后触发语音+喝彩反馈，
 * 把“死看字形”变成有趣的动手肌肉记忆！
 */
export function KanaTracePad({ glyph, romaji, targetStrokes, isVocal = false }: KanaTracePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const [strokes, setStrokes] = useState(0);
  const [celebrated, setCelebrated] = useState(false);
  const { pick } = useI18n();

  const clearCanvas = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    setStrokes(0);
    setCelebrated(false);
  };

  useEffect(() => {
    clearCanvas();
  }, [glyph]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cv = canvasRef.current!;
    const rect = cv.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * cv.width,
      y: ((e.clientY - rect.top) / rect.height) * cv.height,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cv = canvasRef.current;
    if (!cv) return;
    cv.setPointerCapture(e.pointerId);
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    drawingRef.current = true;
    const p = getPos(e);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 10;
    ctx.strokeStyle = isVocal ? "#39c5bb" : "#ffe135";
    ctx.shadowColor = isVocal ? "rgba(57,197,187,0.65)" : "rgba(255,225,53,0.55)";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const onUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setStrokes((prev) => {
      const next = prev + 1;
      if (!celebrated && next >= Math.max(1, targetStrokes)) {
        setCelebrated(true);
        speakJapanese(glyph, false);
      }
      return next;
    });
  };

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="flex w-full items-center justify-between text-[11px] font-bold">
        <span className={isVocal ? "text-[#7ef9ff]" : "text-[#ffe135]"}>
          {pick(`跟着底纹描一描（参考 ${targetStrokes} 笔）`, `Trace over the guide (${targetStrokes} strokes)`)}
        </span>
        <span className="font-mono text-white/65">
          {strokes}/{targetStrokes}
        </span>
      </div>

      {/* 田字格手写画布 */}
      <div
        className={`relative h-[168px] w-full max-w-[230px] overflow-hidden border-2 bg-[#050c1d] select-none touch-none ${
          celebrated
            ? isVocal
              ? "border-[#39c5bb] shadow-[0_0_20px_rgba(57,197,187,0.45)]"
              : "border-[#34d399] shadow-[0_0_18px_rgba(52,211,153,0.4)]"
            : isVocal
            ? "border-[#39c5bb]/55"
            : "border-white/35"
        }`}
      >
        {/* 日式习字田字格虚线 */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-white/15" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-white/15" />

        {/* 底层大号半透明临摹字帖 */}
        <div
          aria-hidden
          className={`jp pointer-events-none absolute inset-0 flex items-center justify-center font-black text-white/[0.15] ${
            glyph.length > 1 ? "text-[82px]" : "text-[118px]"
          }`}
          lang="ja"
        >
          {glyph}
        </div>

        <canvas
          ref={canvasRef}
          width={320}
          height={230}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          className="relative z-10 h-full w-full cursor-crosshair"
        />

        {celebrated && (
          <div
            className={`animate-pop pointer-events-none absolute bottom-2 right-2 z-20 inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-black ${
              isVocal ? "bg-[#39c5bb] text-[#05141c]" : "bg-[#ffe135] text-[#050a18]"
            }`}
          >
            <Sparkles className="h-3 w-3" /> {pick("写得超棒！", "Nice stroke!")}
          </div>
        )}
      </div>

      <div className="flex w-full max-w-[230px] items-center justify-between gap-2">
        <button
          type="button"
          onClick={clearCanvas}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 border border-white/25 bg-white/[0.06] py-1.5 text-[11px] font-black text-white/85 transition-colors hover:border-white hover:bg-white/14"
        >
          <Eraser className="h-3.5 w-3.5" /> {pick("清空重写", "Clear")}
        </button>
        <button
          type="button"
          onClick={() => speakJapanese(glyph, false)}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 border py-1.5 text-[11px] font-black transition-colors ${
            isVocal
              ? "border-[#39c5bb] bg-[#39c5bb]/20 text-[#7ef9ff] hover:bg-[#39c5bb] hover:text-[#05141c]"
              : "border-[#00d4ff] bg-[#00d4ff]/15 text-[#7dd3fc] hover:bg-[#00d4ff] hover:text-[#050a18]"
          }`}
        >
          <Volume2 className="h-3.5 w-3.5" /> {romaji}
        </button>
      </div>
    </div>
  );
}

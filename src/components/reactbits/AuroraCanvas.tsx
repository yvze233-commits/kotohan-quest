"use client";

import { useEffect, useRef } from "react";
import { CityMode } from "@/store/useQuestStore";

interface AuroraCanvasProps {
  city: CityMode;
}

export function AuroraCanvas({ city }: AuroraCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.3 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleMove = (e: MouseEvent) => {
      pointerRef.current = {
        x: e.clientX / Math.max(window.innerWidth, 1),
        y: e.clientY / Math.max(window.innerHeight, 1),
      };
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMove, { passive: true });

    const palette =
      city === "tokyo"
        ? [
            { r: 57, g: 197, b: 187, a: 0.24 }, // Hatsune Miku Cyan
            { r: 139, g: 92, b: 246, a: 0.2 }, // React Bits Violet
            { r: 255, g: 62, b: 157, a: 0.14 }, // Vocaloid Magenta
          ]
        : [
            { r: 255, g: 120, b: 87, a: 0.22 }, // Seoul Coral
            { r: 57, g: 197, b: 187, a: 0.2 }, // Miku Cyan
            { r: 168, g: 85, b: 247, a: 0.16 }, // Violet
          ];

    const render = () => {
      time += 0.008;
      const w = window.innerWidth;
      const h = window.innerHeight;

      ctx.clearRect(0, 0, w, h);

      // Draw fluid overlapping Aurora curtains inspired by React Bits Aurora / Silk
      palette.forEach((col, idx) => {
        const px =
          w * (0.22 + idx * 0.28) +
          Math.sin(time * (0.9 + idx * 0.25) + idx * 2) * (w * 0.12) +
          (pointerRef.current.x - 0.5) * 90;
        const py =
          h * (0.14 + (idx % 2) * 0.12) +
          Math.cos(time * (0.7 + idx * 0.2) + idx) * (h * 0.08) +
          (pointerRef.current.y - 0.5) * 60;
        const radius = Math.max(w, h) * (0.42 + idx * 0.06);

        const grad = ctx.createRadialGradient(px, py, 0, px, py, radius);
        grad.addColorStop(0, `rgba(${col.r}, ${col.g}, ${col.b}, ${col.a})`);
        grad.addColorStop(0.5, `rgba(${col.r}, ${col.g}, ${col.b}, ${col.a * 0.35})`);
        grad.addColorStop(1, "rgba(9, 8, 15, 0)");

        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      });

      // Flowing translucent wave ribbon across top horizon
      ctx.globalCompositeOperation = "lighter";
      for (let ribbon = 0; ribbon < 2; ribbon++) {
        ctx.beginPath();
        const baseY = h * (0.18 + ribbon * 0.09);
        for (let x = 0; x <= w; x += 24) {
          const y =
            baseY +
            Math.sin(x * 0.004 + time * (1.4 - ribbon * 0.3) + ribbon * 2) * 34 +
            Math.cos(x * 0.002 - time * 0.9) * 20;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const strokeCol = ribbon === 0 ? palette[0] : palette[1];
        ctx.strokeStyle = `rgba(${strokeCol.r}, ${strokeCol.g}, ${strokeCol.b}, 0.16)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMove);
    };
  }, [city]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 rb-dot-grid opacity-55" />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      {/* Bottom deep vignette keeping gallery contrast crisp */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#09080f]/85" />
    </div>
  );
}

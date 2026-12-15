"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export interface TiltedCardProps {
  imageSrc: string;
  altText?: string;
  captionText?: string;
  className?: string;
  innerClassName?: string;
  scaleOnHover?: number;
  rotateAmplitude?: number;
  showTooltip?: boolean;
  glare?: boolean;
  overlayContent?: ReactNode;
  onClick?: () => void;
}

/**
 * React Bits — Tilted Card（3D 弹簧物理视差倾斜 + 镜面高光 + 悬浮标签）
 * 零外部重依赖，使用 requestAnimationFrame 弹簧阻尼实现顺滑 60fps 3D 手感。
 */
export default function TiltedCard({
  imageSrc,
  altText = "",
  captionText,
  className = "",
  innerClassName = "",
  scaleOnHover = 1.05,
  rotateAmplitude = 12,
  showTooltip = true,
  glare = true,
  overlayContent,
  onClick,
}: TiltedCardProps) {
  const figureRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  const [hovered, setHovered] = useState(false);

  const cur = useRef({ rx: 0, ry: 0, s: 1, gx: 50, gy: 50, tx: 0, ty: 0 });
  const tgt = useRef({ rx: 0, ry: 0, s: 1, gx: 50, gy: 50, tx: 0, ty: 0 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const tick = () => {
      const c = cur.current;
      const t = tgt.current;
      const ease = 0.14;
      c.rx += (t.rx - c.rx) * ease;
      c.ry += (t.ry - c.ry) * ease;
      c.s += (t.s - c.s) * ease;
      c.gx += (t.gx - c.gx) * 0.2;
      c.gy += (t.gy - c.gy) * 0.2;
      c.tx += (t.tx - c.tx) * 0.25;
      c.ty += (t.ty - c.ty) * 0.25;

      if (innerRef.current) {
        innerRef.current.style.transform = `rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg) scale(${c.s.toFixed(4)})`;
      }
      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(circle at ${c.gx.toFixed(1)}% ${c.gy.toFixed(1)}%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.12) 32%, transparent 68%)`;
      }
      if (tipRef.current) {
        tipRef.current.style.transform = `translate3d(${c.tx.toFixed(1)}px, ${c.ty.toFixed(1)}px, 0)`;
      }

      const settled =
        Math.abs(t.rx - c.rx) < 0.02 &&
        Math.abs(t.ry - c.ry) < 0.02 &&
        Math.abs(t.s - c.s) < 0.0005 &&
        Math.abs(t.tx - c.tx) < 0.2 &&
        Math.abs(t.ty - c.ty) < 0.2;

      if (!settled) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    const start = () => {
      if (rafRef.current === null) rafRef.current = window.requestAnimationFrame(tick);
    };

    const el = figureRef.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const ox = e.clientX - rect.left - rect.width / 2;
      const oy = e.clientY - rect.top - rect.height / 2;
      tgt.current.rx = (-oy / (rect.height / 2)) * rotateAmplitude;
      tgt.current.ry = (ox / (rect.width / 2)) * rotateAmplitude;
      tgt.current.gx = ((e.clientX - rect.left) / rect.width) * 100;
      tgt.current.gy = ((e.clientY - rect.top) / rect.height) * 100;
      tgt.current.tx = e.clientX - rect.left + 14;
      tgt.current.ty = e.clientY - rect.top - 36;
      start();
    };

    const onEnter = (e: MouseEvent) => {
      setHovered(true);
      tgt.current.s = scaleOnHover;
      onMove(e);
    };

    const onLeave = () => {
      setHovered(false);
      tgt.current.rx = 0;
      tgt.current.ry = 0;
      tgt.current.s = 1;
      tgt.current.gx = 50;
      tgt.current.gy = 50;
      start();
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [rotateAmplitude, scaleOnHover]);

  return (
    <div
      ref={figureRef}
      onClick={onClick}
      className={`relative [perspective:900px] ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <div
        ref={innerRef}
        className={`relative h-full w-full will-change-transform [transform-style:preserve-3d] ${innerClassName}`}
      >
        <img
          src={imageSrc}
          alt={altText}
          draggable={false}
          className="h-full w-full rounded-[inherit] object-cover"
        />

        {glare && (
          <div
            ref={glareRef}
            aria-hidden
            className={`pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 ${
              hovered ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {overlayContent && (
          <div className="pointer-events-none absolute inset-0 rounded-[inherit] [transform:translateZ(26px)] [transform-style:preserve-3d]">
            {overlayContent}
          </div>
        )}
      </div>

      {showTooltip && captionText && (
        <div
          ref={tipRef}
          aria-hidden
          className={`pointer-events-none absolute left-0 top-0 z-30 hidden whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold text-ink shadow-md ring-1 ring-line backdrop-blur-sm transition-opacity duration-200 md:block ${
            hovered ? "opacity-100" : "opacity-0"
          }`}
        >
          {captionText}
        </div>
      )}
    </div>
  );
}

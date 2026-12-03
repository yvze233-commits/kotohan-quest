"use client";

import { ReactNode, useRef, useState } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export function SpotlightCard({
  children,
  className = "",
  spotlightColor = "rgba(57, 197, 187, 0.22)",
  onClick,
  onMouseEnter,
  onMouseLeave,
}: SpotlightCardProps) {
  const divRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={divRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        setOpacity(1);
        onMouseEnter?.();
      }}
      onMouseLeave={() => {
        setOpacity(0);
        onMouseLeave?.();
      }}
      className={`relative overflow-hidden rounded-2xl bg-[#110f1a]/88 backdrop-blur-md border border-white/[0.085] transition-colors duration-200 hover:border-white/[0.18] ${className}`}
    >
      {/* React Bits cursor-tracking radial spotlight */}
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 68%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

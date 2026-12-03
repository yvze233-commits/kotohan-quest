"use client";

import { ReactNode, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

interface TiltedCardProps {
  imageSrc: string;
  altText: string;
  overlayContent?: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function TiltedCard({
  imageSrc,
  altText,
  overlayContent,
  className = "",
  onClick,
}: TiltedCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const rotateX = useSpring(useMotionValue(0), { stiffness: 260, damping: 24 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 260, damping: 24 });
  const scale = useSpring(useMotionValue(1), { stiffness: 260, damping: 24 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rotateX.set((0.5 - py) * 16);
    rotateY.set((px - 0.5) * 16);
    setGlare({ x: px * 100, y: py * 100, opacity: 0.28 });
  };

  const handleEnter = () => {
    scale.set(1.025);
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    scale.set(1);
    setGlare((g) => ({ ...g, opacity: 0 }));
  };

  return (
    <div className={`perspective-1000 ${className}`}>
      <motion.div
        ref={ref}
        onClick={onClick}
        onMouseMove={handleMove}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        style={{
          rotateX,
          rotateY,
          scale,
          transformStyle: "preserve-3d",
        }}
        className="relative w-full h-full rounded-2xl overflow-hidden border border-white/15 bg-[#120f1a] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)] cursor-pointer select-none"
      >
        <img
          src={imageSrc}
          alt={altText}
          className="w-full h-full object-cover object-top block"
        />

        {/* Dynamic React Bits Specular Glare */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.65) 0%, rgba(57,197,187,0.18) 35%, transparent 65%)`,
          }}
        />

        {overlayContent && (
          <div
            style={{ transform: "translateZ(26px)" }}
            className="absolute inset-0 pointer-events-none"
          >
            {overlayContent}
          </div>
        )}
      </motion.div>
    </div>
  );
}

"use client";

import confetti from "canvas-confetti";

const OCEAN_COLORS = ["#38BDF8", "#2563EB", "#BAE6FD", "#60A5FA", "#FFFFFF"];

export function burstMiniConfetti(_tag?: string, originX = 0.5, originY = 0.55) {
  if (typeof window === "undefined") return;
  confetti({
    particleCount: 30,
    spread: 68,
    startVelocity: 30,
    ticks: 85,
    scalar: 0.85,
    origin: { x: originX, y: originY },
    colors: OCEAN_COLORS,
  });
}

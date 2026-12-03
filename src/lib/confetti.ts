"use client";

import confetti from "canvas-confetti";
import { CityMode } from "@/store/useQuestStore";

const TOKYO_COLORS = ["#FF5D8F", "#FF9EBB", "#FFD166", "#4CC9F0", "#FFFFFF"];
const SEOUL_COLORS = ["#FF7B3B", "#2EC4B6", "#FFD166", "#FF9F68", "#FFFFFF"];

export function burstMiniConfetti(city: CityMode, originX = 0.5, originY = 0.6) {
  if (typeof window === "undefined") return;
  const colors = city === "tokyo" ? TOKYO_COLORS : SEOUL_COLORS;
  confetti({
    particleCount: 34,
    spread: 68,
    startVelocity: 32,
    ticks: 90,
    scalar: 0.9,
    origin: { x: originX, y: originY },
    colors,
  });
}

export function fireStampCannon(city: CityMode) {
  if (typeof window === "undefined") return;
  const colors = city === "tokyo" ? TOKYO_COLORS : SEOUL_COLORS;

  confetti({
    particleCount: 60,
    angle: 60,
    spread: 60,
    origin: { x: 0.08, y: 0.72 },
    colors,
  });
  confetti({
    particleCount: 60,
    angle: 120,
    spread: 60,
    origin: { x: 0.92, y: 0.72 },
    colors,
  });

  setTimeout(() => {
    confetti({
      particleCount: 45,
      spread: 100,
      startVelocity: 26,
      origin: { x: 0.5, y: 0.45 },
      colors,
    });
  }, 240);
}

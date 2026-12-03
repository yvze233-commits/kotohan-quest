"use client";

import confetti from "canvas-confetti";
import { CityMode } from "@/store/useQuestStore";

const TOKYO_MIKU_COLORS = ["#39C5BB", "#FF3E9D", "#7BF1EA", "#FFD166", "#FFFFFF"];
const SEOUL_CYBER_COLORS = ["#FF6B4A", "#39C5BB", "#FFD166", "#FF9BB8", "#FFFFFF"];

export function burstMiniConfetti(city: CityMode, originX = 0.5, originY = 0.6) {
  if (typeof window === "undefined") return;
  const colors = city === "tokyo" ? TOKYO_MIKU_COLORS : SEOUL_CYBER_COLORS;
  confetti({
    particleCount: 36,
    spread: 72,
    startVelocity: 34,
    ticks: 95,
    scalar: 0.92,
    origin: { x: originX, y: originY },
    colors,
  });
}

export function fireStampCannon(city: CityMode) {
  if (typeof window === "undefined") return;
  const colors = city === "tokyo" ? TOKYO_MIKU_COLORS : SEOUL_CYBER_COLORS;

  confetti({
    particleCount: 65,
    angle: 60,
    spread: 62,
    origin: { x: 0.08, y: 0.72 },
    colors,
  });
  confetti({
    particleCount: 65,
    angle: 120,
    spread: 62,
    origin: { x: 0.92, y: 0.72 },
    colors,
  });

  setTimeout(() => {
    confetti({
      particleCount: 50,
      spread: 105,
      startVelocity: 28,
      origin: { x: 0.5, y: 0.45 },
      colors,
    });
  }, 240);
}

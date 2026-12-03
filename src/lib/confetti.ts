"use client";

import confetti from "canvas-confetti";
import { CityMode } from "@/store/useQuestStore";

const OCEAN_COLORS = ["#2454E8", "#60A5FA", "#93C5FD", "#D93829", "#FFFFFF"];
const SEOUL_COLORS = ["#1D4ED8", "#0D9488", "#93C5FD", "#D93829", "#FFFFFF"];

export function burstMiniConfetti(city: CityMode, originX = 0.5, originY = 0.6) {
  if (typeof window === "undefined") return;
  const colors = city === "tokyo" ? OCEAN_COLORS : SEOUL_COLORS;
  confetti({
    particleCount: 28,
    spread: 62,
    startVelocity: 30,
    ticks: 85,
    scalar: 0.85,
    origin: { x: originX, y: originY },
    colors,
  });
}

export function fireStampCannon(city: CityMode) {
  if (typeof window === "undefined") return;
  const colors = city === "tokyo" ? OCEAN_COLORS : SEOUL_COLORS;

  confetti({
    particleCount: 55,
    angle: 60,
    spread: 58,
    origin: { x: 0.1, y: 0.72 },
    colors,
  });
  confetti({
    particleCount: 55,
    angle: 120,
    spread: 58,
    origin: { x: 0.9, y: 0.72 },
    colors,
  });
}

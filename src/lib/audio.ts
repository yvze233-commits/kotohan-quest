"use client";

let ctxRef: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctxRef) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) ctxRef = new AudioCtx();
  }
  if (ctxRef && ctxRef.state === "suspended") {
    ctxRef.resume().catch(() => {});
  }
  return ctxRef;
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType = "sine",
  vol = 0.12,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0008, now);
  gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.03);
}

// Japanese Miyako-bushi / Hirajoshi inspired ocean chime
const OCEAN_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

export function playWaterDrop(step = 0, enabled = true) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const base = OCEAN_SCALE[step % OCEAN_SCALE.length];
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(base * 0.72, now);
  osc.frequency.exponentialRampToValueAtTime(base * 1.18, now + 0.085);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.15, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.2);
}

export function playDiscoveryChime(enabled = true) {
  if (!enabled) return;
  tone(523.25, 0.22, "sine", 0.11, 0);
  tone(659.25, 0.24, "sine", 0.11, 0.07);
  tone(783.99, 0.28, "triangle", 0.1, 0.14);
  tone(1046.5, 0.42, "sine", 0.12, 0.21);
}

export function playBrushNote(progress01: number, enabled = true) {
  if (!enabled) return;
  const idx = Math.min(
    OCEAN_SCALE.length - 1,
    Math.max(0, Math.floor(progress01 * OCEAN_SCALE.length))
  );
  tone(OCEAN_SCALE[idx], 0.26, "sine", 0.07, 0);
}

export function playSoftOops(enabled = true) {
  if (!enabled) return;
  tone(260, 0.12, "sine", 0.1, 0);
  tone(220, 0.16, "sine", 0.09, 0.08);
}

export function playCardFling(enabled = true) {
  if (!enabled) return;
  tone(420, 0.08, "triangle", 0.08, 0);
  tone(560, 0.09, "sine", 0.07, 0.03);
}

export function speakJapanese(text: string, slow = false, enabled = true) {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    u.rate = slow ? 0.68 : 0.94;
    u.pitch = 1.06;
    const voices = window.speechSynthesis.getVoices();
    const ja =
      voices.find((v) => v.lang.toLowerCase() === "ja-jp") ||
      voices.find((v) => v.lang.toLowerCase().startsWith("ja"));
    if (ja) u.voice = ja;
    window.speechSynthesis.speak(u);
  } catch {
    // ignore unsupported environments
  }
}

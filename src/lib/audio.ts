"use client";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.14,
  delay = 0
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTap(enabled = true) {
  if (!enabled) return;
  playTone(540, 0.07, "triangle", 0.1);
}

export function playSnap(enabled = true) {
  if (!enabled) return;
  playTone(440, 0.06, "triangle", 0.12, 0);
  playTone(660, 0.09, "sine", 0.12, 0.04);
}

export function playCorrect(combo = 1, enabled = true) {
  if (!enabled) return;
  const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  const base = pentatonic[Math.min(Math.max(combo - 1, 0), pentatonic.length - 1)];
  playTone(base, 0.16, "triangle", 0.14, 0);
  playTone(base * 1.25, 0.22, "sine", 0.13, 0.07);
}

export function playWrong(enabled = true) {
  if (!enabled) return;
  playTone(270, 0.12, "sine", 0.12, 0);
  playTone(215, 0.18, "sine", 0.11, 0.08);
}

export function playStamp(enabled = true) {
  if (!enabled) return;
  // Punchy ink thud + joyful sparkle chord
  playTone(130, 0.15, "triangle", 0.24, 0);
  playTone(523.25, 0.18, "triangle", 0.12, 0.12);
  playTone(659.25, 0.18, "triangle", 0.12, 0.19);
  playTone(783.99, 0.22, "sine", 0.14, 0.26);
  playTone(1046.5, 0.38, "sine", 0.15, 0.34);
}

export function playSwitchCity(city: "tokyo" | "seoul", enabled = true) {
  if (!enabled) return;
  const notes = city === "tokyo" ? [440, 493.88, 659.25, 880] : [392, 440, 523.25, 783.99];
  notes.forEach((n, i) => playTone(n, 0.16, "sine", 0.09, i * 0.055));
}

export function speakNative(
  text: string,
  lang: "ja-JP" | "ko-KR",
  slow = false,
  enabled = true
) {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = slow ? 0.68 : 0.96;
    utterance.pitch = 1.04;

    const voices = window.speechSynthesis.getVoices();
    const match =
      voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2)));
    if (match) {
      utterance.voice = match;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore speech synthesis failures in unsupported browsers
  }
}

"use client";

import { Volume2 } from "lucide-react";
import { speakJapanese } from "@/lib/audio";
import { useProgress } from "@/store/useProgress";

export function SpeakButton({
  text,
  size = "md",
  className = "",
  label,
}: {
  text: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}) {
  const slow = useProgress((s) => s.slowSpeech);
  const dim = size === "lg" ? "h-16 w-16" : size === "sm" ? "h-8 w-8" : "h-11 w-11";
  const icon = size === "lg" ? "h-8 w-8" : size === "sm" ? "h-4 w-4" : "h-5 w-5";
  return (
    <button
      type="button"
      aria-label={label ?? "播放发音"}
      onClick={(e) => {
        e.stopPropagation();
        speakJapanese(text, slow);
      }}
      className={`inline-grid shrink-0 cursor-pointer place-items-center rounded-full border border-[#60a5fa]/40 bg-brand/30 text-[#7dd3fc] backdrop-blur-md transition-all hover:border-sun hover:bg-brand hover:text-white active:scale-95 ${dim} ${className}`}
    >
      <Volume2 className={icon} strokeWidth={2.4} />
    </button>
  );
}

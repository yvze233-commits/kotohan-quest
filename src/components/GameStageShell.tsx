"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Flame, Turtle, Volume2, VolumeX } from "lucide-react";
import { useQuestStore } from "@/store/useQuestStore";
import { playTap } from "@/lib/audio";

interface GameStageShellProps {
  title: string;
  children: ReactNode;
}

export function GameStageShell({ title, children }: GameStageShellProps) {
  const {
    combo,
    xp,
    soundEnabled,
    slowSpeech,
    setActiveGame,
    toggleSound,
    toggleSlowSpeech,
  } = useQuestStore();

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Clean Editorial Top Strip */}
      <header className="sticky top-0 z-30 bg-[#FBFBF9]/94 backdrop-blur-md border-b border-[var(--rule)]">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setActiveGame("hub");
              }}
              className="ed-btn-outline px-3 py-1.5 text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回目录</span>
            </button>
            <div className="h-4 w-px bg-[var(--rule-strong)]" />
            <div className="font-serif-jp font-bold text-base sm:text-lg text-[#111827] truncate">
              {title}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {combo >= 2 && (
              <motion.span
                key={combo}
                initial={{ scale: 0.75 }}
                animate={{ scale: 1 }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--cobalt-soft)] text-[var(--cobalt)] font-mono-idx text-xs font-bold"
              >
                <Flame className="w-3.5 h-3.5" />
                {combo}x
              </motion.span>
            )}

            <span className="hidden sm:inline font-mono-idx text-xs text-[var(--ink-faint)]">
              {xp} XP
            </span>

            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                toggleSlowSpeech();
              }}
              className={`p-1.5 rounded transition cursor-pointer ${
                slowSpeech
                  ? "bg-[var(--cobalt-soft)] text-[var(--cobalt)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
              title={slowSpeech ? "龟速跟读：开" : "开启龟速跟读"}
            >
              <Turtle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className="p-1.5 rounded text-[var(--ink-muted)] hover:text-[var(--ink)] transition cursor-pointer"
              title={soundEnabled ? "静音" : "开启音效"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        className="max-w-5xl mx-auto px-5 py-8 pb-20"
      >
        {children}
      </motion.main>
    </div>
  );
}

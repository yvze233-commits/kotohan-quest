"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Flame, Gem, Turtle, Volume2, VolumeX } from "lucide-react";
import { useQuestStore } from "@/store/useQuestStore";
import { playTap } from "@/lib/audio";
import { AuroraCanvas } from "@/components/reactbits/AuroraCanvas";

interface GameStageShellProps {
  title: string;
  children: ReactNode;
}

export function GameStageShell({ title, children }: GameStageShellProps) {
  const {
    city,
    combo,
    xp,
    soundEnabled,
    slowSpeech,
    setActiveGame,
    toggleSound,
    toggleSlowSpeech,
  } = useQuestStore();

  return (
    <div className="min-h-screen relative bg-[#09080f] text-white">
      <AuroraCanvas city={city} />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.22 }}
        className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-20"
      >
        {/* Sleek React Bits Studio Top Bar */}
        <div className="rb-well px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                setActiveGame("hub");
              }}
              className="rb-btn-ghost px-3 py-1.5 text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回大厅</span>
            </button>
            <div className="h-4 w-px bg-white/10" />
            <div>
              <div className="font-mono-code text-[10px] uppercase tracking-widest text-[var(--accent)]">
                INTERACTIVE STAGE
              </div>
              <div className="font-display font-bold text-sm sm:text-base text-white leading-tight">
                {title}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {combo >= 2 && (
              <motion.div
                key={combo}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-300 font-mono-code font-bold text-xs inline-flex items-center gap-1"
              >
                <Flame className="w-3.5 h-3.5 fill-amber-400" />
                {combo}x
              </motion.div>
            )}

            <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] font-mono-code text-xs text-zinc-200">
              <Gem className="w-3.5 h-3.5 text-[var(--accent)]" />
              {xp} XP
            </div>

            <button
              type="button"
              onClick={() => {
                playTap(soundEnabled);
                toggleSlowSpeech();
              }}
              className={`w-8 h-8 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                slowSpeech
                  ? "bg-[var(--accent)]/20 border-[var(--accent)]/60 text-[var(--accent)]"
                  : "bg-white/[0.04] border-white/[0.08] text-zinc-400 hover:text-white"
              }`}
              title={slowSpeech ? "龟速跟读：开" : "开启龟速跟读"}
            >
              <Turtle className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              title={soundEnabled ? "静音" : "开启音效"}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Playfield */}
        <div>{children}</div>
      </motion.div>
    </div>
  );
}

"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import { X, Flame, Gem, Turtle, Volume2, VolumeX } from "lucide-react";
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
    <motion.div
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, y: -10 }}
      transition={{ duration: 0.24 }}
      className="w-full max-w-4xl mx-auto space-y-6 pb-16"
    >
      {/* Distraction-free Duolingo / KanaDojo Focus Top Bar */}
      <div className="clay-card px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              setActiveGame("hub");
            }}
            className="btn-3d btn-3d-white w-10 h-10 !rounded-xl"
            title="返回冒险地图"
          >
            <X className="w-5 h-5" />
          </button>
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-[var(--brand)]">
              FOCUS STUDIO
            </div>
            <div className="font-black text-sm md:text-base leading-tight">{title}</div>
          </div>
        </div>

        {/* Live Combo + XP + Quick Audio Controls */}
        <div className="flex items-center gap-2">
          {combo >= 2 && (
            <motion.div
              key={combo}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              className="px-3 py-1.5 rounded-xl bg-[var(--gold-soft)] text-amber-800 font-black text-xs inline-flex items-center gap-1"
            >
              <Flame className="w-4 h-4 fill-orange-400 text-orange-500" />
              {combo} 连击
            </motion.div>
          )}

          <div className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--sky-soft)] text-[var(--sky-lip)] font-black text-xs">
            <Gem className="w-3.5 h-3.5" />
            {xp} XP
          </div>

          <button
            type="button"
            onClick={() => {
              playTap(soundEnabled);
              toggleSlowSpeech();
            }}
            className={`btn-3d w-9 h-9 !rounded-xl ${
              slowSpeech ? "btn-3d-mint" : "btn-3d-white"
            }`}
            title={slowSpeech ? "当前：龟速跟读" : "点击开启龟速跟读"}
          >
            <Turtle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleSound}
            className="btn-3d btn-3d-white w-9 h-9 !rounded-xl"
            title={soundEnabled ? "静音" : "开启音效"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Playfield */}
      <div>{children}</div>
    </motion.div>
  );
}

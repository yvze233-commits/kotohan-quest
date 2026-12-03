"use client";

import { ReactNode, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Turtle, Volume2, VolumeX } from "lucide-react";
import BlurText from "@/components/BlurText";
import Magnet from "@/components/Magnet";
import { useLearningStore } from "@/store/useLearningStore";
import { playWaterDrop } from "@/lib/audio";

interface StudioOverlayShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function StudioOverlayShell({ title, subtitle, children }: StudioOverlayShellProps) {
  const { openStudio, soundEnabled, slowSpeech, toggleSound, toggleSlowSpeech } =
    useLearningStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") openStudio(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openStudio]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={() => openStudio(null)}
      className="fixed inset-0 z-40 bg-[#061322]/65 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 12 }}
        transition={{ type: "spring", stiffness: 360, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl h-[90vh] rounded-3xl bg-[#F9FAFB] text-[#0f172a] border border-white/80 shadow-[0_32px_90px_rgba(4,12,24,0.65)] flex flex-col overflow-hidden"
      >
        {/* Clean High-Craft Studio Header */}
        <div className="shrink-0 px-6 py-4 bg-white border-b border-slate-200/80 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <BlurText
              text={title}
              animateBy="letters"
              delay={18}
              className="font-serif-jp text-lg sm:text-xl font-extrabold text-slate-900"
            />
            <p className="text-xs text-slate-500 truncate mt-0.5">{subtitle}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                playWaterDrop(1, soundEnabled);
                toggleSlowSpeech();
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                slowSpeech
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
              title="切换慢速/正常日语语速"
            >
              <Turtle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{slowSpeech ? "慢速 0.7x" : "常速 1.0x"}</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className="w-9 h-9 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer"
              title={soundEnabled ? "静音" : "开启音效"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-50" />}
            </button>

            <Magnet padding={24} magnetStrength={3}>
              <button
                type="button"
                onClick={() => {
                  playWaterDrop(0, soundEnabled);
                  openStudio(null);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                title="返回舞台大厅 (ESC)"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">返回大厅</span>
              </button>
            </Magnet>
          </div>
        </div>

        {/* Scrollable Studio Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 select-text">{children}</div>
      </motion.div>
    </motion.div>
  );
}

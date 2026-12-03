"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GameMode, useQuestStore } from "@/store/useQuestStore";
import { WhaleEditorialHome } from "@/components/WhaleEditorialHome";
import { GameStageShell } from "@/components/GameStageShell";
import { StampCelebration } from "@/components/StampCelebration";
import { PassportDrawer } from "@/components/PassportDrawer";
import { HangulBlocksGame } from "@/components/games/HangulBlocksGame";
import { KanaDojoGame } from "@/components/games/KanaDojoGame";
import { ConveyorRushGame } from "@/components/games/ConveyorRushGame";
import { CognateMatchGame } from "@/components/games/CognateMatchGame";
import { StreetCafeTheatre } from "@/components/games/StreetCafeTheatre";

const GAME_TITLES: Record<Exclude<GameMode, "hub">, string> = {
  "hangul-blocks": "01 · 韩文拼字工坊",
  "kana-dojo": "02 · 五十音手写道场",
  "conveyor-rush": "03 · 海街回转传送带",
  "cognate-match": "04 · 中日韩同源词连连看",
  "street-theatre": "05 · 街角小店情景剧场",
};

export default function HomePage() {
  const { city, activeGame } = useQuestStore();

  useEffect(() => {
    document.documentElement.setAttribute("data-city", city);
  }, [city]);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <AnimatePresence mode="wait">
        {activeGame === "hub" ? (
          <motion.div
            key="whale-home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <WhaleEditorialHome />
          </motion.div>
        ) : (
          <GameStageShell key={activeGame} title={GAME_TITLES[activeGame]}>
            {activeGame === "hangul-blocks" && <HangulBlocksGame />}
            {activeGame === "kana-dojo" && <KanaDojoGame />}
            {activeGame === "conveyor-rush" && <ConveyorRushGame />}
            {activeGame === "cognate-match" && <CognateMatchGame />}
            {activeGame === "street-theatre" && <StreetCafeTheatre />}
          </GameStageShell>
        )}
      </AnimatePresence>

      <StampCelebration />
      <PassportDrawer />
    </div>
  );
}

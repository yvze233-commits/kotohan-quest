"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GameMode, useQuestStore } from "@/store/useQuestStore";
import { MikuGameLobby } from "@/components/MikuGameLobby";
import { GameStageShell } from "@/components/GameStageShell";
import { StampCelebration } from "@/components/StampCelebration";
import { PassportDrawer } from "@/components/PassportDrawer";
import { HangulBlocksGame } from "@/components/games/HangulBlocksGame";
import { KanaDojoGame } from "@/components/games/KanaDojoGame";
import { ConveyorRushGame } from "@/components/games/ConveyorRushGame";
import { CognateMatchGame } from "@/components/games/CognateMatchGame";
import { StreetCafeTheatre } from "@/components/games/StreetCafeTheatre";

const GAME_TITLES: Record<Exclude<GameMode, "hub">, string> = {
  "hangul-blocks": "韩文磁吸积木工坊 · Hangul Synth",
  "kana-dojo": "日文五十音手写道场 · Kana Trace",
  "conveyor-rush": "双城听音传送带 · Rhythm Rush",
  "cognate-match": "中日韩同源词三消 · Tri-Link",
  "street-theatre": "街角小店情景剧场 · Live Story",
};

export default function HomePage() {
  const { city, activeGame } = useQuestStore();

  useEffect(() => {
    document.documentElement.setAttribute("data-city", city);
  }, [city]);

  return (
    <div className="min-h-screen bg-[#09080f] text-white relative">
      <AnimatePresence mode="wait">
        {activeGame === "hub" ? (
          <motion.div
            key="miku-lobby"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <MikuGameLobby />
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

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
  "hangul-blocks": "韩文磁吸积木工坊",
  "kana-dojo": "日文五十音手写道场",
  "conveyor-rush": "双城回转美食传送带",
  "cognate-match": "中日韩同源词三消",
  "street-theatre": "街角小店情景剧场",
};

export default function HomePage() {
  const { city, activeGame } = useQuestStore();

  useEffect(() => {
    document.documentElement.setAttribute("data-city", city);
  }, [city]);

  return (
    <div className="min-h-screen app-canvas relative">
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
          <motion.div
            key={activeGame}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen relative py-6 px-4 sm:px-6"
          >
            {/* Subtle full-screen anime backdrop behind focused game studio */}
            <div className="fixed inset-0 z-0 pointer-events-none">
              <img
                src="/art/banner-stage.jpg"
                alt=""
                aria-hidden="true"
                className="w-full h-full object-cover opacity-15 blur-md scale-105"
              />
            </div>

            <div className="relative z-10">
              <GameStageShell title={GAME_TITLES[activeGame]}>
                {activeGame === "hangul-blocks" && <HangulBlocksGame />}
                {activeGame === "kana-dojo" && <KanaDojoGame />}
                {activeGame === "conveyor-rush" && <ConveyorRushGame />}
                {activeGame === "cognate-match" && <CognateMatchGame />}
                {activeGame === "street-theatre" && <StreetCafeTheatre />}
              </GameStageShell>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <StampCelebration />
      <PassportDrawer />
    </div>
  );
}

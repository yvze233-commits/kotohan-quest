"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GameMode, useQuestStore } from "@/store/useQuestStore";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { AppSidebar } from "@/components/AppSidebar";
import { RightHudPanel } from "@/components/RightHudPanel";
import { WindingAdventureMap } from "@/components/WindingAdventureMap";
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
  "cognate-match": "中日韩同源词连连看",
  "street-theatre": "街角小店情景小剧场",
};

export default function HomePage() {
  const { city, activeGame } = useQuestStore();

  useEffect(() => {
    document.documentElement.setAttribute("data-city", city);
  }, [city]);

  return (
    <div className="min-h-screen app-canvas relative">
      <AmbientBackdrop />
      <AppSidebar />

      {/* Main Content Area offset for Left Fixed Rail on lg+ */}
      <div className="lg:pl-64 relative z-10 min-h-screen">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <AnimatePresence mode="wait">
            {activeGame === "hub" ? (
              <motion.div
                key="hub-shell"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-start justify-center gap-8"
              >
                <main className="flex-1 min-w-0">
                  <WindingAdventureMap />
                </main>
                <RightHudPanel />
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
        </div>
      </div>

      <StampCelebration />
      <PassportDrawer />
    </div>
  );
}

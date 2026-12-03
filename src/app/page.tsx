"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useKujiraStore } from "@/store/useKujiraStore";
import { WaterRippleCursor } from "@/components/WaterRippleCursor";
import { FloatingWorldNav } from "@/components/FloatingWorldNav";
import { WhaleCompanionDock } from "@/components/WhaleCompanionDock";
import { CoastalExploreWorld } from "@/components/worlds/CoastalExploreWorld";
import { PhysicsBubbleWorld } from "@/components/worlds/PhysicsBubbleWorld";
import { SeasideCafeWorld } from "@/components/worlds/SeasideCafeWorld";
import { MusicalBrushWorld } from "@/components/worlds/MusicalBrushWorld";
import { PolaroidStackAlbum } from "@/components/worlds/PolaroidStackAlbum";

export default function HomePage() {
  const world = useKujiraStore((s) => s.world);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#071525]">
      <AnimatePresence mode="wait">
        <motion.div
          key={world}
          initial={{ opacity: 0, scale: 1.015 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.99 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="w-full h-full"
        >
          {world === "coast" && <CoastalExploreWorld />}
          {world === "bubbles" && <PhysicsBubbleWorld />}
          {world === "cafe" && <SeasideCafeWorld />}
          {world === "brush" && <MusicalBrushWorld />}
          {world === "album" && <PolaroidStackAlbum />}
        </motion.div>
      </AnimatePresence>

      <WhaleCompanionDock />
      <FloatingWorldNav />
      <WaterRippleCursor />
    </div>
  );
}

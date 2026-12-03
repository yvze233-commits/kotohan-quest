"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useQuestStore } from "@/store/useQuestStore";

const FLOATING_PARTICLES = [
  { id: 1, left: "7%", delay: 0, duration: 11, size: 18, drift: 40 },
  { id: 2, left: "22%", delay: 2.2, duration: 13, size: 14, drift: -30 },
  { id: 3, left: "41%", delay: 4.5, duration: 12, size: 16, drift: 35 },
  { id: 4, left: "63%", delay: 1.4, duration: 14, size: 20, drift: -45 },
  { id: 5, left: "81%", delay: 3.1, duration: 10.5, size: 15, drift: 28 },
  { id: 6, left: "92%", delay: 5.8, duration: 12.5, size: 17, drift: -25 },
];

export function AmbientBackdrop() {
  const city = useQuestStore((s) => s.city);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Floating seasonal particles */}
      {FLOATING_PARTICLES.map((p) => (
        <motion.div
          key={`${city}-${p.id}`}
          initial={{ y: -40, x: 0, opacity: 0, rotate: 0 }}
          animate={{
            y: ["0vh", "105vh"],
            x: [0, p.drift, -p.drift * 0.5, p.drift * 0.6],
            opacity: [0, 0.72, 0.72, 0],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{ left: p.left, top: -30 }}
          className="absolute"
        >
          {city === "tokyo" ? (
            <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2C14.8 5.2 19 8.2 18.2 13.5C17.6 17.5 14.8 20.5 12 22C9.2 20.5 6.4 17.5 5.8 13.5C5 8.2 9.2 5.2 12 2Z"
                fill="#FF8FA8"
                fillOpacity="0.55"
              />
              <path d="M12 2L12 10" stroke="#FFF" strokeWidth="1.2" strokeOpacity="0.6" />
            </svg>
          ) : (
            <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="7" fill="#FF9F68" fillOpacity="0.38" />
              <path
                d="M12 4L14 10L20 12L14 14L12 20L10 14L4 12L10 10L12 4Z"
                fill="#2A9D8F"
                fillOpacity="0.32"
              />
            </svg>
          )}
        </motion.div>
      ))}

      {/* Subtle pastel skyline at bottom */}
      <AnimatePresence mode="wait">
        {city === "tokyo" ? (
          <motion.svg
            key="skyline-tokyo"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 0.42, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.6 }}
            viewBox="0 0 1440 200"
            className="absolute bottom-0 left-0 w-full h-32 md:h-44 object-cover"
            preserveAspectRatio="none"
          >
            {/* Soft Mt. Fuji silhouette */}
            <path
              d="M0 200 L0 155 Q180 140 310 152 L540 58 Q590 36 640 58 L870 152 Q1120 125 1440 155 L1440 200 Z"
              fill="#DCE9F5"
            />
            <path
              d="M540 58 Q590 36 640 58 L665 75 Q635 86 615 76 Q590 92 568 77 Q548 86 520 74 Z"
              fill="#FFFFFF"
            />
            {/* Cute miniature Torii silhouette */}
            <g transform="translate(1120, 96)" fill="#FF8FA8" fillOpacity="0.55">
              <rect x="14" y="18" width="8" height="58" rx="3" />
              <rect x="64" y="18" width="8" height="58" rx="3" />
              <path d="M0 12 Q43 22 86 12 L82 22 Q43 28 4 22 Z" />
              <rect x="8" y="30" width="70" height="7" rx="3" />
            </g>
          </motion.svg>
        ) : (
          <motion.svg
            key="skyline-seoul"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 0.45, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.6 }}
            viewBox="0 0 1440 200"
            className="absolute bottom-0 left-0 w-full h-32 md:h-44 object-cover"
            preserveAspectRatio="none"
          >
            {/* Soft Namsan hill + Seoul Tower silhouette */}
            <path
              d="M0 200 L0 152 Q360 112 720 138 Q1080 98 1440 148 L1440 200 Z"
              fill="#FBE5D6"
            />
            <g transform="translate(1060, 44)" fill="#2A9D8F" fillOpacity="0.45">
              <rect x="26" y="42" width="8" height="70" rx="3" />
              <rect x="14" y="32" width="32" height="14" rx="5" />
              <rect x="28.5" y="4" width="3" height="30" rx="1.5" />
              <circle cx="30" cy="4" r="3" />
            </g>
            {/* Cute Hanok roof silhouette */}
            <g transform="translate(200, 110)" fill="#FF9F68" fillOpacity="0.45">
              <path d="M0 32 Q48 16 96 32 L84 40 L12 40 Z" />
              <rect x="16" y="40" width="64" height="34" rx="2" />
            </g>
          </motion.svg>
        )}
      </AnimatePresence>
    </div>
  );
}

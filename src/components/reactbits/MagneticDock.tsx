"use client";

import { ReactNode, useRef } from "react";
import {
  motion,
  MotionValue,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

export interface DockItem {
  id: string;
  label: string;
  icon: ReactNode;
  active?: boolean;
  badge?: string;
  onClick: () => void;
}

function DockIcon({
  item,
  mouseX,
}: {
  item: DockItem;
  mouseX: MotionValue<number>;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(distance, [-120, 0, 120], [44, 62, 44]);
  const width = useSpring(widthSync, { mass: 0.12, stiffness: 210, damping: 16 });

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={item.onClick}
      style={{ width, height: width }}
      className={`group relative rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
        item.active
          ? "bg-[var(--accent)]/20 border-[var(--accent)]/70 text-[var(--accent)]"
          : "bg-[#171422]/90 border-white/10 text-zinc-300 hover:border-white/25 hover:text-white"
      }`}
    >
      {item.icon}

      {item.badge && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--accent)] text-[#081216] text-[10px] font-black flex items-center justify-center">
          {item.badge}
        </span>
      )}

      {/* Active dot below icon */}
      {item.active && (
        <span className="absolute -bottom-2 w-1 h-1 rounded-full bg-[var(--accent)]" />
      )}

      {/* Floating Tooltip */}
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#171422] border border-white/12 text-[11px] font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-xl">
        {item.label}
      </span>
    </motion.button>
  );
}

export function MagneticDock({ items }: { items: DockItem[] }) {
  const mouseX = useMotionValue(Infinity);

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
      <motion.div
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="h-16 px-3 pb-2.5 pt-2.5 rounded-2xl bg-[#110f1a]/82 backdrop-blur-xl border border-white/[0.11] shadow-[0_20px_50px_rgba(0,0,0,0.65)] flex items-end gap-2.5"
      >
        {items.map((item) => (
          <DockIcon key={item.id} item={item} mouseX={mouseX} />
        ))}
      </motion.div>
    </div>
  );
}

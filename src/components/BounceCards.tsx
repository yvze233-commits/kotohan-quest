"use client";

import React, { useEffect, useRef } from "react";

export type BounceCardItem = {
  src?: string;
  alt?: string;
  /** Optional custom content rendered inside the card frame (above or instead of image) */
  content?: React.ReactNode;
  /** Optional fallback background CSS when no image src is provided */
  background?: string;
  /** Quiz highlight state */
  state?: "selected" | "correct" | "wrong";
};

export type BounceCardsProps = {
  items: BounceCardItem[];
  className?: string;
  style?: React.CSSProperties;
  containerWidth?: number;
  containerHeight?: number;
  cardSize?: number;
  spread?: number;
  rotation?: number;
  arc?: number;
  animationDelay?: number;
  animationStagger?: number;
  bounciness?: number;
  enableHover?: boolean;
  pushDistance?: number;
  hoverScale?: number;
  borderWidth?: number;
  borderColor?: string;
  radius?: number;
  shadow?: boolean;
  transformStyles?: string[];
  /** Currently selected card index (highlighted & raised when idle) */
  selectedIndex?: number;
  onCardClick?: (index: number) => void;
  onCardHover?: (index: number) => void;
};

type Slot = { x: number; y: number; rotate: number };

type Body = {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  vx: number;
  vy: number;
  vr: number;
  vs: number;
  born: number;
};

const ROOT = "relative touch-pan-y select-none [-webkit-tap-highlight-color:transparent]";
const CARD =
  "absolute top-1/2 left-1/2 aspect-square w-[var(--bounce-cards-size)] overflow-hidden rounded-[var(--bounce-cards-radius)] border-[length:var(--bounce-cards-border)] border-solid border-[color:var(--bounce-cards-border-color)] bg-white [box-shadow:var(--bounce-cards-shadow)] [transform:translate(-50%,-50%)_scale(0)] transition-[box-shadow,border-color] duration-300 will-change-transform data-[active]:[box-shadow:var(--bounce-cards-shadow-active)] data-[selected]:border-[color:var(--color-brand)] data-[state=selected]:border-[color:var(--color-brand)] data-[state=correct]:border-[color:var(--color-ok)] data-[state=wrong]:border-[color:var(--color-bad)]";
const CLICKABLE =
  "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[color:var(--color-brand)]";
const IMG = "pointer-events-none block h-full w-full object-cover select-none";

const PATTERN = [1, 0.5, -0.3, -1, 0.2, 0.75, -0.6, 0.35, -0.85, 0.1];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const parseTransform = (value: string | undefined): Slot | null => {
  if (typeof value !== "string") return null;
  const rotate = value.match(/rotate\(\s*(-?[\d.]+)deg\s*\)/);
  const translate = value.match(/translate\(\s*(-?[\d.]+)px(?:\s*,\s*(-?[\d.]+)px)?\s*\)/);
  return {
    x: translate ? Number(translate[1]) : 0,
    y: translate && translate[2] ? Number(translate[2]) : 0,
    rotate: rotate ? Number(rotate[1]) : 0,
  };
};

/**
 * Based on React Bits BounceCards (https://reactbits.dev/c/components/bounce-cards).
 * Preserves the exact spring-physics fan entrance, sibling push-aside, and click bounce,
 * while supporting rich interactive card overlays and selected-card state.
 */
export default function BounceCards({
  items,
  className = "",
  style,
  containerWidth = 540,
  containerHeight = 250,
  cardSize = 186,
  spread = 86,
  rotation = 10,
  arc = 14,
  animationDelay = 0.08,
  animationStagger = 0.06,
  bounciness = 0.62,
  enableHover = true,
  pushDistance = 72,
  hoverScale = 1.09,
  borderWidth = 5,
  borderColor = "#ffffff",
  radius = 24,
  shadow = true,
  transformStyles,
  selectedIndex = -1,
  onCardClick,
  onCardHover,
}: BounceCardsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wakeRef = useRef<(() => void) | null>(null);
  const count = items.length;
  const middle = (count - 1) / 2;
  const reach = Math.max(1, middle);
  const slots = items.map((_, i): Slot => {
    const custom = transformStyles ? parseTransform(transformStyles[i]) : null;
    if (custom) return custom;
    const offset = i - middle;
    return {
      x: offset * spread,
      y: arc * (offset / reach) ** 2,
      rotate: rotation * PATTERN[i % PATTERN.length],
    };
  });

  const settings = {
    slots,
    cardSize: Math.max(10, cardSize),
    delay: Math.max(0, animationDelay),
    stagger: Math.max(0, animationStagger),
    bounciness: clamp(bounciness, 0, 1),
    enableHover,
    pushDistance,
    hoverScale: clamp(hoverScale, 0.5, 2),
    selectedIndex,
    clickable: typeof onCardClick === "function",
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const clickRef = useRef(onCardClick);
  clickRef.current = onCardClick;
  const hoverRef = useRef(onCardHover);
  hoverRef.current = onCardHover;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const bodies: Body[] = [];
    const state = { hovered: -1, time: 0, layer: -2 };
    let raf = 0;
    let last = performance.now();
    let alive = true;

    const body = (i: number): Body => {
      if (!bodies[i]) {
        const slot = settingsRef.current.slots[i] ?? { x: 0, y: 0, rotate: 0 };
        bodies[i] = {
          x: slot.x,
          y: slot.y,
          rotate: slot.rotate,
          scale: reduce ? 1 : 0,
          vx: 0,
          vy: 0,
          vr: 0,
          vs: 0,
          born: state.time,
        };
      }
      return bodies[i];
    };

    const step = (
      value: number,
      velocity: number,
      target: number,
      stiffness: number,
      damping: number,
      dt: number
    ): [number, number] => {
      const next = velocity + ((target - value) * stiffness - velocity * damping) * dt;
      return [value + next * dt, next];
    };

    const frame = (now: number) => {
      raf = 0;
      if (!alive) return;
      const s = settingsRef.current;
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000));
      last = now;
      state.time += dt;

      const active = s.enableHover && state.hovered >= 0 ? state.hovered : s.selectedIndex;
      const isHovered = s.enableHover && state.hovered >= 0;
      const popStiffness = 170;
      const popDamping = 2 * (1 - 0.85 * s.bounciness) * Math.sqrt(popStiffness);
      const moveStiffness = 210;
      const moveDamping = 2 * (reduce ? 1 : 0.72) * Math.sqrt(moveStiffness);
      const substeps = Math.ceil(dt / (1 / 240));
      const h = dt / substeps;
      let moving = 0;

      for (let i = 0; i < s.slots.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const card = body(i);
        const slot = s.slots[i];
        const appeared = reduce || state.time - card.born >= s.delay + i * s.stagger;
        let targetX = slot.x;
        let targetY = slot.y;
        let targetRotate = slot.rotate;
        let targetScale = appeared ? 1 : 0;

        if (active >= 0 && appeared) {
          if (i === active) {
            targetY = slot.y - s.cardSize * (isHovered ? 0.07 : 0.05);
            targetRotate = 0;
            targetScale = isHovered ? s.hoverScale : Math.min(s.hoverScale, 1.05);
          } else {
            const push = isHovered ? s.pushDistance : s.pushDistance * 0.55;
            targetX = slot.x + Math.sign(i - active) * push;
          }
        }

        for (let k = 0; k < substeps; k++) {
          [card.x, card.vx] = step(card.x, card.vx, targetX, moveStiffness, moveDamping, h);
          [card.y, card.vy] = step(card.y, card.vy, targetY, moveStiffness, moveDamping, h);
          [card.rotate, card.vr] = step(card.rotate, card.vr, targetRotate, moveStiffness, moveDamping, h);
          if (reduce) {
            card.scale = targetScale;
            card.vs = 0;
          } else {
            [card.scale, card.vs] = step(card.scale, card.vs, targetScale, popStiffness, popDamping, h);
          }
        }
        moving +=
          Math.abs(card.vx) +
          Math.abs(card.vy) +
          Math.abs(card.vr) +
          Math.abs(card.vs) * 100 +
          Math.abs(targetX - card.x) +
          Math.abs(targetY - card.y) +
          Math.abs(targetRotate - card.rotate) +
          Math.abs(targetScale - card.scale) * 100 +
          (appeared ? 0 : 1);
        el.style.transform = `translate(-50%, -50%) translate3d(${card.x.toFixed(2)}px, ${card.y.toFixed(2)}px, 0) rotate(${card.rotate.toFixed(3)}deg) scale(${Math.max(0, card.scale).toFixed(4)})`;
      }

      if (state.layer !== active) {
        state.layer = active;
        cardRefs.current.forEach((el, i) => {
          if (!el) return;
          el.style.zIndex = i === active ? String(s.slots.length + 2) : String(i + 1);
          el.toggleAttribute("data-active", i === active);
        });
      }

      if (moving > 0.02) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const pick = (event: MouseEvent): number => {
      const s = settingsRef.current;
      const rect = root.getBoundingClientRect();
      const px = event.clientX - rect.left - rect.width / 2;
      const py = event.clientY - rect.top - rect.height / 2;
      let best = -1;
      let distance = Infinity;
      s.slots.forEach((slot, i) => {
        const curX = bodies[i]?.x ?? slot.x;
        const gap = Math.abs(px - curX);
        if (gap < distance) {
          distance = gap;
          best = i;
        }
      });
      if (best < 0) return -1;
      const slot = s.slots[best];
      const half = s.cardSize / 2;
      if (Math.abs(py - slot.y) > half + 18 || distance > half + 18) return -1;
      if (state.hovered >= 0 && state.hovered !== best) {
        const curX = bodies[state.hovered]?.x ?? s.slots[state.hovered]?.x ?? 0;
        if (Math.abs(px - curX) - distance < 8) return state.hovered;
      }
      return best;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const next = pick(event);
      if (next !== state.hovered) {
        state.hovered = next;
        hoverRef.current?.(next);
        wake();
      }
    };
    const onLeave = () => {
      if (state.hovered !== -1) {
        state.hovered = -1;
        hoverRef.current?.(-1);
        wake();
      }
    };
    const onClick = (event: MouseEvent) => {
      const index = pick(event);
      if (index < 0) return;
      const card = bodies[index];
      if (card && !reduce) card.vs -= 2.4;
      wake();
      clickRef.current?.(index);
    };
    const onFocus = (event: FocusEvent) => {
      const index = cardRefs.current.indexOf(event.target as HTMLDivElement);
      if (index >= 0) {
        state.hovered = index;
        wake();
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const index = cardRefs.current.indexOf(event.target as HTMLDivElement);
      if (index < 0 || !settingsRef.current.clickable) return;
      event.preventDefault();
      if (bodies[index] && !reduce) bodies[index].vs -= 2.4;
      wake();
      clickRef.current?.(index);
    };

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("click", onClick);
    root.addEventListener("focusin", onFocus);
    root.addEventListener("focusout", onLeave);
    root.addEventListener("keydown", onKey);
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("click", onClick);
      root.removeEventListener("focusin", onFocus);
      root.removeEventListener("focusout", onLeave);
      root.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    wakeRef.current?.();
  });

  return (
    <div
      ref={rootRef}
      className={`${ROOT}${className ? ` ${className}` : ""}`}
      style={
        {
          width: containerWidth,
          height: containerHeight,
          "--bounce-cards-size": `${settings.cardSize}px`,
          "--bounce-cards-border": `${Math.max(0, borderWidth)}px`,
          "--bounce-cards-border-color": borderColor,
          "--bounce-cards-radius": `${Math.max(0, radius)}px`,
          "--bounce-cards-shadow": shadow
            ? "0 2px 6px rgba(15, 27, 61, 0.10), 0 12px 26px -6px rgba(15, 27, 61, 0.24)"
            : "none",
          "--bounce-cards-shadow-active": shadow
            ? "0 4px 10px rgba(33, 96, 232, 0.16), 0 22px 42px -8px rgba(15, 27, 61, 0.34)"
            : "none",
          ...style,
        } as React.CSSProperties
      }
    >
      {items.map((card, i) => (
        <div
          key={i}
          ref={(el) => {
            cardRefs.current[i] = el;
          }}
          data-selected={i === selectedIndex && !card.state ? "" : undefined}
          data-state={card.state}
          className={settings.clickable ? `${CARD} ${CLICKABLE}` : CARD}
          style={{ zIndex: i + 1, background: card.background }}
          {...(settings.clickable ? { role: "button", tabIndex: 0, "aria-label": card.alt || `Card ${i + 1}` } : null)}
        >
          {card.src && <img className={IMG} src={card.src} alt={card.alt ?? ""} draggable={false} />}
          {card.content}
        </div>
      ))}
    </div>
  );
}

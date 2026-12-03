"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
}

export function SplitText({ text, className = "", delay = 0 }: SplitTextProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const chars = el.querySelectorAll(".rb-split-char");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        chars,
        { y: 28, opacity: 0, filter: "blur(6px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.65,
          delay,
          stagger: 0.025,
          ease: "power3.out",
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [text, delay]);

  return (
    <span ref={containerRef} className={`inline-block ${className}`}>
      {Array.from(text).map((char, idx) => (
        <span
          key={`${idx}-${char}`}
          className="rb-split-char inline-block will-change-transform"
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}

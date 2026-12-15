"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { LobbyUiTheme } from "@/store/useStory";

export interface SceneWipePayload {
  key: number;
  jpTitle: string;
  zhLabel: string;
  accent: string;
  uiTheme?: LobbyUiTheme;
}

const EQ_BARS = [0.45, 0.9, 0.62, 1, 0.5, 0.85, 0.38, 0.95, 0.7, 0.55, 0.88, 0.42];

/**
 * 双主题全屏 GSAP 场景转场动画：
 * - P5 模式：双层高对比漫画斜切斩带高速掠过全屏
 * - 未来电音模式（Vocal Stage）：葱绿电音青 #39C5BB + 全息品红 #FF3B9A 棱镜音谱幕布横扫切场
 */
export function SceneSlashWipe({ payload }: { payload: SceneWipePayload | null }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const bandARef = useRef<HTMLDivElement>(null);
  const bandBRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);

  const isVocal = payload?.uiTheme === "vocal";

  useEffect(() => {
    if (!payload || !wrapRef.current || !bandARef.current || !bandBRef.current || !titleRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.set(wrapRef.current, { autoAlpha: 1 })
        .fromTo(
          bandARef.current,
          { xPercent: -125 },
          { xPercent: 125, duration: 0.56, ease: "power3.inOut" },
          0
        )
        .fromTo(
          bandBRef.current,
          { xPercent: -135 },
          { xPercent: 130, duration: 0.62, ease: "power3.inOut" },
          0.05
        )
        .fromTo(
          titleRef.current,
          { xPercent: -24, opacity: 0, scale: 0.9, skewX: isVocal ? -4 : -14 },
          { xPercent: 0, opacity: 1, scale: 1.03, skewX: isVocal ? 0 : -8, duration: 0.22, ease: "back.out(1.6)" },
          0.1
        )
        .to(
          titleRef.current,
          { xPercent: 26, opacity: 0, scale: 0.96, duration: 0.22, ease: "power2.in" },
          0.35
        )
        .set(wrapRef.current, { autoAlpha: 0 });
    }, wrapRef);

    return () => ctx.revert();
  }, [payload, isVocal]);

  if (!payload) return null;

  if (isVocal) {
    return (
      <div
        ref={wrapRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[70] overflow-hidden opacity-0"
      >
        {/* 棱镜电音青主幕 */}
        <div
          ref={bandARef}
          style={{ background: "linear-gradient(115deg, #39c5bb 0%, #7ef9ff 52%, #ff3b9a 100%)" }}
          className="absolute -inset-y-24 -left-1/4 w-[150%] -skew-x-[18deg] shadow-[0_0_50px_rgba(57,197,187,0.65)]"
        />
        {/* 赛博黑曜石音轨网格幕 */}
        <div
          ref={bandBRef}
          className="vocal-grid-bg absolute -inset-y-24 -left-1/4 w-[138%] -skew-x-[18deg] border-x-[4px] border-[#39c5bb] bg-[#06141b]/95"
        />
        {/* 全息舞台同步标题 + 跳动频谱 */}
        <div className="absolute inset-0 flex items-center justify-center px-6">
          <div ref={titleRef} className="text-center">
            <div className="mb-2 flex items-end justify-center gap-1">
              {EQ_BARS.map((h, idx) => (
                <span
                  key={idx}
                  style={{
                    height: `${Math.round(h * 22)}px`,
                    backgroundColor: idx % 3 === 0 ? "#ff3b9a" : "#39c5bb",
                  }}
                  className="w-1.5 rounded-full shadow-[0_0_10px_rgba(57,197,187,0.8)]"
                />
              ))}
            </div>
            <div className="vocal-chamfer-sm inline-block border border-[#39c5bb] bg-[#06141b]/95 px-4 py-1 font-mono text-xs font-bold tracking-[0.32em] text-[#5cece6] shadow-[0_0_24px_rgba(57,197,187,0.45)]">
              STAGE SYNC // {payload.zhLabel}
            </div>
            <div
              className="jp mt-2 text-3xl font-black tracking-wide text-white [text-shadow:0_0_24px_rgba(57,197,187,0.75)] sm:text-5xl"
              lang="ja"
            >
              {payload.jpTitle}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden opacity-0"
    >
      {/* 主色高速斜切斩带 */}
      <div
        ref={bandARef}
        style={{ backgroundColor: payload.accent }}
        className="p5-halftone-dark absolute -inset-y-24 -left-1/4 w-[150%] -skew-x-[22deg] shadow-[0_0_40px_rgba(0,0,0,0.6)]"
      />
      {/* 墨黑高对比双色拖尾斩带 */}
      <div
        ref={bandBRef}
        className="p5-stripes absolute -inset-y-24 -left-1/4 w-[138%] -skew-x-[22deg] border-x-[6px] border-white bg-[#060d1f]/95"
      />
      {/* 巨型动漫地标闪现标题 */}
      <div className="absolute inset-0 flex items-center justify-center px-6">
        <div ref={titleRef} className="text-center">
          <div className="inline-block border-2 border-white bg-[#060d1f] px-4 py-1 text-xs font-black tracking-[0.35em] text-[#ffe135] shadow-[4px_4px_0_#ff2e5b]">
            STAGE CHANGE // {payload.zhLabel}
          </div>
          <div
            className="jp mt-2 text-3xl font-black tracking-tight text-white [text-shadow:5px_5px_0_#060d1f] sm:text-5xl"
            lang="ja"
          >
            {payload.jpTitle}
          </div>
        </div>
      </div>
    </div>
  );
}

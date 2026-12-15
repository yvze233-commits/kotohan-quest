"use client";

const BOTTOM_SPECTRUM = [
  24, 52, 34, 78, 42, 92, 56, 36, 84, 62, 28, 70, 96, 48, 66, 32, 80, 50, 38, 88, 60, 40, 74, 30,
];

const PRISM_NOTES = [
  { left: "8%", top: "24%", shape: "△", color: "#39c5bb", delay: "0s", size: "text-base" },
  { left: "26%", top: "17%", shape: "◇", color: "#ff3b9a", delay: "1.1s", size: "text-sm" },
  { left: "48%", top: "28%", shape: "+", color: "#7ef9ff", delay: "0.5s", size: "text-lg" },
  { left: "16%", top: "68%", shape: "♪", color: "#5cece6", delay: "1.8s", size: "text-base" },
  { left: "54%", top: "64%", shape: "◇", color: "#39c5bb", delay: "2.3s", size: "text-sm" },
  { left: "62%", top: "20%", shape: "△", color: "#ff3b9a", delay: "0.9s", size: "text-xs" },
];

/**
 * 未来电音（Future-Pop Vocal-Synth）全息演唱会舞台氛围层：
 * 100% 纯原创几何视觉元素（赛博格网、旋转全息音环、悬浮音符几何粒、底部 128 BPM 动态频谱），
 * 不包含任何第三方角色形象或商标元素，仅服务于原创看板娘汐与菲比的舞台演出。
 */
export function VocalStageOverlay() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {/* 柔和全息葱青 + 品红聚光灯晕 */}
      <div
        className="absolute -left-24 top-0 h-[62%] w-[52%] opacity-40"
        style={{
          background: "radial-gradient(circle at 30% 25%, rgba(57,197,187,0.45) 0%, transparent 68%)",
        }}
      />
      <div
        className="absolute -right-16 bottom-0 h-[55%] w-[48%] opacity-35"
        style={{
          background: "radial-gradient(circle at 75% 75%, rgba(255,59,154,0.38) 0%, transparent 70%)",
        }}
      />

      {/* 极淡赛博电子扫描线 */}
      <div className="vocal-scanlines absolute inset-0 opacity-65" />

      {/* 旋转全息合成器音高环（背景装饰） */}
      <svg
        viewBox="0 0 420 420"
        className="animate-vocal-ring absolute right-[10%] top-[14%] hidden h-[440px] w-[440px] opacity-[0.22] lg:block"
      >
        <circle cx="210" cy="210" r="196" fill="none" stroke="#39c5bb" strokeWidth="1" strokeDasharray="10 8" />
        <circle cx="210" cy="210" r="168" fill="none" stroke="#7ef9ff" strokeWidth="1.5" strokeDasharray="46 18 8 14" />
        <circle cx="210" cy="210" r="134" fill="none" stroke="#ff3b9a" strokeWidth="1" strokeDasharray="4 12" />
        <polygon points="210,16 218,30 202,30" fill="#39c5bb" />
        <polygon points="210,404 218,390 202,390" fill="#ff3b9a" />
      </svg>

      {/* 悬浮棱镜几何节奏粒 */}
      {PRISM_NOTES.map((n, i) => (
        <span
          key={i}
          style={{ left: n.left, top: n.top, color: n.color, animationDelay: n.delay }}
          className={`animate-vocal-note absolute font-mono font-black drop-shadow-[0_0_10px_currentColor] ${n.size}`}
        >
          {n.shape}
        </span>
      ))}

      {/* 底部半透明现场电音频谱条 */}
      <div className="absolute inset-x-0 bottom-0 flex h-16 items-end justify-between gap-1 px-6 opacity-35">
        {BOTTOM_SPECTRUM.map((h, idx) => (
          <div
            key={idx}
            style={{
              height: `${Math.round((h / 100) * 48)}px`,
              animationDelay: `${(idx * 0.08) % 0.9}s`,
              background:
                idx % 5 === 0
                  ? "linear-gradient(to top, rgba(255,59,154,0.85), rgba(255,140,200,0.2))"
                  : "linear-gradient(to top, rgba(57,197,187,0.9), rgba(126,249,255,0.18))",
            }}
            className="animate-vocal-eq flex-1 rounded-t-sm"
          />
        ))}
      </div>
    </div>
  );
}

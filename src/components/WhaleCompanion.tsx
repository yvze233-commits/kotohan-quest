"use client";

export type WhalePose = "welcome" | "study" | "listen" | "typing" | "read" | "review";

const POSE_SRC: Record<WhalePose, string> = {
  welcome: "/art/chibi-welcome.webp",
  study: "/art/chibi-study.webp",
  listen: "/art/chibi-listen.webp",
  typing: "/art/chibi-typing.webp",
  read: "/art/chibi-read.webp",
  review: "/art/chibi-review.webp",
};

/**
 * Q版鲸鱼娘伴学气泡（适配海街夜色毛玻璃主题）
 */
export function WhaleCompanion({
  pose = "study",
  badge,
  text,
  tone = "default",
  compact = false,
}: {
  pose?: WhalePose;
  badge?: string;
  text: string;
  tone?: "default" | "ok" | "bad" | "sun";
  compact?: boolean;
}) {
  const toneCls =
    tone === "ok"
      ? "border-emerald-400/60 bg-ok/14"
      : tone === "bad"
      ? "border-[#ff2e5b]/60 bg-bad/14"
      : tone === "sun"
      ? "border-[#ffe135]/65 bg-[#ffe135]/12"
      : "border-white/25 bg-[#081228]/90";

  const badgeCls =
    tone === "ok"
      ? "bg-emerald-400 text-[#050a18]"
      : tone === "bad"
      ? "bg-[#ff2e5b] text-white"
      : tone === "sun"
      ? "bg-[#ffe135] text-[#050a18]"
      : "bg-[#00d4ff] text-[#050a18]";

  return (
    <div
      className={`flex items-center gap-3 border-2 ${toneCls} ${
        compact ? "px-3 py-2" : "px-3.5 py-2.5"
      }`}
    >
      <div
        className={`shrink-0 overflow-hidden border-2 border-white bg-white shadow-[2px_2px_0_#050a18] ${
          compact ? "h-10 w-10" : "h-13 w-13"
        }`}
      >
        <img
          src={POSE_SRC[pose]}
          alt="鲸鱼娘"
          className="h-full w-full scale-115 object-cover object-top"
          draggable={false}
        />
      </div>
      <div className="min-w-0 flex-1 text-left">
        {badge && (
          <span className={`mb-0.5 inline-block px-2 py-0.5 font-mono text-[10px] font-black ${badgeCls}`}>
            {badge}
          </span>
        )}
        <p className={`leading-snug text-white/90 ${compact ? "text-xs" : "text-[13px]"}`}>{text}</p>
      </div>
    </div>
  );
}

/** 高亮台词中的目标假名（平/片假名都高亮） */
export function HighlightText({ text, targets }: { text: string; targets: string[] }) {
  const list = targets.filter(Boolean);
  if (list.length === 0) return <>{text}</>;
  const escaped = list.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(${escaped.join("|")})`, "g");
  const parts = text.split(re);
  return (
    <>
      {parts.map((part, i) =>
        list.includes(part) ? (
          <mark key={i} className="rounded bg-sun/25 px-1 font-black text-sun ring-1 ring-sun/40">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

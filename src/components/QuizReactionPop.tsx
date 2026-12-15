"use client";

import { Flame, Sparkles, RefreshCw } from "lucide-react";
import { pickReactionGif, type ReactionMood } from "@/data/reactionGifs";

/**
 * 答题 / 复习 / 剧场测验专属动态 GIF 角色反馈浮窗：
 * - 答对：绿色流光 + 汐/菲比欢呼透明 GIF + 日语夸夸台词
 * - 高连击（3+）：暖金流光 + 狂欢高跳 GIF + 连击火焰徽章
 * - 答错：珊瑚柔光 + 卖萌打气 GIF + 鼓励语，让纠错过程同样轻松有趣
 */
export function QuizReactionPop({
  mood,
  seed,
  combo = 0,
  compact = false,
  className = "",
}: {
  mood: ReactionMood;
  seed: number;
  combo?: number;
  compact?: boolean;
  className?: string;
}) {
  const asset = pickReactionGif(mood, seed);

  const shellCls =
    mood === "combo"
      ? "border-sun/70 bg-gradient-to-br from-[#2a1d06]/92 via-[#191b38]/92 to-[#0e1938]/95 shadow-[0_18px_50px_rgba(255,197,49,0.28)]"
      : mood === "correct"
      ? "border-ok/65 bg-gradient-to-br from-[#07261f]/92 via-[#0d1f3a]/92 to-[#0b1733]/95 shadow-[0_18px_50px_rgba(19,162,107,0.28)]"
      : "border-bad/60 bg-gradient-to-br from-[#2b0f1b]/92 via-[#181633]/92 to-[#0e1733]/95 shadow-[0_18px_50px_rgba(229,72,77,0.26)]";

  const pillCls =
    mood === "combo"
      ? "bg-sun text-ink"
      : mood === "correct"
      ? "bg-ok text-white"
      : "bg-bad/90 text-white";

  const accentText =
    mood === "combo" ? "text-sun" : mood === "correct" ? "text-[#86efac]" : "text-[#fda4af]";

  return (
    <div
      key={`${asset.id}-${seed}`}
      className={`animate-pop pointer-events-none relative flex items-center gap-3 overflow-visible rounded-[24px] border-2 backdrop-blur-2xl ${shellCls} ${
        compact ? "px-3.5 py-2" : "px-4 py-2.5"
      } ${className}`}
    >
      {/* 透明 25fps 角色动作 GIF（微破框设计，更有二次元跃动感） */}
      <div className={`relative shrink-0 ${compact ? "-my-4 h-20 w-20" : "-my-6 h-26 w-26 sm:h-28 sm:w-28"}`}>
        <img
          src={asset.src}
          alt={asset.zh}
          draggable={false}
          className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]"
        />
      </div>

      <div className="min-w-0 pr-1 text-left">
        <div className="flex items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-black shadow-sm ${pillCls}`}>
            {mood === "combo" ? (
              <>
                <Flame className="h-3 w-3 fill-current" /> {combo} 连击狂欢
              </>
            ) : mood === "correct" ? (
              <>
                <Sparkles className="h-3 w-3" /> 回答正确
              </>
            ) : (
              <>
                <RefreshCw className="h-3 w-3" /> 再接再厉
              </>
            )}
          </span>
          <span className="text-[10px] font-bold text-white/55">{asset.char === "shio" ? "汐" : "菲比"}</span>
        </div>
        <div className="jp mt-1 text-sm font-black leading-tight text-white sm:text-base" lang="ja">
          {asset.jp}
        </div>
        <div className={`text-xs font-extrabold ${accentText}`}>{asset.zh}</div>
      </div>
    </div>
  );
}

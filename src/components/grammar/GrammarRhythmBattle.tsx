"use client";

import { useCallback, useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { Check, Flame, RotateCcw, Timer, Volume2, X, Zap } from "lucide-react";
import {
  CONJUGATION_ENTRIES,
  PARTICLE_ATLAS,
} from "@/data/grammarLabData";
import { sfxComplete, sfxCorrect, sfxWrong, speakJapanese, stopJapanese } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import KaraokeSentence from "@/components/KaraokeSentence";

interface BattlePitch {
  id: string;
  kind: "conjugation" | "particle";
  tagZh: string;
  tagEn: string;
  promptMain: string;
  promptSubZh: string;
  promptSubEn: string;
  options: string[];
  answerIdx: number;
  ruleZh: string;
  ruleEn: string;
  speakOnStart: string;
  exampleJp: string;
  exampleKana: string;
  exampleZh: string;
  exampleEn: string;
  isBoomerang?: boolean;
  siblingRuleKey?: string;
}

function buildInitialDeck(): BattlePitch[] {
  const conjPool: BattlePitch[] = [];
  for (const e of CONJUGATION_ENTRIES) {
    for (const f of e.forms) {
      if (f.full.includes("+")) continue;
      const siblings = e.forms
        .map((x) => x.full)
        .filter((x) => x !== f.full && !x.includes("+"));
      const distractors = [...new Set(siblings)].sort(() => Math.random() - 0.5).slice(0, 2);
      const options = [f.full, ...distractors].sort(() => Math.random() - 0.5);
      conjPool.push({
        id: `c-${e.id}-${f.key}`,
        kind: "conjugation",
        tagZh: e.groupTagZh,
        tagEn: e.groupTagEn,
        promptMain: `${e.dict}（${e.zh}）`,
        promptSubZh: `⚡ 接招！立刻变成「${f.labelZh}」`,
        promptSubEn: `⚡ Conjugate to: ${f.labelEn}`,
        options,
        answerIdx: options.indexOf(f.full),
        ruleZh: `${f.ruleZh} · ${e.mnemonicZh}`,
        ruleEn: `${f.ruleEn} · ${e.mnemonicEn}`,
        speakOnStart: e.dict,
        exampleJp: f.exampleJp,
        exampleKana: f.exampleKana,
        exampleZh: f.exampleZh,
        exampleEn: f.exampleEn,
        siblingRuleKey: `${e.group}|${f.key}`,
      });
    }
  }

  const partPool: BattlePitch[] = [];
  const allP = ["は", "が", "に", "で", "を", "へ", "から", "まで", "より", "ね", "よ"];
  for (const card of PARTICLE_ATLAS) {
    for (const pair of card.pairs) {
      if (!pair.jp.includes(pair.highlight)) continue;
      const blanked = pair.jp.replace(pair.highlight, "（　）");
      const distractors = allP
        .filter((x) => x !== pair.highlight)
        .sort(() => Math.random() - 0.5)
        .slice(0, 2);
      const options = [pair.highlight, ...distractors].sort(() => Math.random() - 0.5);
      partPool.push({
        id: `p-${card.id}-${pair.highlight}-${partPool.length}`,
        kind: "particle",
        tagZh: `助词实战 · ${card.particles.join(" vs ")}`,
        tagEn: `Particle · ${card.particles.join(" vs ")}`,
        promptMain: blanked,
        promptSubZh: `句意：「${pair.zh}」`,
        promptSubEn: `Meaning: "${pair.en}"`,
        options,
        answerIdx: options.indexOf(pair.highlight),
        ruleZh: `${pair.noteZh} ${card.trapZh}`,
        ruleEn: `${pair.noteEn} ${card.trapEn}`,
        speakOnStart: pair.jp,
        exampleJp: pair.jp,
        exampleKana: pair.kana,
        exampleZh: pair.zh,
        exampleEn: pair.en,
        siblingRuleKey: card.id,
      });
    }
  }

  const pickedConj = conjPool.sort(() => Math.random() - 0.5).slice(0, 7);
  const pickedPart = partPool.sort(() => Math.random() - 0.5).slice(0, 5);
  return [...pickedConj, ...pickedPart].sort(() => Math.random() - 0.5);
}

const PITCH_SECONDS = 8;

export function GrammarRhythmBattle({
  slow,
  sound,
  isVocal,
}: {
  slow: boolean;
  sound: boolean;
  isVocal: boolean;
}) {
  const { isEn, pick } = useI18n();
  const [deck, setDeck] = useState<BattlePitch[]>(() => buildInitialDeck());
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [timedMode, setTimedMode] = useState(true);
  const [timeLeftMs, setTimeLeftMs] = useState(PITCH_SECONDS * 1000);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [boomerangCount, setBoomerangCount] = useState(0);
  const [done, setDone] = useState(false);

  const cur = deck[idx];
  const isFever = combo >= 3;

  // 卸载/切页签时立刻停止当前语音，防止切 tab 后继续播音或中断报错
  useEffect(() => {
    return () => {
      stopJapanese();
    };
  }, []);

  // 每题主动发声
  useEffect(() => {
    if (!cur || done) return;
    setTimeLeftMs(PITCH_SECONDS * 1000);
    setTimedOut(false);
    const t = window.setTimeout(() => {
      speakJapanese(cur.speakOnStart, slow);
    }, 180);
    return () => window.clearTimeout(t);
  }, [idx, cur, done, slow]);

  const scheduleBoomerang = useCallback(
    (missed: BattlePitch) => {
      setBoomerangCount((b) => b + 1);
      setDeck((prev) => {
        const next = [...prev];
        const insertAt = Math.min(next.length, idx + 3);
        next.splice(insertAt, 0, {
          ...missed,
          id: `${missed.id}-rev-${Date.now()}`,
          isBoomerang: true,
        });
        return next;
      });
    },
    [idx]
  );

  // 限时能量倒计时
  useEffect(() => {
    if (!timedMode || !cur || done || picked !== null || timedOut) return;
    const t0 = performance.now();
    const total = PITCH_SECONDS * 1000;
    const id = window.setInterval(() => {
      const rem = Math.max(0, total - (performance.now() - t0));
      setTimeLeftMs(rem);
      if (rem <= 0) {
        window.clearInterval(id);
        setTimedOut(true);
        setCombo(0);
        sfxWrong(sound);
        speakJapanese(cur.exampleJp, slow);
        scheduleBoomerang(cur);
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [timedMode, cur, done, picked, timedOut, sound, slow, scheduleBoomerang]);

  const handleStrike = useCallback(
    (optIdx: number) => {
      if (!cur || picked !== null || timedOut) return;
      setPicked(optIdx);
      const ok = optIdx === cur.answerIdx;
      speakJapanese(cur.exampleJp, slow);
      if (ok) {
        sfxCorrect(sound);
        setScore((s) => s + (isFever ? 2 : 1));
        setCombo((c) => {
          const nc = c + 1;
          setMaxCombo((m) => Math.max(m, nc));
          return nc;
        });
      } else {
        sfxWrong(sound);
        setCombo(0);
        scheduleBoomerang(cur);
      }
    },
    [cur, picked, timedOut, slow, sound, isFever, scheduleBoomerang]
  );

  const nextPitch = useCallback(() => {
    if (idx + 1 >= deck.length) {
      sfxComplete(sound);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      setDone(true);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
      setTimedOut(false);
    }
  }, [idx, deck.length, sound]);

  // 键盘 1/2/3 快速劈中战技键，Enter/Space 切下一球
  useEffect(() => {
    if (done || !cur) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (picked === null && !timedOut) {
        const k = ["1", "2", "3"].indexOf(e.key);
        if (k >= 0 && k < cur.options.length) {
          e.preventDefault();
          handleStrike(k);
        }
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        nextPitch();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done, cur, picked, timedOut, handleStrike, nextPitch]);

  const restart = () => {
    setDeck(buildInitialDeck());
    setIdx(0);
    setPicked(null);
    setTimedOut(false);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setBoomerangCount(0);
    setDone(false);
  };

  if (done) {
    return (
      <div
        className={`mx-auto mt-6 max-w-2xl border-2 p-8 text-center backdrop-blur-xl ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
            : "p5-shadow-lg border-white bg-[#060d1f]/96"
        }`}
      >
        <div className="flex justify-center gap-4">
          <img src="/art/reactions/shio-combo.gif" alt="Shio" className="h-24 w-24 object-contain" />
          <img src="/art/reactions/phoebe-combo.gif" alt="Phoebe" className="h-24 w-24 object-contain" />
        </div>
        <h2 className="mt-3 text-3xl font-black text-[#ffe135]">
          {pick(`⚡ 语法节奏战通关！总分 ${score} PT`, `⚡ RHYTHM BATTLE CLEAR! ${score} PT`)}
        </h2>
        <p className="mt-2 text-sm text-white/80">
          {pick(
            `最高连击 ${maxCombo} COMBO · 错题回马枪复考并攻克 ${boomerangCount} 次`,
            `Max Combo: ${maxCombo} · Boomerang Rematches Conquered: ${boomerangCount}`
          )}
        </p>
        <button
          type="button"
          onClick={restart}
          className="mt-6 inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#050a18] bg-[#ffe135] px-6 py-2.5 text-sm font-black text-[#050a18] shadow-[4px_4px_0_#ff2e5b]"
        >
          <RotateCcw className="h-4 w-4" /> {pick("再来一局变形 & 助词混战", "Play Another Mixed Battle")}
        </button>
      </div>
    );
  }

  if (!cur) return null;
  const resolved = picked !== null || timedOut;
  const isCorrect = picked === cur.answerIdx;
  const timerPct = Math.round((timeLeftMs / (PITCH_SECONDS * 1000)) * 100);

  return (
    <div
      key={`battle-${idx}`}
      className={`relative mx-auto mt-0 max-w-3xl overflow-hidden border-2 p-3 backdrop-blur-xl transition-all sm:mt-5 sm:p-6 ${
        resolved && !isCorrect ? "animate-hit-shake" : "animate-pop"
      } ${
        isFever
          ? "border-[#ffe135] bg-[#161233]/96 shadow-[0_0_32px_rgba(255,225,53,0.35)]"
          : isVocal
          ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
          : "p5-shadow-lg border-white bg-[#060d1f]/96"
      }`}
    >
      {resolved && isCorrect && (
        <div
          aria-hidden
          className="animate-slash-beam pointer-events-none absolute inset-y-0 left-0 z-20 w-44 bg-gradient-to-r from-transparent via-[#ffe135]/75 to-transparent"
        />
      )}
      {/* 顶部对战 HUD */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-white/15 pb-2 sm:gap-2 sm:pb-3">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="bg-[#ff2e5b] px-2 py-0.5 font-mono text-[11px] font-black text-white sm:px-2.5 sm:text-xs">
            PITCH {idx + 1} / {deck.length}
          </span>
          {cur.isBoomerang && (
            <span className="bg-[#ffe135] px-1.5 py-0.5 text-[10px] font-black text-[#050a18] sm:px-2 sm:text-[11px]">
              🪃 {pick("回马枪", "REMATCH!")}
            </span>
          )}
          {isFever && (
            <span className="animate-pulse bg-gradient-to-r from-[#ff2e5b] to-[#ffe135] px-2 py-0.5 font-mono text-[10px] font-black text-[#050a18] sm:px-2.5 sm:text-xs">
              🔥 FEVER ×2
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-black sm:gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              setTimedMode((v) => {
                const next = !v;
                if (!next && picked === null && timedOut) {
                  setTimedOut(false);
                }
                return next;
              });
            }}
            className={`inline-flex cursor-pointer items-center gap-1 border px-2 py-0.5 text-[10px] font-black sm:px-2.5 sm:py-1 sm:text-[11px] ${
              timedMode
                ? "border-[#00d4ff] bg-[#00d4ff]/20 text-[#7dd3fc]"
                : "border-white/25 bg-white/8 text-white/65"
            }`}
          >
            <Timer className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            {timedMode ? pick("8秒限时战", "8s Timed") : pick("轻松无计时", "Relaxed")}
          </button>
          <span className="inline-flex items-center gap-0.5 text-[#ffe135]">
            <Flame className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> {combo}
          </span>
          <span className="font-mono text-[#7ef9ff]">{score} PT</span>
        </div>
      </div>

      {/* 限时能量条 */}
      {timedMode && (
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10 sm:mt-3 sm:h-2">
          <div
            className={`h-full rounded-full transition-all duration-75 ${
              timerPct < 30 ? "bg-[#ff2e5b]" : isFever ? "bg-[#ffe135]" : "bg-[#00d4ff]"
            }`}
            style={{ width: `${resolved ? (isCorrect ? 100 : 0) : timerPct}%` }}
          />
        </div>
      )}

      {/* 系统主动发球主舞台（点击可直接复听题干原声） */}
      <button
        type="button"
        onClick={() => speakJapanese(cur.speakOnStart, slow)}
        className="mt-2.5 block w-full cursor-pointer border-2 border-white/20 bg-white/[0.05] px-3 py-3 text-center transition-colors hover:border-[#00d4ff]/60 sm:mt-4 sm:p-5"
      >
        <div className="flex items-center justify-center gap-2">
          <span className="inline-block bg-[#00d4ff]/20 px-2 py-0.5 text-[10px] font-black text-[#7dd3fc] sm:px-2.5 sm:text-[11px]">
            {isEn ? cur.tagEn : cur.tagZh}
          </span>
          <span className="inline-flex items-center gap-1 bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-[#7dd3fc]">
            <Volume2 className="h-3 w-3" /> {pick("听题", "Audio")}
          </span>
        </div>
        <div className="jp mt-1.5 text-lg font-black leading-snug text-white sm:mt-2.5 sm:text-3xl" lang="ja">
          {cur.promptMain}
        </div>
        <div className="mt-1 text-xs font-black text-[#ffe135] sm:mt-2 sm:text-sm">
          {isEn ? cur.promptSubEn : cur.promptSubZh}
        </div>
      </button>

      {/* 3 个高冲击力 P5/电音战技键（答题前点击直接判题并发声，答完后再点也能逐项试听原声！） */}
      <div className="mt-2.5 grid grid-cols-1 gap-2 sm:mt-4 sm:grid-cols-3 sm:gap-3">
        {cur.options.map((opt, oi) => {
          const isPicked = picked === oi;
          const isAns = oi === cur.answerIdx;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => {
                if (!resolved) {
                  handleStrike(oi);
                } else {
                  speakJapanese(cur.kind === "conjugation" ? opt : cur.exampleJp, slow);
                }
              }}
              className={`group flex cursor-pointer items-center justify-between gap-2 border-2 px-3 py-2.5 text-left transition-all sm:px-4 sm:py-4 ${
                !resolved
                  ? "border-white/30 bg-[#081228] text-white shadow-[3px_3px_0_#050a18] hover:-translate-y-1 hover:border-[#ffe135] hover:bg-[#132248]"
                  : isAns
                  ? "border-ok bg-ok/25 text-[#86efac]"
                  : isPicked
                  ? "border-bad bg-bad/25 text-[#fda4af]"
                  : "border-white/15 bg-white/[0.04] text-white/55"
              }`}
            >
              <span className="flex items-center gap-2 sm:gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center bg-white/15 font-mono text-xs font-black">
                  {oi + 1}
                </span>
                <span className="jp text-base font-black sm:text-xl" lang="ja">
                  {opt}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                {resolved && isAns && <Check className="h-4 w-4 text-[#86efac] sm:h-5 sm:w-5" />}
                {resolved && isPicked && !isAns && <X className="h-4 w-4 text-[#fda4af] sm:h-5 sm:w-5" />}
                <Volume2 className="h-3.5 w-3.5 opacity-60" />
              </span>
            </button>
          );
        })}
      </div>

      {/* 命中暴击 / 错题口诀拦截 + 逐词高亮原声复盘（手机端紧凑单屏完整展示，零裁切） */}
      {resolved && (
        <div
          className={`animate-pop mt-2.5 border-2 p-2.5 sm:mt-4 sm:p-4 ${
            isCorrect
              ? "border-ok/60 bg-ok/12"
              : "border-[#ff2e5b]/70 bg-[#ff2e5b]/14"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className={`text-xs font-black leading-snug sm:text-sm ${isCorrect ? "text-[#86efac]" : "text-[#fda4af]"}`}>
              {isCorrect
                ? isFever
                  ? pick("🔥 FEVER! 双倍暴击！", "🔥 FEVER! 2× Points!")
                  : pick("✅ 漂亮接招！", "✅ Clean Strike!")
                : timedOut
                ? pick("⏰ 超时啦！2 题后回马枪复考", "⏰ Time's up! Rematch in 2 pitches")
                : pick("💥 差一点！2 题后回马枪复考", "💥 Almost! Rematch in 2 pitches")}
            </span>
            <button
              type="button"
              onClick={nextPitch}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 border-2 border-[#050a18] bg-[#ffe135] px-3 py-1 text-xs font-black text-[#050a18] sm:px-4 sm:py-1.5"
            >
              <Zap className="h-3.5 w-3.5" /> {pick("下一球 →", "Next →")}
            </button>
          </div>

          <div className="mt-1.5 text-[11px] font-bold leading-snug text-[#fef08a] sm:mt-2 sm:text-xs">
            💡 {isEn ? cur.ruleEn : cur.ruleZh}
          </div>

          <div
            onClick={() => speakJapanese(cur.exampleJp, slow)}
            className="mt-2 flex cursor-pointer items-start justify-between gap-2 border border-white/20 bg-[#060d1f]/80 p-2 hover:border-[#00d4ff] sm:mt-2.5 sm:p-3"
          >
            <div className="min-w-0 flex-1">
              <div className="jp text-xs font-black text-white sm:text-base" lang="ja">
                <KaraokeSentence text={cur.exampleJp} altMatchText={cur.exampleKana} role="narrator" />
              </div>
              <div className="mt-0.5 text-[11px] text-white/75 sm:text-xs">
                {isEn ? cur.exampleEn : cur.exampleZh}
              </div>
            </div>
            <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7dd3fc]" />
          </div>
        </div>
      )}
    </div>
  );
}

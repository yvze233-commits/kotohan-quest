"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, MessageCircleHeart, Sparkles, ArrowRight, RotateCcw } from "lucide-react";
import { GlossToken, ScenarioChoice, STREET_SCENARIOS } from "@/data/streetScenarios";
import { playCorrect, playTap, playWrong, speakNative } from "@/lib/audio";
import { burstMiniConfetti } from "@/lib/confetti";
import { useQuestStore } from "@/store/useQuestStore";

export function StreetCafeTheatre() {
  const {
    city,
    soundEnabled,
    slowSpeech,
    addXp,
    incrementCombo,
    setMascot,
    unlockStamp,
  } = useQuestStore();

  const scenario = STREET_SCENARIOS.find((s) => s.city === city) || STREET_SCENARIOS[0];
  const lang = scenario.city === "tokyo" ? "ja-JP" : "ko-KR";

  const [stepIdx, setStepIdx] = useState(0);
  const [selectedToken, setSelectedToken] = useState<GlossToken | null>(null);
  const [pickedChoice, setPickedChoice] = useState<ScenarioChoice | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setSelectedToken(null);
    setPickedChoice(null);
    setFinished(false);
  }, [city]);

  const step = scenario.steps[stepIdx];

  const handleTokenClick = (tok: GlossToken) => {
    playTap(soundEnabled);
    setSelectedToken(tok);
    speakNative(tok.text, lang, slowSpeech, soundEnabled);
  };

  const handlePickChoice = (choice: ScenarioChoice) => {
    setPickedChoice(choice);
    speakNative(choice.native, lang, slowSpeech, soundEnabled);

    if (choice.isBest) {
      playCorrect(stepIdx + 2, soundEnabled);
      burstMiniConfetti(city, 0.5, 0.6);
      addXp(30, `scene:${choice.native}`);
      incrementCombo();
      setMascot("happy", choice.explanation);
    } else {
      playWrong(soundEnabled);
      setMascot("oops", choice.explanation);
    }
  };

  const handleAdvance = () => {
    playTap(soundEnabled);
    if (stepIdx + 1 < scenario.steps.length) {
      setStepIdx(stepIdx + 1);
      setPickedChoice(null);
      setSelectedToken(null);
    } else {
      setFinished(true);
      unlockStamp("stamp-street-traveler");
    }
  };

  return (
    <div className="space-y-5">
      <div className="rb-well overflow-hidden">
        {/* Cinematic Anime Header */}
        <div className="relative h-40 w-full overflow-hidden">
          <img
            src="/art/banner-stage.jpg"
            alt={scenario.title}
            style={{
              filter:
                scenario.city === "seoul"
                  ? "hue-rotate(-14deg) saturate(1.1)"
                  : "saturate(1.05)",
            }}
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#110f1a] via-[#110f1a]/45 to-transparent" />
          <div className="absolute inset-x-6 bottom-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="font-mono-code text-[10px] uppercase tracking-widest text-[var(--accent)]">
                VISUAL NOVEL · SCENE 0{stepIdx + 1} / 0{scenario.steps.length}
              </span>
              <h3 className="font-display text-xl font-bold text-white mt-0.5">
                {scenario.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => speakNative(step.promptNative, lang, slowSpeech, soundEnabled)}
              className="rb-btn-primary px-4 py-2 text-xs"
            >
              <Volume2 className="w-3.5 h-3.5" />
              整句朗读
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <motion.div
              key={`${step.id}-${pickedChoice?.id || "idle"}`}
              initial={{ scale: 0.92, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              className="shrink-0 flex flex-col items-center"
            >
              <div className="w-28 h-28 rounded-2xl overflow-hidden border border-white/15 shadow-xl bg-[#0b0912]">
                <img
                  src={scenario.city === "tokyo" ? "/art/idol-tokyo.jpg" : "/art/idol-seoul.jpg"}
                  alt={step.npcName}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="mt-2 text-xs font-bold text-white">{step.npcName}</div>
              <div className="text-[11px] text-zinc-500">{step.npcRole}</div>
            </motion.div>

            <div className="flex-1 w-full space-y-4">
              <div className="p-5 rounded-2xl bg-[#0b0912] border border-white/[0.08]">
                <div className="font-mono-code text-[10px] text-zinc-500 mb-2">
                  点击任意外语词块查释义 & 发音
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {step.tokens.map((tok, i) => {
                    const active = selectedToken?.text === tok.text;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleTokenClick(tok)}
                        className={`px-3 py-1.5 rounded-xl border transition cursor-pointer ${
                          scenario.city === "tokyo" ? "font-jp" : "font-kr"
                        } text-lg sm:text-xl font-bold ${
                          active
                            ? "bg-[var(--accent)] text-[#09080f] border-transparent"
                            : "bg-white/[0.04] text-white border-white/10 hover:border-white/30"
                        }`}
                      >
                        {tok.text}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 text-sm text-zinc-400">「{step.promptTranslation}」</div>

                <AnimatePresence>
                  {selectedToken && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-3 p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-between gap-2 text-xs text-zinc-200"
                    >
                      <div>
                        <span className="font-bold text-white">{selectedToken.text}</span>
                        <span className="mx-2 font-mono-code text-zinc-400">
                          /{selectedToken.reading}/
                        </span>
                        <span className="text-[var(--accent)]">→ {selectedToken.meaning}</span>
                      </div>
                      <Volume2 className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {!finished ? (
                <div className="space-y-2.5">
                  <div className="font-mono-code text-[11px] text-zinc-400 flex items-center gap-1.5">
                    <MessageCircleHeart className="w-3.5 h-3.5 text-[var(--accent)]" />
                    选择你的回应台词
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {step.choices.map((ch) => {
                      const isPicked = pickedChoice?.id === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => handlePickChoice(ch)}
                          className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                            isPicked
                              ? ch.isBest
                                ? "bg-emerald-500/15 border-emerald-400/50 text-white"
                                : "bg-rose-500/15 border-rose-400/45 text-rose-100"
                              : "bg-[#0b0912] border-white/[0.08] hover:border-white/25 text-white"
                          }`}
                        >
                          <div
                            className={`text-base font-bold ${
                              scenario.city === "tokyo" ? "font-jp" : "font-kr"
                            }`}
                          >
                            {ch.native}
                          </div>
                          <div className="text-xs text-zinc-400 mt-1">
                            {ch.reading} · {ch.meaning}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-500/12 border border-emerald-400/35 flex flex-wrap items-center justify-between gap-3">
                  <div className="font-bold text-sm text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    完美通关「{scenario.title}」
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playTap(soundEnabled);
                      setStepIdx(0);
                      setPickedChoice(null);
                      setSelectedToken(null);
                      setFinished(false);
                    }}
                    className="rb-btn-ghost px-4 py-2 text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    再演一遍
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {pickedChoice && !finished && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
              pickedChoice.isBest
                ? "bg-emerald-500/12 border-emerald-400/40"
                : "bg-amber-500/12 border-amber-400/35"
            }`}
          >
            <div className="space-y-1 max-w-xl">
              <div className="text-sm font-bold text-white">
                {pickedChoice.isBest ? "🎉 店员回应：" : "😂 触发彩蛋："}
                {pickedChoice.npcReaction}
              </div>
              <div className="text-xs text-zinc-300">{pickedChoice.explanation}</div>
            </div>
            {pickedChoice.isBest && (
              <button
                type="button"
                onClick={handleAdvance}
                className="rb-btn-primary px-5 py-2.5 text-xs"
              >
                {stepIdx + 1 < scenario.steps.length ? "下一幕" : "盖章通关"}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

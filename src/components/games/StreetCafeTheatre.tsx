"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, ArrowRight, RotateCcw } from "lucide-react";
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
    <div className="space-y-6">
      <div className="bg-white border border-[var(--rule)] overflow-hidden">
        {/* Sunlit Coastal Café / Ramen Bar Anime CG Header */}
        <div className="relative h-56 sm:h-64 w-full overflow-hidden">
          <img
            src="/art/scene-cafe-seoul.png"
            alt={scenario.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/80 via-[#0f172a]/20 to-transparent" />
          <div className="absolute inset-x-6 bottom-5 flex flex-wrap items-end justify-between gap-3 text-white">
            <div>
              <span className="font-mono-idx text-[10px] uppercase tracking-[0.18em] text-blue-200">
                SCENE 0{stepIdx + 1} / 0{scenario.steps.length} · {step.sceneTag}
              </span>
              <h3 className="font-serif-jp text-2xl font-extrabold mt-0.5">{scenario.title}</h3>
            </div>
            <button
              type="button"
              onClick={() => speakNative(step.promptNative, lang, slowSpeech, soundEnabled)}
              className="px-4 py-2 bg-white text-[#111827] hover:bg-[var(--cobalt)] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              整句朗读
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Whale Girl Companion Portrait */}
            <div className="shrink-0 flex flex-col items-center">
              <div className="w-28 h-28 bg-[#FBFBF9] border border-[var(--rule)] overflow-hidden">
                <img
                  src={
                    scenario.city === "tokyo"
                      ? "/art/whale-girl-tokyo.png"
                      : "/art/whale-girl-seoul.png"
                  }
                  alt={step.npcName}
                  className="w-full h-full object-cover object-top mix-blend-multiply"
                />
              </div>
              <div className="mt-2 text-xs font-bold text-[#111827]">{step.npcName}</div>
              <div className="text-[11px] text-[var(--ink-faint)]">{step.npcRole}</div>
            </div>

            <div className="flex-1 w-full space-y-5">
              <div className="p-5 bg-[#FBFBF9] border border-[var(--rule)]">
                <div className="font-mono-idx text-[10px] text-[var(--ink-faint)] mb-2.5">
                  CLICK ANY WORD TO INSPECT · 点击词块查义与发声
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {step.tokens.map((tok, i) => {
                    const active = selectedToken?.text === tok.text;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleTokenClick(tok)}
                        className={`px-3 py-1.5 border transition cursor-pointer ${
                          scenario.city === "tokyo" ? "font-jp" : "font-kr"
                        } text-lg sm:text-xl font-bold ${
                          active
                            ? "bg-[var(--cobalt)] text-white border-[var(--cobalt)]"
                            : "bg-white text-[#111827] border-[var(--rule-strong)] hover:border-[var(--cobalt)]"
                        }`}
                      >
                        {tok.text}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 text-sm text-[var(--ink-muted)]">「{step.promptTranslation}」</div>

                <AnimatePresence>
                  {selectedToken && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-3 p-3 bg-[var(--cobalt-soft)] flex items-center justify-between gap-2 text-xs text-[#111827]"
                    >
                      <div>
                        <span className="font-bold">{selectedToken.text}</span>
                        <span className="mx-2 font-mono-idx text-[var(--ink-muted)]">
                          /{selectedToken.reading}/
                        </span>
                        <span className="text-[var(--cobalt)] font-semibold">
                          → {selectedToken.meaning}
                        </span>
                      </div>
                      <Volume2 className="w-3.5 h-3.5 shrink-0 text-[var(--cobalt)]" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {!finished ? (
                <div className="space-y-3">
                  <div className="font-mono-idx text-[11px] uppercase tracking-wider text-[var(--ink-faint)]">
                    YOUR RESPONSE · 选择你的回应
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {step.choices.map((ch) => {
                      const isPicked = pickedChoice?.id === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => handlePickChoice(ch)}
                          className={`p-4 border text-left transition cursor-pointer ${
                            isPicked
                              ? ch.isBest
                                ? "bg-[var(--sea-mint-soft)] border-[var(--sea-mint)] text-[#111827]"
                                : "bg-[#FEF1EF] border-[var(--hanko)] text-[#111827]"
                              : "bg-white border-[var(--rule)] hover:border-[var(--cobalt)] text-[#111827]"
                          }`}
                        >
                          <div
                            className={`text-base font-bold ${
                              scenario.city === "tokyo" ? "font-jp" : "font-kr"
                            }`}
                          >
                            {ch.native}
                          </div>
                          <div className="text-xs text-[var(--ink-muted)] mt-1">
                            {ch.reading} · {ch.meaning}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-[var(--sea-mint-soft)] border border-[var(--sea-mint)] flex flex-wrap items-center justify-between gap-3">
                  <div className="font-bold text-sm text-[#111827]">
                    完美通关「{scenario.title}」！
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
                    className="ed-btn-outline px-4 py-2 text-xs bg-white"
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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-5 border flex flex-wrap items-center justify-between gap-4 ${
              pickedChoice.isBest
                ? "bg-[var(--sea-mint-soft)] border-[var(--sea-mint)]"
                : "bg-[#FEF1EF] border-[var(--hanko)]/40"
            }`}
          >
            <div className="space-y-1 max-w-xl">
              <div className="text-sm font-bold text-[#111827]">
                {pickedChoice.isBest ? "店员回应：" : "触发趣味彩蛋："}
                {pickedChoice.npcReaction}
              </div>
              <div className="text-xs text-[var(--ink-muted)]">{pickedChoice.explanation}</div>
            </div>
            {pickedChoice.isBest && (
              <button
                type="button"
                onClick={handleAdvance}
                className="ed-btn-ink px-5 py-2.5 text-xs"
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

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
      setMascot("happy", `地道满分！${choice.explanation}`);
    } else {
      playWrong(soundEnabled);
      setMascot("oops", `哈哈选到彩蛋台词啦！${choice.explanation}`);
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
      {/* Visual Novel Stage with AI-Generated Anime Backdrop */}
      <div className="clay-card overflow-hidden bg-white">
        <div className="relative h-36 sm:h-44 w-full overflow-hidden">
          <img
            src="/art/banner-stage.jpg"
            alt={scenario.title}
            style={{
              filter:
                scenario.city === "seoul"
                  ? "hue-rotate(-14deg) saturate(1.18)"
                  : "saturate(1.08)",
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111c26]/80 via-[#111c26]/25 to-transparent" />
          <div className="absolute inset-x-5 bottom-4 flex flex-wrap items-end justify-between gap-3 text-white">
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#39C5BB]/90 text-white">
                🎬 VISUAL NOVEL · 第 {stepIdx + 1}/{scenario.steps.length} 幕
              </span>
              <h3 className="text-xl font-black mt-1 drop-shadow-xs">{scenario.title}</h3>
            </div>
            <button
              type="button"
              onClick={() => speakNative(step.promptNative, lang, slowSpeech, soundEnabled)}
              className="btn-3d btn-3d-brand px-4 py-2 text-xs gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              整句朗读
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-xs font-bold text-[var(--ink-muted)]">
            💡 点击气泡里的任意外语词块，可以查释义并听单个词发音！
          </p>

        {/* NPC + Dialogue */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <motion.div
            key={`${step.id}-${pickedChoice?.id || "idle"}`}
            initial={{ scale: 0.86, y: 8 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 20 }}
            className="shrink-0 flex flex-col items-center"
          >
            <div className="w-28 h-28 rounded-3xl overflow-hidden border-3 border-[var(--brand)] shadow-[0_6px_18px_rgba(57,197,187,0.3)] bg-white">
              <img
                src={scenario.city === "tokyo" ? "/art/idol-tokyo.jpg" : "/art/idol-seoul.jpg"}
                alt={step.npcName}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="mt-2 text-sm font-black">{step.npcName}</div>
            <div className="text-[11px] font-bold text-[var(--ink-muted)]">{step.npcRole}</div>
          </motion.div>

          <div className="flex-1 w-full space-y-4">
            <div className="p-5 rounded-3xl bg-[var(--bg-canvas)] border-2 border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center gap-2">
                {step.tokens.map((tok, i) => {
                  const active = selectedToken?.text === tok.text;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleTokenClick(tok)}
                      className={`btn-3d px-3.5 py-2 !rounded-2xl ${
                        scenario.city === "tokyo" ? "font-jp" : "font-kr"
                      } text-xl md:text-2xl font-black ${
                        active ? "btn-3d-gold" : "btn-3d-white"
                      }`}
                    >
                      {tok.text}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 text-sm font-bold text-[var(--ink-muted)]">
                「{step.promptTranslation}」
              </div>

              <AnimatePresence>
                {selectedToken && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 p-3 rounded-2xl bg-[var(--gold-soft)] text-amber-950 flex items-center justify-between gap-2 text-xs font-bold"
                  >
                    <div>
                      <span className="font-black text-sm">{selectedToken.text}</span>
                      <span className="mx-2 opacity-70">/{selectedToken.reading}/</span>
                      <span>👉 {selectedToken.meaning}</span>
                    </div>
                    <Volume2 className="w-4 h-4 shrink-0 text-amber-700" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {!finished ? (
              <div className="space-y-2.5">
                <div className="text-xs font-black text-[var(--ink-muted)] flex items-center gap-1.5">
                  <MessageCircleHeart className="w-4 h-4 text-[var(--brand)]" />
                  选择你的回应台词：
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {step.choices.map((ch) => {
                    const isPicked = pickedChoice?.id === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handlePickChoice(ch)}
                        className={`btn-3d p-4 flex-col items-start text-left !rounded-2xl ${
                          isPicked
                            ? ch.isBest
                              ? "btn-3d-mint"
                              : "bg-[#FFE8E5] text-rose-900 shadow-[0_4px_0_#F2B8B0]"
                            : "btn-3d-white"
                        }`}
                      >
                        <div
                          className={`text-lg font-black ${
                            scenario.city === "tokyo" ? "font-jp" : "font-kr"
                          }`}
                        >
                          {ch.native}
                        </div>
                        <div
                          className={`text-xs font-bold mt-1 ${
                            isPicked && ch.isBest ? "text-white/90" : "text-[var(--ink-muted)]"
                          }`}
                        >
                          {ch.reading} · {ch.meaning}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-3xl bg-[var(--mint-soft)] border-2 border-[var(--mint)] flex flex-wrap items-center justify-between gap-3">
                <div className="font-black text-base text-emerald-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                  太棒了！你已经完美通关「{scenario.title}」！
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
                  className="btn-3d btn-3d-white px-4 py-2 text-xs gap-1.5"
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

      {/* Bottom Feedback Drawer */}
      <AnimatePresence>
        {pickedChoice && !finished && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`p-5 rounded-3xl border-2 flex flex-wrap items-center justify-between gap-4 shadow-lg ${
              pickedChoice.isBest
                ? "bg-[var(--mint-soft)] border-[var(--mint)] text-emerald-950"
                : "bg-[var(--gold-soft)] border-[var(--gold)] text-amber-950"
            }`}
          >
            <div className="space-y-1 max-w-xl">
              <div className="text-sm font-black">
                {pickedChoice.isBest ? "🎉 店员超开心：" : "😂 触发搞笑彩蛋："}
                {pickedChoice.npcReaction}
              </div>
              <div className="text-xs font-bold opacity-80">
                📌 小贴士：{pickedChoice.explanation}
              </div>
            </div>
            {pickedChoice.isBest && (
              <button
                type="button"
                onClick={handleAdvance}
                className="btn-3d btn-3d-mint px-6 py-3 text-sm gap-1.5"
              >
                {stepIdx + 1 < scenario.steps.length ? "下一幕" : "盖章通关"}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

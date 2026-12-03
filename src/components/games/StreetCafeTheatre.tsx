"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, MessageCircleHeart, Sparkles, ArrowRight, RotateCcw } from "lucide-react";
import { GlossToken, ScenarioChoice, STREET_SCENARIOS } from "@/data/streetScenarios";
import { playCorrect, playTap, playWrong, speakNative } from "@/lib/audio";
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

  const scenario =
    STREET_SCENARIOS.find((s) => s.city === city) || STREET_SCENARIOS[0];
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

  const handleRestart = () => {
    playTap(soundEnabled);
    setStepIdx(0);
    setPickedChoice(null);
    setSelectedToken(null);
    setFinished(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <span>{scenario.shopEmoji}</span> {scenario.title}
          </h2>
          <p className="text-sm font-bold text-[var(--ink-muted)]">
            {scenario.subtitle}（点击店员台词中的任意词块即可查意思 & 听发音！）
          </p>
        </div>

        <div className="px-3.5 py-1.5 rounded-full bg-[var(--accent-soft)] border-2 border-[var(--ink)] text-xs font-black">
          剧情进度：{Math.min(stepIdx + 1, scenario.steps.length)} / {scenario.steps.length}
        </div>
      </div>

      {/* Visual Novel Stage */}
      <div className="sticker-card p-6 bg-[var(--bg-paper)] relative overflow-hidden">
        {/* Scene Header Tag */}
        <div className="flex items-center justify-between mb-5">
          <span className="px-3 py-1 rounded-full bg-white border-2 border-[var(--ink)] text-xs font-black">
            🎬 场景：{step.sceneTag}
          </span>
          <button
            type="button"
            onClick={() => speakNative(step.promptNative, lang, slowSpeech, soundEnabled)}
            className="sticker-btn px-3.5 py-1.5 bg-[var(--accent)] text-white text-xs font-black inline-flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            整句朗读
          </button>
        </div>

        {/* NPC Character + Clickable Word-Gloss Dialogue Bubble */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <motion.div
            key={`${step.id}-${pickedChoice?.id || "idle"}`}
            initial={{ scale: 0.88, y: 8 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 20 }}
            className="shrink-0 flex flex-col items-center"
          >
            <div className="w-24 h-24 rounded-3xl bg-[var(--bg-tint)] border-3 border-[var(--ink)] shadow-[0_5px_0_var(--ink)] flex items-center justify-center text-5xl">
              {step.npcEmoji}
            </div>
            <div className="mt-2 text-sm font-black">{step.npcName}</div>
            <div className="text-[11px] font-bold text-[var(--ink-muted)]">{step.npcRole}</div>
          </motion.div>

          <div className="flex-1 w-full space-y-3">
            {/* Dialogue Box */}
            <div className="p-5 rounded-3xl bg-white border-2.5 border-[var(--ink)] shadow-[0_4px_0_var(--ink-shadow)]">
              <div className="flex flex-wrap items-center gap-2">
                {step.tokens.map((tok, i) => {
                  const active = selectedToken?.text === tok.text;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleTokenClick(tok)}
                      className={`px-3 py-1.5 rounded-2xl border-2 transition cursor-pointer ${
                        scenario.city === "tokyo" ? "font-jp" : "font-kr"
                      } text-xl md:text-2xl font-black ${
                        active
                          ? "bg-[var(--gold-soft)] border-[var(--ink)] -translate-y-0.5"
                          : "bg-[var(--bg-paper)] border-dashed border-[var(--ink)]/30 hover:border-[var(--ink)]"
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

              {/* Sticky-note word gloss */}
              <AnimatePresence>
                {selectedToken && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 p-3 rounded-2xl bg-[var(--gold-soft)] border-2 border-[var(--ink)]/25 flex items-center justify-between gap-2 text-xs font-bold"
                  >
                    <div>
                      <span className="font-black text-sm">{selectedToken.text}</span>
                      <span className="mx-2 text-[var(--ink-muted)]">/{selectedToken.reading}/</span>
                      <span>👉 {selectedToken.meaning}</span>
                    </div>
                    <Volume2 className="w-4 h-4 shrink-0 text-amber-700" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Player Choices */}
            {!finished ? (
              <div className="space-y-2.5 pt-2">
                <div className="text-xs font-black text-[var(--ink-muted)] flex items-center gap-1.5">
                  <MessageCircleHeart className="w-4 h-4 text-[var(--accent-deep)]" />
                  选择你的回应台词：
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {step.choices.map((ch) => {
                    const isPicked = pickedChoice?.id === ch.id;
                    return (
                      <motion.button
                        key={ch.id}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handlePickChoice(ch)}
                        className={`p-4 rounded-2xl border-2.5 border-[var(--ink)] text-left cursor-pointer transition shadow-[0_4px_0_var(--ink-shadow)] ${
                          isPicked
                            ? ch.isBest
                              ? "bg-[var(--mint-soft)]"
                              : "bg-[#FFE8E5]"
                            : "bg-white hover:bg-[var(--bg-tint)]"
                        }`}
                      >
                        <div
                          className={`text-lg font-black ${
                            scenario.city === "tokyo" ? "font-jp" : "font-kr"
                          }`}
                        >
                          {ch.native}
                        </div>
                        <div className="text-xs font-bold text-[var(--ink-muted)] mt-1">
                          {ch.reading} · {ch.meaning}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-3xl bg-[var(--mint-soft)] border-2 border-[var(--ink)] flex flex-wrap items-center justify-between gap-3">
                <div className="font-black text-base flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-700" />
                  太棒了！你已经完美通关「{scenario.title}」！
                </div>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="sticker-btn px-4 py-2 bg-white text-xs font-black inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  再演一遍
                </button>
              </div>
            )}

            {/* NPC Reaction Card */}
            <AnimatePresence>
              {pickedChoice && !finished && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`p-4 rounded-2xl border-2 border-[var(--ink)] flex flex-wrap items-center justify-between gap-3 ${
                    pickedChoice.isBest ? "bg-[var(--mint-soft)]" : "bg-[var(--gold-soft)]"
                  }`}
                >
                  <div className="space-y-1 max-w-xl">
                    <div className="text-sm font-black">
                      {pickedChoice.isBest ? "🎉 店员超开心：" : "😂 触发搞笑彩蛋："}
                      {pickedChoice.npcReaction}
                    </div>
                    <div className="text-xs font-bold text-[var(--ink-muted)]">
                      📌 小贴士：{pickedChoice.explanation}
                    </div>
                  </div>
                  {pickedChoice.isBest && (
                    <button
                      type="button"
                      onClick={handleAdvance}
                      className="sticker-btn px-5 py-2 bg-[var(--accent)] text-white text-xs font-black inline-flex items-center gap-1.5"
                    >
                      {stepIdx + 1 < scenario.steps.length ? "下一幕" : "盖章通关"}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

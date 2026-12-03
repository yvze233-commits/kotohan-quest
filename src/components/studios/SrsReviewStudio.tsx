"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Brain, Sparkles, CheckCircle2, RotateCw } from "lucide-react";
import { ALL_KANA } from "@/data/gojuonFull";
import { N5_WORDS } from "@/data/n5Curriculum";
import { formatNextInterval, isDue, SrsGrade } from "@/lib/srs";
import { useLearningStore } from "@/store/useLearningStore";
import { playDiscoveryChime, playSoftOops, playWaterDrop, speakJapanese } from "@/lib/audio";

interface ReviewCardItem {
  id: string;
  kind: "kana" | "word";
  frontMain: string;
  frontSub: string;
  reading: string;
  romaji: string;
  meaning: string;
  exampleJp?: string;
  exampleZh?: string;
}

export function SrsReviewStudio() {
  const { records, soundEnabled, slowSpeech, recordReview, setWhale } = useLearningStore();

  const [queueMode, setQueueMode] = useState<"due" | "weak" | "starter">("due");
  const [revealed, setRevealed] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [sessionDone, setSessionDone] = useState(0);

  const itemLookup = useMemo(() => {
    const map = new Map<string, ReviewCardItem>();
    for (const k of ALL_KANA) {
      map.set(k.id, {
        id: k.id,
        kind: "kana",
        frontMain: k.hiragana,
        frontSub: `片假名 ${k.katakana} · ${k.row}`,
        reading: k.hiragana,
        romaji: k.romaji,
        meaning: k.tip,
      });
    }
    for (const w of N5_WORDS) {
      map.set(w.id, {
        id: w.id,
        kind: "word",
        frontMain: w.kanji,
        frontSub: `N5 ${w.pos}`,
        reading: w.kana,
        romaji: w.romaji,
        meaning: w.zh,
        exampleJp: w.exampleJp,
        exampleZh: w.exampleZh,
      });
    }
    return map;
  }, []);

  const dueQueue = useMemo(() => {
    const now = Date.now();
    return Object.values(records)
      .filter((r) => isDue(r, now) && itemLookup.has(r.id))
      .sort((a, b) => a.nextReviewAt - b.nextReviewAt)
      .map((r) => itemLookup.get(r.id)!);
  }, [records, itemLookup]);

  const weakQueue = useMemo(() => {
    return Object.values(records)
      .filter((r) => (r.lapses > 0 || r.mastery < 60) && itemLookup.has(r.id))
      .sort((a, b) => a.mastery - b.mastery || b.lapses - a.lapses)
      .slice(0, 15)
      .map((r) => itemLookup.get(r.id)!);
  }, [records, itemLookup]);

  const starterQueue = useMemo(() => {
    return N5_WORDS.filter((w) => !records[w.id])
      .slice(0, 10)
      .map((w) => itemLookup.get(w.id)!);
  }, [records, itemLookup]);

  const activeQueue =
    queueMode === "due"
      ? dueQueue.length > 0
        ? dueQueue
        : starterQueue
      : queueMode === "weak"
      ? weakQueue.length > 0
        ? weakQueue
        : starterQueue
      : starterQueue;

  const current = activeQueue[cursor % Math.max(activeQueue.length, 1)];

  const handleGrade = (grade: SrsGrade) => {
    if (!current) return;
    recordReview(current.id, current.kind, grade, grade === 1 ? 2 : 12);
    setSessionDone((n) => n + 1);
    setRevealed(false);
    setCursor((c) => c + 1);

    if (grade === 1) {
      playSoftOops(soundEnabled);
    } else {
      playWaterDrop(grade, soundEnabled);
    }
    if (sessionDone + 1 === 5) {
      playDiscoveryChime(soundEnabled);
      setWhale("ふくしゅう かんぺき！", "已完成 5 张主动回忆卡片！遗忘曲线已经帮你重新排好下次复习时间啦！");
    }
  };

  // Keyboard shortcuts: Space to reveal, 1-4 to grade
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!current) return;
      if (e.code === "Space" && !revealed) {
        e.preventDefault();
        setRevealed(true);
        speakJapanese(current.reading, slowSpeech, soundEnabled);
      } else if (revealed && ["1", "2", "3", "4"].includes(e.key)) {
        handleGrade(Number(e.key) as SrsGrade);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, revealed]); // eslint-disable-line react-hooks/exhaustive-deps

  const masteredTotal = Object.values(records).filter((r) => r.mastery >= 60).length;

  return (
    <div className="space-y-6">
      {/* Real SRS Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => {
            setQueueMode("due");
            setCursor(0);
            setRevealed(false);
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
            queueMode === "due"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white border-slate-200 hover:border-blue-400"
          }`}
        >
          <div className="font-mono-idx text-[10px] uppercase tracking-widest opacity-65">
            DUE NOW · 今日到期
          </div>
          <div className="font-mono-idx text-3xl font-black mt-1">{dueQueue.length}</div>
          <div className="text-xs opacity-75 mt-0.5">到点复习，巩固长期记忆</div>
        </button>

        <button
          type="button"
          onClick={() => {
            setQueueMode("weak");
            setCursor(0);
            setRevealed(false);
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
            queueMode === "weak"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white border-slate-200 hover:border-amber-400"
          }`}
        >
          <div className="font-mono-idx text-[10px] uppercase tracking-widest opacity-65">
            WEAK ITEMS · 薄弱强化
          </div>
          <div className="font-mono-idx text-3xl font-black mt-1">{weakQueue.length}</div>
          <div className="text-xs opacity-75 mt-0.5">曾出错或熟练度 &lt; 60%</div>
        </button>

        <button
          type="button"
          onClick={() => {
            setQueueMode("starter");
            setCursor(0);
            setRevealed(false);
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
            queueMode === "starter"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white border-slate-200 hover:border-emerald-400"
          }`}
        >
          <div className="font-mono-idx text-[10px] uppercase tracking-widest opacity-65">
            NEW N5 CARDS · 新词入库
          </div>
          <div className="font-mono-idx text-3xl font-black mt-1">{masteredTotal}</div>
          <div className="text-xs opacity-75 mt-0.5">已掌握总数 · 点此速学 10 新词</div>
        </button>
      </div>

      {/* Active Recall SRS Stage */}
      {current ? (
        <div className="p-8 rounded-3xl bg-white border border-slate-200 flex flex-col items-center text-center min-h-[360px] justify-between">
          <div className="w-full flex items-center justify-between text-xs text-slate-400 font-mono-idx">
            <span className="inline-flex items-center gap-1.5 text-blue-600 font-bold">
              <Brain className="w-4 h-4" />
              {queueMode === "due" && dueQueue.length > 0
                ? "到期主动回忆"
                : queueMode === "weak" && weakQueue.length > 0
                ? "薄弱项定向强化"
                : "N5 新词主动记忆"}
            </span>
            <span>本次已完成 {sessionDone} 张</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="my-6 space-y-4 w-full max-w-lg"
            >
              <div className="text-xs font-bold text-slate-400">{current.frontSub}</div>
              <div className="font-jp text-6xl sm:text-7xl font-black text-slate-900">
                {current.frontMain}
              </div>

              <button
                type="button"
                onClick={() => speakJapanese(current.reading, slowSpeech, soundEnabled)}
                className="px-4 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                听发音回忆意思
              </button>

              {revealed && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pt-5 mt-4 border-t border-slate-100 space-y-2.5 text-left bg-slate-50 p-5 rounded-2xl"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xl font-black text-slate-900">{current.meaning}</span>
                    <span className="font-mono-idx text-xs text-blue-600 font-bold">
                      {current.reading} / {current.romaji}
                    </span>
                  </div>
                  {current.exampleJp && (
                    <button
                      type="button"
                      onClick={() => speakJapanese(current.exampleJp!, slowSpeech, soundEnabled)}
                      className="w-full pt-2 border-t border-slate-200/70 text-left cursor-pointer group"
                    >
                      <div className="font-jp text-sm font-bold text-slate-800 group-hover:text-blue-600">
                        {current.exampleJp}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{current.exampleZh}</div>
                    </button>
                  )}
                  {records[current.id] && (
                    <div className="font-mono-idx text-[11px] text-slate-400 pt-1">
                      当前熟练度：{records[current.id].mastery}% · 上次间隔：
                      {formatNextInterval(records[current.id].intervalDays)}
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>

          {!revealed ? (
            <button
              type="button"
              onClick={() => {
                setRevealed(true);
                speakJapanese(current.reading, slowSpeech, soundEnabled);
              }}
              className="px-8 py-3.5 rounded-2xl bg-slate-900 hover:bg-blue-600 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition"
            >
              <RotateCw className="w-4 h-4" />
              显示答案并听发音 (Space)
            </button>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full max-w-xl">
              {(
                [
                  [1, "1 · 忘了", "10 分钟后", "bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200"],
                  [2, "2 · 模糊", "12 小时后", "bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200"],
                  [3, "3 · 记得", "1–4 天后", "bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"],
                  [4, "4 · 秒答", "3–7 天后", "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"],
                ] as const
              ).map(([g, label, hint, cls]) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => handleGrade(g)}
                  className={`p-3 rounded-2xl border text-center cursor-pointer transition ${cls}`}
                >
                  <div className="text-xs font-black">{label}</div>
                  <div className="text-[10px] opacity-75 mt-0.5">{hint}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="p-12 rounded-3xl bg-white border border-slate-200 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <div className="font-serif-jp text-2xl font-extrabold">全部词条都已加入记忆曲线！</div>
          <p className="text-sm text-slate-500">
            去「五十音打字道场」或「N5 课程词库」继续探索新内容，到期时鲸鱼娘会第一时间提醒你。
          </p>
        </div>
      )}
    </div>
  );
}

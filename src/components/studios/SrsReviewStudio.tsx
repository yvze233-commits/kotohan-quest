"use client";

import { useEffect, useMemo, useState } from "react";
import { Volume2, Brain, CheckCircle2, RotateCw } from "lucide-react";
import TiltedCard from "@/components/TiltedCard";
import SpotlightCard from "@/components/SpotlightCard";
import Counter from "@/components/Counter";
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
        frontSub: `JLPT N5 · ${w.pos}`,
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
      setWhale(
        "ふくしゅう かんぺき！",
        "已完成 5 张主动回忆卡片！遗忘曲线已经帮你重新排好下次复习时间啦！"
      );
    }
  };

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
      {/* Real SRS Queue Selector Cards — Official React Bits SpotlightCard + Counter */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {(
          [
            {
              key: "due" as const,
              tag: "DUE NOW · 今日到期",
              count: dueQueue.length,
              desc: "到点复习，巩固长期记忆",
              color: "#38bdf8",
            },
            {
              key: "weak" as const,
              tag: "WEAK ITEMS · 薄弱强化",
              count: weakQueue.length,
              desc: "曾出错或熟练度 < 60%",
              color: "#fbbf24",
            },
            {
              key: "starter" as const,
              tag: "NEW N5 CARDS · 新词入库",
              count: masteredTotal,
              desc: "已掌握总数 · 点此速学 10 新词",
              color: "#34d399",
            },
          ] as const
        ).map((item) => {
          const active = queueMode === item.key;
          return (
            <SpotlightCard
              key={item.key}
              theme="dark"
              spotlightColor={item.color}
              intensity={0.18}
              onClick={() => {
                setQueueMode(item.key);
                setCursor(0);
                setRevealed(false);
              }}
              className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-sky-400/60 ring-1 ring-sky-400/30"
                  : "border-[#2f293a] hover:border-white/25"
              }`}
              style={{ backgroundColor: active ? "#1b1726" : "#14111a" }}
            >
              <div className="font-mono-idx text-[10px] uppercase tracking-widest text-[#a1a1aa]">
                {item.tag}
              </div>
              <div className="mt-1">
                <Counter
                  value={item.count}
                  fontSize={28}
                  fontWeight={800}
                  textColor={active ? item.color : "#ffffff"}
                />
              </div>
              <div className="mt-0.5 text-xs text-[#a1a1aa]">{item.desc}</div>
            </SpotlightCard>
          );
        })}
      </div>

      {/* Active Recall 3D Flip Flashcard — Official React Bits TiltedCard */}
      {current ? (
        <div className="flex flex-col items-center space-y-6 rounded-3xl border border-[#2f293a] bg-[#14111a] p-6 sm:p-8">
          <div className="font-mono-idx flex w-full items-center justify-between text-xs text-[#a1a1aa]">
            <span className="inline-flex items-center gap-1.5 font-bold text-sky-400">
              <Brain className="h-4 w-4" />
              {queueMode === "due" && dueQueue.length > 0
                ? "到期主动回忆 · 3D 翻面卡片"
                : queueMode === "weak" && weakQueue.length > 0
                ? "薄弱项定向强化 · 3D 翻面卡片"
                : "N5 新词主动记忆 · 3D 翻面卡片"}
            </span>
            <span>本次已完成 {sessionDone} 张</span>
          </div>

          <TiltedCard
            key={current.id}
            containerWidth="100%"
            containerHeight={320}
            imageWidth="100%"
            imageHeight={320}
            radius={22}
            rotateAmplitude={8}
            scaleOnHover={1.015}
            glare={0.45}
            glareColor="#38bdf8"
            showTooltip={false}
            flipOnClick={true}
            flipped={revealed}
            onFlip={(next) => {
              setRevealed(next);
              if (next) speakJapanese(current.reading, slowSpeech, soundEnabled);
            }}
            className="max-w-lg"
            backContent={
              <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1b1728] to-[#120f1a] p-7 text-left">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-mono-idx text-xs font-semibold text-sky-400">
                      {current.reading} / {current.romaji}
                    </div>
                    <div className="mt-1 text-2xl font-black text-white">{current.meaning}</div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakJapanese(current.reading, slowSpeech, soundEnabled);
                    }}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                {current.exampleJp ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakJapanese(current.exampleJp!, slowSpeech, soundEnabled);
                    }}
                    className="w-full cursor-pointer rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-sky-400/40"
                  >
                    <div className="font-jp text-base font-bold text-white">
                      {current.exampleJp}
                    </div>
                    <div className="mt-1 text-xs text-[#a1a1aa]">{current.exampleZh}</div>
                  </button>
                ) : (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-xs text-[#a1a1aa]">
                    {current.frontSub}
                  </div>
                )}

                <div className="font-mono-idx flex items-center justify-between text-[11px] text-[#71717a]">
                  <span>
                    {records[current.id]
                      ? `熟练度 ${records[current.id].mastery}% · 间隔 ${formatNextInterval(records[current.id].intervalDays)}`
                      : "首次学习卡片"}
                  </span>
                  <span>按数字键 1–4 快速评分</span>
                </div>
              </div>
            }
          >
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1c1829] via-[#15121f] to-[#110e18] p-7 text-center">
              <div className="font-mono-idx rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-[#a1a1aa]">
                {current.frontSub}
              </div>
              <div className="font-jp mt-5 text-6xl font-black text-white sm:text-7xl">
                {current.frontMain}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speakJapanese(current.reading, slowSpeech, soundEnabled);
                }}
                className="mt-6 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-4 py-1.5 text-xs font-bold text-sky-300 transition hover:bg-sky-500/25"
              >
                <Volume2 className="h-3.5 w-3.5" />
                听发音回忆意思
              </button>
              <div className="mt-4 text-[11px] text-[#71717a]">
                点击卡片或按 Space 3D 翻面查看答案
              </div>
            </div>
          </TiltedCard>

          {!revealed ? (
            <button
              type="button"
              onClick={() => {
                setRevealed(true);
                speakJapanese(current.reading, slowSpeech, soundEnabled);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-[#120f17] transition hover:bg-[#f4f4f5]"
            >
              <RotateCw className="h-4 w-4" />
              3D 翻面显示答案并听发音 (Space)
            </button>
          ) : (
            <div className="grid w-full max-w-xl grid-cols-2 gap-2.5 sm:grid-cols-4">
              {(
                [
                  [
                    1,
                    "1 · 忘了",
                    "10 分钟后",
                    "border-rose-400/35 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25",
                  ],
                  [
                    2,
                    "2 · 模糊",
                    "12 小时后",
                    "border-amber-400/35 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25",
                  ],
                  [
                    3,
                    "3 · 记得",
                    "1–4 天后",
                    "border-sky-400/35 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25",
                  ],
                  [
                    4,
                    "4 · 秒答",
                    "3–7 天后",
                    "border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25",
                  ],
                ] as const
              ).map(([g, label, hint, cls]) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => handleGrade(g)}
                  className={`cursor-pointer rounded-2xl border p-3 text-center transition ${cls}`}
                >
                  <div className="text-xs font-black">{label}</div>
                  <div className="mt-0.5 text-[10px] opacity-80">{hint}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3 rounded-3xl border border-[#2f293a] bg-[#14111a] p-12 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
          <div className="font-serif-jp text-2xl font-extrabold text-white">
            全部词条都已加入记忆曲线！
          </div>
          <p className="text-sm text-[#a1a1aa]">
            去「五十音打字道场」或「N5 课程词库」继续探索新内容，到期时鲸鱼娘会第一时间提醒你。
          </p>
        </div>
      )}
    </div>
  );
}

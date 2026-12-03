"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Volume2 } from "lucide-react";
import { ALL_KANA } from "@/data/gojuonFull";
import { N5_GRAMMAR, N5_WORDS } from "@/data/n5Curriculum";
import { isDue } from "@/lib/srs";
import { StudioPanel, useLearningStore } from "@/store/useLearningStore";
import { playWaterDrop, speakJapanese } from "@/lib/audio";

interface ModuleCardInfo {
  id: Exclude<StudioPanel, null>;
  step: string;
  title: string;
  jp: string;
  desc: string;
  chibiImg: string;
  progressText: string;
  progressPct: number;
  highlight?: boolean;
}

export function OverviewDashboard() {
  const {
    records,
    todayReviewed,
    bestWpm,
    soundEnabled,
    slowSpeech,
    whaleJp,
    whaleZh,
    openStudio,
    setWhale,
  } = useLearningStore();

  const stats = useMemo(() => {
    const kanaMastered = ALL_KANA.filter((k) => (records[k.id]?.mastery ?? 0) >= 60).length;
    const wordMastered = N5_WORDS.filter((w) => (records[w.id]?.mastery ?? 0) >= 60).length;
    const grammarMastered = N5_GRAMMAR.filter((g) => (records[g.id]?.mastery ?? 0) >= 60).length;
    const dueCount = Object.values(records).filter((r) => isDue(r)).length;
    return { kanaMastered, wordMastered, grammarMastered, dueCount };
  }, [records]);

  const modules: ModuleCardInfo[] = [
    {
      id: "kana-dojo",
      step: "01",
      title: "五十音键盘打字道场",
      jp: "かな 104音",
      desc: "清音 46 / 浊音 25 / 拗音 33 / 易混音专项 + 听音盲打，用键盘练出假名肌肉记忆。",
      chibiImg: "/art/chibi-typing.png",
      progressText: `已掌握 ${stats.kanaMastered} / 104${bestWpm ? ` · 极速 ${bestWpm}/分` : ""}`,
      progressPct: Math.round((stats.kanaMastered / 104) * 100),
    },
    {
      id: "curriculum",
      step: "02",
      title: "JLPT N5 系统课程与词库",
      jp: "単語 90 · 文法 12",
      desc: "6 大主题进阶单元，含振假名例句、词性标注、核心语法公式，一键加入复习本。",
      chibiImg: "/art/chibi-study.png",
      progressText: `词汇 ${stats.wordMastered}/${N5_WORDS.length} · 语法 ${stats.grammarMastered}/${N5_GRAMMAR.length}`,
      progressPct: Math.round((stats.wordMastered / N5_WORDS.length) * 100),
    },
    {
      id: "sentence-lab",
      step: "03",
      title: "语境句子工坊 & 影子跟读",
      jp: "構文 · 聴解",
      desc: "点击句子任意词看语法成分、助词精准填空、SOV 语序拼装与 0.7x 循环跟读。",
      chibiImg: "/art/chibi-listen.png",
      progressText: "点词拆解 · 助词 · 造句 · 跟读",
      progressPct: Math.min(100, stats.grammarMastered * 15),
    },
    {
      id: "srs-review",
      step: "04",
      title: "科学 SRS 抗遗忘复习本",
      jp: "SM-2 間隔反復",
      desc: "根据遗忘曲线自动安排今日到期复习与薄弱易错项，用主动回忆真正记住。",
      chibiImg: "/art/chibi-review.png",
      progressText:
        stats.dueCount > 0 ? `当前有 ${stats.dueCount} 条到期记忆` : `今日已复习 ${todayReviewed} 次`,
      progressPct: stats.dueCount > 0 ? 100 : Math.min(100, todayReviewed * 10),
      highlight: stats.dueCount > 0,
    },
    {
      id: "reading-story",
      step: "05",
      title: "海街情景阅读剧场",
      jp: "実景会話",
      desc: "用刚学到的 N5 词汇语法读懂拉面屋与镰仓电车对话，支持隐藏中文沉浸阅读。",
      chibiImg: "/art/chibi-read.png",
      progressText: "2 篇实景对话 · 任意词点查",
      progressPct: 35,
    },
  ];

  const primaryAction: { label: string; target: Exclude<StudioPanel, null> } =
    stats.dueCount > 0
      ? { label: `先完成今日 ${stats.dueCount} 条到期复习`, target: "srs-review" }
      : stats.kanaMastered < 20
      ? { label: "从「01 五十音打字道场」开始", target: "kana-dojo" }
      : { label: "继续「02 N5 系统课程词库」", target: "curriculum" };

  const handleGreet = () => {
    playWaterDrop(2, soundEnabled);
    const jp = "きょうも いっしょに がんばろうね！";
    setWhale(jp, "每天练 10 分钟五十音打字 + 复习几张 N5 词卡，进步会超级明显哦～");
    speakJapanese(jp, slowSpeech, soundEnabled);
  };

  return (
    <div className="space-y-8">
      {/* Top Today's Study Summary Card with Q-Version Chibi Whale Girl */}
      <section className="learn-card p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex-1 space-y-5 w-full">
          <div className="space-y-2">
            <div className="font-mono-idx text-[11px] font-semibold uppercase tracking-widest text-blue-600">
              JLPT N5 LEARNING DASHBOARD
            </div>
            <h1 className="font-serif-jp text-2xl sm:text-3xl font-extrabold text-slate-900">
              今天想从哪一步开始学日语？
            </h1>
            <button
              type="button"
              onClick={handleGreet}
              className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-500 hover:text-blue-600 transition cursor-pointer text-left"
            >
              <Volume2 className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="font-jp font-bold text-slate-700">{whaleJp}</span>
              <span className="hidden sm:inline text-slate-400">· {whaleZh}</span>
            </button>
          </div>

          {/* 4 Clear Progress Telemetry Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-[11px] font-semibold text-slate-400">五十音掌握</div>
              <div className="font-mono-idx text-xl font-black text-slate-900 mt-0.5">
                {stats.kanaMastered}
                <span className="text-xs font-normal text-slate-400"> / 104</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-[11px] font-semibold text-slate-400">N5 核心词</div>
              <div className="font-mono-idx text-xl font-black text-slate-900 mt-0.5">
                {stats.wordMastered}
                <span className="text-xs font-normal text-slate-400"> / {N5_WORDS.length}</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="text-[11px] font-semibold text-slate-400">N5 语法点</div>
              <div className="font-mono-idx text-xl font-black text-slate-900 mt-0.5">
                {stats.grammarMastered}
                <span className="text-xs font-normal text-slate-400"> / {N5_GRAMMAR.length}</span>
              </div>
            </div>
            <div
              className={`p-3 rounded-xl border ${
                stats.dueCount > 0
                  ? "bg-amber-50 border-amber-200"
                  : "bg-slate-50 border-slate-100"
              }`}
            >
              <div className="text-[11px] font-semibold text-slate-400">到期复习</div>
              <div
                className={`font-mono-idx text-xl font-black mt-0.5 ${
                  stats.dueCount > 0 ? "text-amber-700" : "text-slate-900"
                }`}
              >
                {stats.dueCount}
                <span className="text-xs font-normal text-slate-400"> 条</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                playWaterDrop(2, soundEnabled);
                openStudio(primaryAction.target);
              }}
              className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold inline-flex items-center gap-2 shadow-xs transition cursor-pointer"
            >
              <span>{primaryAction.label}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Adorable Q-Version Chibi Whale Girl cleanly blended on white */}
        <button
          type="button"
          onClick={handleGreet}
          className="shrink-0 w-44 h-44 sm:w-52 sm:h-52 cursor-pointer focus:outline-none group"
          title="点我听 Q 版鲸鱼娘鼓励语音"
        >
          <img
            src="/art/chibi-welcome.png"
            alt="Q版鲸鱼娘欢迎"
            className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
          />
        </button>
      </section>

      {/* All 5 Learning Modules: Completely Visible, Zero Overlap, Bespoke Chibi Art per Card */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <div>
            <h2 className="font-serif-jp text-xl font-extrabold text-slate-900">
              全部学习模块
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              按 01 → 05 顺序循序渐进，或随时按需切入任意训练模块
            </p>
          </div>
          <span className="font-mono-idx text-xs text-slate-400">5 MODULES</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {modules.map((mod, idx) => (
            <motion.button
              key={mod.id}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04, duration: 0.28 }}
              onClick={() => {
                playWaterDrop(idx, soundEnabled);
                openStudio(mod.id);
              }}
              className={`learn-card learn-card-hover p-5 text-left flex flex-col justify-between gap-4 cursor-pointer group ${
                mod.highlight ? "!border-amber-300 ring-2 ring-amber-100" : ""
              }`}
            >
              <div className="space-y-3.5">
                {/* Top Row: Step Tag + Bespoke Chibi Illustration */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="inline-block font-mono-idx text-[11px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
                      {mod.step} · {mod.jp}
                    </span>
                    <h3 className="font-serif-jp text-lg font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors pt-1">
                      {mod.title}
                    </h3>
                  </div>

                  <div className="w-20 h-20 shrink-0 rounded-2xl bg-slate-50/70 overflow-hidden flex items-center justify-center">
                    <img
                      src={mod.chibiImg}
                      alt={mod.title}
                      className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">{mod.desc}</p>
              </div>

              {/* Bottom Progress & Action */}
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className={mod.highlight ? "text-amber-700 font-bold" : "text-slate-500"}>
                    {mod.progressText}
                  </span>
                  <span className="text-blue-600 inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                    进入 <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${Math.max(mod.progressPct, 4)}%` }}
                    className={`h-full rounded-full ${
                      mod.highlight ? "bg-amber-500" : "bg-blue-600"
                    }`}
                  />
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </section>
    </div>
  );
}

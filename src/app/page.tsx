"use client";

import { AnimatePresence, motion } from "framer-motion";
import { StudioPanel, useLearningStore } from "@/store/useLearningStore";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { OverviewDashboard } from "@/components/OverviewDashboard";
import { KanaTypingDojo } from "@/components/studios/KanaTypingDojo";
import { N5CurriculumStudio } from "@/components/studios/N5CurriculumStudio";
import { SentenceWorkshopStudio } from "@/components/studios/SentenceWorkshopStudio";
import { SrsReviewStudio } from "@/components/studios/SrsReviewStudio";
import { ReadingStoryStudio } from "@/components/studios/ReadingStoryStudio";

const PAGE_HEADINGS: Record<Exclude<StudioPanel, null>, { title: string; subtitle: string; chibi: string }> = {
  "kana-dojo": {
    title: "01 · 五十音键盘打字道场",
    subtitle: "104 音全表 + 清音/浊音/拗音/易混音专项，键盘直输罗马音练就肌肉记忆",
    chibi: "/art/chibi-typing.png",
  },
  curriculum: {
    title: "02 · JLPT N5 系统课程与词库",
    subtitle: "6 单元 90 核心高频词 + 12 条核心语法公式，配套原生例句与一键入库 SRS",
    chibi: "/art/chibi-study.png",
  },
  "sentence-lab": {
    title: "03 · 语境句子工坊 & 影子跟读",
    subtitle: "点词拆解语法角色、核心助词精准填空、SOV 语序拼装与 0.7x/1.0x 循环跟读",
    chibi: "/art/chibi-listen.png",
  },
  "srs-review": {
    title: "04 · 科学 SRS 抗遗忘复习本",
    subtitle: "SM-2 间隔重复算法自动排程到期复习与易错项，按 Space 翻面、1–4 评级",
    chibi: "/art/chibi-review.png",
  },
  "reading-story": {
    title: "05 · 海街情景阅读剧场",
    subtitle: "结合学到的 N5 词汇语法读懂实景对话，支持隐藏中文沉浸阅读与词块点查",
    chibi: "/art/chibi-read.png",
  },
};

export default function HomePage() {
  const activeStudio = useLearningStore((s) => s.activeStudio);

  return (
    <WorkspaceShell>
      <AnimatePresence mode="wait">
        {activeStudio === null ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            <OverviewDashboard />
          </motion.div>
        ) : (
          <motion.div
            key={activeStudio}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="space-y-6"
          >
            {/* Clean Module Header Banner with its own Q-Version Chibi Mascot */}
            <div className="learn-card px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <h1 className="font-serif-jp text-xl sm:text-2xl font-extrabold text-slate-900">
                  {PAGE_HEADINGS[activeStudio].title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  {PAGE_HEADINGS[activeStudio].subtitle}
                </p>
              </div>
              <img
                src={PAGE_HEADINGS[activeStudio].chibi}
                alt="Q版鲸鱼娘"
                className="hidden sm:block w-16 h-16 object-contain mix-blend-multiply shrink-0"
              />
            </div>

            {activeStudio === "kana-dojo" && <KanaTypingDojo />}
            {activeStudio === "curriculum" && <N5CurriculumStudio />}
            {activeStudio === "sentence-lab" && <SentenceWorkshopStudio />}
            {activeStudio === "srs-review" && <SrsReviewStudio />}
            {activeStudio === "reading-story" && <ReadingStoryStudio />}
          </motion.div>
        )}
      </AnimatePresence>
    </WorkspaceShell>
  );
}

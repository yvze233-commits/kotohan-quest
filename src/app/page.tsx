"use client";

import { AnimatePresence } from "framer-motion";
import ClickSpark from "@/components/ClickSpark";
import SplashCursor from "@/components/SplashCursor";
import { StudioPanel, useLearningStore } from "@/store/useLearningStore";
import { GameHomeLobby } from "@/components/GameHomeLobby";
import { StudioOverlayShell } from "@/components/studios/StudioOverlayShell";
import { KanaTypingDojo } from "@/components/studios/KanaTypingDojo";
import { N5CurriculumStudio } from "@/components/studios/N5CurriculumStudio";
import { SentenceWorkshopStudio } from "@/components/studios/SentenceWorkshopStudio";
import { SrsReviewStudio } from "@/components/studios/SrsReviewStudio";
import { ReadingStoryStudio } from "@/components/studios/ReadingStoryStudio";

const STUDIO_META: Record<Exclude<StudioPanel, null>, { title: string; subtitle: string }> = {
  "kana-dojo": {
    title: "01 · 五十音键盘打字道场（104 音全覆盖）",
    subtitle: "直接敲键盘输入罗马音练肌肉记忆，支持清音/浊音/拗音/易混音专项、听音盲打与实时 SRS 熟练度记录",
  },
  curriculum: {
    title: "02 · JLPT N5 系统课程与词库",
    subtitle: "6 大进阶单元 · 90 个核心高频词 + 12 条必考语法公式，每个词条配原生日语例句与一键入库复习",
  },
  "sentence-lab": {
    title: "03 · 语境句子工坊 & 听力影子跟读",
    subtitle: "点词拆解语法角色、精准演练核心助词、拼装日语 SOV 语序，支持 0.7x / 1.0x 循环影子跟读",
  },
  "srs-review": {
    title: "04 · 科学 SRS 抗遗忘复习中心",
    subtitle: "内置 SM-2 间隔重复算法，追踪到期复习队列与易错薄弱项，用主动回忆真正记住日语",
  },
  "reading-story": {
    title: "05 · 海街实景阅读与情景对话",
    subtitle: "用刚学到的 N5 词汇与语法读懂完整日文情景对话，支持任意词块点查与无中文沉浸模式",
  },
};

export default function HomePage() {
  const activeStudio = useLearningStore((s) => s.activeStudio);

  return (
    <ClickSpark
      sparkColor={["#38BDF8", "#60A5FA", "#FFFFFF"]}
      sparkSize={10}
      sparkRadius={22}
      sparkCount={8}
      duration={380}
      ring={true}
      className="relative w-screen h-screen overflow-hidden bg-[#050c18]"
    >
      {/* Official React Bits WebGL2 Fluid SplashCursor */}
      <SplashCursor
        colors={["#38bdf8", "#2563eb", "#7dd3fc", "#818cf8"]}
        intensity={0.42}
        size={0.2}
        force={4200}
        swirl={2.2}
        quality="medium"
        clickSplash={true}
        zIndex={35}
      />

      <GameHomeLobby />

      <AnimatePresence>
        {activeStudio && (
          <StudioOverlayShell
            key={activeStudio}
            title={STUDIO_META[activeStudio].title}
            subtitle={STUDIO_META[activeStudio].subtitle}
          >
            {activeStudio === "kana-dojo" && <KanaTypingDojo />}
            {activeStudio === "curriculum" && <N5CurriculumStudio />}
            {activeStudio === "sentence-lab" && <SentenceWorkshopStudio />}
            {activeStudio === "srs-review" && <SrsReviewStudio />}
            {activeStudio === "reading-story" && <ReadingStoryStudio />}
          </StudioOverlayShell>
        )}
      </AnimatePresence>
    </ClickSpark>
  );
}

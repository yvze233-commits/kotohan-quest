# 🐋 鯨語 · KUJIRA N5（从零基础到 JLPT N5 沉浸式日语学习系统）

> **沉浸式二次元海街游戏主界面 × 扎实系统化的 JLPT N5 课程与 SRS 记忆引擎**。

---

## ✨ 五大系统学习工坊

1. **⌨️ 01 · 五十音键盘打字道场**（[KanaTypingDojo.tsx](src/components/studios/KanaTypingDojo.tsx) + [gojuonFull.ts](src/data/gojuonFull.ts)）
   - 完整收录 **104 音全表**（清音 46 + 浊音/半浊音 25 + 拗音 33，平/片假名全覆盖）。
   - 支持清音/浊音/拗音/易混音 16 专项、平/片/混合切换、**听音盲打模式**，零延迟键盘罗马音输入，实时统计打字速度（字/分）、准确率、连击，并同步写入每个假名的 SRS 熟练度热力图。
2. **📚 02 · JLPT N5 系统课程与词库**（[N5CurriculumStudio.tsx](src/components/studios/N5CurriculumStudio.tsx) + [n5Curriculum.ts](src/data/n5Curriculum.ts)）
   - 6 大进阶主题单元，收录 **90 个高频 N5 核心词**（汉字、假名、罗马音、词性、中文、原生日语例句与朗读）+ **12 条 N5 核心语法公式与避坑解析**，支持搜索与一键加入 SRS 复习队列。
3. **🎧 03 · 语境句子工坊 & 听力影子跟读**（[SentenceWorkshopStudio.tsx](src/components/studios/SentenceWorkshopStudio.tsx)）
   - ① 点词拆解（点击句子任意词查看读音与语法成分）+ **0.7x / 1.0x 循环影子跟读**；
   - ② 核心助词精准填空；
   - ③ 日语 SOV 语序拼装造句。
4. **🧠 04 · 科学 SRS 抗遗忘复习中心**（[SrsReviewStudio.tsx](src/components/studios/SrsReviewStudio.tsx) + [srs.ts](src/lib/srs.ts)）
   - 内置 **SM-2 间隔重复算法**，实时计算到期复习队列（Due Now）、薄弱易错项（Weak Items）与新词入库，支持快捷键 `Space` 翻面、`1/2/3/4` 记忆评级。
5. **📖 05 · 海街实景阅读与情景对话**（[ReadingStoryStudio.tsx](src/components/studios/ReadingStoryStudio.tsx)）
   - 结合海街实景与拉面屋对话，支持无中文沉浸阅读开关、任意词块点查与阅读理解检测。

---

## 🚀 本地运行

```bash
npm install
npm run dev
```

浏览器访问 `http://localhost:3000` 即可开始系统学习。

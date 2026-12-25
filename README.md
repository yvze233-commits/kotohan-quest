<div align="center">

# 🐋 鯨語 KUJIRA — 零基础免费互动日语自学平台

**从 104 五十音到 JLPT N5 / N4 / N3 全链路沉浸式网页日语学习平台**  
零注册 · 零广告 · 离线 3.0 真人级日语原声 · 纯本地进度持久化

**简体中文** | [English](./README.en.md)

[![Live Demo](https://img.shields.io/badge/🌐_在线体验-japan.wind7.cn-2563eb?style=for-the-badge)](https://japan.wind7.cn)
[![English Edition](https://img.shields.io/badge/🌍_English_Edition-/en-0ea5e9?style=for-the-badge)](https://japan.wind7.cn/en)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)](./LICENSE)

<br />

<img src="./docs/screenshots/01-home-lobby.png" alt="鯨語 KUJIRA 海街双看板娘互动主大厅" width="100%" />

</div>

---

## ✨ 项目简介

**鯨語 KUJIRA** 是一个面向中文及英文学习者的开源免费网页日语学习平台。我们希望打破传统背词软件枯燥的「单调刷题」体验，把 **RPG 互动演出、海街视觉小说、原版日文 MV 逐拍卡拉 OK 跟唱、动词变形可视化实验室、JLPT N5–N3 真题精讲、以及艾宾浩斯 SM-2 记忆曲线** 完整融合成一套开箱即用、零账号门槛的现代 Web 应用。

打开浏览器即可直接学习，所有学习记录、熟练度、错题本与换装解锁状态自动保存在本地 `localStorage`，不收集隐私、不强制登录。

### 📊 核心内容体量一览

| 模块维度 | 规模与亮点 |
|---|---|
| 🔤 **五十音图鉴与课程** | 104 假名全覆盖（清音 46 + 浊音/半浊音 25 + 拗音 33），含平/片假名切换、记忆插画、动漫台词例句与原声朗读 |
| 📚 **系统化课程路线** | **73 节结构化互动课**（13 节假名课 + 60 节 Pre-N5 / N5 / N4 / N3 课程），内置 **367 核心词 + 95 语法公式 + 120 精拆例句** |
| 🗺️ **海街高频场景词场** | **16 大日本生活/旅行/二次元场景 × 32 词 = 512 高频常用词**，每词配专属插画、音调标记与 **3 轨离线原声（旁白 / 汐口语 / 菲比礼貌体）** |
| 🎙️ **离线原生日语语音库** | 全站预生成 **6,893 条离线高质量日语 MP3 原声**，支持慢速跟读，无需依赖不稳定的系统 TTS |
| ⚡ **语法变形 & 助词工坊** | 动词（五段/一段/サ变/カ变）与形容词（い/な）**8 态变色可视化拆解** + 60 秒变形节奏对战 + 高频助词对比全景图 |
| 🎯 **JLPT 真题精讲道场** | **N5 / N4 / N3 三套完整真题精讲卷**（汉字读音、语法与 ★ 星号排序积木、防剧透证据句定位阅读、双声道实景听力 + 自动错题本） |
| 🎵 **原版 MV 逐拍舞台 & 8 话物语** | 帧级拍点对齐的原版日文 HD MV 逐拍跟唱（*MISIA — Everything* 48 句 / *EGOIST — Euterpe* 24 句）+ 8 话海街互动 Galgame 剧场 |
| 🎨 **双主题 UI & 中英双语** | 支持 **P5 怪盗风 / Future-Pop / 极简学习模式** 实时切换，内置 2.5D LIVE 双看板娘互动换装与完整中/英文 SEO 落地页（`/` 与 `/en`） |

---

## 🖼️ 功能模块与界面预览

### 1. 海街双看板娘互动主大厅（`/`）
- **双角色陪伴（汐 Shio & 菲比 Phoebe）**：支持 2.5D LIVE 实时呼吸/互动、换装收集（48 种组合）与 4 套海街时段场景切换（车站日常 / 樱花学园 / 海风咖啡 / 夏夜烟花）。
- **每日一句（Daily Phrase）**：左下角每日推送高频实用日语表达，带假名、声调曲线与一键 3.0 原声朗读/精讲。
- **右侧指令面板**：一屏直达海街物语、73 课精讲路线、512 高频词场、JLPT 真题道场、3D 翻卡复习、词句图鉴与音漫逐拍舞台；支持随时一键切至「极简模式」专注学习。

---

### 2. 海街高频常用词 · 16 场景 512 词（`/vocab`）

<img src="./docs/screenshots/02-vocab-scenarios.png" alt="海街高频常用词 16 场景 512 词" width="100%" />

精选赴日旅行、留学日常与二次元交流最常用的 **16 大主题场景、共 512 个高频词**（便利店结账、拉面屋点单、电车问路、动漫日剧口癖、药妆免税、居酒屋夜市、温泉神社、租房职场等）：
- **5 种训练模式自由切换**：`沉浸带学流（零点击）`、`刷一刷切词（盲听）`、`场景生存接龙`、`听音极速连斩`、`自由查词台`。
- **3 轨离线原声对比**：每条词句均可听「标准旁白 / 汐·随性口语 / 菲比·礼貌敬语」三种语气，真实掌握日本人的口语与敬语切换。
- **全局筛选与检索**：支持按日文/假名/中英文瞬间检索，并支持按 `N5 / N4 / N3` 难度分层过滤。

---

### 3. 日语语法变形工坊 & 助词全景地图（`/grammar`）

<img src="./docs/screenshots/03-grammar-lab.png" alt="日语语法变形工坊与助词全景地图" width="100%" />

专门攻克日语自学最容易卡壳的**动词/形容词变形**与**助词辨析**：
- **主动对战 · 变形 & 助词暴击**：限时 8 秒节奏抢答，快速形成「看见原形 → 秒出 て形 / ない形 / た形 / 可能形 / 被动形 / 使役形」的条件反射。
- **动词 / 形容词 8 态变形实验室**：词干与词尾变色高亮拆解，一眼看懂五段音便、一段去る、サ变/カ变及い/な形容词全部变形规律。
- **核心助词全景对比图**：系统对照 `は vs が`、`に vs で`、`を vs へ`、`から vs まで` 等易混助词的核心语感与场景例句。
- **全站 95 条语法主线树**：覆盖 N5 → N3 全部语法条目，附公式与点击发声例句。

---

### 4. JLPT N5–N3 真题精讲道场（`/exam`）

<img src="./docs/screenshots/04-jlpt-exam.png" alt="JLPT N5-N3 真题精讲道场" width="100%" />

还原真实 JLPT 考试题型与作答手感：
- **四大题型全覆盖**：文字词汇（汉字读音/用法）、语法与 **★ 星号排序积木题**、**防剧透证据句高亮阅读理解**、以及**双声道实景听力对话**。
- **名师 4 步逐项排雷精讲**：每题答完展开干扰项逐个拆解，明确为什么错、为什么对。
- **自动错题本**：错题自动收录归档，方便考前定向回刷清零。

---

### 5. 原版 MV 逐拍跟唱舞台 & 海街物语 8 话剧场（`/story`）

<img src="./docs/screenshots/05-mv-karaoke-story.png" alt="原版 MV 逐拍跟唱舞台" width="100%" />

用你真正喜欢的日剧主题曲与动漫神曲练就地道语感与听力：
- **Mora 帧级逐拍卡拉 OK**：实测对齐每一拍假名、罗马音与中文谐音辅助，播放时当前音节精准高亮跳动。
- **跟唱专项控件**：支持「一键跳过前奏直达开唱」、`0.75×` 慢速跟唱、单句 AB 循环、以及逐句展开语法/词汇注记。
- **8 话海街互动 Galgame 物语**：在海风车站、咖啡馆等真实日本生活剧情中与角色互动选对话、即时点词查语法。

---

### 6. 词句资料图鉴 · 104 五十音 / 367 词典 / 95 语法 / 12 剧场切片（`/library`）

<img src="./docs/screenshots/06-kana-codex.png" alt="词句资料图鉴 104 五十音" width="100%" />

随时可查的全站日语参考手册：
- **104 五十音可视化图鉴**：平假名 / 片假名一键切换，按掌握状态实时着色；点击任意假名展示专属记忆插画、发音口型提示与 2 条动漫/日剧高频台词原声。
- **多维资料索引**：集成 367 核心课词典、95 语法速查表与 12 段经典日剧动漫语境对话切片。

---

### 7. 艾宾浩斯 3D 翻卡复习台（`/review`）

<img src="./docs/screenshots/07-srs-review.png" alt="艾宾浩斯 3D 翻卡复习台" width="100%" />

基于 **SM-2 间隔重复算法（Spaced Repetition）** 的主动回忆系统：
- 课程与词场中学过的假名、单词、语法自动进入遗忘曲线队列。
- 采用 **3D 倾斜反光翻面卡片**（键盘 `Space` 翻面、`1–4` 快捷键快速自评「忘了 / 模糊 / 记得 / 秒答」），系统自动计算下次最佳复习时间（10 分钟 / 6 小时 / 1 天 / 4 天+）。

---

### 8. 纯英文学习版与国际 SEO 落地页（`/en`）

<img src="./docs/screenshots/08-english-edition.png" alt="KUJIRA English Edition 英文版页面" width="100%" />

面向全球英语学习者提供完整的纯英文界面与独立路由（`/en`、`/en/library`、`/en/vocab`、`/en/grammar`、`/en/exam`、`/en/story`），配套罗马音、英文记忆口诀、双向 `hreflang` 与一键中英切换，详情可阅读 **[English README](./README.en.md)**。

---

## 🛠️ 技术栈与项目架构

### 核心技术栈
- **框架**：Next.js 15 (App Router) + React 19 + TypeScript 5.8
- **样式与动效**：Tailwind CSS v4 + Framer Motion + GSAP + [React Bits](https://reactbits.dev/) 视觉交互组件（`ChromaGrid`、`TiltedCard`、`AccordionGallery`、`BounceCards`）
- **状态与存储**：Zustand（`localStorage` 本地持久化学习进度、SRS 记忆曲线、错题本与皮肤偏好）
- **音频与拍点引擎**：自定义 Web Audio 音效合成器 + 离线 3.0 MP3 音频清单映射 + Mora 帧级逐拍同步引擎（`moraEngine.ts`）
- **SEO & 国际化**：双语 `zh-CN` / `en` 路由与 `hreflang`、动态 XML Sitemap（97 URLs）、JSON-LD 结构化数据与 `llms.txt` / `llms-full.txt`

### 目录结构（内容与代码解耦设计）

```text
kotohan-quest/
├── content/                     # 课程内容 JSON 单一事实源（零改代码即可扩展课程）
│   ├── course.json              # 73 课完整课程路线与阶段配置
│   ├── course.schema.json       # course.json 校验 Schema
│   ├── lesson.schema.json       # 单课 JSON 校验 Schema
│   └── lessons/                 # pre-01..12 / n5-01..24 / n4-01..12 / n3-01..12
├── scripts/
│   ├── content.mjs              # 内容 Schema 校验器 + 自动生成 src/content/generated.ts
│   ├── optimize-art.mjs         # PNG 插画批量压缩为响应式 WebP
│   └── gen-*.mjs                # 可选：基于环境变量的批量插画与离线语音生成工具链
├── src/
│   ├── app/                     # Next.js App Router 路由
│   │   ├── page.tsx             # 海街双看板娘互动主大厅
│   │   ├── lesson/[id]/         # 全屏互动课程播放器（73 课）
│   │   ├── vocab/               # 16 场景 512 常用词场
│   │   ├── grammar/             # 动词/形容词变形工坊 & 助词对比图
│   │   ├── exam/                # JLPT N5–N3 真题精讲道场
│   │   ├── story/               # 原版 MV 逐拍跟唱舞台 & 8 话海街物语
│   │   ├── library/             # 104 假名图鉴、词典与影视台词库
│   │   ├── review/              # SM-2 艾宾浩斯 3D 翻卡复习台
│   │   ├── rig/                 # 2.5D LIVE 角色互动测试台
│   │   ├── me/                  # 个人学习档案、打卡统计与设置
│   │   └── en/                  # 纯英文版完整落地页与 SEO 路由
│   ├── components/              # UI 组件、互动大厅、课程步骤、词场/语法/真题/物语组件
│   ├── data/                    # 104 假名、512 场景词、JLPT 真题、MV 拍点与离线音频清单
│   ├── lib/                     # lessonEngine / srs / moraEngine / audio / i18n / seoSchema
│   └── store/                   # Zustand 持久化状态（学习进度、剧情、语言）
├── public/
│   ├── art/                     # 压缩优化后的 WebP 场景/角色/词卡插画
│   ├── audio/                   # 6,893 条离线日语原生 MP3 语音包
│   └── media/                   # MV 演示媒体资源
└── docs/screenshots/            # README 高清展示截图
```

---

## 🚀 本地运行与自托管部署

### 环境要求
- Node.js `>= 20.x`
- npm `>= 10.x`

### 1. 克隆并本地启动

```bash
git clone https://github.com/yvze233-commits/kotohan-quest.git
cd kotohan-quest

# 安装依赖
npm install

# 校验 60 节课程 JSON 并生成课程索引（npm run dev / build 也会自动执行）
npm run content

# 启动本地开发服务器（默认 http://localhost:3000）
npm run dev
```

### 2. 生产构建与运行

```bash
# 标准 Next.js 生产构建与启动
npm run build
npm run start
```

### 3. 纯静态站点导出（可部署至 Cloudflare Pages / Nginx / OSS / Vercel）

项目内置 `NEXT_EXPORT=1` 静态导出开关：

```bash
# macOS / Linux
NEXT_EXPORT=1 npm run build

# Windows PowerShell
$env:NEXT_EXPORT="1"; npm run build
```

构建产物输出在 `out/` 目录，可直接托管到任意静态服务器或 CDN。

### 4. 内容贡献（无需写代码即可新增/修订课程）

所有课程数据均存放于 [`content/lessons/`](./content/lessons/) 下，遵循标准 JSON Schema：
1. 编辑或新增 `content/lessons/*.json`；
2. 运行 `npm run content:check` 自动检查字段完整性、词块拼接一致性与干扰项合法性；
3. 提交 Pull Request 即可。详细编写规范可参考 [`content/README.md`](./content/README.md)。

---

## 🗺️ 后续规划 (Roadmap)

- [x] 五十音 104 音全图鉴 + 73 节 Pre-N5 → N3 完整课程闭环
- [x] 16 场景 512 高频生存词 + 6,893 条离线 3.0 原声语音
- [x] 8 态动词/形容词变形工坊 + JLPT N5–N3 真题精讲道场
- [x] 原版日文 MV 帧级逐拍卡拉 OK + 8 话海街互动 Galgame 物语
- [x] 中英双语完整路由与 SEO / `llms.txt` 支持
- [ ] JLPT N2 核心课程与真题题库扩展
- [ ] 可选云端账号同步（支持多设备跨端同步学习曲线与错题本）
- [ ] PWA 离线安装与移动端离线缓存包优化

---

## 🤝 参与贡献与开源协议

- 欢迎提交 **Issue** 反馈读音/例句勘误、功能建议，或通过 **Pull Request** 共同完善课程内容与互动体验！
- 本项目源代码与原创教学结构采用 **[MIT License](./LICENSE)** 开源。
- 声明：`public/media/` 中的音乐视频片段仅用于日语学习节奏对齐技术演示，其原曲与影像版权归原版权方所有；若用于商业部署请替换为自有版权素材。

<div align="center">
  <br />
  如果这个项目对你的日语学习有帮助，欢迎点一个 ⭐ <b>Star</b> 支持一下！
</div>

---

## 🔗 配套免登录在线小工具推荐（考级与发音辅助）

除了在本项目内沉浸式学习，日常备考 JLPT 或自查发音/变形时，也可以搭配以下免费免登录网页工具使用：

- **JLPT N5–N1 尺度分算分器（含单项 19 分红线校验）**：[English Edition](https://www.chongyaedu.com/en/jlpt-score-calculator) ｜ [中文版](https://www.chongyaedu.com/tools/jlpt-score)
- **标准东京音五十音在线点读表**：[chongyaedu.com/tools/50yin](https://www.chongyaedu.com/tools/50yin)
- **日语动词 12 种变形与音便查询器**：[chongyaedu.com/tools/jp-verb](https://www.chongyaedu.com/tools/jp-verb)
- **JLPT 考纲速查与 65 分钟读解控时仓库**：[jlpt-score-guide-and-free-tools](https://github.com/yvze233-commits/jlpt-score-guide-and-free-tools)

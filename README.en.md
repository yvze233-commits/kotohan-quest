<div align="center">

# 🐋 KUJIRA (鯨語) — Free Interactive Japanese Learning Platform

**From 104 Hiragana & Katakana to JLPT N5, N4 & N3 — All in Your Browser**  
100% Free · Zero Login · 6,893 Offline Native 3.0 Japanese Voices · Local Progress Persistence

**English** | [简体中文](./README.md)

[![Live Demo (EN)](https://img.shields.io/badge/🌐_Live_Demo_(EN)-japan.wind7.cn%2Fen-2563eb?style=for-the-badge)](https://japan.wind7.cn/en)
[![Chinese Edition](https://img.shields.io/badge/🇨🇳_中文版-japan.wind7.cn-0ea5e9?style=for-the-badge)](https://japan.wind7.cn)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)](./LICENSE)

<br />

<img src="./docs/screenshots/08-english-edition.png" alt="KUJIRA English Edition Landing Page" width="100%" />

</div>

---

## ✨ Overview

**KUJIRA (鯨語)** is an open-source, free, zero-signup interactive Japanese self-study web platform built for both English and Chinese learners. Designed to replace repetitive flashcard drudgery with genuine enjoyment and deep retention, KUJIRA combines an **anime RPG sea-town hub, 73 structured lessons (Kana → JLPT N3), 512 real-life Japan scenario words, a visual 8-form verb & adjective conjugation lab, realistic JLPT N5–N3 mock exams, mora-synchronized J-Pop/anime MV karaoke, an 8-episode interactive visual novel, and SM-2 3D flip spaced-repetition flashcards**.

Open the browser and start learning immediately—all progress, mastery levels, wrong-answer notebooks, and wardrobe unlocks are stored locally in `localStorage` with zero tracking and zero mandatory accounts.

### 📊 Content Scale at a Glance

| Module | Scale & Highlights |
|---|---|
| 🔤 **104 Kana Chart & Lessons** | Complete Hiragana & Katakana coverage (46 Seion + 25 Dakuon/Handakuon + 33 Yoon) with visual mnemonics, anime dialogue examples, and native audio |
| 📚 **Structured Curriculum** | **73 interactive lessons** (13 Kana + 60 Pre-N5 / N5 / N4 / N3 lessons), including **367 core words, 95 grammar patterns, and 120 tokenized sentences** |
| 🗺️ **512 Japan Survival Vocabulary** | **16 practical Japan travel & daily-life scenes × 32 words = 512 words**, each with custom artwork, pitch accent, and **3-track offline native audio** (Narrator / Shio casual / Phoebe polite) |
| 🎙️ **Offline Native 3.0 Audio Pack** | **6,893 pre-generated studio-quality Japanese MP3 clips** with slow-speed shadowing support—no robotic or missing browser TTS |
| ⚡ **Grammar & Conjugation Lab** | Color-coded **8-form verb & adjective conjugation lab** (Godan, Ichidan, Irregular, i-adj, na-adj), 60-second Grammar Rhythm Battle, and Core Particle Contrast Atlas |
| 🎯 **JLPT N5–N3 Exam Dojo** | Complete **N5, N4 & N3 mock papers** with Kanji/Vocabulary, interactive **★ Star-Sorting** sentence builders, anti-spoiler evidence-highlighted reading, dual-voiced listening, and auto wrong-question notebook |
| 🎵 **Mora-Sync MV Stage & Visual Novel** | Frame-accurate beat-by-beat karaoke for Japanese HD MVs (*MISIA — Everything* 48 lines / *EGOIST — Euterpe* 24 lines) + an **8-episode Sea-Town visual novel** |
| 🎨 **Multi-Theme UI & Bilingual SEO** | Switch instantly between **Persona-5 / Future-Pop / Minimalist** themes, 2.5D LIVE dual companions (Shio & Phoebe), and dedicated English (`/en`) & Chinese (`/`) pages |

---

## 🖼️ Feature Showcase & Screenshots

### 1. Interactive Sea-Town Dual-Companion Lobby (`/`)

<img src="./docs/screenshots/01-home-lobby.png" alt="KUJIRA Interactive Sea-Town Lobby" width="100%" />

- **2.5D LIVE Companions (Shio & Phoebe)**: Interactive breathing characters with 48 collectible outfits and 4 atmospheric sea-town scenes (Coastal Station, Sakura Campus, Sea-Breeze Cafe, Summer Fireworks).
- **Daily Japanese Phrase**: Curated practical phrase each day with furigana, pitch accent contour, native 3.0 playback, and breakdown.
- **One-Click Command Panel**: Direct entry to the 8-episode story, 73-lesson roadmap, 512 survival vocabulary, JLPT mock exams, SRS 3D flashcards, codex, and MV lyric stage—plus a distraction-free Minimalist Mode toggle.

---

### 2. 512 Japan Survival Vocabulary — 16 Real-Life Scenes (`/vocab` · `/en/vocab`)

<img src="./docs/screenshots/02-vocab-scenarios.png" alt="512 Japan Survival Vocabulary across 16 Scenes" width="100%" />

Master the exact words you need in Japan across **16 real-world scenarios** (Convenience Store, Ramen & Cafe, Train & Directions, Anime & J-Drama Slang, Socializing, Shopping & Tax-Free, Campus & Office, Hotel & Emergencies, Izakaya, Onsen & Shrines, etc.):
- **5 Active Study Modes**: Auto Guided Flow (hands-free), Blind-Listening Swipe, Scene Survival Roleplay, Speed Listening Rush, and Free Dictionary Browser.
- **3-Track Native Audio**: Compare Standard Narrator, Shio (casual speech), and Phoebe (polite keigo) on every entry.
- **Instant Global Search & JLPT Level Filter**: Filter across all 512 entries by Kanji, Kana, Romaji, English/Chinese, or `N5 / N4 / N3`.

---

### 3. Japanese Grammar & Conjugation Lab (`/grammar` · `/en/grammar`)

<img src="./docs/screenshots/03-grammar-lab.png" alt="Japanese Grammar and Conjugation Lab" width="100%" />

Conquer the two biggest hurdles in Japanese self-study—**verb/adjective conjugations** and **particle nuances**:
- **8-Second Rhythm Battle**: Rapid-fire active recall drills to build instant reflexes for て-form, ない-form, た-form, Potential, Passive, and Causative forms.
- **Color-Coded 8-Form Conjugation Lab**: Visual stem/ending breakdown across Godan, Ichidan, Suru/Kuru irregular verbs, and い/な adjectives.
- **Core Particle Contrast Atlas**: Side-by-side nuance comparisons (`は vs が`, `に vs で`, `を vs へ`, `から vs まで`) with real contextual examples.
- **Complete 95-Pattern Grammar Roadmap**: Every N5–N3 grammar formula indexed with clickable native example audio.

---

### 4. JLPT N5–N3 Exam Masterclass Dojo (`/exam` · `/en/exam`)

<img src="./docs/screenshots/04-jlpt-exam.png" alt="JLPT N5-N3 Mock Exam Dojo" width="100%" />

Realistic JLPT exam practice designed for genuine comprehension rather than guessing:
- **All 4 Official Sections**: Kanji & Vocabulary, Grammar & **interactive ★ Star-Sorting** block assembly, **anti-spoiler evidence-highlighted reading comprehension**, and **dual-voiced listening dialogues**.
- **4-Step Mistake Breakdown**: Every option is explained clearly after submission so you understand why distractors fail.
- **Automatic Wrong-Question Notebook**: Missed questions are automatically logged for targeted review before exam day.

---

### 5. Mora-Synced Japanese MV Karaoke & 8-Episode Visual Novel (`/story` · `/en/story`)

<img src="./docs/screenshots/05-mv-karaoke-story.png" alt="Mora-Synced Japanese MV Karaoke Stage" width="100%" />

Train natural rhythm, pitch, and listening comprehension with real Japanese songs and story episodes:
- **Frame-Accurate Mora Synchronization**: Every beat highlights its exact kana, romaji, and phonetic guide in real time as the MV plays.
- **Built-In Singing & Shadowing Controls**: One-click Skip Intro, `0.75×` slow loop, single-line repeat, and expandable line-by-line grammar & vocabulary notes.
- **8-Episode Sea-Town Visual Novel**: Practice conversational Japanese through branching seaside dialogues with click-to-inspect tokens.

---

### 6. 104 Kana Chart & Core Codex (`/library` · `/en/library`)

<img src="./docs/screenshots/06-kana-codex.png" alt="104 Hiragana and Katakana Interactive Chart" width="100%" />

Your always-on Japanese reference library:
- **Interactive 104-Kana Chart**: Toggle Hiragana/Katakana with live mastery coloring; click any character for custom visual mnemonics, pronunciation tips, and two voiced anime/J-drama lines.
- **Full Reference Index**: Searchable 367-word core dictionary, 95 grammar formulas, and 12 real J-drama/anime dialogue excerpts.

---

### 7. Ebbinghaus SM-2 3D Flip Flashcard Review (`/review`)

<img src="./docs/screenshots/07-srs-review.png" alt="3D Flip SM-2 Spaced Repetition Flashcards" width="100%" />

Scientifically timed active recall powered by the **SM-2 Spaced Repetition Algorithm**:
- Every kana, word, and grammar item studied in lessons or vocab packs is automatically scheduled on your forgetting curve.
- **Interactive 3D Tilting Flip Cards**: Press `Space` (or click) to flip in 3D and rate recall (`1–4`: Forgot / Hard / Good / Easy) to schedule the optimal next review interval.

---

## 🛠️ Tech Stack & Architecture

### Tech Stack
- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript 5.8
- **Styling & Motion**: Tailwind CSS v4 + Framer Motion + GSAP + [React Bits](https://reactbits.dev/) interactive components (`ChromaGrid`, `TiltedCard`, `AccordionGallery`, `BounceCards`)
- **State & Storage**: Zustand with `localStorage` persistence (progress, SRS schedules, wrong-question log, theme preferences)
- **Audio & Sync Engine**: Custom Web Audio SFX synthesizer + offline 3.0 MP3 manifest + frame-accurate mora synchronization (`moraEngine.ts`)
- **Bilingual SEO & AI Discoverability**: Full `zh-CN` & `en` routes with `hreflang`, dynamic 97-URL XML sitemap, JSON-LD schemas, and `llms.txt` / `llms-full.txt`

### Content-Separated Architecture

```text
kotohan-quest/
├── content/                     # Single source of truth for lessons (add lessons via JSON only)
│   ├── course.json              # Full 73-lesson curriculum roadmap
│   ├── course.schema.json       # Schema for course.json
│   ├── lesson.schema.json       # Schema for individual lessons
│   └── lessons/                 # pre-01..12 / n5-01..24 / n4-01..12 / n3-01..12
├── scripts/
│   ├── content.mjs              # Schema validator + generator for src/content/generated.ts
│   ├── optimize-art.mjs         # Batch PNG → responsive WebP pipeline
│   └── gen-*.mjs                # Optional env-driven artwork & offline TTS generation scripts
├── src/
│   ├── app/                     # Next.js App Router pages
│   │   ├── page.tsx             # Interactive sea-town dual-companion lobby
│   │   ├── lesson/[id]/         # Fullscreen interactive lesson player (73 lessons)
│   │   ├── vocab/               # 16-scene 512 survival vocabulary hub
│   │   ├── grammar/             # 8-form conjugation lab & particle atlas
│   │   ├── exam/                # JLPT N5–N3 mock exam dojo
│   │   ├── story/               # Mora-synced MV karaoke & 8-episode visual novel
│   │   ├── library/             # 104 kana chart, dictionary & dialogue codex
│   │   ├── review/              # SM-2 3D flip spaced-repetition review
│   │   ├── rig/                 # 2.5D LIVE character rig playground
│   │   ├── me/                  # Profile, streak calendar & settings
│   │   └── en/                  # Dedicated English landing pages & SEO routes
│   ├── components/              # UI, lobby, lesson player, vocab/grammar/exam/story studios
│   ├── data/                    # 104 kana, 512 words, JLPT papers, MV timings & audio manifests
│   ├── lib/                     # lessonEngine / srs / moraEngine / audio / i18n / seoSchema
│   └── store/                   # Zustand persisted stores
├── public/
│   ├── art/                     # Optimized WebP scenes, sprites & word illustrations
│   ├── audio/                   # 6,893 offline native Japanese MP3 voice clips
│   └── media/                   # Demo MV media assets
└── docs/screenshots/            # High-resolution README screenshots
```

---

## 🚀 Quick Start & Self-Hosting

### Prerequisites
- Node.js `>= 20.x`
- npm `>= 10.x`

### 1. Clone & Run Locally

```bash
git clone https://github.com/yvze233-commits/kotohan-quest.git
cd kotohan-quest

# Install dependencies
npm install

# Validate all 60 JSON lessons & generate lesson index (also runs automatically in dev/build)
npm run content

# Start local development server (http://localhost:3000 & http://localhost:3000/en)
npm run dev
```

### 2. Production Build

```bash
npm run build
npm run start
```

### 3. Static Site Export (Cloudflare Pages / Vercel / Nginx / Static CDN)

```bash
# macOS / Linux
NEXT_EXPORT=1 npm run build

# Windows PowerShell
$env:NEXT_EXPORT="1"; npm run build
```

Static output is generated in `out/` and ready to serve from any static host.

### 4. Contributing New Lessons (No Code Required)

All curriculum data lives in [`content/lessons/`](./content/lessons/) backed by strict JSON schemas:
1. Add or edit a lesson JSON file in `content/lessons/`.
2. Run `npm run content:check` to validate schema structure, token alignment, and distractors.
3. Open a Pull Request. See [`content/README.md`](./content/README.md) for authoring guidelines.

---

## 🗺️ Roadmap

- [x] 104 Kana visual codex + 73 structured lessons (Pre-N5 → JLPT N3)
- [x] 512 Japan survival words across 16 scenes + 6,893 offline 3.0 native MP3 clips
- [x] 8-form verb/adjective conjugation lab + JLPT N5–N3 mock exam dojo
- [x] Frame-accurate mora-synced MV karaoke + 8-episode interactive visual novel
- [x] Bilingual Chinese & English routes (`/`, `/en`) with full SEO & `llms.txt`
- [ ] JLPT N2 lessons and mock exam papers
- [ ] Optional cloud sync for cross-device SRS & wrong-question history
- [ ] PWA offline installation & local media caching

---

## 🤝 Contributing & License

- Issues, audio/translation corrections, and Pull Requests are warmly welcome!
- The source code and original curriculum structure are open-sourced under the **[MIT License](./LICENSE)**.
- Notice: Demo music video clips in `public/media/` are included strictly for educational mora-synchronization demonstration; all rights to the original songs and footage belong to their respective copyright holders. Replace with your own licensed media for commercial deployments.

<div align="center">
  <br />
  If KUJIRA helps your Japanese journey, please consider giving it a ⭐ <b>Star</b>!
</div>

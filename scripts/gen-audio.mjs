#!/usr/bin/env node
/**
 * 一次性批量预生成全站所有日语发音 MP3 到 public/audio/<hash>.mp3，
 * 并生成静态映射表 src/data/audioManifest.ts，实现 100% 本地静态播放、零运行时 API 费用。
 *
 * 用法：
 *   node scripts/gen-audio.mjs --dry-run          # 仅统计去重后的音频总数
 *   $env:VOLC_TTS_API_KEY="..."; $env:VOLC_TTS_SPEAKER_ID="YOUR_SPEAKER_ID"; node scripts/gen-audio.mjs
 */
import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/audio");
const MANIFEST_PATH = path.join(ROOT, "src/data/audioManifest.ts");
const MODEL_ID = process.env.VOLC_TTS_MODEL_ID || "doubao-seed-tts-3.0";

const DRY_RUN = process.argv.includes("--dry-run");
const FORCE = process.argv.includes("--force");
const API_KEY = process.env.VOLC_TTS_API_KEY;
const SPEAKER_ID = process.env.VOLC_TTS_SPEAKER_ID || "multi_female_bv522_v3_uranus_bigtts";
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 5));

const normalizeKey = (s) => s.trim().replace(/\s+/g, " ");
const kataToHira = (s) =>
  s.replace(/[\u30A1-\u30F6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
const hashOf = (text) => createHash("sha1").update(text).digest("hex").slice(0, 12);

/** 收集所有需要发音的文本：canonicalText -> Set<aliasKeys> */
const canonicalMap = new Map();
function addText(raw, canonicalOverride) {
  if (typeof raw !== "string") return;
  const key = normalizeKey(raw);
  if (!key) return;
  const canonical = normalizeKey(canonicalOverride ?? key);
  if (!canonicalMap.has(canonical)) canonicalMap.set(canonical, new Set());
  canonicalMap.get(canonical).add(key);
  canonicalMap.get(canonical).add(canonical);
}

/* 1. 五十音 104 音（平/片假名读音一致，共享同一份旁白 3.0 MP3！） */
const gojuonSrc = readFileSync(path.join(ROOT, "src/data/gojuonFull.ts"), "utf8");
for (const m of gojuonSrc.matchAll(/\[\s*"([\u3040-\u309F]+)"\s*,\s*"([\u30A0-\u30FF]+)"\s*,\s*"([a-z]+)"/g)) {
  addText(m[1], m[1]);
  addText(m[2], m[1]);
}

/* 2. 假名助记词（src/data/kanaArt.ts） */
const kanaArtSrc = readFileSync(path.join(ROOT, "src/data/kanaArt.ts"), "utf8");
for (const m of kanaArtSrc.matchAll(/^\s*[a-z]+:\s*\[\s*"([^"]+)"\s*,\s*"([^"]+)"/gm)) {
  addText(m[1]);
}

/* 3. 假名动漫台词 & 每日一句（src/data/kanaScenes.ts） */
const kanaScenesSrc = readFileSync(path.join(ROOT, "src/data/kanaScenes.ts"), "utf8");
for (const m of kanaScenesSrc.matchAll(/jp:\s*"([^"]+)"[\s\S]*?kana:\s*"([^"]+)"/g)) {
  addText(m[2]);
  addText(m[1], m[2]);
}
for (const m of kanaScenesSrc.matchAll(/\bkana:\s*"([^"]+)"/g)) {
  addText(m[1]);
}

/* 4. 影视动漫素材库（src/data/dramaScenes.ts） */
const dramaSrc = readFileSync(path.join(ROOT, "src/data/dramaScenes.ts"), "utf8");
for (const m of dramaSrc.matchAll(/\bkana:\s*"([^"]+)"/g)) {
  addText(m[1]);
}

/* 5. 促音/长音课程示范词 & 最小对立组（src/data/course.ts） */
const courseSrc = readFileSync(path.join(ROOT, "src/data/course.ts"), "utf8");
const specialSection = courseSrc.slice(courseSrc.indexOf("export const SPECIAL_POINTS"));
for (const m of specialSection.matchAll(/\bjp:\s*"([^"]+)"/g)) {
  addText(m[1]);
}

/* 6. 全部 JSON 课程（content/lessons/*.json） */
const lessonDir = path.join(ROOT, "content/lessons");
for (const file of readdirSync(lessonDir).filter((f) => f.endsWith(".json")).sort()) {
  const L = JSON.parse(readFileSync(path.join(lessonDir, file), "utf8").replace(/^\uFEFF/, ""));
  for (const w of L.words ?? []) {
    addText(w.kana);
    if (w.word && w.word !== w.kana) addText(w.word, w.kana);
    if (w.example?.kana) addText(w.example.kana);
    if (w.example?.jp) addText(w.example.jp, w.example.kana);
  }
  for (const g of L.grammar ?? []) {
    for (const ex of g.examples ?? []) {
      addText(ex.kana);
      if (ex.jp) addText(ex.jp, ex.kana);
    }
  }
  for (const s of L.sentences ?? []) {
    addText(s.kana);
    if (s.jp) addText(s.jp, s.kana);
    for (const tk of s.tokens ?? []) {
      addText(tk.t);
    }
    for (const d of s.distractors ?? []) {
      if (/[\u3040-\u30FF\u4E00-\u9FAF]/.test(d)) addText(d);
    }
  }
  for (const ex of L.exercises ?? []) {
    if (ex.type === "listen" && ex.speak) addText(ex.speak);
    if (ex.type === "choice" && ex.promptKana) addText(ex.promptKana);
    if (ex.type === "dialogue") {
      // 使用带汉字的自然日文原句送入 TTS，避免纯平假名导致「は/へ」助词误读
      if (ex.lineJp) {
        addText(ex.lineJp);
        if (ex.lineKana) addText(ex.lineKana, ex.lineJp);
      } else if (ex.lineKana) {
        addText(ex.lineKana);
      }
    }
    for (const opt of ex.options ?? []) {
      if (typeof opt === "string" && /[\u3040-\u30FF]/.test(opt)) addText(opt);
    }
  }
  if (L.reading) {
    for (const line of L.reading.lines ?? []) {
      // 使用带汉字的自然日文原句送入 TTS（修复「勝つのは無理かもしれない」中 は 被误读为 ha 的问题）
      if (line.jp) {
        addText(line.jp);
        if (line.kana) addText(line.kana, line.jp);
      } else if (line.kana) {
        addText(line.kana);
      }
    }
    for (const q of L.reading.questions ?? []) {
      for (const opt of q.options ?? []) {
        if (typeof opt === "string" && /[\u3040-\u30FF]/.test(opt)) addText(opt);
      }
    }
  }
}

/* 7. 全站 255 词 × 3 场景扩展例句（src/data/scenarios/*.ts） */
const scenarioDir = path.join(ROOT, "src/data/scenarios");
if (existsSync(scenarioDir)) {
  for (const file of readdirSync(scenarioDir).filter((f) => f.endsWith(".ts") && f !== "types.ts").sort()) {
    const src = readFileSync(path.join(scenarioDir, file), "utf8");
    for (const m of src.matchAll(/\bjp:\s*"([^"]+)"[\s\S]*?\bkana:\s*"([^"]+)"/g)) {
      addText(m[2]);
      addText(m[1], m[2]);
    }
  }
}

/* 8. 个人中心试听语 */
addText("こんにちは、いっしょにがんばりましょう！");

/* 9. 语法变形工坊 & 助词全景图（src/data/grammarLabData.ts） */
const grammarLabFile = path.join(ROOT, "src/data/grammarLabData.ts");
if (existsSync(grammarLabFile)) {
  const glSrc = readFileSync(grammarLabFile, "utf8");
  for (const m of glSrc.matchAll(/\bfull:\s*"([^"]+)"[\s\S]{0,120}?\bkana:\s*"([^"]+)"/g)) {
    const cleanFull = m[1].replace(/\s*\+\s*名词/g, "").trim();
    if (cleanFull) addText(cleanFull);
    if (m[2]) addText(m[2], cleanFull || m[2]);
  }
  for (const m of glSrc.matchAll(/\bexampleJp:\s*"([^"]+)"[\s\S]{0,160}?\bexampleKana:\s*"([^"]+)"/g)) {
    addText(m[1]);
    addText(m[2], m[1]);
  }
  for (const m of glSrc.matchAll(/\bjp:\s*"([^"]+)"[\s\S]{0,160}?\bkana:\s*"([^"]+)"/g)) {
    addText(m[1]);
    addText(m[2], m[1]);
  }
}

/* 合并纯片假名与平假名重复项 */
const merged = new Map();
for (const [canon, aliases] of canonicalMap.entries()) {
  const hira = kataToHira(canon);
  const target = canonicalMap.has(hira) ? hira : canon;
  if (!merged.has(target)) merged.set(target, new Set());
  for (const a of aliases) merged.get(target).add(a);
}

const allCanonicals = [...merged.keys()].sort();
const existingCount = FORCE ? 0 : allCanonicals.filter((t) => existsSync(path.join(OUT_DIR, `${hashOf(t)}.mp3`))).length;
const pending = FORCE ? allCanonicals : allCanonicals.filter((t) => !existsSync(path.join(OUT_DIR, `${hashOf(t)}.mp3`)));

console.log(
  `🎙️  全站去重后共 ${allCanonicals.length} 条唯一日语音频（音色：${SPEAKER_ID} / ${MODEL_ID}，待生成 ${pending.length} 条）`
);

if (DRY_RUN) {
  process.exit(0);
}

if (!API_KEY) {
  console.error("❌ 缺少环境变量 VOLC_TTS_API_KEY");
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });

async function fetchOne(text) {
  const dest = path.join(OUT_DIR, `${hashOf(text)}.mp3`);
  const url = `https://voice.cn-beijing.volces.com/api/v3/text-to-speech/${SPEAKER_ID}/streaming`;
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Api-Key": API_KEY,
          "X-Api-Request-Id": randomUUID(),
        },
        body: JSON.stringify({
          text,
          model_id: MODEL_ID,
          enable_subtitle: false,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text().catch(() => "")).slice(0, 140)}`);
      const raw = await res.text();
      const chunks = [];
      for (const line of raw.split(/\r?\n/)) {
        const tr = line.trim();
        if (!tr) continue;
        let j;
        try {
          j = JSON.parse(tr);
        } catch {
          continue;
        }
        if (j.event === "error" || j.error) {
          throw new Error(`API error: ${j.error?.message || tr.slice(0, 120)}`);
        }
        if (j.event === "audio" && j.audio) {
          chunks.push(Buffer.from(j.audio, "base64"));
        }
      }
      if (chunks.length === 0) throw new Error("Empty MP3 stream");
      writeFileSync(dest, Buffer.concat(chunks));
      return;
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
    }
  }
  throw lastErr;
}

let idx = 0;
let ok = 0;
let fail = 0;
const t0 = Date.now();

async function worker() {
  while (idx < pending.length) {
    const i = idx++;
    const text = pending[i];
    try {
      await fetchOne(text);
      ok += 1;
      if (ok % 25 === 0 || ok === pending.length) {
        const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
        console.log(`✅ 进度 ${ok} / ${pending.length} (${elapsed}s)`);
      }
    } catch (e) {
      fail += 1;
      console.error(`❌ [${text}]: ${e.message}`);
    }
  }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, pending.length) }, worker));

/* 生成静态音频清单 src/data/audioManifest.ts（仅收录磁盘上真实存在的 MP3） */
const lines = [
  "// ⚠️ 由 scripts/gen-audio.mjs 自动生成，请勿手动修改。",
  "export const AUDIO_MANIFEST: Record<string, string> = {",
];
let mappedCount = 0;
const emittedKeys = new Set();
for (const [canon, aliases] of merged.entries()) {
  const h = hashOf(canon);
  if (!existsSync(path.join(OUT_DIR, `${h}.mp3`))) continue;
  const rel = `/audio/${h}.mp3`;
  for (const key of aliases) {
    if (emittedKeys.has(key)) continue;
    emittedKeys.add(key);
    lines.push(`  ${JSON.stringify(key)}: ${JSON.stringify(rel)},`);
    mappedCount += 1;
  }
}
lines.push("};");
lines.push(`export const AUDIO_FILE_COUNT = ${allCanonicals.filter((t) => existsSync(path.join(OUT_DIR, `${hashOf(t)}.mp3`))).length};`);
lines.push("");
writeFileSync(MANIFEST_PATH, lines.join("\n"), "utf8");

console.log(`\n🎉 完成：本次成功 ${ok} 条，失败 ${fail} 条，已生成 ${path.relative(ROOT, MANIFEST_PATH)}（${mappedCount} 条映射）`);
if (fail > 0) process.exit(1);

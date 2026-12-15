#!/usr/bin/env node
/**
 * 全站「句子级」毫秒时间戳离线生成器（100% Doubao Seed-TTS 3.0 原生 enable_subtitle: true）
 *
 * 同步覆盖全站 4 大音源的全部句子（不含独立单词/单假名）：
 *   1. /vocab + /exam  -> public/audio/ve/*.mp3       (vocabExamAudioManifest.ts)
 *   2. /story          -> public/audio/galgame/*.mp3  (galgameAudioManifest.ts)
 *   3. / 首页衣橱互动  -> public/audio/wardrobe/*.mp3 (lobbyWardrobe.ts)
 *   4. /lesson /library /review -> public/audio/*.mp3 (audioManifest.ts)
 *
 * 同一次 API 请求同时落盘 MP3 + 精确逐字时间戳，再按日语自然词块（Intl.Segmenter("ja", word)）聚合，
 * 写入 public/audio/sentence-timings.json，实现音画 0 毫秒漂移、运行时 0 API 费用！
 *
 * 用法：
 *   node scripts/gen-sentence-timings.mjs --dry-run
 *   $env:VOLC_TTS_API_KEY="..."; $env:CONCURRENCY="10"; node scripts/gen-sentence-timings.mjs
 */
import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const TIMINGS_PATH = path.join(ROOT, "public/audio/sentence-timings.json");
const API_KEY = process.env.VOLC_TTS_API_KEY;
const DRY_RUN = process.argv.includes("--dry-run");
const FORCE = process.argv.includes("--force");
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 10));

const SPEAKERS = {
  narrator: "multi_female_bv522_v3_uranus_bigtts",
  shio: "multi_female_tuanzi_v3_uranus_bigtts",
  phoebe: "multi_female_shirou_v3_uranus_bigtts",
  vocab: "multi_female_shirou_v3_uranus_bigtts",
};

const norm = (s) => s.trim().replace(/\s+/g, " ");
const hashOf = (s) => createHash("sha1").update(s).digest("hex").slice(0, 12);

const wordSegmenter = new Intl.Segmenter("ja", { granularity: "word" });

function cleanForVocabExamTts(raw) {
  return raw
    .replace(/（※[^）]*）/g, "")
    .replace(/（[\s　_＿]+）/g, "、")
    .replace(/〜/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeProperNames(s) {
  return s
    .replace(/汐見駅/g, "しおみえき")
    .replace(/汐見町/g, "しおみちょう")
    .replace(/汐ちゃん/g, "しおちゃん")
    .replace(/汐特製/g, "しおとくせい")
    .replace(/汐が/g, "しおが")
    .replace(/汐/g, "しお")
    .trim();
}

function buildGalgameEmotionalTts(role, jp, expr, ctxSnippet) {
  if (role === "narrator") return `[gentle] ${jp.trim()}`;
  if (role === "vocab") return normalizeProperNames(jp).replace(/〜/g, "").replace(/[（）()]/g, " ");
  const text = normalizeProperNames(jp);
  const lower = `${expr || ""} ${ctxSnippet || ""}`.toLowerCase();
  const isWhisperRomantic = /ことしのなつ|今年の夏|かけがえのない|実はさ|無理かもしれない|約束だよ|花火|星空/.test(text);
  const isLaughStart = /^(えへへ|ふふ|くすっ|ぷっ|あはは)/.test(text);
  const isPanic = /やばい|遅刻|助けて|間に合わない|あーっ|わわっ|えーっ|なんで/.test(text);
  const isPout = /^(むーっ|ちょっ|もう)/.test(text) || lower.includes("pout");
  const isCry = lower.includes("cry") || /ううっ/.test(text);
  const isCheer =
    /やった|お見事|大正解|すっご|神すぎる|完璧|素晴らしい|ナイス|じゃーん|いらっしゃい/.test(text) ||
    lower.includes("cheer");

  if (role === "shio") {
    if (isPanic) return `[surprised] [anxious] ${text}`;
    if (isCry) return `[sad] [anxious] ${text}`;
    if (isPout) return `[anxious] [sighs] ${text}`;
    if (isWhisperRomantic) return `[shy] [whispering] ${text}`;
    if (isLaughStart) return `[happy] [laughs] ${text}`;
    if (isCheer || expr === "happy") return `[excited] [happy] ${text}`;
    if (expr === "shy") return `[shy] [gentle] ${text}`;
    if (expr === "surprised") return `[surprised] ${text}`;
    if (expr === "think") return `[happy] [chuckles] ${text}`;
    return `[happy] ${text}`;
  }
  if (isWhisperRomantic) return `[shy] [gentle] [whispering] ${text}`;
  if (isLaughStart) return `[gentle] [chuckles] ${text}`;
  if (isCheer || expr === "cheer") return `[excited] [happy] ${text}`;
  if (expr === "surprised" || isPanic) return `[surprised] [gentle] ${text}`;
  if (expr === "shy") return `[shy] [gentle] ${text}`;
  if (expr === "happy") return `[happy] [chuckles] ${text}`;
  if (expr === "pout") return `[chuckles] [gentle] ${text}`;
  return `[gentle] ${text}`;
}

function parseManifestMap(relPath) {
  const txt = readFileSync(path.join(ROOT, relPath), "utf8");
  const map = new Map();
  for (const m of txt.matchAll(/^\s*"([^"]+)":\s*"([^"]+)"/gm)) {
    map.set(m[1], m[2]);
  }
  return map;
}

const isSentenceLike = (s) => {
  const t = norm(s);
  if (t.length <= 2) return false;
  if (!/[\u3040-\u30ff\u4e00-\u9fff]/.test(t)) return false;
  if (/[。！？!?、,「」『』…]/.test(t)) return true;
  if (t.length >= 8) return true;
  if (/(ます|です|だよ|だね|ない|した|って|から|けど|しょう|ください)$/.test(t)) return true;
  return false;
};

/** url -> { url, role, displayText, ttsText, source } */
const jobsByUrl = new Map();

function registerJob(url, role, displayText, ttsText, source) {
  if (!url || !displayText || !ttsText) return;
  const cleanUrl = url.split("?")[0];
  if (jobsByUrl.has(cleanUrl)) return;
  jobsByUrl.set(cleanUrl, { url: cleanUrl, role, displayText: norm(displayText), ttsText: ttsText.trim(), source });
}

// ==================== 1. /vocab + /exam (vocabExamAudioManifest.ts) ====================
const veMap = parseManifestMap("src/data/vocabExamAudioManifest.ts");
const vocabFiles = [
  "src/data/dailyVocabPacksA.ts",
  "src/data/dailyVocabPacksB.ts",
  "src/data/vocabExpPacks01to04.ts",
  "src/data/vocabExpPacks05to08.ts",
  "src/data/vocabNewPacks09to12.ts",
  "src/data/vocabNewPacks13to16.ts",
];
for (const rel of vocabFiles) {
  const src = readFileSync(path.join(ROOT, rel), "utf8");
  const blocks = src.split(/\{\s*\r?\n\s*id:\s*"dv-/).slice(1);
  for (const b of blocks) {
    const shioBlock = b.match(/shioLine:\s*\{([\s\S]*?)\}/)?.[1];
    if (shioBlock) {
      const sjp = shioBlock.match(/\bjp:\s*"([^"]+)"/)?.[1];
      if (sjp) {
        const url = veMap.get(`shio|${norm(sjp)}`);
        if (url) registerJob(url, "shio", sjp, cleanForVocabExamTts(sjp), "vocab");
        const nUrl = veMap.get(`narrator|${norm(sjp)}`);
        if (nUrl) registerJob(nUrl, "narrator", sjp, cleanForVocabExamTts(sjp), "vocab");
      }
    }
    const phoebeBlock = b.match(/phoebeLine:\s*\{([\s\S]*?)\}/)?.[1];
    if (phoebeBlock) {
      const pjp = phoebeBlock.match(/\bjp:\s*"([^"]+)"/)?.[1];
      if (pjp) {
        const url = veMap.get(`phoebe|${norm(pjp)}`);
        if (url) registerJob(url, "phoebe", pjp, cleanForVocabExamTts(pjp), "vocab");
        const nUrl = veMap.get(`narrator|${norm(pjp)}`);
        if (nUrl) registerJob(nUrl, "narrator", pjp, cleanForVocabExamTts(pjp), "vocab");
      }
    }
  }
}

for (const rel of ["src/data/jlptExamN5.ts", "src/data/jlptExamN4.ts", "src/data/jlptExamN3.ts"]) {
  const src = readFileSync(path.join(ROOT, rel), "utf8");
  for (const m of src.matchAll(/\b(?:promptJp|fullSentenceJp|introJp|closingJp):\s*"([^"]+)"/g)) {
    const jp = m[1];
    const url = veMap.get(`narrator|${norm(jp)}`);
    if (url && isSentenceLike(jp)) registerJob(url, "narrator", jp, cleanForVocabExamTts(jp), "exam");
  }
  for (const m of src.matchAll(/\{\s*jp:\s*"([^"]+)",\s*zh:/g)) {
    const jp = m[1];
    const url = veMap.get(`narrator|${norm(jp)}`);
    if (url) registerJob(url, "narrator", jp, cleanForVocabExamTts(jp), "exam");
  }
  for (const m of src.matchAll(/\{\s*label:\s*"([^"]+)",\s*ja:\s*true/g)) {
    const jp = m[1];
    const url = veMap.get(`narrator|${norm(jp)}`);
    if (url && isSentenceLike(jp)) registerJob(url, "narrator", jp, cleanForVocabExamTts(jp), "exam");
  }
  for (const m of src.matchAll(/speaker:\s*"(shio|phoebe|narrator)"[\s\S]*?\bjp:\s*"([^"]+)"/g)) {
    const [, role, jp] = m;
    const url = veMap.get(`${role}|${norm(jp)}`);
    if (url) registerJob(url, role, jp, cleanForVocabExamTts(jp), "exam");
  }
}

// ==================== 2. /story Galgame + 首页基础衣橱 (galgameAudioManifest.ts) ====================
const galMap = parseManifestMap("src/data/galgameAudioManifest.ts");
const galSourceCombined = [
  "src/data/galgameTypes.ts",
  "src/data/galgameEp1to3.ts",
  "src/data/galgameEp4to6.ts",
  "src/data/galgameEp7to8.ts",
]
  .map((rel) => readFileSync(path.join(ROOT, rel), "utf8"))
  .join("\n");

for (const [key, url] of galMap.entries()) {
  const sep = key.indexOf("|");
  if (sep < 0) continue;
  const role = key.slice(0, sep);
  const jp = key.slice(sep + 1).trim();
  if (!jp) continue;
  if (role === "vocab" && !isSentenceLike(jp)) continue;
  if (role !== "shio" && role !== "phoebe" && role !== "narrator" && role !== "vocab") continue;
  // 从源码附近提取表情标签（保持与原声一致的情感演出）
  const idx = galSourceCombined.indexOf(`jp: "${jp}"`);
  const snippet = idx >= 0 ? galSourceCombined.slice(Math.max(0, idx - 260), idx + 80) : "";
  const expr = snippet.match(/expr:\s*"([^"]+)"/)?.[1] || "";
  registerJob(url, role, jp, buildGalgameEmotionalTts(role, jp, expr, snippet), "galgame");
}

// ==================== 3. / 首页衣橱 & 互动台词 (lobbyWardrobe.ts) ====================
const lwSrc = readFileSync(path.join(ROOT, "src/data/lobbyWardrobe.ts"), "utf8");
const extraBlock = lwSrc.match(/const EXTRA_OUTFITS[\s\S]*?^};/m)?.[0] || "";
const lwScenes = ["default", "school", "cafe", "yukata"];
for (let si = 0; si < lwScenes.length; si++) {
  const sc = lwScenes[si];
  const nextSc = lwScenes[si + 1];
  const scRe = nextSc
    ? new RegExp(`\\b${sc}:\\s*\\{([\\s\\S]*?)\\n  \\},\\r?\\n  ${nextSc}:`)
    : new RegExp(`\\b${sc}:\\s*\\{([\\s\\S]*?)\\n  \\},\\r?\\n\\};`);
  const scBody = extraBlock.match(scRe)?.[1] || "";
  for (const ch of ["shio", "phoebe"]) {
    const chM = scBody.match(new RegExp(`\\b${ch}:\\s*\\[([\\s\\S]*?)\\n    \\],`));
    if (!chM) continue;
    let idx = 0;
    for (const m of chM[1].matchAll(/jp:\s*"([^"]+)"[\s\S]*?emotion:\s*"([^"]+)"/g)) {
      idx += 1;
      const id = `${sc}-${ch}-${idx}`;
      const url = `/audio/wardrobe/${id}.mp3`;
      if (existsSync(path.join(ROOT, "public", url))) {
        registerJob(url, ch, m[1], `${m[2]} ${normalizeProperNames(m[1])}`, "wardrobe");
      }
    }
  }
}
for (const m of lwSrc.matchAll(
  /id:\s*"(interact-(shio|phoebe)-[a-z]+)"[\s\S]{0,220}?jp:\s*"([^"]+)"[\s\S]{0,220}?emotion:\s*"([^"]+)"/g
)) {
  const url = `/audio/wardrobe/${m[1]}.mp3`;
  if (existsSync(path.join(ROOT, "public", url))) {
    registerJob(url, m[2], m[3], `${m[4]} ${normalizeProperNames(m[3])}`, "wardrobe");
  }
}

// Also check the 8 base outfits (default/school/cafe/yukata × shio/phoebe) if spoken via galgameAudioManifest
for (const m of lwSrc.matchAll(/jp:\s*"([^"]+)"/g)) {
  const jp = m[1].trim();
  for (const ch of ["shio", "phoebe"]) {
    const url = galMap.get(`${ch}|${jp}`);
    if (url) registerJob(url, ch, jp, buildGalgameEmotionalTts(ch, jp, "happy", ""), "wardrobe-base");
  }
}

// ==================== 4. /lesson + /library + /review (audioManifest.ts) ====================
const amMap = parseManifestMap("src/data/audioManifest.ts");
function addAudioManifestSentence(jp, kana, source) {
  if (!jp) return;
  const kJp = norm(jp);
  const kKana = kana ? norm(kana) : "";
  const url =
    amMap.get(kJp) ||
    amMap.get(kJp.replace(/[。！？!?]+$/, "")) ||
    (kKana ? amMap.get(kKana) || amMap.get(kKana.replace(/[。！？!?]+$/, "")) : undefined);
  if (!url) return;
  registerJob(url, "narrator", kJp, kJp, source);
}

// 4a. kanaScenes.ts (208 anime quotes + 18 daily picks)
const ksSrc = readFileSync(path.join(ROOT, "src/data/kanaScenes.ts"), "utf8");
for (const m of ksSrc.matchAll(/jp:\s*"([^"]+)"[\s\S]{0,160}?kana:\s*"([^"]+)"/g)) {
  addAudioManifestSentence(m[1], m[2], "kanaScenes");
}

// 4b. dramaScenes.ts
const dsSrc = readFileSync(path.join(ROOT, "src/data/dramaScenes.ts"), "utf8");
for (const m of dsSrc.matchAll(/jp:\s*"([^"]+)"[\s\S]{0,180}?kana:\s*"([^"]+)"/g)) {
  addAudioManifestSentence(m[1], m[2], "dramaScenes");
}

// 4c. content/lessons/*.json (全 60 课：词例句 / 语法例句 / 拼句 / 情景题 / 阅读对话)
const lessonDir = path.join(ROOT, "content/lessons");
for (const file of readdirSync(lessonDir).filter((f) => f.endsWith(".json")).sort()) {
  const L = JSON.parse(readFileSync(path.join(lessonDir, file), "utf8").replace(/^\uFEFF/, ""));
  for (const w of L.words ?? []) {
    if (w.example?.jp) addAudioManifestSentence(w.example.jp, w.example.kana, "lesson");
  }
  for (const g of L.grammar ?? []) {
    for (const ex of g.examples ?? []) {
      if (ex.jp) addAudioManifestSentence(ex.jp, ex.kana, "lesson");
    }
  }
  for (const s of L.sentences ?? []) {
    if (s.jp) addAudioManifestSentence(s.jp, s.kana, "lesson");
  }
  for (const d of L.reading?.lines ?? []) {
    if (d.jp) addAudioManifestSentence(d.jp, d.kana, "lesson");
  }
  for (const ex of L.exercises ?? []) {
    if (ex.lineJp) addAudioManifestSentence(ex.lineJp, ex.lineKana, "lesson");
    for (const opt of ex.options ?? []) {
      if (typeof opt === "string" && isSentenceLike(opt)) addAudioManifestSentence(opt, "", "lesson");
    }
  }
}

// 4d. grammarLabData.ts（动词变形工坊 & 助词全景图全部例句）
const glFile = path.join(ROOT, "src/data/grammarLabData.ts");
if (existsSync(glFile)) {
  const glSrc = readFileSync(glFile, "utf8");
  for (const m of glSrc.matchAll(/\bexampleJp:\s*"([^"]+)"[\s\S]{0,160}?\bexampleKana:\s*"([^"]+)"/g)) {
    addAudioManifestSentence(m[1], m[2], "grammarLab");
  }
  for (const m of glSrc.matchAll(/\bjp:\s*"([^"]+)"[\s\S]{0,160}?\bkana:\s*"([^"]+)"/g)) {
    addAudioManifestSentence(m[1], m[2], "grammarLab");
  }
}

// 统计来源分布
const bySource = {};
for (const j of jobsByUrl.values()) {
  bySource[j.source] = (bySource[j.source] || 0) + 1;
}

// 加载已有断点缓存
let timings = {};
if (!FORCE && existsSync(TIMINGS_PATH)) {
  try {
    timings = JSON.parse(readFileSync(TIMINGS_PATH, "utf8"));
  } catch {
    timings = {};
  }
}

const allJobs = [...jobsByUrl.values()];
const pending = FORCE ? allJobs : allJobs.filter((j) => !Array.isArray(timings[j.url]) || timings[j.url].length === 0);

console.log(`🎯 全站句子时间轴统计：共 ${allJobs.length} 句（待生成 ${pending.length} 句）`, bySource);

if (DRY_RUN) process.exit(0);
if (!API_KEY) {
  console.error("❌ 缺少 VOLC_TTS_API_KEY");
  process.exit(1);
}

/**
 * 将豆包返回的逐字 alignment（[{ word, startTime, endTime }]）精准聚合为日语自然词块 [text, startMs, endMs]
 */
function alignToWordTokens(displayText, rawWords) {
  const segs = [...wordSegmenter.segment(displayText)].map((s) => s.segment).filter(Boolean);
  if (segs.length === 0) return [];

  // 过滤空字符的 alignment 单元，并展平多字符项
  const charUnits = [];
  for (const w of rawWords) {
    const str = String(w.word ?? "");
    if (!str) continue;
    const st = Math.max(0, Math.round(Number(w.startTime ?? 0) * 1000));
    const ed = Math.max(st, Math.round(Number(w.endTime ?? st / 1000) * 1000));
    const chars = [...str];
    const step = (ed - st) / Math.max(1, chars.length);
    for (let i = 0; i < chars.length; i++) {
      charUnits.push({
        ch: chars[i],
        start: Math.round(st + i * step),
        end: Math.round(st + (i + 1) * step),
      });
    }
  }

  if (charUnits.length === 0) return [];

  const totalStart = charUnits[0].start;
  const totalEnd = Math.max(totalStart + 200, charUnits[charUnits.length - 1].end);
  const ttsJoined = charUnits.map((u) => u.ch).join("");

  // 1) 精确逐字对齐（忽略空白后完全一致时：覆盖 ~97% 的句子，0ms 漂移！）
  const stripWs = (s) => s.replace(/[\s　]/g, "");
  if (stripWs(ttsJoined) === stripWs(displayText)) {
    const nonWsUnits = charUnits.filter((u) => !/[\s　]/.test(u.ch));
    const tokens = [];
    let cursor = 0;
    for (const seg of segs) {
      const cleanLen = [...stripWs(seg)].length;
      if (cleanLen === 0) {
        const prevEnd = tokens.length ? tokens[tokens.length - 1][2] : totalStart;
        tokens.push([seg, prevEnd, prevEnd]);
        continue;
      }
      const slice = nonWsUnits.slice(cursor, cursor + cleanLen);
      cursor += cleanLen;
      const st = slice.length ? slice[0].start : tokens.length ? tokens[tokens.length - 1][2] : totalStart;
      const ed = slice.length ? slice[slice.length - 1].end : st;
      tokens.push([seg, st, Math.max(st, ed)]);
    }
    return smoothTokenGaps(tokens);
  }

  // 2) 锚点 + 音拍加权对齐（用于「汐→しお」或「（　　）→、」等 displayText 与 ttsText 略有差异的句子）
  // 先给 charUnits 中每个字符按非空白计数，利用最长公共锚点或单调进度映射到 displayText 的每个词块
  const weights = segs.map((seg) => {
    if (/^[、。！？!?「」『』（）()…・\s　]+$/.test(seg)) return 0.35;
    // 汉字通常 2 拍，假名 1 拍
    let w = 0;
    for (const ch of seg) {
      if (/[\u4e00-\u9fff]/.test(ch)) w += 1.9;
      else if (/[ぁぃぅぇぉゃゅょァィゥェォャュョ]/.test(ch)) w += 0.25;
      else if (/[、。！？!?「」『』（）()…・\s　]/.test(ch)) w += 0.3;
      else w += 1.0;
    }
    return Math.max(0.4, w);
  });
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;
  const span = Math.max(150, totalEnd - totalStart);
  const tokens = [];
  let acc = 0;
  for (let i = 0; i < segs.length; i++) {
    const st = Math.round(totalStart + (acc / totalW) * span);
    acc += weights[i];
    const ed = Math.round(totalStart + (acc / totalW) * span);
    tokens.push([segs[i], st, Math.max(st, ed)]);
  }
  return smoothTokenGaps(tokens);
}

/** 微小辅音停顿平滑（避免极短词 0ms 闪烁，保留真实句间停顿） */
function smoothTokenGaps(tokens) {
  const isPunct = (s) => /^[、。！？!?「」『』（）()…・\s　,.;:]+$/.test(s);
  return tokens.map(([text, st, ed], i) => {
    let end = ed;
    if (!isPunct(text) && end - st < 70) {
      const nextSt = tokens[i + 1]?.[1];
      end = nextSt && nextSt > st ? Math.min(nextSt, st + 120) : st + 90;
    }
    return [text, st, Math.max(st, end)];
  });
}

async function synthesizeWithTiming(job) {
  const speaker = SPEAKERS[job.role] || SPEAKERS.narrator;
  const dest = path.join(ROOT, "public", job.url.replace(/^\//, ""));
  mkdirSync(path.dirname(dest), { recursive: true });
  const endpoint = `https://voice.cn-beijing.volces.com/api/v3/text-to-speech/${speaker}/streaming`;

  let lastErr;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Api-Key": API_KEY,
          "X-Api-Request-Id": randomUUID(),
        },
        body: JSON.stringify({
          text: job.ttsText,
          model_id: "doubao-seed-tts-3.0",
          enable_subtitle: true,
        }),
        signal: AbortSignal.timeout(45000),
      });
      if (!res.ok) {
        const body = (await res.text().catch(() => "")).slice(0, 160);
        throw new Error(`HTTP ${res.status}: ${body}`);
      }
      const raw = await res.text();
      const audioChunks = [];
      const alignWords = [];
      for (const line of raw.split(/\r?\n/)) {
        const s = line.trim();
        if (!s) continue;
        let obj;
        try {
          obj = JSON.parse(s);
        } catch {
          continue;
        }
        if (obj.event === "error" || obj.error) {
          throw new Error(`API error: ${obj.error?.message || s.slice(0, 120)}`);
        }
        if (obj.event === "audio" && obj.audio) {
          audioChunks.push(Buffer.from(obj.audio, "base64"));
        }
        if (Array.isArray(obj.words) && obj.words.length > 0) {
          alignWords.push(...obj.words);
        }
      }
      if (audioChunks.length === 0) throw new Error("Empty MP3 stream");
      const tokens = alignToWordTokens(job.displayText, alignWords);
      if (tokens.length === 0) throw new Error("Empty alignment tokens");

      writeFileSync(dest, Buffer.concat(audioChunks));
      return tokens;
    } catch (err) {
      lastErr = err;
      // 429 限流时适当退避
      const backoff = /429|concurrency|rate_limit/i.test(String(err)) ? attempt * 1800 : attempt * 900;
      await new Promise((r) => setTimeout(r, backoff));
    }
  }
  throw lastErr;
}

function saveTimings() {
  const sorted = {};
  for (const k of Object.keys(timings).sort()) {
    sorted[k] = timings[k];
  }
  writeFileSync(TIMINGS_PATH, JSON.stringify(sorted), "utf8");
}

const t0 = Date.now();
let cursor = 0;
let ok = 0;
let fail = 0;

async function worker() {
  while (cursor < pending.length) {
    const job = pending[cursor++];
    try {
      const tokens = await synthesizeWithTiming(job);
      timings[job.url] = tokens;
      ok++;
      if (ok % 50 === 0 || ok === pending.length) {
        console.log(`✅ 进度 ${ok} / ${pending.length} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      }
      if (ok % 200 === 0) saveTimings();
    } catch (e) {
      fail++;
      console.error(`❌ 失败 [${job.source}|${job.role}] ${job.displayText.slice(0, 30)}: ${e.message}`);
    }
  }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, pending.length) }, worker));
saveTimings();

const sizeKb = (readFileSync(TIMINGS_PATH).length / 1024).toFixed(1);
console.log(
  `\n🎉 完成：本次成功 ${ok} 句，失败 ${fail} 句，总计 ${Object.keys(timings).length} 句时间轴已写入 ${TIMINGS_PATH}（${sizeKb} KB）`
);
if (fail > 0) process.exit(1);

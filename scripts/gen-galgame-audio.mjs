#!/usr/bin/env node
/**
 * 一次性批量预生成 Galgame 全部离线本地 MP3（100% 离线，零运行时 TTS 请求、绝不回退用户本地电脑慢速 speechSynthesis！）：
 *   - 鲸鱼娘 · 汐 (shio)      -> multi_female_tuanzi_v3_uranus_bigtts（活泼元气动漫情绪）
 *   - 菲比 (phoebe)           -> multi_female_shirou_v3_uranus_bigtts（温柔优雅日剧情绪）
 *   - 海街旁白 (narrator)     -> multi_female_bv522_v3_uranus_bigtts（温柔治愈故事旁白）
 *   - 词句/例句/词块 (vocab)  -> multi_female_shirou_v3_uranus_bigtts（清晰标准教学发音）
 *
 * 输出：public/audio/galgame/<role>-<hash>.mp3 & src/data/galgameAudioManifest.ts
 * 用法：$env:VOLC_TTS_API_KEY="..."; node scripts/gen-galgame-audio.mjs [--force]
 */
import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/audio/galgame");
const MANIFEST_PATH = path.join(ROOT, "src/data/galgameAudioManifest.ts");
const API_KEY = process.env.VOLC_TTS_API_KEY;
const FORCE = process.argv.includes("--force");
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 6));

const SPEAKERS = {
  shio: "multi_female_tuanzi_v3_uranus_bigtts",
  phoebe: "multi_female_shirou_v3_uranus_bigtts",
  narrator: "multi_female_bv522_v3_uranus_bigtts",
  vocab: "multi_female_shirou_v3_uranus_bigtts",
};

const hashOf = (s) => createHash("sha1").update(s).digest("hex").slice(0, 12);

const storyFiles = [
  path.join(ROOT, "src/data/galgameTypes.ts"),
  path.join(ROOT, "src/data/galgameEp1to3.ts"),
  path.join(ROOT, "src/data/galgameEp4to6.ts"),
  path.join(ROOT, "src/data/galgameEp7to8.ts"),
];
const glossaryFile = path.join(ROOT, "src/data/galgameGlossary.ts");

function normalizeProperNames(s) {
  return s
    .replace(/汐見町/g, "しおみちょう")
    .replace(/汐ちゃん/g, "しおちゃん")
    .replace(/汐特製/g, "しおとくせい")
    .replace(/汐/g, "しお")
    .trim();
}

function buildEmotionalTtsText(role, jp, expr, ctxSnippet) {
  if (role === "narrator") {
    return `[gentle] ${jp.trim()}`;
  }
  if (role === "vocab") {
    return normalizeProperNames(jp).replace(/〜/g, "").replace(/[（）()]/g, " ");
  }

  const text = normalizeProperNames(jp);
  const lower = `${expr || ""} ${ctxSnippet || ""}`.toLowerCase();

  const isWhisperRomantic =
    /ことしのなつ|今年の夏|かけがえのない|実はさ|無理かもしれない|約束だよ|花火|星空/.test(text);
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

const entries = new Map(); // `${role}|${lookupKey}` -> { role, lookupKey, ttsText }
function add(role, lookupKey, speakText, expr = "", ctx = "") {
  if (!SPEAKERS[role] || !lookupKey || !lookupKey.trim()) return;
  const k = lookupKey.trim();
  const s = (speakText && speakText.trim()) || k;
  const mapKey = `${role}|${k}`;
  if (!entries.has(mapKey)) {
    entries.set(mapKey, {
      role,
      lookupKey: k,
      ttsText: buildEmotionalTtsText(role, s, expr, ctx),
    });
  }
}

for (const f of storyFiles) {
  const src = readFileSync(f, "utf8");

  // 1. shio / phoebe 台词
  for (const m of src.matchAll(
    /speaker:\s*"(shio|phoebe)"([\s\S]{0,480}?)jp:\s*"([^"]+)"[\s\S]{0,80}?kana:\s*"([^"]+)"/g
  )) {
    const exprM = m[2].match(/expr:\s*"([a-z]+)"/);
    add(m[1], m[4], m[3], exprM?.[1] || "", m[2]);
  }

  // 2. explore 热点语音
  for (const m of src.matchAll(
    /speaker:\s*"(shio|phoebe)"([\s\S]{0,280}?)lineJp:\s*"([^"]+)"[\s\S]{0,80}?lineKana:\s*"([^"]+)"/g
  )) {
    const exprM = m[2].match(/expr:\s*"([a-z]+)"/);
    add(m[1], m[4], m[3], exprM?.[1] || "", m[2]);
  }

  // 3. compare & outfit previewLine
  for (const m of src.matchAll(
    /\b(shio|phoebe):\s*\{([^}]*?)jp:\s*"([^"]+)"[\s\S]{0,60}?kana:\s*"([^"]+)"/g
  )) {
    const exprM = m[2].match(/expr:\s*"([a-z]+)"/);
    add(m[1], m[4], m[3], exprM?.[1] || "", m[2]);
  }

  // 4. 海街旁白 narrator 中文朗读（multi_female_bv522_v3_uranus_bigtts！）
  for (const m of src.matchAll(/speaker:\s*"narrator"[\s\S]{0,360}?zh:\s*"([^"]+)"/g)) {
    add("narrator", m[1], m[1]);
  }

  // 5. 对话内嵌 vocab 词条 & 造句词块 tokens & 造句目标句 & 玩家选项（全部本地离线，永不回退浏览器 TTS！）
  for (const m of src.matchAll(/\{\s*jp:\s*"([^"]+)",\s*kana:\s*"([^"]+)",\s*zh:/g)) {
    add("vocab", m[2], m[1]);
    add("vocab", m[1], m[1]);
  }
  for (const m of src.matchAll(/\{\s*t:\s*"([^"]+)",\s*zh:\s*"([^"]+)"\s*\}/g)) {
    add("vocab", m[1], m[1]);
  }
  for (const m of src.matchAll(/targetJp:\s*"([^"]+)"[\s\S]{0,60}?targetKana:\s*"([^"]+)"/g)) {
    add("vocab", m[2], m[1]);
    add("vocab", m[1], m[1]);
  }
}

// 6. 专业词典 GLOSSARY_DB 全部词条 + 例句 + 举一反三演练句（全部本地离线 MP3！）
const gSrc = readFileSync(glossaryFile, "utf8");
for (const m of gSrc.matchAll(/jp:\s*"([^"]+)",\s*\r?\n\s*kana:\s*"([^"]+)"/g)) {
  add("vocab", m[2], m[1]);
}
for (const m of gSrc.matchAll(/\{\s*jp:\s*"([^"]+)",\s*kana:\s*"([^"]+)",\s*zh:/g)) {
  add("vocab", m[1], m[1]);
  add("vocab", m[2], m[1]);
}

// 按实际音频文件去重（同一 role + ttsText 复用同一个 MP3，但 manifest 保留所有 lookupKey 映射）
const uniqueDownloads = new Map(); // filename -> { role, ttsText, dest }
const keyToFile = new Map(); // mapKey -> `/audio/galgame/${fname}`

for (const [mapKey, it] of entries.entries()) {
  // 对 shio/phoebe 保持与原 hashOf(lookupKey) 完全兼容，避免重复下载已有 119 条！
  const fname =
    it.role === "shio" || it.role === "phoebe"
      ? `${it.role}-${hashOf(it.lookupKey)}.mp3`
      : `${it.role}-${hashOf(it.ttsText)}.mp3`;
  const dest = path.join(OUT_DIR, fname);
  keyToFile.set(mapKey, `/audio/galgame/${fname}`);
  if (!uniqueDownloads.has(fname)) {
    uniqueDownloads.set(fname, { role: it.role, ttsText: it.ttsText, dest, fname });
  }
}

const allFiles = [...uniqueDownloads.values()];
const pending = allFiles.filter((it) => FORCE || !existsSync(it.dest));

const roleCount = (r) => [...uniqueDownloads.values()].filter((x) => x.role === r).length;
console.log(`🎙️  Galgame 全量离线音频清单：共 ${allFiles.length} 个独立 MP3（待下载 ${pending.length} 个）`);
console.log(`   - 汐 (shio):       ${roleCount("shio")} 条 (${SPEAKERS.shio})`);
console.log(`   - 菲比 (phoebe):   ${roleCount("phoebe")} 条 (${SPEAKERS.phoebe})`);
console.log(`   - 旁白 (narrator): ${roleCount("narrator")} 条 (${SPEAKERS.narrator})`);
console.log(`   - 词句 (vocab):    ${roleCount("vocab")} 条 (${SPEAKERS.vocab})`);

if (pending.length > 0 && !API_KEY) {
  console.error("❌ 缺少环境变量 VOLC_TTS_API_KEY");
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });

async function downloadOne({ role, ttsText, dest }) {
  const spk = SPEAKERS[role];
  const url = `https://voice.cn-beijing.volces.com/api/v3/text-to-speech/${spk}/streaming`;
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
          text: ttsText,
          model_id: "doubao-seed-tts-3.0",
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
        try { j = JSON.parse(tr); } catch { continue; }
        if (j.event === "error" || j.error) throw new Error(j.error?.message || tr.slice(0, 120));
        if (j.event === "audio" && j.audio) chunks.push(Buffer.from(j.audio, "base64"));
      }
      if (chunks.length === 0) throw new Error("Empty MP3");
      writeFileSync(dest, Buffer.concat(chunks));
      return;
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
    }
  }
  throw lastErr;
}

let idx = 0, ok = 0, fail = 0;
const t0 = Date.now();
async function worker() {
  while (idx < pending.length) {
    const it = pending[idx++];
    try {
      await downloadOne(it);
      ok += 1;
      if (ok % 20 === 0 || ok === pending.length) {
        console.log(`✅ 进度 ${ok} / ${pending.length} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      }
    } catch (e) {
      fail += 1;
      console.error(`❌ [${it.role}] ${it.ttsText.slice(0, 26)}: ${e.message}`);
    }
  }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, pending.length) }, worker));

const lines = [
  "// ⚠️ 由 scripts/gen-galgame-audio.mjs 自动生成（含旁白 bv522 + 词句全量离线 MP3），请勿手动修改。",
  "export const GALGAME_AUDIO_MANIFEST: Record<string, string> = {",
];
let mapped = 0;
for (const [mapKey, urlPath] of keyToFile.entries()) {
  const diskPath = path.join(ROOT, "public", urlPath);
  if (!existsSync(diskPath)) continue;
  lines.push(`  ${JSON.stringify(mapKey)}: ${JSON.stringify(urlPath)},`);
  mapped += 1;
}
lines.push("};");
lines.push(`export const GALGAME_AUDIO_COUNT = ${mapped};`);
lines.push("");
writeFileSync(MANIFEST_PATH, lines.join("\n"), "utf8");

console.log(`\n🎉 完成：新下载 ${ok} 条，失败 ${fail} 条，已生成 ${path.relative(ROOT, MANIFEST_PATH)}（共 ${mapped} 条 100% 离线映射）`);
if (fail > 0) process.exit(1);

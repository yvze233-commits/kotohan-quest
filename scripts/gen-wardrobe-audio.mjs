#!/usr/bin/env node
/**
 * 批量预生成首页 40 套新服装专属台词 + 8 条大厅互动语音（共 48 条 100% 离线 Doubao Seed-TTS 3.0 MP3）：
 *   - 汐 (shio):   multi_female_tuanzi_v3_uranus_bigtts（活泼元气动漫情绪）
 *   - 菲比 (phoebe): multi_female_shirou_v3_uranus_bigtts（温柔优雅日剧情绪）
 *
 * 输出：public/audio/wardrobe/{id}.mp3
 * 用法：$env:VOLC_TTS_API_KEY="..."; node scripts/gen-wardrobe-audio.mjs [--force]
 */
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_FILE = path.join(ROOT, "src/data/lobbyWardrobe.ts");
const OUT_DIR = path.join(ROOT, "public/audio/wardrobe");
const API_KEY = process.env.VOLC_TTS_API_KEY;
const FORCE = process.argv.includes("--force");
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 6));

const SPEAKERS = {
  shio: "multi_female_tuanzi_v3_uranus_bigtts",
  phoebe: "multi_female_shirou_v3_uranus_bigtts",
};

function normalizeProperNames(s) {
  return s
    .replace(/汐見駅/g, "しおみえき")
    .replace(/汐見町/g, "しおみちょう")
    .replace(/汐ちゃん/g, "しおちゃん")
    .replace(/汐が/g, "しおが")
    .replace(/汐/g, "しお")
    .trim();
}

// 从 src/data/lobbyWardrobe.ts 精准解析 40 套新服装 + 8 条互动台词
const src = readFileSync(SRC_FILE, "utf8");
const jobs = [];

const scenes = ["default", "school", "cafe", "yukata"];
const chars = ["shio", "phoebe"];

// 解析 EXTRA_OUTFITS 块
const extraBlockMatch = src.match(/const EXTRA_OUTFITS[\s\S]*?^};/m);
if (!extraBlockMatch) {
  console.error("❌ 无法解析 EXTRA_OUTFITS");
  process.exit(1);
}
const extraBlock = extraBlockMatch[0];

for (let si = 0; si < scenes.length; si++) {
  const sc = scenes[si];
  const nextSc = scenes[si + 1];
  const scRe = nextSc
    ? new RegExp(`\\b${sc}:\\s*\\{([\\s\\S]*?)\\n  \\},\\r?\\n  ${nextSc}:`)
    : new RegExp(`\\b${sc}:\\s*\\{([\\s\\S]*?)\\n  \\},\\r?\\n\\};`);
  const scM = extraBlock.match(scRe);
  if (!scM) {
    console.error(`❌ 无法解析场景 ${sc}`);
    process.exit(1);
  }
  const scBody = scM[1];
  for (const ch of chars) {
    const chRe = new RegExp(`\\b${ch}:\\s*\\[([\\s\\S]*?)\\n    \\],`);
    const chM = scBody.match(chRe);
    if (!chM) {
      console.error(`❌ 无法解析 ${sc}.${ch}`);
      process.exit(1);
    }
    let itemIdx = 0;
    for (const m of chM[1].matchAll(/jp:\s*"([^"]+)"[\s\S]*?emotion:\s*"([^"]+)"/g)) {
      itemIdx += 1;
      jobs.push({
        id: `${sc}-${ch}-${itemIdx}`,
        char: ch,
        jp: m[1],
        emotion: m[2],
      });
    }
  }
}

// 解析 LOBBY_INTERACTION_LINES 8 条互动语音
for (const m of src.matchAll(
  /id:\s*"(interact-(shio|phoebe)-[a-z]+)"[\s\S]{0,220}?jp:\s*"([^"]+)"[\s\S]{0,220}?emotion:\s*"([^"]+)"/g
)) {
  jobs.push({
    id: m[1],
    char: m[2],
    jp: m[3],
    emotion: m[4],
  });
}

if (jobs.length !== 48) {
  console.error(`❌ 期望解析 48 条语音，实际解析到 ${jobs.length} 条`);
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });
const pending = jobs.filter((j) => FORCE || !existsSync(path.join(OUT_DIR, `${j.id}.mp3`)));

console.log(`🎙️  首页衣橱 & 互动语音清单：共 ${jobs.length} 条 Seed-TTS 3.0 离线 MP3（待合成 ${pending.length} 条）`);
if (pending.length > 0 && !API_KEY) {
  console.error("❌ 缺少环境变量 VOLC_TTS_API_KEY");
  process.exit(1);
}

async function synthOne(job) {
  const spk = SPEAKERS[job.char];
  const ttsText = `${job.emotion} ${normalizeProperNames(job.jp)}`;
  const url = `https://voice.cn-beijing.volces.com/api/v3/text-to-speech/${spk}/streaming`;
  const dest = path.join(OUT_DIR, `${job.id}.mp3`);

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
    const job = pending[idx++];
    try {
      await synthOne(job);
      ok += 1;
      if (ok % 8 === 0 || ok === pending.length) {
        console.log(`✅ 进度 ${ok} / ${pending.length} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      }
    } catch (e) {
      fail += 1;
      console.error(`❌ [${job.id}]: ${e.message}`);
    }
  }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, pending.length) }, worker));
console.log(`\n🎉 完成：新合成 ${ok} 条，失败 ${fail} 条，输出目录 public/audio/wardrobe/`);
if (fail > 0) process.exit(1);

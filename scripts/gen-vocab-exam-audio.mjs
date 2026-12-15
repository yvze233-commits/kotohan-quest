#!/usr/bin/env node
/**
 * 批量离线合成「高频常用词 (96词×3轨)」+「JLPT N5/N4/N3 真题精讲 (36题全选项+阅读+双人听力)」
 * 全部 Doubao Seed-TTS 3.0 音频到 public/audio/ve/<role>-<hash>.mp3，
 * 并生成静态映射表 src/data/vocabExamAudioManifest.ts。
 *
 * 音色分配（100% 离线，绝不调用用户电脑本地 TTS）：
 *   - narrator: multi_female_bv522_v3_uranus_bigtts（单词旁白 / 真题题干与全部选项 / 听力题干）
 *   - shio:     multi_female_tuanzi_v3_uranus_bigtts（汐 · 动漫口语例句 & 听力真题对话角色）
 *   - phoebe:   multi_female_shirou_v3_uranus_bigtts（菲比 · 礼貌实战例句 & 听力真题对话角色）
 */
import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/audio/ve");
const MANIFEST_PATH = path.join(ROOT, "src/data/vocabExamAudioManifest.ts");
const API_KEY = process.env.VOLC_TTS_API_KEY;
const DRY_RUN = process.argv.includes("--dry-run");
const FORCE = process.argv.includes("--force");
const MANIFEST_ONLY = process.argv.includes("--manifest-only");
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 10));

const SPEAKERS = {
  narrator: "multi_female_bv522_v3_uranus_bigtts",
  shio: "multi_female_tuanzi_v3_uranus_bigtts",
  phoebe: "multi_female_shirou_v3_uranus_bigtts",
};

const norm = (s) => s.trim().replace(/\s+/g, " ");
const hashOf = (s) => createHash("sha1").update(s).digest("hex").slice(0, 12);

/** 清洗 TTS 朗读文本（去掉括号注释/填空符/波形号） */
function cleanForTts(raw) {
  return raw
    .replace(/（※[^）]*）/g, "")
    .replace(/（[\s　_＿]+）/g, "、")
    .replace(/〜/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** 收集任务：key = `${role}|${rawText}` -> { role, ttsText, hash } */
const jobsMap = new Map();
const aliasToUrl = new Map();

function addJob(role, rawText, extraAlias) {
  if (!rawText || typeof rawText !== "string") return;
  const k = norm(rawText);
  if (!k) return;
  const ttsText = cleanForTts(k);
  if (!ttsText) return;
  const h = hashOf(`${role}|${ttsText}`);
  const url = `/audio/ve/${role}-${h}.mp3`;
  if (!jobsMap.has(`${role}|${h}`)) {
    jobsMap.set(`${role}|${h}`, { role, ttsText, hash: h, url });
  }
  aliasToUrl.set(`${role}|${k}`, url);
  if (extraAlias) aliasToUrl.set(`${role}|${norm(extraAlias)}`, url);
}

// 1. 解析全部 16 场景 512 词数据文件
const vocabFiles = [
  path.join(ROOT, "src/data/dailyVocabPacksA.ts"),
  path.join(ROOT, "src/data/dailyVocabPacksB.ts"),
  path.join(ROOT, "src/data/vocabExpPacks01to04.ts"),
  path.join(ROOT, "src/data/vocabExpPacks05to08.ts"),
  path.join(ROOT, "src/data/vocabNewPacks09to12.ts"),
  path.join(ROOT, "src/data/vocabNewPacks13to16.ts"),
];

const imagePaths = new Set();

for (const fp of vocabFiles) {
  if (!existsSync(fp)) continue;
  const src = readFileSync(fp, "utf8");
  for (const m of src.matchAll(/(?:cover|image):\s*"([^"]+)"/g)) imagePaths.add(m[1]);

  // 逐个 word 对象提取（不依赖固定缩进，兼容全部 6 份词库文件）
  const blocks = src.split(/\{\s*\r?\n\s*id:\s*"dv-/).slice(1);
  for (const b of blocks) {
    const jp = b.match(/\bjp:\s*"([^"]+)"/)?.[1];
    const kana = b.match(/\bkana:\s*"([^"]+)"/)?.[1];
    if (jp) addJob("narrator", jp, kana);

    const shioBlock = b.match(/shioLine:\s*\{([\s\S]*?)\}/)?.[1];
    if (shioBlock) {
      const sjp = shioBlock.match(/\bjp:\s*"([^"]+)"/)?.[1];
      const skana = shioBlock.match(/\bkana:\s*"([^"]+)"/)?.[1];
      if (sjp) {
        addJob("shio", sjp, skana);
        addJob("narrator", sjp, skana);
      }
    }

    const phoebeBlock = b.match(/phoebeLine:\s*\{([\s\S]*?)\}/)?.[1];
    if (phoebeBlock) {
      const pjp = phoebeBlock.match(/\bjp:\s*"([^"]+)"/)?.[1];
      const pkana = phoebeBlock.match(/\bkana:\s*"([^"]+)"/)?.[1];
      if (pjp) {
        addJob("phoebe", pjp, pkana);
        addJob("narrator", pjp, pkana);
      }
    }
  }
}

// 2. 解析 jlptExamN5.ts / N4 / N3
const examFiles = [
  path.join(ROOT, "src/data/jlptExamN5.ts"),
  path.join(ROOT, "src/data/jlptExamN4.ts"),
  path.join(ROOT, "src/data/jlptExamN3.ts"),
];

for (const fp of examFiles) {
  const src = readFileSync(fp, "utf8");
  for (const m of src.matchAll(/(?:cover|sceneImage):\s*"([^"]+)"/g)) imagePaths.add(m[1]);

  // promptJp & fullSentenceJp & introJp & closingJp
  for (const m of src.matchAll(/\b(?:promptJp|fullSentenceJp|introJp|closingJp):\s*"([^"]+)"/g)) {
    addJob("narrator", m[1]);
  }
  // reading lines jp
  for (const m of src.matchAll(/\{\s*jp:\s*"([^"]+)",\s*zh:/g)) {
    addJob("narrator", m[1]);
  }
  // options { label: "...", ja: true }
  for (const m of src.matchAll(/\{\s*label:\s*"([^"]+)",\s*ja:\s*true/g)) {
    addJob("narrator", m[1]);
  }
  // listening turns
  for (const m of src.matchAll(/speaker:\s*"(shio|phoebe|narrator)"[\s\S]*?\bjp:\s*"([^"]+)"/g)) {
    addJob(m[1], m[2]);
  }
}

// 校验所有图片磁盘存在性
const missingImgs = [...imagePaths].filter((p) => !existsSync(path.join(ROOT, "public", p)));
console.log(`🖼️  图片路径校验：共 ${imagePaths.size} 张，缺失 ${missingImgs.length} 张`, missingImgs);
if (missingImgs.length > 0) {
  process.exit(1);
}

const allJobs = [...jobsMap.values()];
const pending = FORCE
  ? allJobs
  : allJobs.filter((j) => !existsSync(path.join(OUT_DIR, `${j.role}-${j.hash}.mp3`)));

console.log(
  `🎙️  常用词 + JLPT 真题共去重 ${allJobs.length} 条三声优音频（待生成 ${pending.length} 条，总映射 ${aliasToUrl.size} 条）`
);

if (DRY_RUN) process.exit(0);
if (MANIFEST_ONLY) {
  const lines = [
    "// 自动生成：由 scripts/gen-vocab-exam-audio.mjs 离线预合成，请勿手动修改",
    "export const VOCAB_EXAM_AUDIO_MANIFEST: Record<string, string> = {",
  ];
  for (const [k, url] of [...aliasToUrl.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    lines.push(`  ${JSON.stringify(k)}: ${JSON.stringify(url)},`);
  }
  lines.push("};", "");
  writeFileSync(MANIFEST_PATH, lines.join("\n"), "utf8");
  console.log(`✅ 仅更新映射表完成：${MANIFEST_PATH}（${aliasToUrl.size} 条映射，待合成 MP3 ${pending.length} 条）`);
  process.exit(0);
}
if (!API_KEY) {
  console.error("❌ 缺少 VOLC_TTS_API_KEY");
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });

async function synthesizeOne(job) {
  const speaker = SPEAKERS[job.role];
  const dest = path.join(OUT_DIR, `${job.role}-${job.hash}.mp3`);
  const url = `https://voice.cn-beijing.volces.com/api/v3/text-to-speech/${speaker}/streaming`;
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Api-Key": API_KEY,
          "X-Api-Request-Id": randomUUID(),
        },
        body: JSON.stringify({
          text: job.ttsText,
          model_id: "doubao-seed-tts-3.0",
          enable_subtitle: false,
        }),
        signal: AbortSignal.timeout(40000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text().catch(() => "")).slice(0, 140)}`);
      const raw = await res.text();
      const chunks = [];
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
          chunks.push(Buffer.from(obj.audio, "base64"));
        }
      }
      if (chunks.length === 0) throw new Error("Empty MP3 stream");
      writeFileSync(dest, Buffer.concat(chunks));
      return;
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, attempt * 1000));
    }
  }
  throw lastErr;
}

const t0 = Date.now();
let cursor = 0;
let ok = 0;
let fail = 0;

async function worker() {
  while (cursor < pending.length) {
    const job = pending[cursor++];
    try {
      await synthesizeOne(job);
      ok++;
      if (ok % 25 === 0 || ok === pending.length) {
        console.log(`✅ 进度 ${ok} / ${pending.length} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      }
    } catch (e) {
      fail++;
      console.error(`❌ 失败 [${job.role}] ${job.ttsText}: ${e.message}`);
    }
  }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, pending.length) }, worker));

// 输出 src/data/vocabExamAudioManifest.ts
const lines = [
  "// 自动生成：由 scripts/gen-vocab-exam-audio.mjs 离线预合成，请勿手动修改",
  "export const VOCAB_EXAM_AUDIO_MANIFEST: Record<string, string> = {",
];
for (const [k, url] of [...aliasToUrl.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  lines.push(`  ${JSON.stringify(k)}: ${JSON.stringify(url)},`);
}
lines.push("};", "");
writeFileSync(MANIFEST_PATH, lines.join("\n"), "utf8");

console.log(`\n🎉 完成：本次成功 ${ok} 条，失败 ${fail} 条，已生成 ${MANIFEST_PATH}（${aliasToUrl.size} 条映射）`);
if (fail > 0) process.exit(1);

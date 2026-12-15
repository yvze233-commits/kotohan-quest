#!/usr/bin/env node
/**
 * 课程内容校验 + 代码生成
 *
 *   npm run content          校验 content/ 并生成 src/content/generated.ts
 *   npm run content -- --check   只校验，不生成（CI / 提交前使用）
 *
 * 规则说明见 content/README.md。出错时会打印「文件 › 字段路径：问题」并以非零码退出。
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const CONTENT = path.join(ROOT, "content");
const LESSON_DIR = path.join(CONTENT, "lessons");
const OUT = path.join(ROOT, "src/content/generated.ts");
const CHECK_ONLY = process.argv.includes("--check");

const POS = ["名词", "代词", "动词", "い形容词", "な形容词", "副词", "连体词", "助词", "接续词", "感叹词", "疑问词", "数量词", "寒暄", "短语"];
const RESERVED = /^(hira|kata|special)-/;

const errors = [];
const warnings = [];
const err = (file, p, msg) => errors.push(`${file} › ${p}：${msg}`);
const warn = (file, p, msg) => warnings.push(`${file} › ${p}：${msg}`);

/* ------------------------------ 基础判断 ------------------------------ */

const KANA_RE = /^[\u3040-\u309F\u30A0-\u30FF\u3000-\u303F\uFF01-\uFF5E\s！？、。「」『』ー・〜…,.!?]+$/;
const isStr = (v) => typeof v === "string" && v.trim().length > 0;
const isKana = (v) => isStr(v) && KANA_RE.test(v);
const strip = (s) => s.replace(/[\s。、！？!?,.「」『』…・]/g, "");

function reqStr(file, obj, key, p) {
  if (!isStr(obj?.[key])) {
    err(file, `${p}.${key}`, "必填，且必须是非空字符串");
    return false;
  }
  return true;
}

function kanaField(file, obj, key, p) {
  if (reqStr(file, obj, key, p) && !isKana(obj[key])) {
    err(file, `${p}.${key}`, `只能包含平假名、片假名和标点，不能有汉字或字母（当前：「${obj[key]}」）`);
  }
}

function unknownKeys(file, obj, allowed, p) {
  if (!obj || typeof obj !== "object") return;
  for (const k of Object.keys(obj)) {
    if (!allowed.includes(k)) warn(file, `${p}.${k}`, `未知字段（是不是拼错了？允许的字段：${allowed.join(", ")}）`);
  }
}

function arr(file, obj, key, p, { min = 0, optional = false } = {}) {
  const v = obj?.[key];
  if (v === undefined && optional) return [];
  if (!Array.isArray(v)) {
    err(file, `${p}.${key}`, "必须是数组");
    return [];
  }
  if (v.length < min) err(file, `${p}.${key}`, `至少需要 ${min} 项（当前 ${v.length} 项）`);
  return v;
}

function example(file, ex, p) {
  unknownKeys(file, ex, ["jp", "kana", "zh"], p);
  reqStr(file, ex, "jp", p);
  kanaField(file, ex, "kana", p);
  reqStr(file, ex, "zh", p);
}

function options(file, q, p) {
  const opts = arr(file, q, "options", p, { min: 2 });
  if (opts.length > 4) err(file, `${p}.options`, "最多 4 个选项");
  opts.forEach((o, i) => isStr(o) || err(file, `${p}.options[${i}]`, "选项必须是非空字符串"));
  if (new Set(opts).size !== opts.length) err(file, `${p}.options`, "选项不能重复");
  if (!Number.isInteger(q?.answer) || q.answer < 0 || q.answer >= opts.length) {
    err(file, `${p}.answer`, `必须是正确选项的下标（0 ~ ${Math.max(0, opts.length - 1)}）`);
  }
  reqStr(file, q, "explain", p);
}

/* ------------------------------ 课程文件 ------------------------------ */

const ids = { lesson: new Map(), word: new Map(), grammar: new Map(), sentence: new Map() };
function uniqueId(kind, id, file, p) {
  const seen = ids[kind].get(id);
  if (seen) err(file, p, `id「${id}」与 ${seen} 重复，id 必须全局唯一`);
  else ids[kind].set(id, file);
}

function validateLesson(file, L) {
  const fileId = path.basename(file, ".json");
  unknownKeys(file, L, ["$schema", "id", "level", "sceneImage", "title", "goal", "minutes", "words", "grammar", "sentences", "exercises", "reading"], "");
  if (L.level !== undefined && !["bridge", "n5", "n4", "n3"].includes(L.level)) {
    err(file, ".level", '必须是 "bridge"、"n5"、"n4" 或 "n3"');
  }
  if (L.sceneImage !== undefined && (!isStr(L.sceneImage) || !existsSync(path.join(ROOT, "public", L.sceneImage)))) {
    err(file, ".sceneImage", `图片不存在：public${L.sceneImage}`);
  }
  if (reqStr(file, L, "id", "")) {
    if (L.id !== fileId) err(file, ".id", `必须与文件名一致（应为「${fileId}」）`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(L.id)) err(file, ".id", "只能用小写字母、数字和连字符");
    if (RESERVED.test(L.id)) err(file, ".id", "hira- / kata- / special- 开头的 id 为内置假名课保留");
    uniqueId("lesson", L.id, file, ".id");
  }
  reqStr(file, L, "title", "");
  reqStr(file, L, "goal", "");
  if (L.minutes !== undefined && (!Number.isInteger(L.minutes) || L.minutes < 1 || L.minutes > 30)) {
    err(file, ".minutes", "必须是 1 ~ 30 的整数");
  }

  /* 单词 */
  const words = arr(file, L, "words", "", { min: 0 });
  words.forEach((w, i) => {
    const p = `.words[${i}]`;
    unknownKeys(file, w, ["id", "word", "kana", "romaji", "pos", "zh", "example", "note"], p);
    if (reqStr(file, w, "id", p)) {
      if (!/^w-[a-z0-9]+(-[a-z0-9]+)*$/.test(w.id)) err(file, `${p}.id`, "格式应为 w-<罗马音>，只能用小写字母、数字和连字符");
      uniqueId("word", w.id, file, `${p}.id`);
    }
    reqStr(file, w, "word", p);
    kanaField(file, w, "kana", p);
    if (reqStr(file, w, "romaji", p) && !/^[a-z][a-z' -]*$/.test(w.romaji)) err(file, `${p}.romaji`, "只能是小写字母、空格、撇号和连字符（长音写成 ou / aa，如 gakkou）");
    if (!POS.includes(w?.pos)) err(file, `${p}.pos`, `词性必须是以下之一：${POS.join("、")}`);
    reqStr(file, w, "zh", p);
    if (w?.example !== undefined) {
      example(file, w.example, `${p}.example`);
      // 动词 / 形容词会变形：用词干比较（食べます→食べ、安い→安、頑張ります→頑張）
      const stem = (s) => (s ?? "").replace(/(ります|います|ちます|きます|します|ます|い|だ)$/, "") || s;
      if (isStr(w.example?.jp) && isStr(w.word) && !w.example.jp.includes(stem(w.word)) && !w.example.jp.includes(stem(w.kana) || "\u0000")) {
        warn(file, `${p}.example.jp`, `例句里没有出现单词「${w.word}」（变形使用可忽略此提示）`);
      }
    } else {
      warn(file, `${p}.example`, "建议为每个单词提供例句");
    }
    if (w?.note !== undefined && !isStr(w.note)) err(file, `${p}.note`, "必须是非空字符串");
  });

  /* 语法 */
  const grammar = arr(file, L, "grammar", "", { optional: true });
  grammar.forEach((g, i) => {
    const p = `.grammar[${i}]`;
    unknownKeys(file, g, ["id", "pattern", "title", "meaning", "structure", "explanation", "examples"], p);
    if (reqStr(file, g, "id", p)) {
      if (!/^g-[a-z0-9]+(-[a-z0-9]+)*$/.test(g.id)) err(file, `${p}.id`, "格式应为 g-<英文短名>");
      uniqueId("grammar", g.id, file, `${p}.id`);
    }
    ["pattern", "title", "meaning", "structure", "explanation"].forEach((k) => reqStr(file, g, k, p));
    arr(file, g, "examples", p, { min: 1 }).forEach((ex, j) => example(file, ex, `${p}.examples[${j}]`));
  });

  /* 句子 */
  const sentences = arr(file, L, "sentences", "", { optional: true });
  sentences.forEach((s, i) => {
    const p = `.sentences[${i}]`;
    unknownKeys(file, s, ["id", "jp", "kana", "zh", "note", "tokens", "blank", "distractors"], p);
    if (reqStr(file, s, "id", p)) {
      if (!/^s-[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id)) err(file, `${p}.id`, "格式应为 s-<课程id>-<序号>");
      uniqueId("sentence", s.id, file, `${p}.id`);
    }
    reqStr(file, s, "jp", p);
    kanaField(file, s, "kana", p);
    reqStr(file, s, "zh", p);
    reqStr(file, s, "note", p);
    const tokens = arr(file, s, "tokens", p, { min: 2 });
    if (tokens.length > 9) warn(file, `${p}.tokens`, "超过 9 个词块，拼句子题会很难，建议拆短");
    tokens.forEach((t, j) => {
      unknownKeys(file, t, ["t", "zh"], `${p}.tokens[${j}]`);
      reqStr(file, t, "t", `${p}.tokens[${j}]`);
      reqStr(file, t, "zh", `${p}.tokens[${j}]`);
    });
    if (isStr(s?.jp) && tokens.every((t) => isStr(t?.t))) {
      const joined = strip(tokens.map((t) => t.t).join(""));
      if (joined !== strip(s.jp)) err(file, `${p}.tokens`, `词块拼起来是「${joined}」，与 jp「${strip(s.jp)}」不一致（标点和空格会被忽略）`);
    }
    if (s?.blank !== undefined) {
      if (!Number.isInteger(s.blank) || s.blank < 0 || s.blank >= tokens.length) {
        err(file, `${p}.blank`, `必须是 tokens 的下标（0 ~ ${tokens.length - 1}）`);
      } else {
        const ds = arr(file, s, "distractors", p, { min: 3 });
        if (ds.length > 3) err(file, `${p}.distractors`, "正好需要 3 个干扰项");
        if (ds.includes(tokens[s.blank]?.t)) err(file, `${p}.distractors`, `干扰项不能包含正确答案「${tokens[s.blank].t}」`);
        if (new Set(ds).size !== ds.length) err(file, `${p}.distractors`, "干扰项不能重复");
      }
    } else if (s?.distractors !== undefined) {
      err(file, `${p}.distractors`, "设置了 distractors 却没有 blank");
    }
  });

  /* 手写题 */
  const exercises = arr(file, L, "exercises", "", { optional: true });
  exercises.forEach((q, i) => {
    const p = `.exercises[${i}]`;
    if (q?.type === "choice") {
      unknownKeys(file, q, ["type", "question", "prompt", "promptJa", "promptKana", "tag", "hint", "options", "answer", "explain"], p);
      reqStr(file, q, "question", p);
      reqStr(file, q, "prompt", p);
      if (q.promptJa !== undefined && typeof q.promptJa !== "boolean") err(file, `${p}.promptJa`, "必须是 true 或 false");
      if (q.promptKana !== undefined) kanaField(file, q, "promptKana", p);
      if (q.tag !== undefined && !isStr(q.tag)) err(file, `${p}.tag`, "必须是非空字符串");
      if (q.hint !== undefined && !isStr(q.hint)) err(file, `${p}.hint`, "必须是非空字符串");
    } else if (q?.type === "listen") {
      unknownKeys(file, q, ["type", "question", "speak", "tag", "options", "answer", "explain"], p);
      if (q.question !== undefined) reqStr(file, q, "question", p);
      reqStr(file, q, "speak", p);
      if (q.tag !== undefined && !isStr(q.tag)) err(file, `${p}.tag`, "必须是非空字符串");
    } else if (q?.type === "dialogue") {
      unknownKeys(file, q, ["type", "scene", "speaker", "situation", "lineJp", "lineKana", "lineZh", "image", "question", "options", "answer", "explain"], p);
      reqStr(file, q, "scene", p);
      reqStr(file, q, "speaker", p);
      reqStr(file, q, "situation", p);
      reqStr(file, q, "lineJp", p);
      kanaField(file, q, "lineKana", p);
      if (q.lineZh !== undefined && !isStr(q.lineZh)) err(file, `${p}.lineZh`, "必须是非空字符串");
      if (q.question !== undefined && !isStr(q.question)) err(file, `${p}.question`, "必须是非空字符串");
      if (q.image !== undefined && (!isStr(q.image) || !existsSync(path.join(ROOT, "public", q.image)))) {
        err(file, `${p}.image`, `图片不存在：public${q.image}`);
      }
    } else {
      err(file, `${p}.type`, '必须是 "choice"、"listen" 或 "dialogue"');
      return;
    }
    options(file, q, p);
  });

  /* 阅读 */
  if (L.reading !== undefined) {
    const r = L.reading;
    const p = ".reading";
    unknownKeys(file, r, ["title", "scene", "image", "lines", "questions"], p);
    reqStr(file, r, "title", p);
    reqStr(file, r, "scene", p);
    if (r?.image !== undefined && (!isStr(r.image) || !existsSync(path.join(ROOT, "public", r.image)))) {
      err(file, `${p}.image`, `图片不存在：public${r?.image}`);
    }
    arr(file, r, "lines", p, { min: 2 }).forEach((l, i) => {
      const lp = `${p}.lines[${i}]`;
      unknownKeys(file, l, ["speaker", "jp", "kana", "zh", "note"], lp);
      reqStr(file, l, "speaker", lp);
      reqStr(file, l, "jp", lp);
      kanaField(file, l, "kana", lp);
      reqStr(file, l, "zh", lp);
      if (l.note !== undefined && !isStr(l.note)) err(file, `${lp}.note`, "必须是非空字符串");
    });
    arr(file, r, "questions", p, { min: 1 }).forEach((q, i) => {
      const qp = `${p}.questions[${i}]`;
      unknownKeys(file, q, ["question", "options", "answer", "explain"], qp);
      reqStr(file, q, "question", qp);
      options(file, q, qp);
    });
  }

  if (words.length === 0 && grammar.length === 0 && !L.reading) err(file, "", "课程至少要有单词、语法或阅读中的一项");
  if (words.length > 20) warn(file, ".words", `单课 ${words.length} 个单词偏多，建议 6 ~ 15 个`);
}

/* ------------------------------ 主流程 ------------------------------ */

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
  } catch (e) {
    err(path.relative(ROOT, file), "", `JSON 格式错误：${e.message}`);
    return null;
  }
}

const lessonFiles = existsSync(LESSON_DIR) ? readdirSync(LESSON_DIR).filter((f) => f.endsWith(".json")).sort() : [];
const lessons = [];
for (const f of lessonFiles) {
  const rel = `content/lessons/${f}`;
  const data = readJson(path.join(LESSON_DIR, f));
  if (data) {
    validateLesson(rel, data);
    lessons.push({ file: f, id: path.basename(f, ".json") });
  }
}

const manifestFile = "content/course.json";
const manifest = readJson(path.join(CONTENT, "course.json"));
const referenced = new Set();
let placeholders = 0;
if (manifest) {
  unknownKeys(manifestFile, manifest, ["$schema", "stages", "comingSoon"], "");
  const stageIds = new Set();
  arr(manifestFile, manifest, "stages", "", { min: 1 }).forEach((s, i) => {
    const p = `.stages[${i}]`;
    unknownKeys(manifestFile, s, ["id", "level", "title", "subtitle", "cover", "lessons"], p);
    if (s.level !== undefined && !["zero", "bridge", "n5", "n4", "n3"].includes(s.level)) {
      err(manifestFile, `${p}.level`, '必须是 "zero"、"bridge"、"n5"、"n4" 或 "n3"');
    }
    if (reqStr(manifestFile, s, "id", p)) {
      if (["hiragana", "katakana"].includes(s.id)) err(manifestFile, `${p}.id`, "hiragana / katakana 为内置阶段保留");
      if (stageIds.has(s.id)) err(manifestFile, `${p}.id`, `阶段 id「${s.id}」重复`);
      stageIds.add(s.id);
    }
    reqStr(manifestFile, s, "title", p);
    reqStr(manifestFile, s, "subtitle", p);
    if (reqStr(manifestFile, s, "cover", p) && !existsSync(path.join(ROOT, "public", s.cover))) {
      err(manifestFile, `${p}.cover`, `图片不存在：public${s.cover}`);
    }
    arr(manifestFile, s, "lessons", p, { min: 1 }).forEach((ref, j) => {
      const lp = `${p}.lessons[${j}]`;
      const id = typeof ref === "string" ? ref : ref?.id;
      if (!isStr(id)) return err(manifestFile, lp, "必须是课程 id 字符串，或 { \"id\": ..., \"plan\": ... }");
      if (typeof ref === "object") {
        unknownKeys(manifestFile, ref, ["id", "plan"], lp);
        reqStr(manifestFile, ref, "plan", lp);
      }
      if (referenced.has(id)) err(manifestFile, lp, `课程「${id}」被重复引用`);
      referenced.add(id);
      const exists = lessons.some((l) => l.id === id);
      if (!exists) {
        if (typeof ref === "string") err(manifestFile, lp, `找不到 content/lessons/${id}.json（未完成的课请写成 { "id": "${id}", "plan": "计划内容" }）`);
        else placeholders += 1;
      }
    });
  });
  if (manifest.comingSoon !== undefined) {
    unknownKeys(manifestFile, manifest.comingSoon, ["title", "description"], ".comingSoon");
    reqStr(manifestFile, manifest.comingSoon, "title", ".comingSoon");
    reqStr(manifestFile, manifest.comingSoon, "description", ".comingSoon");
  }
}
for (const l of lessons) {
  if (!referenced.has(l.id)) warn(`content/lessons/${l.file}`, "", "没有在 content/course.json 中引用，不会出现在网站上");
}

/* ------------------------------ 输出 ------------------------------ */

if (warnings.length) {
  console.log(`\n⚠️  ${warnings.length} 条提示：`);
  warnings.forEach((w) => console.log("   " + w));
}
if (errors.length) {
  console.error(`\n❌ ${errors.length} 个错误：`);
  errors.forEach((e) => console.error("   " + e));
  console.error("\n内容校验未通过，请按上面的提示修改。规则见 content/README.md\n");
  process.exit(1);
}

const wordCount = [...ids.word.keys()].length;
console.log(
  `\n✅ 内容校验通过：${lessons.length} 节课 · ${wordCount} 个单词 · ${ids.grammar.size} 个语法 · ${ids.sentence.size} 个句子` +
    (placeholders ? ` · ${placeholders} 节课制作中` : "")
);

if (!CHECK_ONLY) {
  const varName = (id) => "L_" + id.replace(/[^a-z0-9]/gi, "_");
  const live = lessons.filter((l) => referenced.has(l.id));
  const code = [
    "// ⚠️ 自动生成，请勿手动修改。运行 `npm run content` 重新生成。",
    'import type { CourseManifest, LessonContent } from "./types";',
    'import manifest from "../../content/course.json";',
    ...live.map((l) => `import ${varName(l.id)} from "../../content/lessons/${l.file}";`),
    "",
    "export const COURSE_MANIFEST = manifest as unknown as CourseManifest;",
    "",
    "export const LESSON_CONTENT: Record<string, LessonContent> = {",
    ...live.map((l) => `  "${l.id}": ${varName(l.id)} as unknown as LessonContent,`),
    "};",
    "",
  ].join("\n");
  const prev = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (prev !== code) {
    writeFileSync(OUT, code, "utf8");
    console.log(`   已生成 ${path.relative(ROOT, OUT)}`);
  }
}

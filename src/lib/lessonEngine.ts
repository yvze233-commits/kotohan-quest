import { KanaEntry, SEION_LIST } from "@/data/gojuonFull";
import { getKanaCardVisual } from "@/data/kanaArt";
import { getKanaScene } from "@/data/kanaScenes";
import { getWordArt } from "@/data/wordArt";
import { ALL_GRAMMAR, ALL_WORDS, getItem, getSentence, kataId, Lesson, MINIMAL_PAIRS, SPECIAL_POINTS } from "@/data/course";
import type { Exercise, LessonContent } from "@/content/types";

export interface ChoiceOption {
  id: string;
  label: string;
  sub?: string;
  ja?: boolean;
  image?: string;
  tag?: string;
}

export type Prompt =
  | { mode: "show"; text: string; ja?: boolean; sub?: string; hint?: string; speak?: string; big?: boolean; image?: string; tag?: string }
  | { mode: "listen"; speak: string; tag?: string }
  | {
      mode: "dialogue";
      scene: string;
      speaker: string;
      situation: string;
      lineJp: string;
      lineKana: string;
      lineZh?: string;
      image?: string;
    };

export interface ReadingContextRef {
  title: string;
  lines: { speaker: string; jp: string; kana: string; zh: string }[];
}

export type Step =
  | { t: "intro"; key: string }
  | { t: "kana-row"; key: string; kana: KanaEntry[]; script: "hira" | "kata" }
  | { t: "word-batch"; key: string; wordIds: string[] }
  | { t: "word"; key: string; wordId: string }
  | { t: "grammar"; key: string; grammarId: string }
  | { t: "special"; key: string; index: number }
  | { t: "reading"; key: string; lessonId: string }
  | {
      t: "choice";
      key: string;
      itemId?: string;
      question: string;
      prompt: Prompt;
      options: ChoiceOption[];
      answer: string;
      /** 答完后显示的解释 */
      reveal?: { text: string; sub?: string; speak?: string };
      /** 点击「提示」时鲸鱼娘给出的助记线索（不直接剧透答案） */
      clue?: string;
      /** 剧情理解题附带的原文回看面板，杜绝“掐头去尾”盲猜 */
      readingContext?: ReadingContextRef;
      retry?: boolean;
    }
  | { t: "build"; key: string; sentenceId: string; retry?: boolean };

export const isQuiz = (s: Step) => s.t === "choice" || s.t === "build";

/* ------------------------------ helpers ------------------------------ */

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickDistractors<T>(pool: T[], exclude: (x: T) => boolean, n: number): T[] {
  return shuffle(pool.filter((x) => !exclude(x))).slice(0, n);
}

const kanaChar = (k: KanaEntry, script: "hira" | "kata") => (script === "hira" ? k.hiragana : k.katakana);
const kanaItemId = (k: KanaEntry, script: "hira" | "kata") => (script === "hira" ? k.id : kataId(k));

/** 按行分组；不足 3 个的小组与前一个小组合并（わ行 + ん） */
function groupKana(list: KanaEntry[]): KanaEntry[][] {
  const groups: KanaEntry[][] = [];
  let lastKey = "";
  for (const k of list) {
    const key = k.group === "yoon" ? k.hiragana[0] : k.row;
    if (key !== lastKey) {
      const last = groups[groups.length - 1];
      if (last && last.length < 3) {
        last.push(k);
      } else {
        groups.push([k]);
      }
      lastKey = key;
    } else {
      groups[groups.length - 1].push(k);
    }
  }
  return groups;
}

/* ------------------------------ kana ------------------------------ */

function kanaToRomaji(k: KanaEntry, script: "hira" | "kata", pool: KanaEntry[], key: string): Step {
  const pickPool = pool.length >= 6 ? pool : [...pool, ...SEION_LIST];
  const ds = pickDistractors(pickPool, (x) => x.romaji === k.romaji, 3);
  const vis = getKanaCardVisual(k.romaji, 0);
  const scene = getKanaScene(k.romaji);
  const sample = scene?.lines[0];
  return {
    t: "choice",
    key,
    itemId: kanaItemId(k, script),
    question: "这个假名怎么读？",
    prompt: {
      mode: "show",
      text: kanaChar(k, script),
      ja: true,
      big: true,
      image: vis.src,
      tag: script === "hira" ? "平假名" : "片假名",
    },
    options: shuffle([k, ...ds]).map((x) => ({ id: x.romaji, label: x.romaji })),
    answer: k.romaji,
    clue: sample
      ? `想想${sample.tag}里常听到的「${sample.zh}」（${vis.wordZh ?? scene?.pronunciation ?? ""}）！`
      : scene?.pronunciation,
    reveal: {
      text: `${kanaChar(k, script)} = ${k.romaji}`,
      sub: sample ? `🎬 ${sample.tag}：${sample.jp}（${sample.zh}）` : scene?.pronunciation,
      speak: kanaChar(k, script),
    },
  };
}

function listenToKana(k: KanaEntry, script: "hira" | "kata", pool: KanaEntry[], key: string): Step {
  const pickPool = pool.length >= 6 ? pool : [...pool, ...SEION_LIST];
  // 发音相同的假名（じ/ぢ、ず/づ）不能同时作为选项
  const ds = pickDistractors(pickPool, (x) => x.romaji === k.romaji || x.hiragana === k.hiragana || x.accepted.some((a) => k.accepted.includes(a)), 3);
  const scene = getKanaScene(k.romaji);
  const vis = getKanaCardVisual(k.romaji, 0);
  const sample = scene?.lines[0];
  return {
    t: "choice",
    key,
    itemId: kanaItemId(k, script),
    question: "听发音，选出对应的假名",
    prompt: { mode: "listen", speak: kanaChar(k, script), tag: script === "hira" ? "听音选平假名" : "听音选片假名" },
    options: shuffle([k, ...ds]).map((x, i) => ({
      id: x.id,
      label: kanaChar(x, script),
      ja: true,
      image: getKanaCardVisual(x.romaji, i).src,
      tag: script === "kata" ? x.hiragana : undefined,
    })),
    answer: k.id,
    clue: vis.wordZh ? `画面里对应的助记物是「${vis.wordZh}」哦～` : scene?.whaleTip,
    reveal: {
      text: `${kanaChar(k, script)}（${k.romaji}）`,
      sub: sample ? `🎬 ${sample.tag}：${sample.jp}（${sample.zh}）` : undefined,
      speak: kanaChar(k, script),
    },
  };
}

function romajiToKana(k: KanaEntry, script: "hira" | "kata", pool: KanaEntry[], key: string): Step {
  const pickPool = pool.length >= 6 ? pool : [...pool, ...SEION_LIST];
  const ds = pickDistractors(pickPool, (x) => x.romaji === k.romaji || x.accepted.some((a) => k.accepted.includes(a)), 3);
  const scene = getKanaScene(k.romaji);
  const vis = getKanaCardVisual(k.romaji, 0);
  const sample = scene?.lines[0];
  return {
    t: "choice",
    key,
    itemId: kanaItemId(k, script),
    question: "选出读作这个音的假名",
    prompt: { mode: "show", text: k.romaji, big: true, tag: script === "hira" ? "平假名" : "片假名" },
    options: shuffle([k, ...ds]).map((x, i) => ({
      id: x.id,
      label: kanaChar(x, script),
      ja: true,
      image: getKanaCardVisual(x.romaji, i).src,
      tag: script === "kata" ? x.hiragana : undefined,
    })),
    answer: k.id,
    clue: vis.wordZh ? `找找画着「${vis.wordZh}」的那张卡片！` : scene?.whaleTip,
    reveal: {
      text: `${k.romaji} = ${kanaChar(k, script)}`,
      sub: sample ? `🎬 ${sample.tag}：${sample.jp}（${sample.zh}）` : undefined,
      speak: kanaChar(k, script),
    },
  };
}

function buildKanaLesson(lesson: Lesson): Step[] {
  const script = lesson.script!;
  const all = lesson.kana!;
  const big = all.length > 20;
  const steps: Step[] = [{ t: "intro", key: "intro" }];

  // 严格追踪“已学过的假名池”，绝不把后面尚未教到的行拿来当干扰项！
  const taughtSoFar: KanaEntry[] = [];
  groupKana(all).forEach((row, gi) => {
    steps.push({ t: "kana-row", key: `row-${gi}`, kana: row, script });
    taughtSoFar.push(...row);
    const quizRow = big ? shuffle(row).slice(0, 2) : shuffle(row);
    const safePool = taughtSoFar.length >= 4 ? [...taughtSoFar] : [...taughtSoFar, ...SEION_LIST.slice(0, 5)];
    quizRow.forEach((k) => steps.push(kanaToRomaji(k, script, safePool, `r2r-${k.id}`)));
  });

  const mixed = shuffle(all).slice(0, big ? 12 : Math.min(10, all.length));
  mixed.forEach((k, i) => {
    steps.push(i % 2 === 0 ? listenToKana(k, script, all, `lis-${k.id}`) : romajiToKana(k, script, all, `rom-${k.id}`));
  });
  return steps;
}

/* ------------------------------ special ------------------------------ */

function buildSpecialLesson(): Step[] {
  const steps: Step[] = [{ t: "intro", key: "intro" }];
  SPECIAL_POINTS.forEach((_, i) => steps.push({ t: "special", key: `sp-${i}`, index: i }));
  shuffle(MINIMAL_PAIRS).forEach((p, i) => {
    const target = Math.random() < 0.5 ? p.a : p.b;
    steps.push({
      t: "choice",
      key: `mp-${i}`,
      question: "仔细听，是哪一个？",
      prompt: { mode: "listen", speak: target.jp },
      options: shuffle([p.a, p.b]).map((x) => ({ id: x.jp, label: x.jp, sub: x.zh, ja: true })),
      answer: target.jp,
      reveal: { text: `${target.jp}（${target.zh}）`, sub: `${p.a.jp}＝${p.a.zh}，${p.b.jp}＝${p.b.zh}`, speak: target.jp },
    });
  });
  return steps;
}

/* ------------------------------ vocab（来自 content/lessons/*.json） ------------------------------ */

const wordById = (id: string) => getItem(id)!;

/** 优先挑选同词性、同课程池的合理干扰项，杜绝“动词 vs 寒暄”或跨级乱拼 */
function pickSmartWordDistractors(wordId: string, lessonWordIds: string[], n: number) {
  const it = wordById(wordId);
  const pos = it.word?.pos;
  const valid = (w: (typeof ALL_WORDS)[number]) =>
    w.id !== wordId && w.zh !== it.meaning && w.word !== it.front && w.kana !== it.reading;

  const lessonSet = new Set(lessonWordIds);
  const picked: (typeof ALL_WORDS)[number][] = [];
  const usedIds = new Set<string>([wordId]);

  const takeFrom = (list: (typeof ALL_WORDS)[number][]) => {
    for (const w of shuffle(list)) {
      if (picked.length >= n) break;
      if (usedIds.has(w.id) || !valid(w)) continue;
      usedIds.add(w.id);
      picked.push(w);
    }
  };

  // 1. 本课同词性 -> 2. 全局同词性 -> 3. 本课其它词 -> 4. 全局兜底
  if (pos) takeFrom(ALL_WORDS.filter((w) => lessonSet.has(w.id) && w.pos === pos));
  if (pos) takeFrom(ALL_WORDS.filter((w) => w.pos === pos));
  takeFrom(ALL_WORDS.filter((w) => lessonSet.has(w.id)));
  takeFrom(ALL_WORDS);
  return picked;
}

function wordMeaning(wordId: string, lessonWordIds: string[], key: string): Step {
  const it = wordById(wordId);
  const ds = pickSmartWordDistractors(wordId, lessonWordIds, 3);
  return {
    t: "choice",
    key,
    itemId: wordId,
    question: "这个词是什么意思？",
    prompt: {
      mode: "show",
      text: it.front,
      ja: true,
      sub: it.front !== it.reading ? it.reading : undefined,
      speak: it.speak,
      image: getWordArt(wordId),
      tag: it.word?.pos,
    },
    options: shuffle([{ id: wordId, label: it.meaning }, ...ds.map((w) => ({ id: w.id, label: w.zh }))]),
    answer: wordId,
    clue: it.word?.note
      ? it.word.note
      : it.exampleJp
      ? `结合例句语境想想：「${it.exampleJp}」`
      : `读音提示：${it.romaji}`,
    reveal: {
      text: `${it.front}（${it.reading}）＝ ${it.meaning}`,
      sub: it.exampleJp ? `🎬 例句：${it.exampleJp}（${it.exampleZh}）` : undefined,
      speak: it.speak,
    },
  };
}

function meaningToWord(wordId: string, lessonWordIds: string[], key: string): Step {
  const it = wordById(wordId);
  const ds = pickSmartWordDistractors(wordId, lessonWordIds, 3);
  return {
    t: "choice",
    key,
    itemId: wordId,
    question: "用日语怎么说？",
    prompt: { mode: "show", text: it.meaning, tag: it.word?.pos },
    options: shuffle([
      {
        id: wordId,
        label: it.front,
        sub: it.front !== it.reading ? it.reading : undefined,
        ja: true,
        image: getWordArt(wordId),
      },
      ...ds.map((w) => ({
        id: w.id,
        label: w.word,
        sub: w.word !== w.kana ? w.kana : undefined,
        ja: true,
        image: getWordArt(w.id),
      })),
    ]),
    answer: wordId,
    clue: `读音以「${it.reading.slice(0, 2)}…」开头，词性是${it.word?.pos ?? "高频词"}！`,
    reveal: {
      text: `${it.meaning} ＝ ${it.front}（${it.reading}）`,
      sub: it.exampleJp ? `🎬 ${it.exampleJp}（${it.exampleZh}）` : undefined,
      speak: it.speak,
    },
  };
}

function listenToWord(wordId: string, key: string, pool: string[]): Step {
  const it = wordById(wordId);
  const poolIds = pool.length >= 4 ? pool : ALL_WORDS.map((w) => w.id);
  const ds = pickDistractors(poolIds, (id) => id === wordId || wordById(id).reading === it.reading, 3);
  return {
    t: "choice",
    key,
    itemId: wordId,
    question: "听发音，选出你听到的词",
    prompt: { mode: "listen", speak: it.speak, tag: "听音辨词" },
    options: shuffle([wordId, ...ds]).map((id) => {
      const x = wordById(id);
      return { id, label: x.front, sub: x.front !== x.reading ? x.reading : undefined, ja: true, image: getWordArt(id) };
    }),
    answer: wordId,
    clue: `这个词的意思是「${it.meaning}」，对应找那张插画卡！`,
    reveal: {
      text: `${it.front}（${it.reading}）＝ ${it.meaning}`,
      sub: it.exampleJp ? `🎬 ${it.exampleJp}（${it.exampleZh}）` : undefined,
      speak: it.speak,
    },
  };
}

function grammarExampleMeaning(c: LessonContent, gi: number, key: string): Step | null {
  const g = c.grammar![gi];
  const ex = g.examples[0];
  if (!ex) return null;
  const pool = ALL_GRAMMAR.flatMap((x) => x.examples).filter((e) => e.zh !== ex.zh);
  const ds = pickDistractors(pool, () => false, 3);
  return {
    t: "choice",
    key,
    question: "这句话是什么意思？",
    prompt: { mode: "show", text: ex.jp, ja: true, sub: ex.kana, speak: ex.kana, tag: `句型 · ${g.pattern}` },
    options: shuffle([{ id: ex.zh, label: ex.zh }, ...ds.map((e) => ({ id: e.zh, label: e.zh }))]),
    answer: ex.zh,
    clue: `回忆刚学的句型「${g.pattern}」：${g.meaning}`,
    reveal: { text: ex.zh, sub: `句型：${g.pattern}`, speak: ex.kana },
  };
}

function particleFill(sentenceId: string, key: string): Step | null {
  const s = getSentence(sentenceId);
  if (!s || s.blank === undefined || !s.distractors) return null;
  const target = s.tokens[s.blank];
  const rawBlanked = s.tokens.map((t, i) => (i === s.blank ? "（　）" : t.t)).join("");
  // 补齐原句末尾标点（。/？/！），避免句子像被掐掉尾巴一样突兀
  const endPunct = /[。？！?!]$/.test(s.jp) && !/[。？！?!]$/.test(rawBlanked) ? s.jp.slice(-1) : "";
  const blanked = `${rawBlanked}${endPunct}`;
  return {
    t: "choice",
    key,
    question: "填入正确的词，补全句子",
    prompt: { mode: "show", text: blanked, ja: true, hint: s.zh, tag: "助词 / 句型填空" },
    options: shuffle([target.t, ...s.distractors]).map((x) => ({ id: x, label: x, ja: true })),
    answer: target.t,
    clue: s.note,
    reveal: { text: s.jp, sub: s.note, speak: s.kana },
  };
}

/** 手写题 → 选择题步骤（选项顺序打乱，答案按原文本追踪） */
function exerciseStep(
  q: Exercise | { question: string; options: string[]; answer: number; explain: string },
  key: string,
  fallbackImage?: string,
  readingContext?: ReadingContextRef
): Step {
  const correct = q.options[q.answer];
  const opts = shuffle(
    q.options.map((o, i) => ({
      id: `${i}`,
      label: o,
      ja: /[\u3040-\u30FF]/.test(o),
    }))
  );
  if ("type" in q && q.type === "dialogue") {
    return {
      t: "choice",
      key,
      question: q.question ?? "这时怎么回复最地道自然？",
      prompt: {
        mode: "dialogue",
        scene: q.scene,
        speaker: q.speaker,
        situation: q.situation,
        lineJp: q.lineJp,
        lineKana: q.lineKana,
        lineZh: q.lineZh,
        image: q.image ?? fallbackImage,
      },
      options: opts,
      answer: `${q.answer}`,
      clue: `注意说话对象「${q.speaker}」和当前情境：${q.situation}`,
      reveal: { text: correct, sub: q.explain, speak: /[\u3040-\u30FF]/.test(correct) ? correct : q.lineKana },
    };
  }
  if ("type" in q && q.type === "listen") {
    return {
      t: "choice",
      key,
      question: q.question ?? "听发音，选出正确答案",
      prompt: { mode: "listen", speak: q.speak, tag: q.tag ?? "原声听辨" },
      options: opts,
      answer: `${q.answer}`,
      clue: "点左侧慢速小乌龟可 0.65× 重听关键词哦！",
      reveal: { text: correct, sub: q.explain, speak: q.speak },
    };
  }
  const prompt =
    "type" in q && q.type === "choice"
      ? {
          mode: "show" as const,
          text: q.prompt,
          ja: q.promptJa ?? /[\u3040-\u30FF]/.test(q.prompt),
          speak: q.promptKana,
          tag: q.tag ?? "进阶精练",
          hint: q.hint,
        }
      : { mode: "show" as const, text: q.question, tag: "剧情理解" };
  return {
    t: "choice",
    key,
    question: "type" in q ? q.question : "根据刚才的对话回答",
    prompt,
    options: opts,
    answer: `${q.answer}`,
    readingContext,
    clue: readingContext ? "点题目上方的「回看对话原文」可以随时对照每一句台词！" : undefined,
    reveal: { text: correct, sub: q.explain, speak: "type" in q && q.type === "choice" ? q.promptKana : undefined },
  };
}

function buildVocabLesson(lesson: Lesson): Step[] {
  const c = lesson.content!;
  const words = c.words.map((w) => w.id);
  const isBridge = c.level === "bridge" || lesson.id.startsWith("pre-");
  const isAdvanced = c.level === "n4" || c.level === "n3" || lesson.id.startsWith("n4-") || lesson.id.startsWith("n3-");
  const steps: Step[] = [{ t: "intro", key: "intro" }];

  // 1. 单词：每 4 个一组 Bounce Cards + 同词性智能辨义测验（过渡课每组只抽 2 题，轻松建立信心）
  for (let i = 0; i < words.length; i += 4) {
    const batch = words.slice(i, i + 4);
    steps.push({ t: "word-batch", key: `wb-${i}`, wordIds: batch });
    const quizBatch = isAdvanced || isBridge ? shuffle(batch).slice(0, 2) : shuffle(batch).slice(0, 3);
    quizBatch.forEach((id) => steps.push(wordMeaning(id, words, `wm-${id}`)));
  }

  // 2. 语法：讲解 + 例句理解
  (c.grammar ?? []).forEach((g, gi) => {
    steps.push({ t: "grammar", key: `g-${g.id}`, grammarId: g.id });
    if (!isAdvanced) {
      const q = grammarExampleMeaning(c, gi, `gq-${g.id}`);
      if (q) steps.push(q);
    }
  });

  // 3. 句子：助词/变形填空 + 语序拼句
  for (const s of c.sentences ?? []) {
    const fill = particleFill(s.id, `pf-${s.id}`);
    if (fill) steps.push(fill);
    steps.push({ t: "build", key: `b-${s.id}`, sentenceId: s.id });
  }

  // 4. 手写实战题（含动漫/日剧情景接话、变形辨析、潜台词听辨）
  (c.exercises ?? []).forEach((q, i) => steps.push(exerciseStep(q, `ex-${i}`, c.sceneImage ?? c.reading?.image)));

  // 5. 情景剧场：先读多轮真实日剧/动漫对话，再做带「原文回看」的剧情理解题
  if (c.reading) {
    const rCtx: ReadingContextRef = {
      title: c.reading.title,
      lines: c.reading.lines.map((l) => ({ speaker: l.speaker, jp: l.jp, kana: l.kana, zh: l.zh })),
    };
    steps.push({ t: "reading", key: "reading", lessonId: lesson.id });
    c.reading.questions.forEach((q, i) => steps.push(exerciseStep(q, `rq-${i}`, c.reading?.image, rCtx)));
  }

  // 6. 收尾巩固：听音辨词 + 4图看义选词（过渡课配全套一词一图卡片，看图听音双巩固！）
  const review = shuffle(words);
  if (isAdvanced) {
    review.slice(0, 2).forEach((id) => steps.push(listenToWord(id, `lw-${id}`, words)));
  } else {
    review.slice(0, 2).forEach((id) => steps.push(listenToWord(id, `lw-${id}`, words)));
    review.slice(2, 4).forEach((id) => steps.push(meaningToWord(id, words, `mw-${id}`)));
  }
  return steps;
}

export function buildLessonSteps(lesson: Lesson): Step[] {
  if (lesson.type === "kana") return buildKanaLesson(lesson);
  if (lesson.type === "special") return buildSpecialLesson();
  return buildVocabLesson(lesson);
}

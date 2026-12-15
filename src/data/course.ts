import { ALL_KANA, DAKUON_LIST, KanaEntry, SEION_LIST, YOON_LIST } from "@/data/gojuonFull";
import { COURSE_MANIFEST, LESSON_CONTENT } from "@/content/generated";
import type { GrammarEntry, LessonContent, SentenceEntry, WordEntry } from "@/content/types";

/* ------------------------------------------------------------------ */
/* 可复习条目（SRS 只收录假名和单词）                                    */
/* ------------------------------------------------------------------ */

export type ItemKind = "hira" | "kata" | "word";

export interface StudyItem {
  id: string;
  kind: ItemKind;
  /** 卡片正面：假名或单词 */
  front: string;
  /** 读音（假名） */
  reading: string;
  romaji: string;
  /** 中文释义 / 发音提示 */
  meaning: string;
  /** 用于朗读的文本 */
  speak: string;
  exampleJp?: string;
  exampleKana?: string;
  exampleZh?: string;
  kana?: KanaEntry;
  word?: WordEntry;
}

export const kataId = (k: KanaEntry) => k.id.replace(/^kana-/, "kata-");

/* ------------------------------------------------------------------ */
/* 课程结构                                                            */
/* ------------------------------------------------------------------ */

export type LessonType = "kana" | "special" | "vocab" | "planned";

export interface Lesson {
  id: string;
  stageId: string;
  /** 全站课号，从 1 开始 */
  no: number;
  type: LessonType;
  title: string;
  /** 一句话：学完你能做到什么 */
  goal: string;
  minutes: number;
  script?: "hira" | "kata";
  kana?: KanaEntry[];
  /** 内容文件（vocab 课） */
  content?: LessonContent;
  /** 这节课会进入复习的条目 */
  itemIds: string[];
}

export interface Stage {
  id: string;
  level: "zero" | "bridge" | "n5" | "n4" | "n3";
  title: string;
  subtitle: string;
  cover: string;
  lessons: Lesson[];
}

const rows = (list: KanaEntry[], ...names: string[]) => list.filter((k) => names.includes(k.row));

interface KanaLessonDef {
  title: string;
  goal: string;
  kana: KanaEntry[];
}

const HIRA_DEFS: KanaLessonDef[] = [
  { title: "あ行・か行", goal: "认读并读出最基础的 10 个平假名", kana: rows(SEION_LIST, "あ行", "か行") },
  { title: "さ行・た行", goal: "掌握 し・ち・つ 这几个特殊读音", kana: rows(SEION_LIST, "さ行", "た行") },
  { title: "な行・は行", goal: "分清 ぬ／め、は／ほ 等易混字形", kana: rows(SEION_LIST, "な行", "は行") },
  { title: "ま行・や行", goal: "学会 ま・や 两行，平假名过半", kana: rows(SEION_LIST, "ま行", "や行") },
  { title: "ら行・わ行・ん", goal: "学完全部 46 个清音", kana: rows(SEION_LIST, "ら行", "わ行", "拨音") },
  { title: "浊音 が・ざ・だ", goal: "理解「两点」让发音变浊", kana: rows(DAKUON_LIST, "が行", "ざ行", "だ行") },
  { title: "浊音 ば・半浊音 ぱ", goal: "分清 ば（两点）和 ぱ（圆圈）", kana: rows(DAKUON_LIST, "ば行", "ぱ行") },
  { title: "拗音 きゃ・しゃ・ちゃ…", goal: "学会小字 ゃゅょ 的合拍读法", kana: YOON_LIST },
];

const KATA_DEFS: KanaLessonDef[] = [
  { title: "片假名 ア〜ソ", goal: "认读 ア・カ・サ 三行片假名", kana: rows(SEION_LIST, "あ行", "か行", "さ行") },
  { title: "片假名 タ〜ホ", goal: "认读 タ・ナ・ハ 三行，分清 シ／ツ", kana: rows(SEION_LIST, "た行", "な行", "は行") },
  { title: "片假名 マ〜ン", goal: "学完全部清音片假名，分清 ソ／ン", kana: rows(SEION_LIST, "ま行", "や行", "ら行", "わ行", "拨音") },
  { title: "片假名 浊音与拗音", goal: "能读出 コーヒー、ジュース 等外来语", kana: [...DAKUON_LIST, ...YOON_LIST] },
];

let lessonNo = 0;

function kanaLesson(stageId: string, idx: number, def: KanaLessonDef, script: "hira" | "kata"): Lesson {
  lessonNo += 1;
  return {
    id: `${script}-${idx + 1}`,
    stageId,
    no: lessonNo,
    type: "kana",
    title: def.title,
    goal: def.goal,
    minutes: Math.max(5, Math.round(def.kana.length * 0.6)),
    script,
    kana: def.kana,
    itemIds: def.kana.map((k) => (script === "hira" ? k.id : kataId(k))),
  };
}

const hiraLessons = HIRA_DEFS.map((d, i) => kanaLesson("hiragana", i, d, "hira"));
lessonNo += 1;
const specialLesson: Lesson = {
  id: "special-1",
  stageId: "hiragana",
  no: lessonNo,
  type: "special",
  title: "促音・长音",
  goal: "听出 きて／きって、おばさん／おばあさん 的区别",
  minutes: 6,
  itemIds: [],
};
const kataLessons = KATA_DEFS.map((d, i) => kanaLesson("katakana", i, d, "kata"));

/** 根据内容量估算时长 */
function estimateMinutes(c: LessonContent): number {
  const m =
    c.words.length * 0.5 +
    (c.grammar?.length ?? 0) * 2 +
    (c.sentences?.length ?? 0) * 1 +
    (c.exercises?.length ?? 0) * 0.4 +
    (c.reading ? 3 : 0);
  return Math.max(5, Math.round(m));
}

const contentStages: Stage[] = COURSE_MANIFEST.stages.map((s) => ({
  id: s.id,
  level: s.level ?? (s.id.startsWith("pre") || s.id.includes("bridge") ? "bridge" : s.id.startsWith("n3") ? "n3" : s.id.startsWith("n4") ? "n4" : "n5"),
  title: s.title,
  subtitle: s.subtitle,
  cover: s.cover,
  lessons: s.lessons.map((ref): Lesson => {
    lessonNo += 1;
    const id = typeof ref === "string" ? ref : ref.id;
    const c = LESSON_CONTENT[id];
    if (!c) {
      return {
        id,
        stageId: s.id,
        no: lessonNo,
        type: "planned",
        title: typeof ref === "string" ? id : ref.plan,
        goal: "制作中",
        minutes: 0,
        itemIds: [],
      };
    }
    return {
      id,
      stageId: s.id,
      no: lessonNo,
      type: "vocab",
      title: c.title,
      goal: c.goal,
      minutes: c.minutes ?? estimateMinutes(c),
      content: c,
      itemIds: c.words.map((w) => w.id),
    };
  }),
}));

export const STAGES: Stage[] = [
  {
    id: "hiragana",
    level: "zero",
    title: "平假名",
    subtitle: "日语的字母表 · 先学这个",
    cover: "/art/card-kana-chart-800.webp",
    lessons: [...hiraLessons, specialLesson],
  },
  {
    id: "katakana",
    level: "zero",
    title: "片假名",
    subtitle: "外来语专用 · コーヒー、アニメ",
    cover: "/art/card-kana-typing-800.webp",
    lessons: kataLessons,
  },
  ...contentStages,
];

export const COMING_SOON = COURSE_MANIFEST.comingSoon;

/** 可以学习的课（不含制作中） */
export const ALL_LESSONS: Lesson[] = STAGES.flatMap((s) => s.lessons).filter((l) => l.type !== "planned");

export function getLesson(id: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id);
}

export function getStage(id: string): Stage | undefined {
  return STAGES.find((s) => s.id === id);
}

/* ------------------------------------------------------------------ */
/* 内容索引                                                            */
/* ------------------------------------------------------------------ */

const contentLessons = ALL_LESSONS.filter((l) => l.content);

export const ALL_WORDS: WordEntry[] = contentLessons.flatMap((l) => l.content!.words);
export const ALL_GRAMMAR: GrammarEntry[] = contentLessons.flatMap((l) => l.content!.grammar ?? []);
const ALL_SENTENCES: SentenceEntry[] = contentLessons.flatMap((l) => l.content!.sentences ?? []);

const grammarMap = new Map(ALL_GRAMMAR.map((g) => [g.id, g]));
const sentenceMap = new Map(ALL_SENTENCES.map((s) => [s.id, s]));

export const getGrammar = (id: string) => grammarMap.get(id);
export const getSentence = (id: string) => sentenceMap.get(id);

const ITEM_MAP = new Map<string, StudyItem>();
for (const k of ALL_KANA) {
  ITEM_MAP.set(k.id, {
    id: k.id,
    kind: "hira",
    front: k.hiragana,
    reading: k.hiragana,
    romaji: k.romaji,
    meaning: k.tip,
    speak: k.hiragana,
    kana: k,
  });
  ITEM_MAP.set(kataId(k), {
    id: kataId(k),
    kind: "kata",
    front: k.katakana,
    reading: k.hiragana,
    romaji: k.romaji,
    meaning: `平假名 ${k.hiragana}`,
    speak: k.katakana,
    kana: k,
  });
}
for (const w of ALL_WORDS) {
  ITEM_MAP.set(w.id, {
    id: w.id,
    kind: "word",
    front: w.word,
    reading: w.kana,
    romaji: w.romaji,
    meaning: w.zh,
    speak: w.kana,
    exampleJp: w.example?.jp,
    exampleKana: w.example?.kana,
    exampleZh: w.example?.zh,
    word: w,
  });
}

export function getItem(id: string): StudyItem | undefined {
  return ITEM_MAP.get(id);
}

/* ------------------------------------------------------------------ */
/* 促音・长音 课程数据（最小对立组：只差一个音）                         */
/* ------------------------------------------------------------------ */

export interface SpecialPoint {
  title: string;
  rule: string;
  examples: { jp: string; romaji: string; zh: string }[];
}

export const SPECIAL_POINTS: SpecialPoint[] = [
  {
    title: "促音「っ」：停顿一拍",
    rule: "小写的「っ」不发音，而是让下一个音之前停顿一拍，像中文说「哎—呀」时喉咙一卡。罗马音写成双写辅音。",
    examples: [
      { jp: "きって", romaji: "kitte", zh: "邮票" },
      { jp: "がっこう", romaji: "gakkou", zh: "学校" },
      { jp: "ちょっと", romaji: "chotto", zh: "稍微" },
    ],
  },
  {
    title: "长音：拉长一拍",
    rule: "あ段 + あ、い段 + い、う段 + う、え段 + い/え、お段 + う/お 时，元音拉长一拍。片假名用「ー」表示。长短不同，意思完全不同！",
    examples: [
      { jp: "おばあさん", romaji: "obaasan", zh: "奶奶" },
      { jp: "せんせい", romaji: "sensei", zh: "老师" },
      { jp: "コーヒー", romaji: "koohii", zh: "咖啡" },
    ],
  },
  {
    title: "拨音「ん」：也占一拍",
    rule: "「ん」是一个完整的鼻音，要读满一拍。日语是按「拍」计时的语言，每个假名（包括 っ、ん、长音）都占同样长的时间。",
    examples: [
      { jp: "にほん", romaji: "nihon", zh: "日本（3 拍）" },
      { jp: "てんき", romaji: "tenki", zh: "天气（3 拍）" },
      { jp: "おんがく", romaji: "ongaku", zh: "音乐（4 拍）" },
    ],
  },
];

export interface MinimalPair {
  a: { jp: string; zh: string };
  b: { jp: string; zh: string };
}

export const MINIMAL_PAIRS: MinimalPair[] = [
  { a: { jp: "きて", zh: "来吧" }, b: { jp: "きって", zh: "邮票" } },
  { a: { jp: "かこ", zh: "过去" }, b: { jp: "かっこ", zh: "括号" } },
  { a: { jp: "おばさん", zh: "阿姨" }, b: { jp: "おばあさん", zh: "奶奶" } },
  { a: { jp: "おじさん", zh: "叔叔" }, b: { jp: "おじいさん", zh: "爷爷" } },
  { a: { jp: "ゆき", zh: "雪" }, b: { jp: "ゆうき", zh: "勇气" } },
  { a: { jp: "ここ", zh: "这里" }, b: { jp: "こうこう", zh: "高中" } },
];

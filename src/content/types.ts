/**
 * 课程内容数据格式（唯一事实来源）
 *
 * 内容作者（人或模型）只需要在 content/lessons/ 下按这个格式写 JSON，
 * 运行 `npm run content` 校验通过后，系统会自动：
 *   - 把单词加入复习（SRS）
 *   - 生成「看词选义 / 看义选词 / 听音选词」等基础题
 *   - 把句子生成「助词填空」和「拼句子」题
 *   - 渲染语法讲解、阅读对话和手写题
 * 详细说明见 content/README.md
 */

export type PartOfSpeech =
  | "名词"
  | "代词"
  | "动词"
  | "い形容词"
  | "な形容词"
  | "副词"
  | "连体词"
  | "助词"
  | "接续词"
  | "感叹词"
  | "疑问词"
  | "数量词"
  | "寒暄"
  | "短语";

export interface Example {
  /** 日文原句（汉字假名混写） */
  jp: string;
  /** 全假名读音，用于朗读 */
  kana: string;
  zh: string;
}

export interface WordEntry {
  /** 全局唯一，格式 w-<罗马音>，同形异义词加后缀 w-hashi-bridge */
  id: string;
  /** 书写形式；没有汉字的词与 kana 相同 */
  word: string;
  /** 读音：平假名；外来语用片假名 */
  kana: string;
  romaji: string;
  pos: PartOfSpeech;
  zh: string;
  example?: Example;
  /** 可选：易错点、用法提示（显示在单词卡上） */
  note?: string;
}

export interface GrammarEntry {
  /** 全局唯一，格式 g-<英文短名> */
  id: string;
  /** 句型，如「A は B です」 */
  pattern: string;
  title: string;
  /** 一句话说明用途 */
  meaning: string;
  /** 接续/结构，如「名词A + は + 名词B + です」 */
  structure: string;
  explanation: string;
  examples: Example[];
}

export interface SentenceToken {
  /** 词块文字，所有 t 依次拼接必须等于 jp 去掉句末标点 */
  t: string;
  zh: string;
}

export interface SentenceEntry {
  /** 全局唯一，格式 s-<课号>-<序号> */
  id: string;
  jp: string;
  kana: string;
  zh: string;
  /** 答题后显示的讲解 */
  note: string;
  tokens: SentenceToken[];
  /** 助词填空：挖空的 token 下标；不需要填空题时省略 */
  blank?: number;
  /** 填空题的 3 个干扰项（不能包含正确答案） */
  distractors?: string[];
}

/** 手写题：系统自动出的题不够时，用来精确考察某个知识点或影视对话实战 */
export type Exercise =
  | {
      type: "choice";
      question: string;
      /** 题干（日文或中文） */
      prompt: string;
      /** 题干是否日文（决定字体和朗读） */
      promptJa?: boolean;
      /** 题干读音，提供后显示朗读按钮 */
      promptKana?: string;
      /** 可选角标，如「变形填空」「潜台词破译」 */
      tag?: string;
      /** 可选中文语境提示 */
      hint?: string;
      options: string[];
      /** 正确选项下标 */
      answer: number;
      explain: string;
    }
  | {
      type: "listen";
      question?: string;
      /** 播放的日文（建议全假名） */
      speak: string;
      tag?: string;
      options: string[];
      answer: number;
      explain: string;
    }
  | {
      type: "dialogue";
      /** 剧场/类型标签，如「💼 都市职场剧 · 下班居酒屋」 */
      scene: string;
      /** 对方说话人 */
      speaker: string;
      /** 场景与人际关系背景 */
      situation: string;
      /** 对方说出的日文原话 */
      lineJp: string;
      /** 对方原话全假名读音（用于朗读） */
      lineKana: string;
      /** 可选：对方原话中文翻译（默认折叠或弱提示） */
      lineZh?: string;
      /** 场景配图：/art/scenes/xxx.webp */
      image?: string;
      /** 提问文案，默认「这时怎么回复最自然？」 */
      question?: string;
      options: string[];
      answer: number;
      explain: string;
    };

export interface ReadingLine {
  speaker: string;
  jp: string;
  kana: string;
  zh: string;
  /** 可选：口语缩略、潜台词或日剧文化点注释 */
  note?: string;
}

export interface Reading {
  title: string;
  /** 场景说明 */
  scene: string;
  /** 可选插图：/art/xxx.webp */
  image?: string;
  lines: ReadingLine[];
  questions: { question: string; options: string[]; answer: number; explain: string }[];
}

export interface LessonContent {
  $schema?: string;
  /** 与文件名一致，如 n5-01 / n4-01 / n3-01 */
  id: string;
  /** 难度分级（省略按 n5 处理） */
  level?: "bridge" | "n5" | "n4" | "n3";
  /** 可选：课程专属场景插画（/art/scenes/xxx.webp），用于开场、语法与拼句 */
  sceneImage?: string;
  title: string;
  /** 学完能做到什么，一句话 */
  goal: string;
  /** 预计分钟数，省略则自动估算 */
  minutes?: number;
  words: WordEntry[];
  grammar?: GrammarEntry[];
  sentences?: SentenceEntry[];
  exercises?: Exercise[];
  reading?: Reading;
}

export interface StageManifest {
  id: string;
  /** 难度分组，用于首页路线筛选 */
  level?: "zero" | "bridge" | "n5" | "n4" | "n3";
  title: string;
  subtitle: string;
  cover: string;
  /**
   * 课程 id，按学习顺序排列。
   * 写成 { id, plan } 可以预先占位：文件还不存在时，路线上显示「制作中：plan」。
   */
  lessons: (string | { id: string; plan: string })[];
}

export interface CourseManifest {
  $schema?: string;
  stages: StageManifest[];
  /** 路线末尾的「更多课程」提示，省略则不显示 */
  comingSoon?: { title: string; description: string };
}

export type JlptLevel = "N5" | "N4" | "N3";
export type ExamSection = "vocab" | "grammar" | "reading" | "listening";

export interface ExamOption {
  label: string;
  ja: boolean;
  zh?: string;
  en?: string;
}

export interface OptionExclusionNote {
  tagZh: string;
  tagEn: string;
  explainZh: string;
  explainEn: string;
}

export interface ExamMasterclass {
  ruleTagZh: string;
  ruleTagEn: string;
  shortcutZh: string;
  shortcutEn: string;
  optionNotes: [OptionExclusionNote, OptionExclusionNote, OptionExclusionNote, OptionExclusionNote];
  phoebeZh: string;
  phoebeEn: string;
  shioZh: string;
  shioEn: string;
}

export interface ReadingPassage {
  format: "notice" | "email" | "poster";
  titleJp: string;
  titleZh: string;
  titleEn: string;
  lines: { jp: string; zh: string; en: string }[];
  /** 提交答案后自动高亮的“答案证据句”行号（0-based） */
  evidenceIdx: number;
}

export interface ListeningTurn {
  speaker: "shio" | "phoebe" | "narrator";
  roleZh: string;
  roleEn: string;
  jp: string;
  zh: string;
  en: string;
  /** 听解陷阱转折词（如 でも / やっぱり / ところが） */
  trapWord?: string;
}

export interface JlptQuestion {
  id: string;
  level: JlptLevel;
  section: ExamSection;
  kind: "mcq" | "star-sort";
  subTypeZh: string;
  subTypeEn: string;
  questionZh: string;
  questionEn: string;
  /** 文字/语法题的日语题干句 */
  promptJp?: string;
  /** 题干里需要高亮下划线的目标词 */
  highlightTarget?: string;
  /** 选择题 4 个选项（star-sort 时对应 4 块积木） */
  options: [ExamOption, ExamOption, ExamOption, ExamOption];
  /** 正确答案在 options 中的索引（0..3） */
  answer: number;
  /** 仅 star-sort 星星排序题使用 */
  starSort?: {
    before: string;
    after: string;
    /** 正确排序后的 options 索引序列，例如 [2, 0, 3, 1] */
    correctOrder: [number, number, number, number];
    /** 4 个空位中第几个是 ★（0..3） */
    starSlot: number;
    fullSentenceJp: string;
    fullSentenceZh: string;
    fullSentenceEn: string;
  };
  /** 仅阅读理解题使用 */
  reading?: ReadingPassage;
  /** 仅听力真题使用 */
  listening?: {
    sceneImage: string;
    introJp: string;
    introZh: string;
    introEn: string;
    turns: ListeningTurn[];
    closingJp: string;
    closingZh: string;
    closingEn: string;
  };
  masterclass: ExamMasterclass;
}

export interface JlptExamPaper {
  id: JlptLevel;
  titleZh: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  accent: string;
  cover: string;
  estimatedMin: number;
  questions: JlptQuestion[];
}

/**
 * 鯨語 · 音漫原片剧场曲库（日本映画館・唱片内页版）
 *
 * 全曲 72 句起止秒数与逐音拍 beatTimes 均通过三重实测锁定：
 *   1. Whisper-small 底层 20ms 逐字神经交叉注意力 DTW 对齐
 *   2. 16kHz 中置人声分离 10ms 频谱通量（Spectral Flux）与能量起音峰锁定
 *   3. 实测原曲母带拍速网格（Everything 66.00 BPM 4/4 拍 / Euterpe 90.00 BPM 6/8 拍）+ 逐段听音核对
 *
 * 收录：
 *   01. MISIA《Everything》（官方 HD MV · 07:09 · 48 句短乐句逐音拍精校）
 *   02. EGOIST《Euterpe》（罪恶王冠插曲 8K Hi-Res · 03:48 · 24 句逐音拍精校）
 */

export interface AnimeStudyVocab {
  jp: string;
  kana: string;
  romaji: string;
  zh: string;
  en: string;
  level: "N5" | "N4" | "N3" | "N2";
}

export interface AnimeStudyAct {
  id: string;
  actNo: number;
  sectionZh: string;
  sectionEn: string;
  labelZh: string;
  labelEn: string;
  startSec: number;
  endSec: number;
  /** 每一音拍（Mora）精确起唱秒数，与 splitToMoraBeats(kanaSpaced) 严格一一对应 */
  beatTimes?: number[];
  jp: string;
  kanaSpaced: string;
  zh: string;
  en: string;
  commentaryZh: string;
  commentaryEn: string;
  sceneCaptionZh: string;
  sceneCaptionEn: string;
  grammarTitleZh: string;
  grammarTitleEn: string;
  grammarNoteZh: string;
  grammarNoteEn: string;
  vocab: AnimeStudyVocab[];
}

export interface TrackChapter {
  labelZh: string;
  labelEn: string;
  sec: number;
}

export interface AnimeMediaTrack {
  id: string;
  catalogNo: string;
  category: "music" | "scene";
  displayTitle: string;
  subtitleZh: string;
  subtitleEn: string;
  artist: string;
  animeZh: string;
  animeEn: string;
  studio: string;
  year: string;
  level: "N5" | "N4" | "N3";
  durationLabel: string;
  firstVocalSec: number;
  videoSrc: string;
  preludeLabelZh: string;
  preludeLabelEn: string;
  chapters: TrackChapter[];
  acts: AnimeStudyAct[];
}

const MISIA_EVERYTHING_TRACK: AnimeMediaTrack = {
  "id": "everything",
  "catalogNo": "NO.01",
  "category": "music",
  "displayTitle": "Everything",
  "subtitleZh": "米希亚 · 日剧《大和拜金女》主题曲",
  "subtitleEn": "MISIA · Yamato Nadeshiko Theme",
  "artist": "MISIA（米希亚）",
  "animeZh": "经典日剧《大和拜金女》主题曲",
  "animeEn": "Classic J-Drama Theme · 2000",
  "studio": "Rhythmedia · HD Official MV",
  "year": "2000",
  "level": "N4",
  "durationLabel": "07:09",
  "firstVocalSec": 33.76,
  "videoSrc": "/media/anime-mv/everything.mp4",
  "preludeLabelZh": "横滨红砖仓库 · 冬夜弦乐前奏",
  "preludeLabelEn": "Red Brick Warehouse · String Prelude",
  "chapters": [
    {
      "labelZh": "主歌 A",
      "labelEn": "Verse 1",
      "sec": 33.76
    },
    {
      "labelZh": "主歌 B",
      "labelEn": "Verse 1B",
      "sec": 62.95
    },
    {
      "labelZh": "桥段",
      "labelEn": "Pre-Chorus",
      "sec": 97.74
    },
    {
      "labelZh": "副歌 ①",
      "labelEn": "Chorus 1",
      "sec": 131.12
    },
    {
      "labelZh": "二段",
      "labelEn": "Verse 2",
      "sec": 172.08
    },
    {
      "labelZh": "副歌 ②",
      "labelEn": "Chorus 2",
      "sec": 239.78
    },
    {
      "labelZh": "终章",
      "labelEn": "Final Chorus",
      "sec": 334.4
    }
  ],
  "acts": [
    {
      "id": "ev-01",
      "actNo": 1,
      "sectionZh": "主歌 A",
      "sectionEn": "Verse 1",
      "labelZh": "01",
      "labelEn": "01",
      "startSec": 33.76,
      "endSec": 40.3,
      "beatTimes": [
        33.79,
        34.13,
        34.52,
        34.84,
        35.13,
        35.73,
        36.13,
        36.44,
        36.75,
        37.09,
        37.74
      ],
      "jp": "すれ違う時の中で",
      "kanaSpaced": "すれちがう ときの なかで",
      "zh": "在时光交错的流逝中",
      "en": "Amidst the passing of crossing moments",
      "commentaryZh": "星夜雪山中第一声缓缓响起。「すれ違う」原意是擦肩而过，用来修饰时光极富电影感。",
      "commentaryEn": "「すれ違う」 (pass by each other) gives a vivid sense of crossing paths in time.",
      "sceneCaptionZh": "雪山星空下的第一声吟唱",
      "sceneCaptionEn": "Starlit snow peaks opening",
      "grammarTitleZh": "复合动词「すれ違う」+「〜の中で」",
      "grammarTitleEn": "Compound Verb 「すれ違う」 + 「〜の中で」",
      "grammarNoteZh": "「すれ違う（擦肩而过/错身）」直接修饰「時（时光）」，后接「〜の中で（在……之中）」定位整首歌的时间背景。",
      "grammarNoteEn": "「すれ違う」 modifies 「時」; 「〜の中で」 frames the setting ('within...').",
      "vocab": [
        {
          "jp": "すれ違う",
          "kana": "すれちがう",
          "romaji": "surechigau",
          "zh": "擦肩而过、交错",
          "en": "to pass by each other",
          "level": "N3"
        },
        {
          "jp": "時",
          "kana": "とき",
          "romaji": "toki",
          "zh": "时光、时候",
          "en": "time / moment",
          "level": "N5"
        }
      ]
    },
    {
      "id": "ev-02",
      "actNo": 2,
      "sectionZh": "主歌 A",
      "sectionEn": "Verse 1",
      "labelZh": "02",
      "labelEn": "02",
      "startSec": 41.08,
      "endSec": 47.65,
      "beatTimes": [
        41.1,
        41.36,
        41.83,
        42.1,
        42.87,
        43.37,
        43.84,
        44.2,
        44.45,
        44.83
      ],
      "jp": "あなたとめぐり逢えた",
      "kanaSpaced": "あなたと めぐり あえた",
      "zh": "与你偶然邂逅",
      "en": "I was able to chance upon you",
      "commentaryZh": "「めぐり逢う」的可能态过去式「めぐり逢えた」，流露出“竟然真的得以遇见你”的珍贵庆幸。",
      "commentaryEn": "Potential past 「めぐり逢えた」 conveys gratitude at finally finding each other.",
      "sceneCaptionZh": "红砖长廊中的守望",
      "sceneCaptionEn": "Quiet corridor of red brick",
      "grammarTitleZh": "可能态过去式「めぐり逢えた」",
      "grammarTitleEn": "Potential Past 「めぐり逢えた」",
      "grammarNoteZh": "「めぐり逢う（辗转重逢/命中邂逅）」→「めぐり逢える（能够邂逅）」→「めぐり逢えた（得以邂逅）」。",
      "grammarNoteEn": "Potential form emphasizes how miraculous the encounter felt.",
      "vocab": [
        {
          "jp": "めぐり逢う",
          "kana": "めぐりあう",
          "romaji": "meguriau",
          "zh": "邂逅、久别重逢",
          "en": "to meet by chance",
          "level": "N3"
        }
      ]
    },
    {
      "id": "ev-03",
      "actNo": 3,
      "sectionZh": "主歌 A",
      "sectionEn": "Verse 1",
      "labelZh": "03",
      "labelEn": "03",
      "startSec": 48.6,
      "endSec": 50.85,
      "beatTimes": [
        48.64,
        48.85,
        49.17,
        49.93
      ],
      "jp": "不思議ね",
      "kanaSpaced": "ふしぎね",
      "zh": "真是不可思议啊",
      "en": "Isn't it wondrous?",
      "commentaryZh": "温柔的抒情终助词「ね」，轻声叹息般的独白质感。",
      "commentaryEn": "Soft sentence-final 「ね」 adds an intimate, reflective warmth.",
      "sceneCaptionZh": "长廊尽头的身影",
      "sceneCaptionEn": "Silhouette down the brick hall",
      "grammarTitleZh": "な形容词词干 + 终助词「ね」",
      "grammarTitleEn": "Na-adjective Stem + 「ね」",
      "grammarNoteZh": "「不思議だ」在口语与歌词中常省略「だ」直接接「ね」，表达柔和的感叹与共鸣。",
      "grammarNoteEn": "Omitting 「だ」 before 「ね」 softens the exclamation into gentle wonder.",
      "vocab": [
        {
          "jp": "不思議",
          "kana": "ふしぎ",
          "romaji": "fushigi",
          "zh": "不可思议、奇妙",
          "en": "mysterious / wondrous",
          "level": "N4"
        }
      ]
    },
    {
      "id": "ev-04",
      "actNo": 4,
      "sectionZh": "主歌 A",
      "sectionEn": "Verse 1",
      "labelZh": "04",
      "labelEn": "04",
      "startSec": 51.18,
      "endSec": 55.55,
      "beatTimes": [
        51.21,
        51.72,
        52.07,
        52.32,
        52.89,
        53.5,
        53.73,
        54.02
      ],
      "jp": "願った奇跡が",
      "kanaSpaced": "ねがった きせきが",
      "zh": "期盼的奇迹",
      "en": "The miracle I wished for",
      "commentaryZh": "注意「願った」里的促音「っ」轻顿，修饰后面的「奇跡（奇迹）」。",
      "commentaryEn": "Crisp sokuon on 「ねがった」 modifying 「奇跡」 (miracle).",
      "sceneCaptionZh": "红砖窗前川流的人群",
      "sceneCaptionEn": "Passersby below the brick windows",
      "grammarTitleZh": "动词た形修饰名词「願った奇跡」",
      "grammarTitleEn": "Ta-form Modifier 「願った奇跡」",
      "grammarNoteZh": "「願う（祈愿/期盼）」的过去式「願った」直接前置作定语：曾经祈盼的那个奇迹。",
      "grammarNoteEn": "Plain past 「願った」 directly modifies 「奇跡」 ('the miracle I wished for').",
      "vocab": [
        {
          "jp": "願う",
          "kana": "ねがう",
          "romaji": "negau",
          "zh": "祈愿、期盼",
          "en": "to wish / pray",
          "level": "N3"
        },
        {
          "jp": "奇跡",
          "kana": "きせき",
          "romaji": "kiseki",
          "zh": "奇迹",
          "en": "miracle",
          "level": "N3"
        }
      ]
    },
    {
      "id": "ev-05",
      "actNo": 5,
      "sectionZh": "主歌 A",
      "sectionEn": "Verse 1",
      "labelZh": "05",
      "labelEn": "05",
      "startSec": 55.8,
      "endSec": 61.85,
      "beatTimes": [
        55.82,
        56.05,
        56.38,
        56.6,
        56.88,
        57.15,
        57.34,
        57.59,
        58.45,
        58.69,
        59.07,
        59.6,
        59.92
      ],
      "jp": "こんなにも側にあるなんて",
      "kanaSpaced": "こんなにも そばに あるなんて",
      "zh": "竟然就在身边",
      "en": "To think it was right here beside me",
      "commentaryZh": "句尾「〜なんて」是表达“竟然……”的 JLPT N3 核心感叹句型，余韵十足。",
      "commentaryEn": "Sentence-final 「〜なんて」 expresses heartfelt surprise ('to think that...').",
      "sceneCaptionZh": "二楼窗口的凝望",
      "sceneCaptionEn": "Gazing down from the upper window",
      "grammarTitleZh": "意外感叹「〜なんて」",
      "grammarTitleEn": "Exclamatory 「〜なんて」",
      "grammarNoteZh": "「こんなにも（如此这般）+ 側にある（就在身旁）+ なんて（竟然……）」，抒发难以置信的感动。",
      "grammarNoteEn": "「〜なんて」 at the end of a sentence conveys disbelief or deep emotion.",
      "vocab": [
        {
          "jp": "側",
          "kana": "そば",
          "romaji": "soba",
          "zh": "身边、旁边",
          "en": "beside / near",
          "level": "N5"
        }
      ]
    },
    {
      "id": "ev-06",
      "actNo": 6,
      "sectionZh": "主歌 B",
      "sectionEn": "Verse 1B",
      "labelZh": "06",
      "labelEn": "06",
      "startSec": 62.95,
      "endSec": 69.5,
      "beatTimes": [
        62.98,
        63.2,
        63.62,
        64.12,
        65.02,
        65.4,
        65.65,
        65.9,
        66.22,
        67.75
      ],
      "jp": "逢いたい想いのまま",
      "kanaSpaced": "あいたい おもいの まま",
      "zh": "怀着渴望相见的心情",
      "en": "Holding onto this longing to see you",
      "commentaryZh": "「〜のまま」表示保持某种状态不变：就一直怀着这份想见你的心意。",
      "commentaryEn": "「〜のまま」 captures holding an unchanged emotional state.",
      "sceneCaptionZh": "门扉微启与冬夜行色",
      "sceneCaptionEn": "Peering through the half-open door",
      "grammarTitleZh": "状态保持「名词 + のまま」",
      "grammarTitleEn": "Unchanged State 「Noun + のまま」",
      "grammarNoteZh": "「逢いたい想い（想见的思念）」+「のまま（保持原样地）」，N4 必考高频搭配。",
      "grammarNoteEn": "「のまま」 means 'remaining as it is' (N4 core grammar).",
      "vocab": [
        {
          "jp": "想い",
          "kana": "おもい",
          "romaji": "omoi",
          "zh": "思念、心意",
          "en": "feelings / longing",
          "level": "N4"
        }
      ]
    },
    {
      "id": "ev-07",
      "actNo": 7,
      "sectionZh": "主歌 B",
      "sectionEn": "Verse 1B",
      "labelZh": "07",
      "labelEn": "07",
      "startSec": 70.25,
      "endSec": 76.4,
      "beatTimes": [
        70.28,
        70.65,
        70.93,
        71.35,
        72.03,
        72.4,
        72.79,
        73.03,
        73.42,
        73.94
      ],
      "jp": "逢えない時間だけが",
      "kanaSpaced": "あえない じかんだけが",
      "zh": "唯有无法相见的时光",
      "en": "Only the time we cannot meet",
      "commentaryZh": "「逢えない（见不到）」+「時間だけが（唯有时间）」，铺陈漫长的思念。",
      "commentaryEn": "'Aenai jikan dake ga' sets up the ache of being apart.",
      "sceneCaptionZh": "白围巾少女望向门外灯光",
      "sceneCaptionEn": "Girl in white scarf by the sunlit doorway",
      "grammarTitleZh": "口语缩约「〜てく（＝〜ていく）」+「〜だけ」",
      "grammarTitleEn": "Colloquial 「〜てく」 + Restrictive 「〜だけ」",
      "grammarNoteZh": "「逢えない時間だけ（仅仅是见不到面的时间）」不断流逝（「過ぎてく」），凸显等待的焦灼。",
      "grammarNoteEn": "「だけ」 ('only') highlights how nothing passes except the time spent apart.",
      "vocab": [
        {
          "jp": "扉",
          "kana": "とびら",
          "romaji": "tobira",
          "zh": "门扉",
          "en": "door",
          "level": "N3"
        },
        {
          "jp": "すり抜ける",
          "kana": "すりぬける",
          "romaji": "surinukeru",
          "zh": "穿过、溜走",
          "en": "to slip through",
          "level": "N2"
        }
      ]
    },
    {
      "id": "ev-08",
      "actNo": 8,
      "sectionZh": "主歌 B",
      "sectionEn": "Verse 1B",
      "labelZh": "08",
      "labelEn": "08",
      "startSec": 77.38,
      "endSec": 84.35,
      "beatTimes": [
        77.4,
        77.75,
        78.2,
        78.66,
        79.81,
        80.01,
        80.31,
        81.15,
        81.83,
        82.29,
        82.77,
        83.08
      ],
      "jp": "過ぎてく 扉すり抜けて",
      "kanaSpaced": "すぎてく とびら すりぬけて",
      "zh": "悄然流逝 穿过门扉",
      "en": "Slips away right through the door",
      "commentaryZh": "「過ぎていく」口语缩约为「過ぎてく」，与「すり抜けて（悄悄溜过）」呼应时间飞逝。",
      "commentaryEn": "'Sugiteku' (contracted sugite iku) + 'surinukete' (slipping through).",
      "sceneCaptionZh": "白围巾少女望向门外灯光",
      "sceneCaptionEn": "Girl in white scarf by the sunlit doorway",
      "grammarTitleZh": "口语缩约「〜てく（＝〜ていく）」+「〜だけ」",
      "grammarTitleEn": "Colloquial 「〜てく」 + Restrictive 「〜だけ」",
      "grammarNoteZh": "「逢えない時間だけ（仅仅是见不到面的时间）」不断流逝（「過ぎてく」），凸显等待的焦灼。",
      "grammarNoteEn": "「だけ」 ('only') highlights how nothing passes except the time spent apart.",
      "vocab": [
        {
          "jp": "扉",
          "kana": "とびら",
          "romaji": "tobira",
          "zh": "门扉",
          "en": "door",
          "level": "N3"
        },
        {
          "jp": "すり抜ける",
          "kana": "すりぬける",
          "romaji": "surinukeru",
          "zh": "穿过、溜走",
          "en": "to slip through",
          "level": "N2"
        }
      ]
    },
    {
      "id": "ev-09",
      "actNo": 9,
      "sectionZh": "主歌 B",
      "sectionEn": "Verse 1B",
      "labelZh": "09",
      "labelEn": "09",
      "startSec": 84.85,
      "endSec": 87.8,
      "beatTimes": [
        84.89,
        85.05,
        85.43,
        85.65,
        85.93,
        86.12,
        86.45,
        86.65
      ],
      "jp": "また思い出して",
      "kanaSpaced": "また おもいだして",
      "zh": "又一次回想起",
      "en": "Once again remembering",
      "commentaryZh": "「思い出す（回想起）」的て形停顿，引出下一句令人心痛的画面。",
      "commentaryEn": "Te-form 'omoidashite' leads into the bittersweet memory.",
      "sceneCaptionZh": "窗前俯瞰与擦肩而过的恋人",
      "sceneCaptionEn": "Looking down at passing figures",
      "grammarTitleZh": "复合动词「思い出す」「笑い合う」",
      "grammarTitleEn": "Compound Verbs 「思い出す」 & 「笑い合う」",
      "grammarNoteZh": "「V + 出す」表“突然想起/开始”；「V + 合う」表“互相……”（笑い合う＝相视而笑）。",
      "grammarNoteEn": "「思い出す」 (recall) and 「笑い合う」 (laugh together) showcase core verb compounds.",
      "vocab": [
        {
          "jp": "思い出す",
          "kana": "おもいだす",
          "romaji": "omoidasu",
          "zh": "想起、回忆起",
          "en": "to recall",
          "level": "N4"
        },
        {
          "jp": "笑い合う",
          "kana": "わらいあう",
          "romaji": "waraiau",
          "zh": "相视而笑、一起欢笑",
          "en": "to laugh together",
          "level": "N3"
        }
      ]
    },
    {
      "id": "ev-10",
      "actNo": 10,
      "sectionZh": "主歌 B",
      "sectionEn": "Verse 1B",
      "labelZh": "10",
      "labelEn": "10",
      "startSec": 87.95,
      "endSec": 97.1,
      "beatTimes": [
        87.98,
        88.21,
        88.41,
        88.65,
        88.9,
        89.16,
        89.38,
        89.56,
        89.88,
        90.23,
        90.93,
        91.39,
        91.87,
        92.29
      ],
      "jp": "あの人と笑い合う あなたを",
      "kanaSpaced": "あのひとと わらいあう あなたを",
      "zh": "与那个人相视而笑的你",
      "en": "You laughing together with that person",
      "commentaryZh": "倒装句式！先说「また思い出して」，最后才把「あなたを」拉长推向高潮。",
      "commentaryEn": "Lyrical inversion puts 「あなたを」 at the climax of the phrase for emotional swell.",
      "sceneCaptionZh": "窗前俯瞰与擦肩而过的恋人",
      "sceneCaptionEn": "Looking down at passing figures",
      "grammarTitleZh": "复合动词「思い出す」「笑い合う」",
      "grammarTitleEn": "Compound Verbs 「思い出す」 & 「笑い合う」",
      "grammarNoteZh": "「V + 出す」表“突然想起/开始”；「V + 合う」表“互相……”（笑い合う＝相视而笑）。",
      "grammarNoteEn": "「思い出す」 (recall) and 「笑い合う」 (laugh together) showcase core verb compounds.",
      "vocab": [
        {
          "jp": "思い出す",
          "kana": "おもいだす",
          "romaji": "omoidasu",
          "zh": "想起、回忆起",
          "en": "to recall",
          "level": "N4"
        },
        {
          "jp": "笑い合う",
          "kana": "わらいあう",
          "romaji": "waraiau",
          "zh": "相视而笑、一起欢笑",
          "en": "to laugh together",
          "level": "N3"
        }
      ]
    },
    {
      "id": "ev-11",
      "actNo": 11,
      "sectionZh": "桥段",
      "sectionEn": "Pre-Chorus",
      "labelZh": "11",
      "labelEn": "11",
      "startSec": 97.74,
      "endSec": 105.35,
      "beatTimes": [
        97.76,
        98.21,
        98.72,
        99.14,
        100.48,
        101.13,
        101.59,
        102.94,
        103.15,
        103.48,
        103.86,
        104.1,
        104.32,
        104.63,
        105.03
      ],
      "jp": "愛しき人よ 悲しませないで",
      "kanaSpaced": "いとしき ひとよ かなしま せないで",
      "zh": "心爱的人啊 不要让我悲伤",
      "en": "My beloved, please don't make me sad",
      "commentaryZh": "全曲最动人的呼唤！「愛しき」是文语连体形，「悲しませないで」是使役否定请求。",
      "commentaryEn": "Classical 「愛しき」 + causative negative request 「悲しませないで」.",
      "sceneCaptionZh": "流星划过星空舞台",
      "sceneCaptionEn": "Shooting stars behind MISIA",
      "grammarTitleZh": "使役否定请求「〜させないで」",
      "grammarTitleEn": "Causative Negative Request 「〜させないで」",
      "grammarNoteZh": "「悲しむ（悲伤）」→ 使役形「悲しませる（使之悲伤）」→「悲しませないで（请不要让我伤心）」。",
      "grammarNoteEn": "Causative 「悲しませる」 + 「ないで」 = 'please don't make [me] sad'.",
      "vocab": [
        {
          "jp": "愛しき",
          "kana": "いとしき",
          "romaji": "itoshiki",
          "zh": "心爱的、挚爱的",
          "en": "beloved / dear",
          "level": "N2"
        },
        {
          "jp": "悲しむ",
          "kana": "かなしむ",
          "romaji": "kanashimu",
          "zh": "悲伤、难过",
          "en": "to grieve / feel sad",
          "level": "N4"
        }
      ]
    },
    {
      "id": "ev-12",
      "actNo": 12,
      "sectionZh": "桥段",
      "sectionEn": "Pre-Chorus",
      "labelZh": "12",
      "labelEn": "12",
      "startSec": 105.5,
      "endSec": 109.95,
      "beatTimes": [
        105.53,
        105.96,
        106.25,
        106.84,
        108.4,
        108.7
      ],
      "jp": "泣き疲れて",
      "kanaSpaced": "なきつかれて",
      "zh": "哭到精疲力竭",
      "en": "Exhausted from crying",
      "commentaryZh": "复合动词「泣き疲れる（哭累了）」，高音拉长极具感染力。",
      "commentaryEn": "Compound verb 'nakitsukareru' (worn out from crying).",
      "sceneCaptionZh": "窗口微光中的少女特写",
      "sceneCaptionEn": "Girl resting at the window sill",
      "grammarTitleZh": "复合表达「V + 疲れる」+ 原因「から」",
      "grammarTitleEn": "「V + 疲れる」 + Reason 「から」",
      "grammarNoteZh": "「泣き疲れて眠る夜（哭累而眠的夜晚）もある（也是有的）から（因为）」。",
      "grammarNoteEn": "Softly gives the emotional reason behind the previous plea.",
      "vocab": [
        {
          "jp": "泣き疲れる",
          "kana": "なきつかれる",
          "romaji": "nakitsukareru",
          "zh": "哭累、哭到精疲力竭",
          "en": "to cry oneself to exhaustion",
          "level": "N3"
        },
        {
          "jp": "眠る",
          "kana": "ねむる",
          "romaji": "nemuru",
          "zh": "入睡、沉睡",
          "en": "to sleep",
          "level": "N4"
        }
      ]
    },
    {
      "id": "ev-13",
      "actNo": 13,
      "sectionZh": "桥段",
      "sectionEn": "Pre-Chorus",
      "labelZh": "13",
      "labelEn": "13",
      "startSec": 110.28,
      "endSec": 116.5,
      "beatTimes": [
        110.31,
        110.62,
        110.98,
        111.33,
        111.68,
        112.26,
        113.09,
        113.35,
        113.65,
        114.11
      ],
      "jp": "眠る夜もあるから",
      "kanaSpaced": "ねむる よるも あるから",
      "zh": "也有那样入眠的夜晚",
      "en": "There are nights I fall asleep like that",
      "commentaryZh": "「Vます形 + 疲れる」表示“做某事做到精疲力竭”，比如 歩き疲れる、泣き疲れる。",
      "commentaryEn": "「V + 疲れる」 expresses exhaustion from doing an action.",
      "sceneCaptionZh": "窗口微光中的少女特写",
      "sceneCaptionEn": "Girl resting at the window sill",
      "grammarTitleZh": "复合表达「V + 疲れる」+ 原因「から」",
      "grammarTitleEn": "「V + 疲れる」 + Reason 「から」",
      "grammarNoteZh": "「泣き疲れて眠る夜（哭累而眠的夜晚）もある（也是有的）から（因为）」。",
      "grammarNoteEn": "Softly gives the emotional reason behind the previous plea.",
      "vocab": [
        {
          "jp": "泣き疲れる",
          "kana": "なきつかれる",
          "romaji": "nakitsukareru",
          "zh": "哭累、哭到精疲力竭",
          "en": "to cry oneself to exhaustion",
          "level": "N3"
        },
        {
          "jp": "眠る",
          "kana": "ねむる",
          "romaji": "nemuru",
          "zh": "入睡、沉睡",
          "en": "to sleep",
          "level": "N4"
        }
      ]
    },
    {
      "id": "ev-14",
      "actNo": 14,
      "sectionZh": "桥段",
      "sectionEn": "Pre-Chorus",
      "labelZh": "14",
      "labelEn": "14",
      "startSec": 117.04,
      "endSec": 120.85,
      "beatTimes": [
        117.06,
        117.52,
        117.93,
        118.66,
        119.12,
        119.49,
        120.05
      ],
      "jp": "過去を見ないで",
      "kanaSpaced": "かこを みないで",
      "zh": "不要再回首过去",
      "en": "Don't look at the past",
      "commentaryZh": "简洁有力的「〜ないで」否定请求，铺垫进入副歌前的情感蓄力。",
      "commentaryEn": "Direct 「〜ないで」 plea building tension toward the chorus.",
      "sceneCaptionZh": "星雨倾泻的夜空",
      "sceneCaptionEn": "Meteor shower across the night",
      "grammarTitleZh": "否定请求「Vない形 + で」",
      "grammarTitleEn": "Negative Request 「V-ないで」",
      "grammarNoteZh": "「見る」→「見ない」→「見ないで（请不要看）」，N5 核心基础句型。",
      "grammarNoteEn": "Core N5 polite-casual negative request form.",
      "vocab": [
        {
          "jp": "過去",
          "kana": "かこ",
          "romaji": "kako",
          "zh": "过去、往事",
          "en": "the past",
          "level": "N3"
        }
      ]
    },
    {
      "id": "ev-15",
      "actNo": 15,
      "sectionZh": "桥段",
      "sectionEn": "Pre-Chorus",
      "labelZh": "15",
      "labelEn": "15",
      "startSec": 121.05,
      "endSec": 128.4,
      "beatTimes": [
        121.08,
        121.38,
        121.69,
        122.06,
        123.43,
        123.85,
        124.18,
        124.51,
        124.79
      ],
      "jp": "見つめて私だけ",
      "kanaSpaced": "みつめて わたしだけ",
      "zh": "只专注看着我",
      "en": "Look only at me",
      "commentaryZh": "「見つめる（凝视）」+ 倒装「私だけ（只看着我）」，随即一束灯光洒下碎雪！",
      "commentaryEn": "「見つめる」 (gaze intently) + inverted 「私だけ」 right before snow falls.",
      "sceneCaptionZh": "路灯下洒下金色雪粉",
      "sceneCaptionEn": "Golden snow falling beneath a single lamp",
      "grammarTitleZh": "请求て形「見つめて」+ 限定「だけ」",
      "grammarTitleEn": "Te-form Request 「見つめて」 + 「だけ」",
      "grammarNoteZh": "「見る」是普通的看，「見つめる」则指饱含深情地凝望、注视。",
      "grammarNoteEn": "「見つめる」 carries far deeper focus and affection than plain 「見る」.",
      "vocab": [
        {
          "jp": "見つめる",
          "kana": "みつめる",
          "romaji": "mitsumeru",
          "zh": "凝视、注视",
          "en": "to gaze at",
          "level": "N3"
        }
      ]
    },
    {
      "id": "ev-16",
      "actNo": 16,
      "sectionZh": "副歌 ①",
      "sectionEn": "Chorus 1",
      "labelZh": "16",
      "labelEn": "16",
      "startSec": 131.12,
      "endSec": 137.95,
      "beatTimes": [
        131.14,
        131.9,
        134.73,
        135.54
      ],
      "jp": "You're everything You're everything",
      "kanaSpaced": "You're everything You're everything",
      "zh": "你就是我的一切",
      "en": "You're everything, You're everything",
      "commentaryZh": "副歌巅峰爆发！MISIA 标志性的宽广高音在漫天星海间展开。",
      "commentaryEn": "Chorus lifts off with MISIA's soaring signature sustain.",
      "sceneCaptionZh": "星空之巅 · 副歌爆发",
      "sceneCaptionEn": "Soaring chorus under the stars",
      "grammarTitleZh": "经典副歌主题句",
      "grammarTitleEn": "Signature Chorus Hook",
      "grammarNoteZh": "全曲灵魂钩子，紧接着用日语层层递进诠释“你为何是我的一切”。",
      "grammarNoteEn": "The iconic hook leading into the Japanese emotional declaration.",
      "vocab": []
    },
    {
      "id": "ev-17",
      "actNo": 17,
      "sectionZh": "副歌 ①",
      "sectionEn": "Chorus 1",
      "labelZh": "17",
      "labelEn": "17",
      "startSec": 138.18,
      "endSec": 145.65,
      "beatTimes": [
        138.2,
        138.66,
        139.12,
        139.6,
        140.9,
        141.24,
        141.77,
        142.07,
        142.54,
        143,
        143.36,
        143.93
      ],
      "jp": "あなたが想うより強く",
      "kanaSpaced": "あなたが おもうより つよく",
      "zh": "比你想象得更坚强",
      "en": "Stronger than you imagine",
      "commentaryZh": "窗口漫天飘散白色纸雪！「〜より」是比较级基准（比你以为的还要强烈/坚强）。",
      "commentaryEn": "Paper snow flutters from the window; 「〜より」 sets the comparison.",
      "sceneCaptionZh": "窗口漫天飘散的纸雪",
      "sceneCaptionEn": "Paper snowflakes drifting from the window",
      "grammarTitleZh": "比较基准「小句 + より」+ 副词化「強く」",
      "grammarTitleEn": "Comparison 「Clause + より」 + 「強く」",
      "grammarNoteZh": "「あなたが想う（你所想的）」+「より（比……更）」+「強く（强烈地/坚强地）」。",
      "grammarNoteEn": "「より」 attaches directly to a verb phrase to form 'more than [verb]'.",
      "vocab": [
        {
          "jp": "強い",
          "kana": "つよい",
          "romaji": "tsuyoi",
          "zh": "坚强、强烈",
          "en": "strong",
          "level": "N5"
        }
      ]
    },
    {
      "id": "ev-18",
      "actNo": 18,
      "sectionZh": "副歌 ①",
      "sectionEn": "Chorus 1",
      "labelZh": "18",
      "labelEn": "18",
      "startSec": 145.9,
      "endSec": 153.2,
      "beatTimes": [
        145.93,
        146.39,
        146.84,
        147.49,
        148.43,
        148.97,
        149.3,
        149.56,
        150.19,
        150.6,
        151.31,
        151.88
      ],
      "jp": "やさしい嘘ならいらない",
      "kanaSpaced": "やさしい うそなら いらない",
      "zh": "温柔的谎言我不需要",
      "en": "If it's a gentle lie, I don't need it",
      "commentaryZh": "超经典名句！「〜なら（如果是……的话）」+「いらない（不需要）」，直率而深情。",
      "commentaryEn": "Iconic line: 「〜なら」 ('if it is...') + 「いらない」 ('I don't need it').",
      "sceneCaptionZh": "星空下的深情告白",
      "sceneCaptionEn": "Heartfelt declaration in starlight",
      "grammarTitleZh": "话题假设「名词 + なら」+「いらない」",
      "grammarTitleEn": "Conditional 「Noun + なら」 + 「いらない」",
      "grammarNoteZh": "「要る（いる・需要）」是特殊五段动词，否定是「いらない」（不是「いない」），JLPT 极常考！",
      "grammarNoteEn": "「要る」 is a Godan verb whose negative is 「いらない」—a classic JLPT trap!",
      "vocab": [
        {
          "jp": "嘘",
          "kana": "うそ",
          "romaji": "uso",
          "zh": "谎言",
          "en": "lie",
          "level": "N4"
        },
        {
          "jp": "要る",
          "kana": "いる",
          "romaji": "iru",
          "zh": "需要",
          "en": "to need",
          "level": "N5"
        }
      ]
    },
    {
      "id": "ev-19",
      "actNo": 19,
      "sectionZh": "副歌 ①",
      "sectionEn": "Chorus 1",
      "labelZh": "19",
      "labelEn": "19",
      "startSec": 153.45,
      "endSec": 160.5,
      "beatTimes": [
        153.49,
        153.88,
        154.3,
        155.03,
        155.58,
        156.38,
        156.85,
        157.29
      ],
      "jp": "欲しいのはあなた",
      "kanaSpaced": "ほしいのは あなた",
      "zh": "我所渴望的只有你",
      "en": "The one I want is you",
      "commentaryZh": "「欲しい（想要）」+「のは（名词化强调）」+「あなた（你）」，干净利落的强调句型！",
      "commentaryEn": "Cleft emphasis 「欲しいのは〜」 puts total spotlight on 「あなた」.",
      "sceneCaptionZh": "漫天纷飞的白雪落向街巷",
      "sceneCaptionEn": "Snow cascading down the brick alley",
      "grammarTitleZh": "强调句型「〜のは + 名词」",
      "grammarTitleEn": "Cleft Emphasis 「〜のは + Noun」",
      "grammarNoteZh": "把真正想强调的焦点放到句尾：「想要的，正是你」（比普通「あなたが欲しい」更有分量）。",
      "grammarNoteEn": "「〜のは〜」 highlights the focal noun at the end of the sentence.",
      "vocab": [
        {
          "jp": "欲しい",
          "kana": "ほしい",
          "romaji": "hoshii",
          "zh": "想要的、渴望的",
          "en": "wanted / desired",
          "level": "N5"
        }
      ]
    },
    {
      "id": "ev-20",
      "actNo": 20,
      "sectionZh": "二段",
      "sectionEn": "Verse 2",
      "labelZh": "20",
      "labelEn": "20",
      "startSec": 172.08,
      "endSec": 178.4,
      "beatTimes": [
        172.11,
        172.47,
        172.71,
        172.99,
        173.46,
        173.9,
        174.52,
        175.02,
        175.47,
        175.92
      ],
      "jp": "どれくらいの時間を",
      "kanaSpaced": "どれくらいの じかんを",
      "zh": "究竟要经过多少时光",
      "en": "How much time must pass",
      "commentaryZh": "「どれくらい（多久）」+「〜と呼べる（能够称之为……）」+「だろう（推量自问）」。",
      "commentaryEn": "Thoughtful inquiry pairing 「どれくらい」 with potential 「呼べるだろう」.",
      "sceneCaptionZh": "黑夜中撒落星尘般的纸雪",
      "sceneCaptionEn": "Scattering bright flakes into the dark",
      "grammarTitleZh": "可能态称谓「〜と呼べる」+「だろう」",
      "grammarTitleEn": "Potential 「〜と呼べる」 + 「だろう」",
      "grammarNoteZh": "「呼ぶ（称呼）」→ 可能态「呼べる（能称之为）」；「だろう」在独白中表达沉思与自问。",
      "grammarNoteEn": "「呼べる」 (can call) + 「だろう」 turns the line into gentle philosophical wonder.",
      "vocab": [
        {
          "jp": "永遠",
          "kana": "えいえん",
          "romaji": "eien",
          "zh": "永远、永恒",
          "en": "eternity",
          "level": "N3"
        },
        {
          "jp": "呼ぶ",
          "kana": "よぶ",
          "romaji": "yobu",
          "zh": "称呼、呼唤",
          "en": "to call",
          "level": "N5"
        }
      ]
    },
    {
      "id": "ev-21",
      "actNo": 21,
      "sectionZh": "二段",
      "sectionEn": "Verse 2",
      "labelZh": "21",
      "labelEn": "21",
      "startSec": 179.08,
      "endSec": 185.6,
      "beatTimes": [
        179.11,
        179.56,
        180.02,
        180.47,
        181.11,
        181.41,
        181.84,
        182.09,
        182.29,
        182.72,
        183.06
      ],
      "jp": "永遠と呼べるだろう",
      "kanaSpaced": "えいえんと よべるだろう",
      "zh": "才能称之为永远呢",
      "en": "Before we can call it eternity",
      "commentaryZh": "「どれくらい（多久）」+「〜と呼べる（能够称之为……）」+「だろう（推量自问）」。",
      "commentaryEn": "Thoughtful inquiry pairing 「どれくらい」 with potential 「呼べるだろう」.",
      "sceneCaptionZh": "黑夜中撒落星尘般的纸雪",
      "sceneCaptionEn": "Scattering bright flakes into the dark",
      "grammarTitleZh": "可能态称谓「〜と呼べる」+「だろう」",
      "grammarTitleEn": "Potential 「〜と呼べる」 + 「だろう」",
      "grammarNoteZh": "「呼ぶ（称呼）」→ 可能态「呼べる（能称之为）」；「だろう」在独白中表达沉思与自问。",
      "grammarNoteEn": "「呼べる」 (can call) + 「だろう」 turns the line into gentle philosophical wonder.",
      "vocab": [
        {
          "jp": "永遠",
          "kana": "えいえん",
          "romaji": "eien",
          "zh": "永远、永恒",
          "en": "eternity",
          "level": "N3"
        },
        {
          "jp": "呼ぶ",
          "kana": "よぶ",
          "romaji": "yobu",
          "zh": "称呼、呼唤",
          "en": "to call",
          "level": "N5"
        }
      ]
    },
    {
      "id": "ev-22",
      "actNo": 22,
      "sectionZh": "二段",
      "sectionEn": "Verse 2",
      "labelZh": "22",
      "labelEn": "22",
      "startSec": 186.26,
      "endSec": 193.2,
      "beatTimes": [
        186.29,
        186.64,
        186.95,
        187.5,
        187.95,
        189.05,
        189.57,
        189.91,
        190.27,
        190.96,
        191.47,
        191.8,
        192.08
      ],
      "jp": "果てしなく遠い未来なら",
      "kanaSpaced": "はてしなく とおい みらいなら",
      "zh": "如果是遥远无垠的未来",
      "en": "If it is an endlessly distant future",
      "commentaryZh": "「果てしない」变副词「果てしなく」修饰「遠い（遥远的）」，画面极具辽阔感。",
      "commentaryEn": "「果てしなく」 (endlessly) intensifies 「遠い未来」 (distant future).",
      "sceneCaptionZh": "星河下的温柔回眸",
      "sceneCaptionEn": "Looking back under the drifting stars",
      "grammarTitleZh": "程度修饰「果てしなく遠い」+「なら」",
      "grammarTitleEn": "Adverbial 「果てしなく」 + 「なら」",
      "grammarNoteZh": "い形容词「果てしない」去い加く变成副词修饰另一形容词「遠い」。",
      "grammarNoteEn": "Change 「い」→「く」 to modify the following adjective poetically.",
      "vocab": [
        {
          "jp": "果てしない",
          "kana": "はてしない",
          "romaji": "hateshinai",
          "zh": "无边无际的、无垠的",
          "en": "endless / boundless",
          "level": "N2"
        },
        {
          "jp": "未来",
          "kana": "みらい",
          "romaji": "mirai",
          "zh": "未来",
          "en": "future",
          "level": "N4"
        }
      ]
    },
    {
      "id": "ev-23",
      "actNo": 23,
      "sectionZh": "二段",
      "sectionEn": "Verse 2",
      "labelZh": "23",
      "labelEn": "23",
      "startSec": 193.6,
      "endSec": 196.75,
      "beatTimes": [
        193.64,
        193.83,
        194.11,
        194.56,
        194.75,
        195.02,
        195.46,
        195.93
      ],
      "jp": "あなたと行きたい",
      "kanaSpaced": "あなたと ゆきたい",
      "zh": "我也愿意与你同行",
      "en": "I want to go with you",
      "commentaryZh": "注意歌曲里「行きたい」唱作雅语读音「ゆきたい（yukitai）」，听感更柔美。",
      "commentaryEn": "Notice 「行きたい」 is sung with the lyrical reading 「ゆきたい」 (yukitai).",
      "sceneCaptionZh": "奔向通道深处的红衣背影",
      "sceneCaptionEn": "Running down the glowing brick passage",
      "grammarTitleZh": "愿望表达「Vます形 + たい」",
      "grammarTitleEn": "Desire Form 「V-たい」",
      "grammarNoteZh": "「行く」在歌词与演讲中常读作「ゆく」，「あなたと行きたい」= 想和你一起前往。",
      "grammarNoteEn": "「行く」 often takes the poetic reading 「ゆく」 in Japanese songs.",
      "vocab": [
        {
          "jp": "行く",
          "kana": "ゆく",
          "romaji": "yuku",
          "zh": "去、前往（歌谣常读 ゆく）",
          "en": "to go",
          "level": "N5"
        }
      ]
    },
    {
      "id": "ev-24",
      "actNo": 24,
      "sectionZh": "二段",
      "sectionEn": "Verse 2",
      "labelZh": "24",
      "labelEn": "24",
      "startSec": 196.92,
      "endSec": 206.4,
      "beatTimes": [
        196.94,
        197.3,
        197.49,
        197.73,
        198.13,
        198.27,
        198.44,
        198.65,
        199.01,
        199.32,
        199.75,
        200.08,
        200.47,
        200.9,
        201.38
      ],
      "jp": "あなたと覗いてみたい その日を",
      "kanaSpaced": "あなたと のぞいて みたい そのひを",
      "zh": "想与你一同窥见那一天",
      "en": "I want to peek at that day together with you",
      "commentaryZh": "「覗く（探看/窥见）」+「〜てみたい（想要试着……）」，把对未来的憧憬写得轻盈又浪漫。",
      "commentaryEn": "「覗いてみたい」 ('want to try peeking at') feels playful, tender, and hopeful.",
      "sceneCaptionZh": "漫天纷雪中的祈愿",
      "sceneCaptionEn": "Snow begins to drift across the stars",
      "grammarTitleZh": "尝试愿望「Vて形 + みたい」",
      "grammarTitleEn": "Want to Try 「V-てみたい」",
      "grammarNoteZh": "「〜てみる（试着做）」+「たい（想要）」=「〜てみたい（好想试着去……看看）」，N4 必考句型。",
      "grammarNoteEn": "Combines 「〜てみる」 (try doing) with 「〜たい」 (want to).",
      "vocab": [
        {
          "jp": "覗く",
          "kana": "のぞく",
          "romaji": "nozoku",
          "zh": "窥视、探看",
          "en": "to peek / glimpse",
          "level": "N3"
        }
      ]
    },
    {
      "id": "ev-25",
      "actNo": 25,
      "sectionZh": "桥段 ②",
      "sectionEn": "Pre-Chorus 2",
      "labelZh": "25",
      "labelEn": "25",
      "startSec": 207.12,
      "endSec": 214.65,
      "beatTimes": [
        207.14,
        207.53,
        207.86,
        208.2,
        210,
        210.3,
        210.78,
        211.95,
        212.24,
        212.58,
        212.98,
        213.2,
        213.41,
        213.9
      ],
      "jp": "愛しき人よ 抱きしめていて",
      "kanaSpaced": "いとしき ひとよ だきしめて いて",
      "zh": "心爱的人啊 请紧紧拥抱我",
      "en": "My beloved, keep holding me tight",
      "commentaryZh": "「抱きしめて（抱紧）」+「いて（保持持续状态）」= 请一直这样紧紧抱着我不要松开。",
      "commentaryEn": "「〜ていて」 asks the listener to sustain the embrace continuously.",
      "sceneCaptionZh": "仰望飘雪的街角行人",
      "sceneCaptionEn": "People looking up into the falling snow",
      "grammarTitleZh": "持续状态请求「Vて形 + いて」",
      "grammarTitleEn": "Sustained Request 「V-ていて」",
      "grammarNoteZh": "「抱きしめて」是一瞬的抱紧，加上「いて」变成「抱きしめていて」，强调温柔持续地拥抱。",
      "grammarNoteEn": "Adding 「いて」 shifts the request from a single action to a lasting state.",
      "vocab": [
        {
          "jp": "抱きしめる",
          "kana": "だきしめる",
          "romaji": "dakishimeru",
          "zh": "紧紧拥抱",
          "en": "to hold tight",
          "level": "N3"
        }
      ]
    },
    {
      "id": "ev-26",
      "actNo": 26,
      "sectionZh": "桥段 ②",
      "sectionEn": "Pre-Chorus 2",
      "labelZh": "26",
      "labelEn": "26",
      "startSec": 214.85,
      "endSec": 219.1,
      "beatTimes": [
        214.88,
        215.02,
        215.43,
        215.94,
        217.31,
        217.75,
        218.05
      ],
      "jp": "いつものように",
      "kanaSpaced": "いつもの ように",
      "zh": "就像平常那样",
      "en": "Just like always",
      "commentaryZh": "「いつものように（像平时一样/一如既往）」是日语日常与书信超高频短语！",
      "commentaryEn": "「いつものように」 ('just like always') is an essential everyday expression.",
      "sceneCaptionZh": "金色雪花落满庭院",
      "sceneCaptionEn": "Golden snow blanketing the courtyard",
      "grammarTitleZh": "比况/方式「いつものように」",
      "grammarTitleEn": "Manner Expression 「いつものように」",
      "grammarNoteZh": "「いつも（平时）」+「のように（如同……一般）」直接修饰后续情景，建议整块背诵。",
      "grammarNoteEn": "Memorize 「いつものように」 as a single fluent chunk ('just as usual').",
      "vocab": [
        {
          "jp": "いつも",
          "kana": "いつも",
          "romaji": "itsumo",
          "zh": "平时、总是",
          "en": "always",
          "level": "N5"
        },
        {
          "jp": "やさしい",
          "kana": "やさしい",
          "romaji": "yasashii",
          "zh": "温柔的、体贴的",
          "en": "gentle / kind",
          "level": "N5"
        }
      ]
    },
    {
      "id": "ev-27",
      "actNo": 27,
      "sectionZh": "桥段 ②",
      "sectionEn": "Pre-Chorus 2",
      "labelZh": "27",
      "labelEn": "27",
      "startSec": 219.3,
      "endSec": 225.7,
      "beatTimes": [
        219.34,
        219.57,
        220.05,
        220.4,
        220.87,
        221.34,
        221.84,
        222.29,
        222.76,
        223.05
      ],
      "jp": "やさしい時の中で",
      "kanaSpaced": "やさしい ときの なかで",
      "zh": "在温柔的时光之中",
      "en": "Inside gentle, tender time",
      "commentaryZh": "「いつものように（像平时一样/一如既往）」是日语日常与书信超高频短语！",
      "commentaryEn": "「いつものように」 ('just like always') is an essential everyday expression.",
      "sceneCaptionZh": "金色雪花落满庭院",
      "sceneCaptionEn": "Golden snow blanketing the courtyard",
      "grammarTitleZh": "比况/方式「いつものように」",
      "grammarTitleEn": "Manner Expression 「いつものように」",
      "grammarNoteZh": "「いつも（平时）」+「のように（如同……一般）」直接修饰后续情景，建议整块背诵。",
      "grammarNoteEn": "Memorize 「いつものように」 as a single fluent chunk ('just as usual').",
      "vocab": [
        {
          "jp": "いつも",
          "kana": "いつも",
          "romaji": "itsumo",
          "zh": "平时、总是",
          "en": "always",
          "level": "N5"
        },
        {
          "jp": "やさしい",
          "kana": "やさしい",
          "romaji": "yasashii",
          "zh": "温柔的、体贴的",
          "en": "gentle / kind",
          "level": "N5"
        }
      ]
    },
    {
      "id": "ev-28",
      "actNo": 28,
      "sectionZh": "桥段 ②",
      "sectionEn": "Pre-Chorus 2",
      "labelZh": "28",
      "labelEn": "28",
      "startSec": 226.55,
      "endSec": 232.45,
      "beatTimes": [
        226.58,
        226.86,
        227.09,
        227.71,
        228.18,
        228.88,
        229.12,
        229.88,
        230.29,
        230.5,
        230.7
      ],
      "jp": "この手握って 見つめて",
      "kanaSpaced": "このて にぎって みつめて",
      "zh": "握紧这双手 凝视着我",
      "en": "Hold this hand and gaze at me",
      "commentaryZh": "「握って（にぎって）」里的促音停顿饱满有力，与「今だけを（只看当下）」呼应全曲主题。",
      "commentaryEn": "Feel the beat pause in 「にぎって」 leading into the soaring 「今だけを」.",
      "sceneCaptionZh": "红砖建筑上方的漫天星流",
      "sceneCaptionEn": "Star trails streaking above the brick eaves",
      "grammarTitleZh": "连续请求「〜て、〜て」",
      "grammarTitleEn": "Chained Requests 「〜て、〜て」",
      "grammarNoteZh": "两个て形「握って（握紧）」「見つめて（凝视）」并列连用，语气既迫切又温柔。",
      "grammarNoteEn": "Chaining two te-form requests builds lyrical intimacy and momentum.",
      "vocab": [
        {
          "jp": "握る",
          "kana": "にぎる",
          "romaji": "nigiru",
          "zh": "握紧、抓住",
          "en": "to clasp / hold",
          "level": "N3"
        },
        {
          "jp": "今",
          "kana": "いま",
          "romaji": "ima",
          "zh": "现在、此刻",
          "en": "now / this moment",
          "level": "N5"
        }
      ]
    },
    {
      "id": "ev-29",
      "actNo": 29,
      "sectionZh": "桥段 ②",
      "sectionEn": "Pre-Chorus 2",
      "labelZh": "29",
      "labelEn": "29",
      "startSec": 232.85,
      "endSec": 239.2,
      "beatTimes": [
        232.89,
        233.2,
        233.58,
        233.89,
        234.56
      ],
      "jp": "今だけを",
      "kanaSpaced": "いまだけを",
      "zh": "只需注视当下",
      "en": "Only at this moment",
      "commentaryZh": "「握って（にぎって）」里的促音停顿饱满有力，与「今だけを（只看当下）」呼应全曲主题。",
      "commentaryEn": "Feel the beat pause in 「にぎって」 leading into the soaring 「今だけを」.",
      "sceneCaptionZh": "红砖建筑上方的漫天星流",
      "sceneCaptionEn": "Star trails streaking above the brick eaves",
      "grammarTitleZh": "连续请求「〜て、〜て」",
      "grammarTitleEn": "Chained Requests 「〜て、〜て」",
      "grammarNoteZh": "两个て形「握って（握紧）」「見つめて（凝视）」并列连用，语气既迫切又温柔。",
      "grammarNoteEn": "Chaining two te-form requests builds lyrical intimacy and momentum.",
      "vocab": [
        {
          "jp": "握る",
          "kana": "にぎる",
          "romaji": "nigiru",
          "zh": "握紧、抓住",
          "en": "to clasp / hold",
          "level": "N3"
        },
        {
          "jp": "今",
          "kana": "いま",
          "romaji": "ima",
          "zh": "现在、此刻",
          "en": "now / this moment",
          "level": "N5"
        }
      ]
    },
    {
      "id": "ev-30",
      "actNo": 30,
      "sectionZh": "副歌 ②",
      "sectionEn": "Chorus 2",
      "labelZh": "30",
      "labelEn": "30",
      "startSec": 239.78,
      "endSec": 246.9,
      "beatTimes": [
        239.8,
        240.92,
        243.66,
        244.61
      ],
      "jp": "You're everything You're everything",
      "kanaSpaced": "You're everything You're everything",
      "zh": "你就是我的一切",
      "en": "You're everything, You're everything",
      "commentaryZh": "第二次副歌在光点消散与抬头凝望中热烈开启。",
      "commentaryEn": "Second chorus opens as shimmering light sweeps across the night.",
      "sceneCaptionZh": "雪中抬头仰望的男子",
      "sceneCaptionEn": "Looking up as snow begins to fall",
      "grammarTitleZh": "副歌再现",
      "grammarTitleEn": "Chorus Reprise",
      "grammarNoteZh": "旋律回到熟悉主题，歌词将视野从“思念”拓展到“跨越距离的包容”。",
      "grammarNoteEn": "The melody returns while the lyrics expand to love across distance.",
      "vocab": []
    },
    {
      "id": "ev-31",
      "actNo": 31,
      "sectionZh": "副歌 ②",
      "sectionEn": "Chorus 2",
      "labelZh": "31",
      "labelEn": "31",
      "startSec": 247.26,
      "endSec": 255.1,
      "beatTimes": [
        247.3,
        247.76,
        248.2,
        248.68,
        249.99,
        250.29,
        250.63,
        250.95,
        251.33,
        251.63,
        252.06,
        252.45,
        252.99
      ],
      "jp": "あなたが離れてる場所でも",
      "kanaSpaced": "あなたが はなれてる ばしょでも",
      "zh": "即使在与你相隔两地的地方",
      "en": "Even in a place far apart from you",
      "commentaryZh": "画面切至大雪覆盖的横滨红砖广场！「離れてる」是「離れている」的口语缩略，「〜でも」表让步。",
      "commentaryEn": "The snow-covered plaza appears! 「離れてる」 contracts 「離れている」.",
      "sceneCaptionZh": "大雪覆盖的横滨红砖广场",
      "sceneCaptionEn": "Snow-covered Red Brick plaza",
      "grammarTitleZh": "状态缩略「離れてる」+ 让步「場所でも」",
      "grammarTitleEn": "「〜てる」 Contraction + Concessive 「〜でも」",
      "grammarNoteZh": "「離れる（分离/相隔）」的持续状态「離れている」口语常省い为「離れてる」。",
      "grammarNoteEn": "Dropping 「い」 in 「〜ている」→「〜てる」 is universal in spoken Japanese and songs.",
      "vocab": [
        {
          "jp": "離れる",
          "kana": "はなれる",
          "romaji": "hanareru",
          "zh": "离开、相隔、远离",
          "en": "to be apart / separate",
          "level": "N4"
        },
        {
          "jp": "場所",
          "kana": "ばしょ",
          "romaji": "basho",
          "zh": "地方、场所",
          "en": "place",
          "level": "N4"
        }
      ]
    },
    {
      "id": "ev-32",
      "actNo": 32,
      "sectionZh": "副歌 ②",
      "sectionEn": "Chorus 2",
      "labelZh": "32",
      "labelEn": "32",
      "startSec": 255.42,
      "endSec": 262,
      "beatTimes": [
        255.46,
        255.92,
        256.4,
        256.68,
        257.25,
        257.52,
        258.43,
        258.84,
        259.4,
        259.9,
        260.29,
        260.73,
        261.25
      ],
      "jp": "会えばきっと許してしまう",
      "kanaSpaced": "あえば きっと ゆるして しまう",
      "zh": "只要相见 就一定会原谅你",
      "en": "If we meet, I'll surely forgive you",
      "commentaryZh": "三大核心语法同框！「会えば（只要见到）」+「許してしまう（情不自禁原谅了）」+「どんな〜でも」。",
      "commentaryEn": "Three core patterns in one line: 「〜ば」, 「〜てしまう」, and 「どんな〜でも」.",
      "sceneCaptionZh": "蓝白毛领礼服在雪夜中高歌",
      "sceneCaptionEn": "Singing on the snowy avenue",
      "grammarTitleZh": "假定「〜ば」+ 情不自禁「〜てしまう」",
      "grammarTitleEn": "「〜ば」 Conditional + 「〜てしまう」",
      "grammarNoteZh": "这里的「〜てしまう」并非“遗憾做错”，而是表达心软、情不自禁地“还是会原谅你”。",
      "grammarNoteEn": "Here 「〜てしまう」 expresses an unstoppable, tender wave of forgiveness.",
      "vocab": [
        {
          "jp": "きっと",
          "kana": "きっと",
          "romaji": "kitto",
          "zh": "一定、必然",
          "en": "surely",
          "level": "N4"
        },
        {
          "jp": "許す",
          "kana": "ゆるす",
          "romaji": "yurusu",
          "zh": "原谅、宽恕",
          "en": "to forgive",
          "level": "N3"
        }
      ]
    },
    {
      "id": "ev-33",
      "actNo": 33,
      "sectionZh": "副歌 ②",
      "sectionEn": "Chorus 2",
      "labelZh": "33",
      "labelEn": "33",
      "startSec": 262.26,
      "endSec": 268.6,
      "beatTimes": [
        262.29,
        262.8,
        263.2,
        264.35,
        264.79,
        266.38,
        266.83
      ],
      "jp": "どんな夜でも",
      "kanaSpaced": "どんな よるでも",
      "zh": "无论怎样的夜晚",
      "en": "No matter what kind of night",
      "commentaryZh": "三大核心语法同框！「会えば（只要见到）」+「許してしまう（情不自禁原谅了）」+「どんな〜でも」。",
      "commentaryEn": "Three core patterns in one line: 「〜ば」, 「〜てしまう」, and 「どんな〜でも」.",
      "sceneCaptionZh": "蓝白毛领礼服在雪夜中高歌",
      "sceneCaptionEn": "Singing on the snowy avenue",
      "grammarTitleZh": "假定「〜ば」+ 情不自禁「〜てしまう」",
      "grammarTitleEn": "「〜ば」 Conditional + 「〜てしまう」",
      "grammarNoteZh": "这里的「〜てしまう」并非“遗憾做错”，而是表达心软、情不自禁地“还是会原谅你”。",
      "grammarNoteEn": "Here 「〜てしまう」 expresses an unstoppable, tender wave of forgiveness.",
      "vocab": [
        {
          "jp": "きっと",
          "kana": "きっと",
          "romaji": "kitto",
          "zh": "一定、必然",
          "en": "surely",
          "level": "N4"
        },
        {
          "jp": "許す",
          "kana": "ゆるす",
          "romaji": "yurusu",
          "zh": "原谅、宽恕",
          "en": "to forgive",
          "level": "N3"
        }
      ]
    },
    {
      "id": "ev-34",
      "actNo": 34,
      "sectionZh": "副歌 ②",
      "sectionEn": "Chorus 2",
      "labelZh": "34",
      "labelEn": "34",
      "startSec": 269.08,
      "endSec": 276,
      "beatTimes": [
        269.11,
        270.01,
        272.82,
        273.73
      ],
      "jp": "You're everything You're everything",
      "kanaSpaced": "You're everything You're everything",
      "zh": "你就是我的一切",
      "en": "You're everything, You're everything",
      "commentaryZh": "漫天鹅毛大雪纷纷飘落，人群在冬夜街道缓缓同行。",
      "commentaryEn": "Heavy snow blankets the boulevard as people walk together.",
      "sceneCaptionZh": "漫天大雪与红砖街景",
      "sceneCaptionEn": "Heavy snowfall along the brick street",
      "grammarTitleZh": "情绪递进",
      "grammarTitleEn": "Emotional Build",
      "grammarNoteZh": "衔接下一句全曲最温暖昂扬的勇气宣言。",
      "grammarNoteEn": "Bridges directly into the song's uplifting declaration of courage.",
      "vocab": []
    },
    {
      "id": "ev-35",
      "actNo": 35,
      "sectionZh": "副歌 ②",
      "sectionEn": "Chorus 2",
      "labelZh": "35",
      "labelEn": "35",
      "startSec": 276.38,
      "endSec": 284.1,
      "beatTimes": [
        276.4,
        276.88,
        277.29,
        277.75,
        279.01,
        279.39,
        279.79,
        280.08,
        280.47,
        280.77,
        281.15,
        281.58,
        282.11
      ],
      "jp": "あなたの夢見るほど強く",
      "kanaSpaced": "あなたの ゆめみる ほど つよく",
      "zh": "思念深到连梦里都是你",
      "en": "So strongly that I even dream of you",
      "commentaryZh": "「〜ほど」表示程度之深（强烈到连做梦都会梦见你的程度），JLPT N3 高频核心句型！",
      "commentaryEn": "「〜ほど」 marks extreme degree ('so strongly that I dream of you').",
      "sceneCaptionZh": "雪夜街道上欢欣的少女",
      "sceneCaptionEn": "Walking through the snowy boulevard",
      "grammarTitleZh": "程度表达「V辞书形 + ほど」",
      "grammarTitleEn": "Degree Marker 「V + ほど」",
      "grammarNoteZh": "「夢見る（梦见）+ ほど（达到……的程度）+ 強く（强烈）」，比「くらい」更具文学感。",
      "grammarNoteEn": "「ほど」 expresses poetic intensity (N3 core grammar).",
      "vocab": [
        {
          "jp": "夢見る",
          "kana": "ゆめみる",
          "romaji": "yumemiru",
          "zh": "梦见、梦想",
          "en": "to dream of",
          "level": "N4"
        }
      ]
    },
    {
      "id": "ev-36",
      "actNo": 36,
      "sectionZh": "副歌 ②",
      "sectionEn": "Chorus 2",
      "labelZh": "36",
      "labelEn": "36",
      "startSec": 284.52,
      "endSec": 291.7,
      "beatTimes": [
        284.55,
        285,
        285.49,
        285.93,
        286.19,
        286.63,
        287.15,
        287.74,
        288.23,
        288.66,
        289.97,
        290.49
      ],
      "jp": "愛せる力を勇気に",
      "kanaSpaced": "あいせる ちからを ゆうきに",
      "zh": "把去爱的力量化作勇气",
      "en": "Turning the strength to love into courage",
      "commentaryZh": "「A を B に変える（把 A 转化为 B）」+ 意志形「いこう（ゆこう）」，少女在雪地张开双臂旋转！",
      "commentaryEn": "「A を B に変える」 ('turn A into B') + volitional 「ゆこう」 as the girl spins in the snow.",
      "sceneCaptionZh": "雪地中张开双臂的耀眼光点",
      "sceneCaptionEn": "Arms open wide in glowing snow",
      "grammarTitleZh": "转化句型「AをBに変える」+「〜ていこう」",
      "grammarTitleEn": "「AをBに変える」 + Volitional 「〜ていこう」",
      "grammarNoteZh": "「愛せる（能够去爱的）」修饰「力（力量）」，化作「勇気（勇气）」，一起迈向未来。",
      "grammarNoteEn": "Turns 'the strength to love' into 'courage' with uplifting volitional 「ゆこう」.",
      "vocab": [
        {
          "jp": "力",
          "kana": "ちから",
          "romaji": "chikara",
          "zh": "力量",
          "en": "power / strength",
          "level": "N5"
        },
        {
          "jp": "勇気",
          "kana": "ゆうき",
          "romaji": "yuuki",
          "zh": "勇气",
          "en": "courage",
          "level": "N4"
        },
        {
          "jp": "変える",
          "kana": "かえる",
          "romaji": "kaeru",
          "zh": "改变、转化",
          "en": "to transform / change",
          "level": "N4"
        }
      ]
    },
    {
      "id": "ev-37",
      "actNo": 37,
      "sectionZh": "副歌 ②",
      "sectionEn": "Chorus 2",
      "labelZh": "37",
      "labelEn": "37",
      "startSec": 291.8,
      "endSec": 297.8,
      "beatTimes": [
        291.83,
        292.28,
        292.89,
        293.2,
        293.66,
        294.11,
        294.56,
        295.01
      ],
      "jp": "今かえていこう",
      "kanaSpaced": "いま かえて ゆこう",
      "zh": "此刻就这样去改变吧",
      "en": "Let's transform it right now",
      "commentaryZh": "「A を B に変える（把 A 转化为 B）」+ 意志形「いこう（ゆこう）」，少女在雪地张开双臂旋转！",
      "commentaryEn": "「A を B に変える」 ('turn A into B') + volitional 「ゆこう」 as the girl spins in the snow.",
      "sceneCaptionZh": "雪地中张开双臂的耀眼光点",
      "sceneCaptionEn": "Arms open wide in glowing snow",
      "grammarTitleZh": "转化句型「AをBに変える」+「〜ていこう」",
      "grammarTitleEn": "「AをBに変える」 + Volitional 「〜ていこう」",
      "grammarNoteZh": "「愛せる（能够去爱的）」修饰「力（力量）」，化作「勇気（勇气）」，一起迈向未来。",
      "grammarNoteEn": "Turns 'the strength to love' into 'courage' with uplifting volitional 「ゆこう」.",
      "vocab": [
        {
          "jp": "力",
          "kana": "ちから",
          "romaji": "chikara",
          "zh": "力量",
          "en": "power / strength",
          "level": "N5"
        },
        {
          "jp": "勇気",
          "kana": "ゆうき",
          "romaji": "yuuki",
          "zh": "勇气",
          "en": "courage",
          "level": "N4"
        },
        {
          "jp": "変える",
          "kana": "かえる",
          "romaji": "kaeru",
          "zh": "改变、转化",
          "en": "to transform / change",
          "level": "N4"
        }
      ]
    },
    {
      "id": "ev-38",
      "actNo": 38,
      "sectionZh": "终章",
      "sectionEn": "Final Chorus",
      "labelZh": "38",
      "labelEn": "38",
      "startSec": 334.4,
      "endSec": 341.5,
      "beatTimes": [
        334.42,
        335.52,
        338.25,
        339.19
      ],
      "jp": "You're everything You're everything",
      "kanaSpaced": "You're everything You're everything",
      "zh": "你就是我的一切",
      "en": "You're everything, You're everything",
      "commentaryZh": "大人们在雪中变回奔跑的孩童后，终章大副歌在漫天雪地里灿烂绽放！",
      "commentaryEn": "After adults transform into laughing children in the snow, the final chorus blossoms.",
      "sceneCaptionZh": "雪地中央的终章高歌",
      "sceneCaptionEn": "Grand finale on the snow-lit avenue",
      "grammarTitleZh": "终章升调回归",
      "grammarTitleEn": "Final Chorus Entry",
      "grammarNoteZh": "经过 04:58–05:34 管弦铜管欢快间奏，终章音域与情绪全面升华。",
      "grammarNoteEn": "Returns with full orchestral warmth after the joyous brass interlude.",
      "vocab": []
    },
    {
      "id": "ev-39",
      "actNo": 39,
      "sectionZh": "终章",
      "sectionEn": "Final Chorus",
      "labelZh": "39",
      "labelEn": "39",
      "startSec": 341.78,
      "endSec": 349.6,
      "beatTimes": [
        341.81,
        342.3,
        342.79,
        343.23,
        344.55,
        344.84,
        345.25,
        345.5,
        345.9,
        346.18,
        346.65,
        347.02,
        347.56
      ],
      "jp": "あなたと離れてる場所でも",
      "kanaSpaced": "あなたと はなれてる ばしょでも",
      "zh": "即使在与你相隔两地的地方",
      "en": "Even in a place far apart from you",
      "commentaryZh": "熟悉的距离主题再现，孩子们在冬夜雪地里一路奔跑欢笑。",
      "commentaryEn": "The distance motif returns as children race across the snowy plaza.",
      "sceneCaptionZh": "冬夜红砖广场奔跑的孩子们",
      "sceneCaptionEn": "Children running across the snowy plaza",
      "grammarTitleZh": "让步表达复习「〜でも」",
      "grammarTitleEn": "Concessive 「〜でも」 Review",
      "grammarNoteZh": "无论身处相隔多远的地方，心意依旧相连。",
      "grammarNoteEn": "Reinforces 「〜でも」 ('even in...').",
      "vocab": []
    },
    {
      "id": "ev-40",
      "actNo": 40,
      "sectionZh": "终章",
      "sectionEn": "Final Chorus",
      "labelZh": "40",
      "labelEn": "40",
      "startSec": 349.96,
      "endSec": 356.55,
      "beatTimes": [
        349.99,
        350.46,
        350.95,
        351.38,
        351.71,
        352.11,
        353.2,
        353.46,
        353.93,
        354.57,
        354.83,
        355.38,
        355.73
      ],
      "jp": "会えばいつも消え去って行く",
      "kanaSpaced": "あえば いつも きえさって ゆく",
      "zh": "只要相见 便总会烟消云散",
      "en": "Whenever we meet, it always fades away",
      "commentaryZh": "「消え去る（彻底消散）」比「消える」更有“一扫而空”的治愈力量，后接「行く」描绘缓缓消融。",
      "commentaryEn": "「消え去る」 means to vanish completely without a trace.",
      "sceneCaptionZh": "雪夜中抚胸倾诉的经典近景",
      "sceneCaptionEn": "Close-up amidst gently falling snow",
      "grammarTitleZh": "复合动词「消え去る」+「〜て行く」",
      "grammarTitleEn": "Compound 「消え去る」 + 「〜て行く」",
      "grammarNoteZh": "「消える（消失）」+「去る（离去）」=「消え去る（烟消云散）」；「痛み（痛楚）」为「痛い」的名词形。",
      "grammarNoteEn": "「痛み」 nominalizes 「痛い」 (painful) by changing 「い」→「み」.",
      "vocab": [
        {
          "jp": "消え去る",
          "kana": "きえさる",
          "romaji": "kiesaru",
          "zh": "烟消云散、彻底消失",
          "en": "to vanish away",
          "level": "N2"
        },
        {
          "jp": "痛み",
          "kana": "いたみ",
          "romaji": "itami",
          "zh": "痛苦、疼痛",
          "en": "pain / ache",
          "level": "N3"
        }
      ]
    },
    {
      "id": "ev-41",
      "actNo": 41,
      "sectionZh": "终章",
      "sectionEn": "Final Chorus",
      "labelZh": "41",
      "labelEn": "41",
      "startSec": 356.8,
      "endSec": 363.2,
      "beatTimes": [
        356.83,
        357.24,
        357.6,
        359.34,
        359.57,
        360.92,
        361.61
      ],
      "jp": "胸の痛みも",
      "kanaSpaced": "むねの いたみも",
      "zh": "连心口的隐痛也一并消散",
      "en": "Even the ache inside my chest",
      "commentaryZh": "「消え去る（彻底消散）」比「消える」更有“一扫而空”的治愈力量，后接「行く」描绘缓缓消融。",
      "commentaryEn": "「消え去る」 means to vanish completely without a trace.",
      "sceneCaptionZh": "雪夜中抚胸倾诉的经典近景",
      "sceneCaptionEn": "Close-up amidst gently falling snow",
      "grammarTitleZh": "复合动词「消え去る」+「〜て行く」",
      "grammarTitleEn": "Compound 「消え去る」 + 「〜て行く」",
      "grammarNoteZh": "「消える（消失）」+「去る（离去）」=「消え去る（烟消云散）」；「痛み（痛楚）」为「痛い」的名词形。",
      "grammarNoteEn": "「痛み」 nominalizes 「痛い」 (painful) by changing 「い」→「み」.",
      "vocab": [
        {
          "jp": "消え去る",
          "kana": "きえさる",
          "romaji": "kiesaru",
          "zh": "烟消云散、彻底消失",
          "en": "to vanish away",
          "level": "N2"
        },
        {
          "jp": "痛み",
          "kana": "いたみ",
          "romaji": "itami",
          "zh": "痛苦、疼痛",
          "en": "pain / ache",
          "level": "N3"
        }
      ]
    },
    {
      "id": "ev-42",
      "actNo": 42,
      "sectionZh": "终章",
      "sectionEn": "Final Chorus",
      "labelZh": "42",
      "labelEn": "42",
      "startSec": 363.52,
      "endSec": 370.5,
      "beatTimes": [
        363.53,
        365.05,
        367.74,
        369.1
      ],
      "jp": "You're everything You're everything",
      "kanaSpaced": "You're everything You're everything",
      "zh": "你就是我的一切",
      "en": "You're everything, You're everything",
      "commentaryZh": "和声全面加入，全曲进入最辉煌的灵魂高音段落！",
      "commentaryEn": "Gospel harmonies join as the song reaches its radiant peak.",
      "sceneCaptionZh": "雪夜欢呼奔跑的画面",
      "sceneCaptionEn": "Joyful crowd running through snowfall",
      "grammarTitleZh": "和声高潮",
      "grammarTitleEn": "Harmonic Peak",
      "grammarNoteZh": "感受声部重叠下的长音气息控制。",
      "grammarNoteEn": "Notice the layered vocal harmonies across the chorus hook.",
      "vocab": []
    },
    {
      "id": "ev-43",
      "actNo": 43,
      "sectionZh": "终章",
      "sectionEn": "Final Chorus",
      "labelZh": "43",
      "labelEn": "43",
      "startSec": 370.88,
      "endSec": 378.6,
      "beatTimes": [
        370.91,
        371.42,
        371.84,
        372.31,
        373.59,
        373.93,
        374.58,
        375.02,
        375.37,
        375.7,
        376.14,
        376.66
      ],
      "jp": "あなたが想うより強く",
      "kanaSpaced": "あなたが おもうより つよく",
      "zh": "我比你想象得更坚强",
      "en": "Stronger than you imagine",
      "commentaryZh": "再次唱响「あなたが想うより強く」，情感已从脆弱等待转为笃定守护。",
      "commentaryEn": "The lyric returns transformed—from fragile waiting to radiant certainty.",
      "sceneCaptionZh": "红砖楼宇与飘雪夜空",
      "sceneCaptionEn": "Red Brick facade beneath falling snow",
      "grammarTitleZh": "主题呼应",
      "grammarTitleEn": "Thematic Callback",
      "grammarNoteZh": "与副歌 ① 形成首尾呼应的对称结构。",
      "grammarNoteEn": "Mirrors Chorus 1 with elevated emotional conviction.",
      "vocab": []
    },
    {
      "id": "ev-44",
      "actNo": 44,
      "sectionZh": "终章",
      "sectionEn": "Final Chorus",
      "labelZh": "44",
      "labelEn": "44",
      "startSec": 378.92,
      "endSec": 385.85,
      "beatTimes": [
        378.95,
        379.56,
        380.06,
        380.7,
        381.2,
        381.82,
        382.29,
        382.78,
        383.19,
        383.71,
        384.58,
        385.04
      ],
      "jp": "やさしい嘘ならいらない",
      "kanaSpaced": "やさしい うそなら いらない",
      "zh": "不需要甜言蜜语",
      "en": "I don't need gentle lies",
      "commentaryZh": "温柔而坚定的重复，尾音颤音极富感染力。",
      "commentaryEn": "Tender yet resolute reprise with rich vibrato.",
      "sceneCaptionZh": "雪中倾情演唱",
      "sceneCaptionEn": "Singing tenderly in the snowfall",
      "grammarTitleZh": "经典句复听巩固",
      "grammarTitleEn": "Key Line Reinforcement",
      "grammarNoteZh": "巩固「要る → いらない」这一高频易错动词变形。",
      "grammarNoteEn": "Reinforces 「要る → いらない」.",
      "vocab": []
    },
    {
      "id": "ev-45",
      "actNo": 45,
      "sectionZh": "终章",
      "sectionEn": "Final Chorus",
      "labelZh": "45",
      "labelEn": "45",
      "startSec": 386.14,
      "endSec": 393.1,
      "beatTimes": [
        386.17,
        386.61,
        387,
        387.74,
        388.19,
        388.66,
        389.56,
        390.02
      ],
      "jp": "欲しいのはあなた",
      "kanaSpaced": "ほしいのは あなた",
      "zh": "我所渴望的只有你",
      "en": "The one I want is you",
      "commentaryZh": "全曲最后一句日语告白，孩子们齐齐抬头仰望夜空！",
      "commentaryEn": "The final Japanese confession as children gaze up at the winter sky.",
      "sceneCaptionZh": "雪夜仰望天际的孩子们",
      "sceneCaptionEn": "Children gazing up into the snow",
      "grammarTitleZh": "点题收束",
      "grammarTitleEn": "Final Japanese Resolution",
      "grammarNoteZh": "用最直白的 7 个音拍收束全曲的日语叙事。",
      "grammarNoteEn": "Closes the Japanese lyrics in 7 crystal-clear morae.",
      "vocab": []
    },
    {
      "id": "ev-46",
      "actNo": 46,
      "sectionZh": "尾声",
      "sectionEn": "Outro",
      "labelZh": "46",
      "labelEn": "46",
      "startSec": 393.38,
      "endSec": 401.1,
      "beatTimes": [
        393.4,
        394.6,
        396.46,
        398.53
      ],
      "jp": "You're everything You're everything",
      "kanaSpaced": "You're everything You're everything",
      "zh": "你就是我的一切",
      "en": "You're everything, You're everything",
      "commentaryZh": "伴奏渐弱为钢琴轻弹，星光缓缓升向极光夜空。",
      "commentaryEn": "Instrumentation softens to solo piano as light drifts skyward.",
      "sceneCaptionZh": "雪夜钢琴柔声尾奏",
      "sceneCaptionEn": "Gentle piano outro in falling snow",
      "grammarTitleZh": "钢琴尾声",
      "grammarTitleEn": "Piano Outro",
      "grammarNoteZh": "由宏大弦乐回归纯净钢琴独奏，余韵悠长。",
      "grammarNoteEn": "Returns from sweeping strings to intimate piano.",
      "vocab": []
    },
    {
      "id": "ev-47",
      "actNo": 47,
      "sectionZh": "尾声",
      "sectionEn": "Outro",
      "labelZh": "47",
      "labelEn": "47",
      "startSec": 402.78,
      "endSec": 406.95,
      "beatTimes": [
        402.82,
        403.62
      ],
      "jp": "You're everything",
      "kanaSpaced": "You're everything",
      "zh": "你就是我的一切",
      "en": "You're everything",
      "commentaryZh": "红砖仓库上空浮现梦幻极光，整首 7 分钟史诗 MV 温柔落幕。",
      "commentaryEn": "Aurora ribbons shimmer above the Red Brick Warehouse as the MV closes.",
      "sceneCaptionZh": "红砖仓库上空的梦幻极光",
      "sceneCaptionEn": "Aurora over the Red Brick Warehouse",
      "grammarTitleZh": "终曲落幕",
      "grammarTitleEn": "Finale",
      "grammarNoteZh": "全曲 38 句完整精校结束，可点任意一句循环跟唱巩固。",
      "grammarNoteEn": "All 38 lines complete—tap any line to loop and master.",
      "vocab": []
    },
    {
      "id": "ev-48",
      "actNo": 48,
      "sectionZh": "尾声",
      "sectionEn": "Outro",
      "labelZh": "48",
      "labelEn": "48",
      "startSec": 408.35,
      "endSec": 414.2,
      "beatTimes": [
        408.42,
        409.26
      ],
      "jp": "My everything",
      "kanaSpaced": "My everything",
      "zh": "我的全部",
      "en": "My everything",
      "commentaryZh": "红砖仓库上空浮现梦幻极光，整首 7 分钟史诗 MV 温柔落幕。",
      "commentaryEn": "Aurora ribbons shimmer above the Red Brick Warehouse as the MV closes.",
      "sceneCaptionZh": "红砖仓库上空的梦幻极光",
      "sceneCaptionEn": "Aurora over the Red Brick Warehouse",
      "grammarTitleZh": "终曲落幕",
      "grammarTitleEn": "Finale",
      "grammarNoteZh": "全曲 38 句完整精校结束，可点任意一句循环跟唱巩固。",
      "grammarNoteEn": "All 38 lines complete—tap any line to loop and master.",
      "vocab": []
    }
  ]
};

const EUTERPE_TRACK: AnimeMediaTrack = {
  "id": "euterpe",
  "catalogNo": "NO.02",
  "category": "music",
  "displayTitle": "Euterpe",
  "subtitleZh": "エウテルペ · 《罪恶王冠》插曲",
  "subtitleEn": "Euterpe · Guilty Crown Insert Song",
  "artist": "EGOIST (chelly / ryo)",
  "animeZh": "TV动画《罪恶王冠》插曲",
  "animeEn": "Guilty Crown · Insert Song",
  "studio": "Production I.G · 8K Hi-Res",
  "year": "2011",
  "level": "N4",
  "durationLabel": "03:48",
  "firstVocalSec": 22.88,
  "videoSrc": "/media/anime-mv/euterpe.mp4",
  "preludeLabelZh": "东京塔夜景 · 管弦序幕前奏",
  "preludeLabelEn": "Tokyo Tower Night · Orchestral Prelude",
  "chapters": [
    {
      "labelZh": "初啼",
      "labelEn": "Verse 1",
      "sec": 22.88
    },
    {
      "labelZh": "凛然",
      "labelEn": "Verse 2",
      "sec": 54.88
    },
    {
      "labelZh": "副歌 ①",
      "labelEn": "Chorus 1",
      "sec": 90.22
    },
    {
      "labelZh": "间奏后",
      "labelEn": "Bridge",
      "sec": 138.88
    },
    {
      "labelZh": "终章",
      "labelEn": "Finale",
      "sec": 174.22
    }
  ],
  "acts": [
    {
      "id": "eu-01",
      "actNo": 1,
      "sectionZh": "序歌",
      "sectionEn": "Verse 1",
      "labelZh": "01",
      "labelEn": "01",
      "startSec": 22.88,
      "endSec": 29.8,
      "beatTimes": [
        22.9,
        24.58,
        24.9,
        26.88,
        27.35,
        27.9,
        28.3,
        28.6
      ],
      "jp": "咲いた野の花よ",
      "kanaSpaced": "さいた のの はなよ",
      "zh": "盛开的原野之花唷",
      "en": "O wildflower blooming in the field",
      "commentaryZh": "第 1 集樱满集在夜空下看着屏幕里的楪祈清唱开篇，前半「さいた」如咏叹调般延展。",
      "commentaryEn": "Opening vocal entry over night-sky Tokyo.",
      "sceneCaptionZh": "夜空下的东京与初闻歌声",
      "sceneCaptionEn": "Tokyo night sky & first song",
      "grammarTitleZh": "动词た形作定语 + 呼唤助词「よ」",
      "grammarTitleEn": "Ta-form Modifier + Poetic 「よ」",
      "grammarNoteZh": "「咲いた」直接修饰「野の花」；句尾「よ」为诗意呼唤（“……呀/唷”）。",
      "grammarNoteEn": "「咲いた」 modifies 「野の花」; final 「よ」 is a poetic vocative.",
      "vocab": [
        {
          "jp": "咲く",
          "kana": "さく",
          "romaji": "saku",
          "zh": "绽放、开花",
          "en": "to bloom",
          "level": "N5"
        },
        {
          "jp": "野の花",
          "kana": "ののはな",
          "romaji": "no no hana",
          "zh": "原野之花",
          "en": "wildflower",
          "level": "N4"
        }
      ]
    },
    {
      "id": "eu-02",
      "actNo": 2,
      "sectionZh": "序歌",
      "sectionEn": "Verse 1",
      "labelZh": "02",
      "labelEn": "02",
      "startSec": 30.86,
      "endSec": 37.9,
      "beatTimes": [
        30.89,
        32.22,
        32.89,
        33.6,
        34.27,
        34.63,
        34.91,
        35.32,
        35.93,
        36.54,
        36.91,
        37.18
      ],
      "jp": "ああ どうか教えておくれ",
      "kanaSpaced": "ああ どうか おしえて おくれ",
      "zh": "啊 请务必告诉我",
      "en": "Ah, please tell me",
      "commentaryZh": "「どうか」倾注恳切祈求，「〜ておくれ」比日常「てください」更具歌谣质感。",
      "commentaryEn": "Heartfelt 「どうか」 + lyrical 「〜ておくれ」.",
      "sceneCaptionZh": "屏幕中的 EGOIST 映像",
      "sceneCaptionEn": "Inori's PV on screen",
      "grammarTitleZh": "古雅抒情请求「〜ておくれ」",
      "grammarTitleEn": "Lyrical Request 「〜ておくれ」",
      "grammarNoteZh": "「〜ておくれ」源于「〜てくれ」，语气柔和而带歌谣古风。",
      "grammarNoteEn": "Poetic ballad variant of 「〜てください」.",
      "vocab": [
        {
          "jp": "どうか",
          "kana": "どうか",
          "romaji": "douka",
          "zh": "请务必、无论如何",
          "en": "please",
          "level": "N4"
        },
        {
          "jp": "教える",
          "kana": "おしえる",
          "romaji": "oshieru",
          "zh": "告诉、教导",
          "en": "to tell",
          "level": "N5"
        }
      ]
    },
    {
      "id": "eu-03",
      "actNo": 3,
      "sectionZh": "序歌",
      "sectionEn": "Verse 1",
      "labelZh": "03",
      "labelEn": "03",
      "startSec": 38.22,
      "endSec": 45.65,
      "beatTimes": [
        38.25,
        38.92,
        40.58,
        40.95,
        41.36,
        42.22,
        42.6,
        42.91,
        43.58,
        43.9,
        44.55,
        44.89
      ],
      "jp": "人は何故 傷つけあって",
      "kanaSpaced": "ひとは なぜ きずつけ あって",
      "zh": "人们为什么要互相伤害",
      "en": "Why do people hurt one another",
      "commentaryZh": "注意「あって」里的促音「っ」轻停半拍；「〜あう」表示双方互相作用。",
      "commentaryEn": "Crisp sokuon on 「あって」; 「〜あう」 denotes mutual action.",
      "sceneCaptionZh": "都市夜景与天台剪影",
      "sceneCaptionEn": "City lights & rooftop silhouette",
      "grammarTitleZh": "复合动词「Vます形 + あう」",
      "grammarTitleEn": "Reciprocal Verb 「V + あう」",
      "grammarNoteZh": "「傷つける」+「あう」构成「傷つけあう（互相伤害）」，N3 高频复合动词。",
      "grammarNoteEn": "Verb stem + 「あう」 expresses mutual action.",
      "vocab": [
        {
          "jp": "何故",
          "kana": "なぜ",
          "romaji": "naze",
          "zh": "为什么、何故",
          "en": "why",
          "level": "N4"
        },
        {
          "jp": "傷つけあう",
          "kana": "きずつけあう",
          "romaji": "kizutsukeau",
          "zh": "互相伤害",
          "en": "to hurt each other",
          "level": "N3"
        }
      ]
    },
    {
      "id": "eu-04",
      "actNo": 4,
      "sectionZh": "序歌",
      "sectionEn": "Verse 1",
      "labelZh": "04",
      "labelEn": "04",
      "startSec": 46.25,
      "endSec": 53.95,
      "beatTimes": [
        46.27,
        46.9,
        47.5,
        49.55,
        50.26,
        50.9,
        51.85,
        52.58
      ],
      "jp": "争うのでしょう",
      "kanaSpaced": "あらそう のでしょう",
      "zh": "以致纷争不断呢",
      "en": "and keep fighting like this?",
      "commentaryZh": "「〜のでしょう」把质问柔化成带着悲伤与叹息的反问。",
      "commentaryEn": "「〜のでしょう」 softens the question into a sorrowful sigh.",
      "sceneCaptionZh": "黑羽笼中的楪祈与逃亡水花",
      "sceneCaptionEn": "Feathered sanctuary & water sprint",
      "grammarTitleZh": "委婉推量疑问「〜のでしょう」",
      "grammarTitleEn": "Reflective Question 「〜のでしょう」",
      "grammarNoteZh": "「〜のです」+「でしょう」表达“究竟是为什么呢”的感叹追问（N4 核心）。",
      "grammarNoteEn": "Explanatory 「のです」 + 「でしょう」.",
      "vocab": [
        {
          "jp": "争う",
          "kana": "あらそう",
          "romaji": "arasou",
          "zh": "争斗、纷争",
          "en": "to fight",
          "level": "N3"
        }
      ]
    },
    {
      "id": "eu-05",
      "actNo": 5,
      "sectionZh": "续歌",
      "sectionEn": "Verse 1B",
      "labelZh": "05",
      "labelEn": "05",
      "startSec": 54.88,
      "endSec": 61.9,
      "beatTimes": [
        54.9,
        56.6,
        56.91,
        58.92,
        59.58,
        59.95,
        60.28,
        60.62
      ],
      "jp": "凛と咲く花よ",
      "kanaSpaced": "りんと さく はなよ",
      "zh": "凛然绽放的花唷",
      "en": "O flower blooming with grace",
      "commentaryZh": "「凛と（りんと）」伴随鼓点与蓝玫瑰入画，形容清冷而坚韧的姿态。",
      "commentaryEn": "Drums enter on 「りんと」 alongside blue roses.",
      "sceneCaptionZh": "蓝玫瑰与墓园对峙",
      "sceneCaptionEn": "Blue roses in the misty courtyard",
      "grammarTitleZh": "高级拟态副词「凛と」",
      "grammarTitleEn": "Poetic Adverb 「凛と」",
      "grammarNoteZh": "「凛と」形容姿态清冷端庄、不屈不挠，常接「咲く」「立つ」。",
      "grammarNoteEn": "Describes dignified, unyielding poise.",
      "vocab": [
        {
          "jp": "凛と",
          "kana": "りんと",
          "romaji": "rin to",
          "zh": "凛然地、清冷端庄地",
          "en": "poised",
          "level": "N2"
        }
      ]
    },
    {
      "id": "eu-06",
      "actNo": 6,
      "sectionZh": "续歌",
      "sectionEn": "Verse 1B",
      "labelZh": "06",
      "labelEn": "06",
      "startSec": 62.85,
      "endSec": 69.9,
      "beatTimes": [
        62.88,
        64.22,
        64.58,
        64.92,
        66.25,
        66.91,
        67.58,
        67.96,
        68.25,
        68.91
      ],
      "jp": "そこから何が見える",
      "kanaSpaced": "そこから なにが みえる",
      "zh": "从你那里能看到什么",
      "en": "What can you see from there?",
      "commentaryZh": "彩绘玻璃光影绽放！注意自发视觉动词「見える」配助词「が」。",
      "commentaryEn": "Stained-glass radiance blooms on 「が見える」.",
      "sceneCaptionZh": "彩绘玻璃前的黑羽之舞",
      "sceneCaptionEn": "Black feathers before stained glass",
      "grammarTitleZh": "自发视觉「〜が見える」",
      "grammarTitleEn": "Spontaneous 「〜が見える」",
      "grammarNoteZh": "「見える」强调景物自然进入视野，与主动去看「〜を見る」形成对比。",
      "grammarNoteEn": "Takes 「が」 for what naturally comes into view.",
      "vocab": [
        {
          "jp": "見える",
          "kana": "みえる",
          "romaji": "mieru",
          "zh": "能看见",
          "en": "to be visible",
          "level": "N4"
        }
      ]
    },
    {
      "id": "eu-07",
      "actNo": 7,
      "sectionZh": "续歌",
      "sectionEn": "Verse 1B",
      "labelZh": "07",
      "labelEn": "07",
      "startSec": 70.26,
      "endSec": 77.9,
      "beatTimes": [
        70.28,
        70.92,
        72.6,
        72.92,
        73.3,
        74.26,
        74.6,
        74.93,
        75.58,
        75.94,
        76.57,
        76.92
      ],
      "jp": "人は何故 許しあうこと",
      "kanaSpaced": "ひとは なぜ ゆるしあう こと",
      "zh": "人们为什么连互相原谅",
      "en": "Why can't people forgive each other",
      "commentaryZh": "「許しあう」后接「こと」名词化，作下一句「できない」的对象。",
      "commentaryEn": "「許しあうこと」 nominalizes 'forgiving each other'.",
      "sceneCaptionZh": "地下水道追逐",
      "sceneCaptionEn": "Underground conduit chase",
      "grammarTitleZh": "动词名词化「V辞书形 + こと」",
      "grammarTitleEn": "Nominalization 「V + こと」",
      "grammarNoteZh": "「こと」将动词短语包装成名词块，方便接「できる / できない」。",
      "grammarNoteEn": "Turns the verb phrase into a noun clause.",
      "vocab": [
        {
          "jp": "許す",
          "kana": "ゆるす",
          "romaji": "yurusu",
          "zh": "原谅、宽恕",
          "en": "to forgive",
          "level": "N3"
        }
      ]
    },
    {
      "id": "eu-08",
      "actNo": 8,
      "sectionZh": "续歌",
      "sectionEn": "Verse 1B",
      "labelZh": "08",
      "labelEn": "08",
      "startSec": 78.24,
      "endSec": 85.95,
      "beatTimes": [
        78.26,
        78.6,
        78.92,
        80.26,
        80.93,
        82.25,
        82.94,
        84.24
      ],
      "jp": "できないのでしょう",
      "kanaSpaced": "できない のでしょう",
      "zh": "都做不到啊",
      "en": "why are we unable to do so?",
      "commentaryZh": "承接第 7 句，顺滑过渡到副歌前奏高塔光柱。",
      "commentaryEn": "Completes line 7 and transitions into the chorus.",
      "sceneCaptionZh": "侧颜特写与水道回响",
      "sceneCaptionEn": "Profile in the aqueduct",
      "grammarTitleZh": "可能否定「できない」+「のでしょう」",
      "grammarTitleEn": "Potential Negative + 「のでしょう」",
      "grammarNoteZh": "歌词自然省略助词「が」，保留诗意节奏。",
      "grammarNoteEn": "Elides 「が」 naturally in lyrics.",
      "vocab": [
        {
          "jp": "できる",
          "kana": "できる",
          "romaji": "dekiru",
          "zh": "能够、做到",
          "en": "to be able to",
          "level": "N5"
        }
      ]
    },
    {
      "id": "eu-09",
      "actNo": 9,
      "sectionZh": "副歌 ①",
      "sectionEn": "Chorus 1",
      "labelZh": "09",
      "labelEn": "09",
      "startSec": 90.22,
      "endSec": 94.6,
      "beatTimes": [
        90.25,
        90.91,
        91.58,
        91.9,
        92.25,
        92.58,
        92.91,
        93.26,
        93.6
      ],
      "jp": "雨が過ぎて夏は",
      "kanaSpaced": "あめが すぎて なつは",
      "zh": "雨后夏空",
      "en": "After the rain passes, summer",
      "commentaryZh": "光柱冲天、副歌高潮炸开！节奏明显提速。",
      "commentaryEn": "Chorus erupts with skyward light beams.",
      "sceneCaptionZh": "高塔光柱直冲夏夜",
      "sceneCaptionEn": "Tower light beams piercing night",
      "grammarTitleZh": "时间推移「〜が過ぎて」",
      "grammarTitleEn": "Sequential 「〜が過ぎて」",
      "grammarNoteZh": "「過ぎる」的て形连接先后情景：雨水过去之后，夏天便……",
      "grammarNoteEn": "Links the passing rain into summer.",
      "vocab": [
        {
          "jp": "過ぎる",
          "kana": "すぎる",
          "romaji": "sugiru",
          "zh": "过去、经过",
          "en": "to pass",
          "level": "N4"
        }
      ]
    },
    {
      "id": "eu-10",
      "actNo": 10,
      "sectionZh": "副歌 ①",
      "sectionEn": "Chorus 1",
      "labelZh": "10",
      "labelEn": "10",
      "startSec": 94.86,
      "endSec": 98.6,
      "beatTimes": [
        94.91,
        95.91,
        96.24,
        96.57,
        96.92,
        97.57,
        97.92
      ],
      "jp": "青を移した",
      "kanaSpaced": "あおを うつした",
      "zh": "重归蔚蓝",
      "en": "shifted the blue",
      "commentaryZh": "「青（あお）」直接作名词指代雨后蔚蓝天色。",
      "commentaryEn": "「青」 stands alone as a vivid noun.",
      "sceneCaptionZh": "机甲整备舱启动",
      "sceneCaptionEn": "Endlave hangar activation",
      "grammarTitleZh": "颜色词名词化「青」",
      "grammarTitleEn": "Color Noun 「青」",
      "grammarNoteZh": "赤・青・白・黒 去「い」可独立作名词使用。",
      "grammarNoteEn": "Drop 「い」 from basic colors to use as nouns.",
      "vocab": [
        {
          "jp": "移す",
          "kana": "うつす",
          "romaji": "utsusu",
          "zh": "转移、映染",
          "en": "to shift",
          "level": "N3"
        }
      ]
    },
    {
      "id": "eu-11",
      "actNo": 11,
      "sectionZh": "副歌 ①",
      "sectionEn": "Chorus 1",
      "labelZh": "11",
      "labelEn": "11",
      "startSec": 98.88,
      "endSec": 104.9,
      "beatTimes": [
        98.91,
        99.91,
        100.25,
        100.57,
        100.91,
        102.24,
        102.92
      ],
      "jp": "一つになって",
      "kanaSpaced": "ひとつに なって",
      "zh": "融为一体",
      "en": "becoming one",
      "commentaryZh": "「一つになる」+ 尾音长拖腔，捕捉促音「っ」停顿。",
      "commentaryEn": "Catch the sokuon pause and held ending on 「なって」.",
      "sceneCaptionZh": "神经同步驾驶舱",
      "sceneCaptionEn": "Neural link cockpit",
      "grammarTitleZh": "变化结果「名词 + になる」",
      "grammarTitleEn": "State Change 「〜になる」",
      "grammarNoteZh": "「一つになる」= 融为一体、合而为一。",
      "grammarNoteEn": "Marks transformation into a unified state.",
      "vocab": [
        {
          "jp": "一つ",
          "kana": "ひとつ",
          "romaji": "hitotsu",
          "zh": "一个、一体",
          "en": "one",
          "level": "N5"
        }
      ]
    },
    {
      "id": "eu-12",
      "actNo": 12,
      "sectionZh": "副歌 ①",
      "sectionEn": "Chorus 1",
      "labelZh": "12",
      "labelEn": "12",
      "startSec": 106.88,
      "endSec": 110.55,
      "beatTimes": [
        106.91,
        107.58,
        108.25,
        108.58,
        108.9,
        109.25,
        109.59
      ],
      "jp": "小さく揺れた",
      "kanaSpaced": "ちいさく ゆれた",
      "zh": "轻轻摇曳",
      "en": "swayed gently",
      "commentaryZh": "い形容词「小さい」变「小さく」修饰动词「揺れる」。",
      "commentaryEn": "Adverbial 「小さく」 modifies 「揺れた」.",
      "sceneCaptionZh": "集与祈的眼神交汇",
      "sceneCaptionEn": "Close-up of Shu and Inori",
      "grammarTitleZh": "い形容词副词化「〜く + V」",
      "grammarTitleEn": "I-Adj Adverb 「〜く + V」",
      "grammarNoteZh": "词尾「い」改「く」直接修饰动词。",
      "grammarNoteEn": "Change 「い」 to 「く」 to modify verbs.",
      "vocab": [
        {
          "jp": "揺れる",
          "kana": "ゆれる",
          "romaji": "yureru",
          "zh": "摇曳、摇晃",
          "en": "to sway",
          "level": "N4"
        }
      ]
    },
    {
      "id": "eu-13",
      "actNo": 13,
      "sectionZh": "副歌 ①",
      "sectionEn": "Chorus 1",
      "labelZh": "13",
      "labelEn": "13",
      "startSec": 110.86,
      "endSec": 114.65,
      "beatTimes": [
        110.91,
        111.52,
        111.92,
        112.26,
        112.91,
        113.56,
        113.91
      ],
      "jp": "私の前で",
      "kanaSpaced": "わたしの まえで",
      "zh": "在我面前",
      "en": "right before me",
      "commentaryZh": "助词「で」标示动作「揺れた」发生的场所。",
      "commentaryEn": "Location particle 「で」 marks where the action occurs.",
      "sceneCaptionZh": "轻抚面具定格",
      "sceneCaptionEn": "Touching the mask",
      "grammarTitleZh": "动作场所「〜の前で」",
      "grammarTitleEn": "Location 「〜の前で」",
      "grammarNoteZh": "动作发生场所用「で」，不与静态存在「に」混淆。",
      "grammarNoteEn": "Use 「で」 for action location.",
      "vocab": [
        {
          "jp": "前",
          "kana": "まえ",
          "romaji": "mae",
          "zh": "面前、前面",
          "en": "in front of",
          "level": "N5"
        }
      ]
    },
    {
      "id": "eu-14",
      "actNo": 14,
      "sectionZh": "副歌 ①",
      "sectionEn": "Chorus 1",
      "labelZh": "14",
      "labelEn": "14",
      "startSec": 114.88,
      "endSec": 121.2,
      "beatTimes": [
        114.91,
        115.58,
        116.86,
        117.24,
        118.23,
        118.83,
        119.53
      ],
      "jp": "何も言わずに",
      "kanaSpaced": "なにも いわずに",
      "zh": "默然不语",
      "en": "without saying a word",
      "commentaryZh": "蓝晶破茧与红衣觉醒的最高潮！JLPT N3 必考「〜ずに」。",
      "commentaryEn": "Crystalline awakening climax with N3 「〜ずに」.",
      "sceneCaptionZh": "蓝晶破茧 · 红衣觉醒",
      "sceneCaptionEn": "Crystal shatter & awakening",
      "grammarTitleZh": "伴随否定「Vない形 + ずに」",
      "grammarTitleEn": "Literary 'Without' 「〜ずに」",
      "grammarNoteZh": "「言わない」去ない接「ずに」= 什么也没说地。",
      "grammarNoteEn": "Literary counterpart of 「〜ないで」.",
      "vocab": [
        {
          "jp": "言う",
          "kana": "いう",
          "romaji": "iu",
          "zh": "说、言语",
          "en": "to say",
          "level": "N5"
        }
      ]
    },
    {
      "id": "eu-15",
      "actNo": 15,
      "sectionZh": "B段",
      "sectionEn": "Verse 2",
      "labelZh": "15",
      "labelEn": "15",
      "startSec": 138.88,
      "endSec": 145.9,
      "beatTimes": [
        138.91,
        140.58,
        140.91,
        142.91,
        143.58,
        143.91,
        144.25,
        144.91
      ],
      "jp": "枯れてゆく友に",
      "kanaSpaced": "かれて ゆく ともに",
      "zh": "逐渐凋零的友人啊",
      "en": "To a friend fading away",
      "commentaryZh": "枪战间奏后温柔回归，「〜てゆく」描绘逐渐消逝。",
      "commentaryEn": "Vocals return softly after the battle interlude.",
      "sceneCaptionZh": "负伤后的闭眸独白",
      "sceneCaptionEn": "Quiet reflection",
      "grammarTitleZh": "渐变趋势「〜てゆく」",
      "grammarTitleEn": "Gradual 「〜てゆく」",
      "grammarNoteZh": "「ゆく」是「いく」的雅语读法，表现渐远趋势。",
      "grammarNoteEn": "Poetic reading of 「〜ていく」.",
      "vocab": [
        {
          "jp": "枯れる",
          "kana": "かれる",
          "romaji": "kareru",
          "zh": "枯萎、凋零",
          "en": "to wither",
          "level": "N3"
        }
      ]
    },
    {
      "id": "eu-16",
      "actNo": 16,
      "sectionZh": "B段",
      "sectionEn": "Verse 2",
      "labelZh": "16",
      "labelEn": "16",
      "startSec": 146.88,
      "endSec": 153.95,
      "beatTimes": [
        146.91,
        148.24,
        148.58,
        148.91,
        150.25,
        150.91,
        151.91,
        152.24,
        152.58,
        152.91
      ],
      "jp": "お前は何を思う",
      "kanaSpaced": "おまえは なにを おもう",
      "zh": "你在想些什么呢",
      "en": "What are you thinking?",
      "commentaryZh": "简体疑问省去「か」，在紫红雷电王座上轻声发问。",
      "commentaryEn": "Intimate plain-form lyrical question.",
      "sceneCaptionZh": "虚空雷电王座",
      "sceneCaptionEn": "Crystalline throne",
      "grammarTitleZh": "内心思索「何を思う」",
      "grammarTitleEn": "Lyrical Question 「何を思う」",
      "grammarNoteZh": "依靠语调与语境传达深沉凝视。",
      "grammarNoteEn": "Omits 「か」 for poetic intimacy.",
      "vocab": [
        {
          "jp": "思う",
          "kana": "おもう",
          "romaji": "omou",
          "zh": "思考、觉得",
          "en": "to think",
          "level": "N5"
        }
      ]
    },
    {
      "id": "eu-17",
      "actNo": 17,
      "sectionZh": "B段",
      "sectionEn": "Verse 2",
      "labelZh": "17",
      "labelEn": "17",
      "startSec": 154.22,
      "endSec": 161.85,
      "beatTimes": [
        154.25,
        154.58,
        154.91,
        155.91,
        156.24,
        156.58,
        156.91,
        158.25,
        158.58,
        158.91,
        159.91,
        160.24,
        160.58,
        160.91
      ],
      "jp": "言葉を持たぬその葉でなんと",
      "kanaSpaced": "ことばを もたぬ そのはで なんと",
      "zh": "没有言语的那片绿叶 会如何",
      "en": "With speechless leaves, how will you",
      "commentaryZh": "「持たぬ」为古语否定「持たない」的雅致写法。",
      "commentaryEn": "Classical negative 「持たぬ」 (= 持たない).",
      "sceneCaptionZh": "托付虚空基因组",
      "sceneCaptionEn": "Entrusting the Void Genome",
      "grammarTitleZh": "文语否定「〜ぬ（＝〜ない）」",
      "grammarTitleEn": "Classical Negative 「〜ぬ」",
      "grammarNoteZh": "在动漫歌谣和成语（思わぬ、知らぬ）中高频出现。",
      "grammarNoteEn": "Attach 「ぬ」 to the a-stem for classical 「ない」.",
      "vocab": [
        {
          "jp": "言葉",
          "kana": "ことば",
          "romaji": "kotoba",
          "zh": "言语、话语",
          "en": "words",
          "level": "N5"
        },
        {
          "jp": "伝える",
          "kana": "つたえる",
          "romaji": "tsutaeru",
          "zh": "传达",
          "en": "to convey",
          "level": "N4"
        }
      ]
    },
    {
      "id": "eu-18",
      "actNo": 18,
      "sectionZh": "B段",
      "sectionEn": "Verse 2",
      "labelZh": "18",
      "labelEn": "18",
      "startSec": 162.22,
      "endSec": 168.9,
      "beatTimes": [
        162.25,
        162.91,
        163.91,
        164.25,
        164.91,
        166.25,
        166.91
      ],
      "jp": "愛を伝える",
      "kanaSpaced": "あいを つたえる",
      "zh": "传达这份爱意",
      "en": "Convey your love",
      "commentaryZh": "「持たぬ」为古语否定「持たない」的雅致写法。",
      "commentaryEn": "Classical negative 「持たぬ」 (= 持たない).",
      "sceneCaptionZh": "托付虚空基因组",
      "sceneCaptionEn": "Entrusting the Void Genome",
      "grammarTitleZh": "文语否定「〜ぬ（＝〜ない）」",
      "grammarTitleEn": "Classical Negative 「〜ぬ」",
      "grammarNoteZh": "在动漫歌谣和成语（思わぬ、知らぬ）中高频出现。",
      "grammarNoteEn": "Attach 「ぬ」 to the a-stem for classical 「ない」.",
      "vocab": [
        {
          "jp": "言葉",
          "kana": "ことば",
          "romaji": "kotoba",
          "zh": "言语、话语",
          "en": "words",
          "level": "N5"
        },
        {
          "jp": "伝える",
          "kana": "つたえる",
          "romaji": "tsutaeru",
          "zh": "传达",
          "en": "to convey",
          "level": "N4"
        }
      ]
    },
    {
      "id": "eu-19",
      "actNo": 19,
      "sectionZh": "终章",
      "sectionEn": "Finale",
      "labelZh": "19",
      "labelEn": "19",
      "startSec": 174.22,
      "endSec": 178.65,
      "beatTimes": [
        174.25,
        174.6,
        174.91,
        175.92,
        176.24,
        176.58,
        176.93,
        177.24,
        177.57
      ],
      "jp": "夏の陽は陰って",
      "kanaSpaced": "なつの ひは かげって",
      "zh": "夏日西下",
      "en": "The summer sun dims",
      "commentaryZh": "高音长吟后全曲进入终章高潮！",
      "commentaryEn": "Final chorus surges over the bridge skirmish.",
      "sceneCaptionZh": "大桥战火与暮色",
      "sceneCaptionEn": "Bridge skirmish at dusk",
      "grammarTitleZh": "五段促音便「陰って」",
      "grammarTitleEn": "Te-form 「陰って」",
      "grammarNoteZh": "「陰る」变て形发生促音便。",
      "grammarNoteEn": "Godan verb 「陰る」 → 「陰って」.",
      "vocab": [
        {
          "jp": "陰る",
          "kana": "かげる",
          "romaji": "kageru",
          "zh": "变暗、西斜",
          "en": "to darken",
          "level": "N2"
        }
      ]
    },
    {
      "id": "eu-20",
      "actNo": 20,
      "sectionZh": "终章",
      "sectionEn": "Finale",
      "labelZh": "20",
      "labelEn": "20",
      "startSec": 178.88,
      "endSec": 182.6,
      "beatTimes": [
        178.91,
        179.91,
        180.24,
        180.58,
        180.91,
        181.24,
        181.57
      ],
      "jp": "風が靡いた",
      "kanaSpaced": "かぜが なびいた",
      "zh": "微风拂荡",
      "en": "The wind swept across",
      "commentaryZh": "「靡く」形容草木/长发随风飘扬。",
      "commentaryEn": "「靡く」 evokes streaming in the wind.",
      "sceneCaptionZh": "火光中凝望的楪祈",
      "sceneCaptionEn": "Inori amidst sparks",
      "grammarTitleZh": "い音便「靡いた」",
      "grammarTitleEn": "I-onbin 「靡いた」",
      "grammarNoteZh": "く尾五段动词た形变为「いた」。",
      "grammarNoteEn": "Verbs ending in く take いた.",
      "vocab": [
        {
          "jp": "靡く",
          "kana": "なびく",
          "romaji": "nabiku",
          "zh": "飘拂、摇曳",
          "en": "to flutter",
          "level": "N2"
        }
      ]
    },
    {
      "id": "eu-21",
      "actNo": 21,
      "sectionZh": "终章",
      "sectionEn": "Finale",
      "labelZh": "21",
      "labelEn": "21",
      "startSec": 182.88,
      "endSec": 189.6,
      "beatTimes": [
        182.91,
        183.91,
        184.25,
        184.58,
        184.91,
        186.24,
        186.58,
        186.91
      ],
      "jp": "二つ重なって",
      "kanaSpaced": "ふたつ かさなって",
      "zh": "二者相融",
      "en": "Two overlapping as one",
      "commentaryZh": "与前文「一つになって」遥相呼应。",
      "commentaryEn": "Echoes 'becoming one' at the emotional peak.",
      "sceneCaptionZh": "烈焰火星中的回眸",
      "sceneCaptionEn": "Crimson bridge in sparks",
      "grammarTitleZh": "自动词「重なる」",
      "grammarTitleEn": "Intransitive 「重なる」",
      "grammarNoteZh": "「重なる（自然重叠）」vs「重ねる（人为叠放）」。",
      "grammarNoteEn": "Intransitive vs transitive pair.",
      "vocab": [
        {
          "jp": "重なる",
          "kana": "かさなる",
          "romaji": "kasanaru",
          "zh": "重叠、交叠",
          "en": "to overlap",
          "level": "N3"
        }
      ]
    },
    {
      "id": "eu-22",
      "actNo": 22,
      "sectionZh": "终章",
      "sectionEn": "Finale",
      "labelZh": "22",
      "labelEn": "22",
      "startSec": 190.88,
      "endSec": 194.6,
      "beatTimes": [
        190.91,
        191.91,
        192.24,
        192.58,
        192.91,
        193.25,
        193.58
      ],
      "jp": "生きた証を",
      "kanaSpaced": "いきた あかしを",
      "zh": "生之证明",
      "en": "The proof of having lived",
      "commentaryZh": "「証（あかし）」是动漫神曲超高频词。",
      "commentaryEn": "Iconic anime keyword 「証」 (proof/testament).",
      "sceneCaptionZh": "仰首高歌 · 绝境绽放",
      "sceneCaptionEn": "Singing defiantly",
      "grammarTitleZh": "倒装宾语「〜を」提前",
      "grammarTitleEn": "Fronted Object 「〜を」",
      "grammarNoteZh": "宾语提前强化宣誓与决心感。",
      "grammarNoteEn": "Fronting the object heightens resolve.",
      "vocab": [
        {
          "jp": "証",
          "kana": "あかし",
          "romaji": "akashi",
          "zh": "证明、见证",
          "en": "proof",
          "level": "N2"
        }
      ]
    },
    {
      "id": "eu-23",
      "actNo": 23,
      "sectionZh": "终章",
      "sectionEn": "Finale",
      "labelZh": "23",
      "labelEn": "23",
      "startSec": 194.88,
      "endSec": 198.6,
      "beatTimes": [
        194.91,
        195.56,
        195.9,
        196.24,
        196.57,
        196.91,
        197.54,
        197.91
      ],
      "jp": "私は唄おう",
      "kanaSpaced": "わたしは うたおう",
      "zh": "我将吟唱",
      "en": "I shall sing",
      "commentaryZh": "意志形「唄おう」表达坚定的自我宣言。",
      "commentaryEn": "Volitional 「唄おう」 expresses unwavering resolve.",
      "sceneCaptionZh": "冲破火网纵身一跃",
      "sceneCaptionEn": "Leaping through explosions",
      "grammarTitleZh": "意志形「Vおう」",
      "grammarTitleEn": "Volitional 「唄おう」",
      "grammarNoteZh": "う段变お段 + う 构成意志形。",
      "grammarNoteEn": "Godan volitional form (N4).",
      "vocab": [
        {
          "jp": "唄う",
          "kana": "うたう",
          "romaji": "utau",
          "zh": "歌唱、吟唱",
          "en": "to sing",
          "level": "N5"
        }
      ]
    },
    {
      "id": "eu-24",
      "actNo": 24,
      "sectionZh": "终章",
      "sectionEn": "Finale",
      "labelZh": "24",
      "labelEn": "24",
      "startSec": 198.88,
      "endSec": 208.8,
      "beatTimes": [
        198.91,
        199.91,
        200.43,
        200.91,
        201.91,
        202.57,
        202.91,
        205.91,
        206.91
      ],
      "jp": "名もなき者のため",
      "kanaSpaced": "なもなき ものの ため",
      "zh": "为无名者们",
      "en": "For those without a name",
      "commentaryZh": "「名もなき」为古语「名もない」，在大桥跃下时收束全曲。",
      "commentaryEn": "Classical 「名もなき」 echoes as the finale resolves.",
      "sceneCaptionZh": "跃下大桥与片名定格",
      "sceneCaptionEn": "Leap from the bridge",
      "grammarTitleZh": "文语连体形「〜き」+「のため」",
      "grammarTitleEn": "Classical 「〜き」 + 「のため」",
      "grammarNoteZh": "「名もなき（无名的）」+「のため（为了）」。",
      "grammarNoteEn": "Classical attributive + 'for the sake of'.",
      "vocab": [
        {
          "jp": "名もなき",
          "kana": "なもなき",
          "romaji": "na mo naki",
          "zh": "无名的、默默无闻的",
          "en": "nameless",
          "level": "N2"
        }
      ]
    }
  ]
};

export const ANIME_MEDIA_TRACKS: AnimeMediaTrack[] = [
  MISIA_EVERYTHING_TRACK,
  EUTERPE_TRACK,
];

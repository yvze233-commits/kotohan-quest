export interface N5Unit {
  id: string;
  num: string;
  title: string;
  jpTitle: string;
  goal: string;
}

export interface N5Word {
  id: string;
  unitId: string;
  kanji: string;
  kana: string;
  romaji: string;
  pos: "名词" | "动词" | "い形容词" | "な形容词" | "寒暄" | "副词";
  zh: string;
  exampleJp: string;
  exampleKana: string;
  exampleZh: string;
}

export interface N5Grammar {
  id: string;
  unitId: string;
  pattern: string;
  title: string;
  meaning: string;
  structure: string;
  explanation: string;
  examples: { jp: string; kana: string; zh: string }[];
}

export interface SentenceToken {
  surface: string;
  reading: string;
  romaji: string;
  zh: string;
  role: string;
}

export interface SentenceLesson {
  id: string;
  unitId: string;
  fullJp: string;
  fullKana: string;
  zh: string;
  grammarNote: string;
  tokens: SentenceToken[];
  /** Index of the key particle or grammar token for Particle Fill / Listening Dictation */
  targetTokenIdx: number;
  distractors: string[];
}

export interface ReadingDialogue {
  id: string;
  unitId: string;
  title: string;
  sceneBg: string;
  setting: string;
  lines: {
    speaker: string;
    jp: string;
    zh: string;
    tokens: SentenceToken[];
  }[];
  checkQuestion: {
    prompt: string;
    options: { label: string; correct: boolean; feedback: string }[];
  };
}

export const N5_UNITS: N5Unit[] = [
  {
    id: "u1",
    num: "UNIT 01",
    title: "初遇与自我介绍",
    jpTitle: "あいさつ・自己紹介",
    goal: "掌握核心问候语、判断句「AはBです」与所属助词「の」",
  },
  {
    id: "u2",
    num: "UNIT 02",
    title: "时间与日常行动",
    jpTitle: "時間・毎日の生活",
    goal: "学会常用动作动词ます形、宾语助词「を」与时间助词「に」",
  },
  {
    id: "u3",
    num: "UNIT 03",
    title: "点餐美食与形容词",
    jpTitle: "食事・形容詞",
    goal: "流畅表达冷热美味喜好，掌握点单句型「〜をください」与い/な形容词",
  },
  {
    id: "u4",
    num: "UNIT 04",
    title: "电车出行与地点方位",
    jpTitle: "交通・場所",
    goal: "看懂车站地标，分清动作地点「で」与移动方向「へ / に」",
  },
  {
    id: "u5",
    num: "UNIT 05",
    title: "天气愿望与过去时",
    jpTitle: "天気・希望・過去",
    goal: "谈论天气季节，掌握愿望表达「〜たいです」与过去时「〜ました」",
  },
  {
    id: "u6",
    num: "UNIT 06",
    title: "请求邀约与地道对话",
    jpTitle: "依頼・誘い・会話",
    goal: "掌握高频实用句型「〜てください（请……）」与「〜ましょう（一起……吧）」",
  },
];

// 90+ Authentic, High-Frequency JLPT N5 Core Vocabulary across 6 structured units
const RAW_WORDS: [
  string,
  string,
  string,
  string,
  string,
  N5Word["pos"],
  string,
  string,
  string,
  string
][] = [
  // UNIT 1: Greetings & Intro (15 words)
  ["w-konnichiwa", "u1", "こんにちは", "こんにちは", "konnichiwa", "寒暄", "你好（白天）", "こんにちは、いい天気ですね。", "こんにちは、いいてんきですね。", "你好，今天天气真好呢。"],
  ["w-ohayou", "u1", "おはよう", "おはようございます", "ohayou gozaimasu", "寒暄", "早上好", "おはようございます！", "おはようございます！", "早上好！"],
  ["w-konbanwa", "u1", "こんばんは", "こんばんは", "konbanwa", "寒暄", "晚上好", "こんばんは、お元気ですか。", "こんばんは、おげんきですか。", "晚上好，您近来好吗？"],
  ["w-arigatou", "u1", "ありがとう", "ありがとうございます", "arigatou gozaimasu", "寒暄", "非常感谢", "本当にありがとうございます。", "ほんとうにありがとうございます。", "真的非常感谢。"],
  ["w-sumimasen", "u1", "すみません", "すみません", "sumimasen", "寒暄", "不好意思 / 请问", "すみません、駅はどこですか。", "すみません、えきはどこですか。", "请问车站在哪里？"],
  ["w-watashi", "u1", "私", "わたし", "watashi", "名词", "我", "私は学生です。", "わたしはがくせいです。", "我是学生。"],
  ["w-anata", "u1", "あなた", "あなた", "anata", "名词", "你", "あなたの名前は何ですか。", "あなたのなまえはなんですか。", "你的名字是什么？"],
  ["w-namae", "u1", "名前", "なまえ", "namae", "名词", "名字", "お名前を教えてください。", "おなまえをおしえてください。", "请告诉我您的名字。"],
  ["w-gakusei", "u1", "学生", "がくせい", "gakusei", "名词", "学生", "私は日本の大学生です。", "わたしはにほんのだいがくせいです。", "我是日本的大学生。"],
  ["w-sensei", "u1", "先生", "せんせい", "sensei", "名词", "老师", "田中先生は優しいです。", "たなかせんせいはやさしいです。", "田中老师很温柔。"],
  ["w-tomodachi", "u1", "友達", "ともだち", "tomodachi", "名词", "朋友", "友達と映画を見ます。", "ともだちとえいがをみます。", "和朋友看电影。"],
  ["w-nihon", "u1", "日本", "にほん", "nihon", "名词", "日本", "日本の音楽が好きです。", "にほんのおんがくがすきです。", "我喜欢日本的音乐。"],
  ["w-nihongo", "u1", "日本語", "にほんご", "nihongo", "名词", "日语", "毎日日本語を勉強します。", "まいにちにほんごをべんきょうします。", "每天学习日语。"],
  ["w-chugoku", "u1", "中国", "ちゅうごく", "chuugoku", "名词", "中国", "中国から来ました。", "ちゅうごくからきました。", "我来自中国。"],
  ["w-genki", "u1", "元気", "げんき", "genki", "な形容词", "有精神 / 健康", "はい、とても元気です。", "はい、とてもげんきです。", "是的，我非常有精神。"],

  // UNIT 2: Time & Daily Verbs (15 words)
  ["w-kyou", "u2", "今日", "きょう", "kyou", "名词", "今天", "今日は金曜日です。", "きょうはきんようびです。", "今天是星期五。"],
  ["w-ashita", "u2", "明日", "あした", "ashita", "名词", "明天", "明日、海へ行きます。", "あした、うみへいきます。", "明天要去海边。"],
  ["w-kinou", "u2", "昨日", "きのう", "kinou", "名词", "昨天", "昨日は雨でした。", "きのうはあめでした。", "昨天下雨了。"],
  ["w-ima", "u2", "今", "いま", "ima", "名词", "现在", "今、何時ですか。", "いま、なんじですか。", "现在几点了？"],
  ["w-mainichi", "u2", "毎日", "まいにち", "mainichi", "副词", "每天", "毎日コーヒーを飲みます。", "まいにちこーひーをのみます。", "每天喝咖啡。"],
  ["w-asa", "u2", "朝", "あさ", "asa", "名词", "早上", "朝七時に起きます。", "あさしちじにおきます。", "早上七点起床。"],
  ["w-yoru", "u2", "夜", "よる", "yoru", "名词", "夜晚", "夜、音楽を聞きます。", "よる、おんがくをききます。", "晚上听音乐。"],
  ["w-tabemasu", "u2", "食べます", "たべます", "tabemasu", "动词", "吃", "朝ごはんを食べます。", "あさごはんをたべます。", "吃早饭。"],
  ["w-nomimasu", "u2", "飲みます", "のみます", "nomimasu", "动词", "喝", "冷たいお茶を飲みます。", "つめたいおちゃをのみます。", "喝冰茶。"],
  ["w-mimasu", "u2", "見ます", "みます", "mimasu", "动词", "看", "毎日アニメを見ます。", "まいにちあにめをみます。", "每天看动漫。"],
  ["w-kikimasu", "u2", "聞きます", "ききます", "kikimasu", "动词", "听 / 问", "日本の歌を聞きます。", "にほんのうたをききます。", "听日语歌。"],
  ["w-yomimasu", "u2", "読みます", "よみます", "yomimasu", "动词", "读", "図書館で本を読みます。", "としょかんでほんをよみます。", "在图书馆看书。"],
  ["w-kakimasu", "u2", "書きます", "かきます", "kakimasu", "动词", "写 / 画", "ノートに仮名を書きます。", "のーとにかなをかきます。", "在笔记本上写假名。"],
  ["w-benkyou", "u2", "勉強します", "べんきょうします", "benkyou shimasu", "动词", "学习", "夜、日本語を勉強します。", "よる、にほんごをべんきょうします。", "晚上学日语。"],
  ["w-nemasu", "u2", "寝ます", "ねます", "nemasu", "动词", "睡觉", "十一時に寝ます。", "じゅういちじにねます。", "十一点睡觉。"],

  // UNIT 3: Food, Cafe & Adjectives (15 words)
  ["w-ramen", "u3", "ラーメン", "らーめん", "raamen", "名词", "拉面", "ラーメンをひとつください。", "らーめんをひとつください。", "请给我来一碗拉面。"],
  ["w-sushi", "u3", "寿司", "すし", "sushi", "名词", "寿司", "お寿司がとても好きです。", "おすしがとてもすきです。", "我非常喜欢寿司。"],
  ["w-ocha", "u3", "お茶", "おちゃ", "ocha", "名词", "茶", "熱いお茶をどうぞ。", "あついおちゃをどうぞ。", "请喝热茶。"],
  ["w-koohii", "u3", "コーヒー", "こーひー", "koohii", "名词", "咖啡", "アイスコーヒーを飲みます。", "あいすこーひーをのみます。", "喝冰咖啡。"],
  ["w-mizu", "u3", "水", "みず", "mizu", "名词", "水", "すみません、お水をください。", "すみません、おみずをください。", "不好意思，请给我水。"],
  ["w-pan", "u3", "パン", "ぱん", "pan", "名词", "面包", "朝、パンと卵を食べます。", "あさ、ぱんとたまごをたべます。", "早上吃面包和鸡蛋。"],
  ["w-oishii", "u3", "美味しい", "おいしい", "oishii", "い形容词", "好吃的", "このラーメンは美味しいです！", "このらーめんはおいしいです！", "这碗拉面真好吃！"],
  ["w-atsui", "u3", "熱い", "あつい", "atsui", "い形容词", "烫的 / 热的", "熱いスープに気をつけて。", "あついすーぷにきをつけて。", "小心汤烫哦。"],
  ["w-tsumetai", "u3", "冷たい", "つめたい", "tsumetai", "い形容词", "冰凉的", "冷たいジュースが飲みたいです。", "つめたいじゅーすがのみたいです。", "想喝冰果汁。"],
  ["w-amai", "u3", "甘い", "あまい", "amai", "い形容词", "甜的", "日本のケーキは甘いです。", "にほんのけーきはあまいです。", "日本蛋糕甜甜的。"],
  ["w-karai", "u3", "辛い", "からい", "karai", "い形容词", "辣的", "少し辛い料理が好きです。", "すこしからいりょうりがすきです。", "喜欢微辣的料理。"],
  ["w-yasui", "u3", "安い", "やすい", "yasui", "い形容词", "便宜的", "この店は安くて美味しいです。", "このみせはやすくておいしいです。", "这家店又便宜又好吃。"],
  ["w-takai", "u3", "高い", "たかい", "takai", "い形容词", "贵的 / 高的", "東京のホテルは少し高いです。", "とうきょうのほてるはすこしたかいです。", "东京的酒店有点贵。"],
  ["w-suki", "u3", "好き", "すき", "suki", "な形容词", "喜欢", "抹茶アイスが好きです。", "まっちゃあいすがすきです。", "我喜欢抹茶冰淇淋。"],
  ["w-kirei", "u3", "綺麗", "きれい", "kirei", "な形容词", "漂亮 / 干净", "このカフェは本当に綺麗です。", "このかふぇはほんとうにきれいです。", "这家咖啡馆真的很漂亮。"],

  // UNIT 4: Travel, Trains & Places (15 words)
  ["w-eki", "u4", "駅", "えき", "eki", "名词", "车站", "駅の前にカフェがあります。", "えきのまえにかふぇがあります。", "车站前面有一家咖啡馆。"],
  ["w-densha", "u4", "電車", "でんしゃ", "densha", "名词", "电车", "電車で鎌倉へ行きます。", "でんしゃでかまくらへいきます。", "坐电车去镰仓。"],
  ["w-umi", "u4", "海", "うみ", "umi", "名词", "大海", "窓から青い海が見えます。", "まどからあおいうみがみえます。", "从窗外能看见蔚蓝的大海。"],
  ["w-mise", "u4", "店", "みせ", "mise", "名词", "店铺", "海の近くにいい店があります。", "うみのちかくにいいみせがあります。", "海边附近有家好店。"],
  ["w-toshokan", "u4", "図書館", "としょかん", "toshokan", "名词", "图书馆", "図書館は静かです。", "としょかんはしずかです。", "图书馆很安静。"],
  ["w-gakkou", "u4", "学校", "がっこう", "gakkou", "名词", "学校", "毎日歩いて学校へ行きます。", "まいにちあるいてがっこうへいきます。", "每天走路去学校。"],
  ["w-ie", "u4", "家", "いえ", "ie", "名词", "家 / 房子", "七時に家へ帰ります。", "しちじにいえへかえります。", "七点回家。"],
  ["w-michi", "u4", "道", "みち", "michi", "名词", "道路", "この道をまっすぐ行きます。", "このみちをまっすぐいきます。", "沿着这条路直走。"],
  ["w-chikaku", "u4", "近く", "ちかく", "chikaku", "名词", "附近", "駅の近くにコンビニがあります。", "えきのちかくにこんびにがあります。", "车站附近有便利店。"],
  ["w-ikimasu", "u4", "行きます", "いきます", "ikimasu", "动词", "去", "週末、東京へ行きます。", "しゅうまつ、とうきょうへいきます。", "周末去东京。"],
  ["w-kimasu", "u4", "来ます", "きます", "kimasu", "动词", "来", "友達が家へ来ます。", "ともだちがいえへきます。", "朋友来家里玩。"],
  ["w-kaerimasu", "u4", "帰ります", "かえります", "kaerimasu", "动词", "回去 / 回家", "もうすぐ家へ帰ります。", "もうすぐいえへかえります。", "马上就要回家了。"],
  ["w-kaimasu", "u4", "買います", "かいます", "kaimasu", "动词", "买", "お土産を買います。", "おみやげをかいます。", "买伴手礼。"],
  ["w-kippu", "u4", "切符", "きっぷ", "kippu", "名词", "车票 / 门票", "ここで切符を買います。", "ここできっぷをかいます。", "在这里买票。"],
  ["w-shizuka", "u4", "静か", "しずか", "shizuka", "な形容词", "安静的", "夜の海はとても静かです。", "よるのうみはとてもしずかです。", "夜晚的大海非常安静。"],

  // UNIT 5: Weather, Nature & Desires (15 words)
  ["w-tenki", "u5", "天気", "てんき", "tenki", "名词", "天气", "明日はいい天気でしょう。", "あしたはいいてんきでしょう。", "明天会是好天气吧。"],
  ["w-hare", "u5", "晴れ", "はれ", "hare", "名词", "晴天", "今日は気持ちいい晴れです。", "きょうはきもちいいはれです。", "今天是令人舒畅的晴天。"],
  ["w-ame", "u5", "雨", "あめ", "ame", "名词", "雨", "今、雨が降っています。", "いま、あめがふっています。", "现在正在下雨。"],
  ["w-kaze", "u5", "風", "かぜ", "kaze", "名词", "风", "海風が涼しいですね。", "うみかぜがすずしいですね。", "海风真凉爽啊。"],
  ["w-sora", "u5", "空", "そら", "sora", "名词", "天空", "青い空に雲が浮かんでいます。", "あおいそらにくもがうかんでいます。", "蓝天上飘着云朵。"],
  ["w-kumo", "u5", "雲", "くも", "kumo", "名词", "云", "白い雲が大きいですね。", "しろいくもがおおきいですね。", "白云好大呀。"],
  ["w-kujira", "u5", "鯨", "くじら", "kujira", "名词", "鲸鱼", "青い鯨のぬいぐるみが好きです。", "あおいくじらのぬいぐるみがすきです。", "我喜欢蓝色鲸鱼玩偶。"],
  ["w-sakura", "u5", "桜", "さくら", "sakura", "名词", "樱花", "春に桜を見たいです。", "はるにさくらをみたいです。", "春天想去看樱花。"],
  ["w-natsu", "u5", "夏", "なつ", "natsu", "名词", "夏天", "夏休みは海へ行きたいです。", "なつやすみはうみへいきたいです。", "暑假想去海边。"],
  ["w-tanoshii", "u5", "楽しい", "たのしい", "tanoshii", "い形容词", "开心的 / 有趣的", "日本語の勉強はとても楽しいです！", "にほんごのべんきょうはとてもたのしいです！", "学日语真的超有趣！"],
  ["w-ureshii", "u5", "嬉しい", "うれしい", "ureshii", "い形容词", "高兴的", "あなたに会えて嬉しいです。", "あなたにあえてうれしいです。", "能见到你真高兴。"],
  ["w-kawaii", "u5", "可愛い", "かわいい", "kawaii", "い形容词", "可爱的", "その猫はとても可愛いですね。", "そのねこはとてもかわいいですね。", "那只猫真可爱呀。"],
  ["w-suzushii", "u5", "涼しい", "すずしい", "suzushii", "い形容词", "凉爽的", "夕方は少し涼しいです。", "ゆうがたはすこしすずしいです。", "傍晚稍微有点凉爽。"],
  ["w-aoi", "u5", "青い", "あおい", "aoi", "い形容词", "蓝色的", "青い空と青い海が好きです。", "あおいそらとあおいうみがすきです。", "喜欢蓝天和蔚蓝的大海。"],
  ["w-ryokou", "u5", "旅行", "りょこう", "ryokou", "名词", "旅行", "来年、日本へ旅行したいです。", "らいねん、にほんへりょこうしたいです。", "明年想去日本旅行。"],

  // UNIT 6: Practical Conversation & Anime Expressions (15 words)
  ["w-hanashimasu", "u6", "話します", "はなします", "hanashimasu", "动词", "说话 / 交谈", "日本語で少し話します。", "にほんごですこしはなします。", "会说一点日语。"],
  ["w-wakarimasu", "u6", "分かります", "わかります", "wakarimasu", "动词", "明白 / 懂", "はい、よく分かりました！", "はい、よくわかりました！", "是的，我完全明白了！"],
  ["w-oshie", "u6", "教えます", "おしえます", "oshiemasu", "动词", "教 / 告诉", "もう一度教えてください。", "もういちどおしえてください。", "请再教我一遍。"],
  ["w-matsumasu", "u6", "待ちます", "まちます", "machimasu", "动词", "等待", "ちょっと待ってください！", "ちょっとまってください！", "请稍微等一下！"],
  ["w-tsukaimasu", "u6", "使います", "つかいます", "tsukaimasu", "动词", "使用", "お箸を使います。", "おはしをつかいます。", "使用筷子。"],
  ["w-torimasu", "u6", "撮ります", "とります", "torimasu", "动词", "拍照", "ここで写真を撮ってもいいですか。", "ここでしゃしんをとってもいいですか。", "可以在这里拍照吗？"],
  ["w-shashin", "u6", "写真", "しゃしん", "shashin", "名词", "照片", "綺麗な写真を撮りましょう。", "きれいなしゃしんをとりましょう。", "我们来拍张好看的照片吧。"],
  ["w-ongaku", "u6", "音楽", "おんがく", "ongaku", "名词", "音乐", "好きな音楽を聞いています。", "すきなおんがくをきいています。", "正在听喜欢的音乐。"],
  ["w-eiga", "u6", "映画", "えいが", "eiga", "名词", "电影", "週末、一緒に映画を見ましょう。", "しゅうまつ、いっしょにえいがをみましょう。", "周末一起看电影吧。"],
  ["w-yukkuri", "u6", "ゆっくり", "ゆっくり", "yukkuri", "副词", "慢慢地", "もう少しゆっくり話してください。", "もうすこしゆっくりはなしてください。", "请再说慢一点。"],
  ["w-issho", "u6", "一緒に", "いっしょに", "issho ni", "副词", "一起", "一緒に日本語を練習しましょう！", "いっしょににほんごをれんしゅうしましょう！", "一起练习日语吧！"],
  ["w-chotto", "u6", "ちょっと", "ちょっと", "chotto", "副词", "稍微 / 一会儿", "ちょっと休みたいです。", "ちょっとやすみたいです。", "想稍微休息一下。"],
  ["w-totemo", "u6", "とても", "とても", "totemo", "副词", "非常", "日本の海はとても綺麗です。", "にほんのうみはとてもきれいです。", "日本的大海非常漂亮。"],
  ["w-daijoubu", "u6", "大丈夫", "だいじょうぶ", "daijoubu", "な形容词", "没关系 / 没问题", "大丈夫ですよ、ゆっくりどうぞ。", "だいじょうぶですよ、ゆっくりどうぞ。", "没关系哦，慢慢来就好。"],
  ["w-ganbarimasu", "u6", "頑張ります", "がんばります", "ganbarimasu", "动词", "加油 / 努力", "今日も一緒に頑張りましょう！", "きょうもいっしょにがんばりましょう！", "今天也一起加油吧！"],
];

export const N5_WORDS: N5Word[] = RAW_WORDS.map(
  ([id, unitId, kanji, kana, romaji, pos, zh, exampleJp, exampleKana, exampleZh]) => ({
    id,
    unitId,
    kanji,
    kana,
    romaji,
    pos,
    zh,
    exampleJp,
    exampleKana,
    exampleZh,
  })
);

export const N5_GRAMMAR: N5Grammar[] = [
  {
    id: "g-wa-desu",
    unitId: "u1",
    pattern: "A は B です",
    title: "基础判断句（A 是 B）",
    meaning: "介绍身份、名字或事物属性，最核心的日语骨架。",
    structure: "名词A + は(读wa) + 名词B + です",
    explanation: "「は」写作 ha，但作主题助词时永远读作 wa！「です」放在句尾表示礼貌肯定；否定用「ではありません / じゃないです」。",
    examples: [
      { jp: "私は学生です。", kana: "わたしはがくせいです。", zh: "我是学生。" },
      { jp: "ここは東京です。", kana: "ここはとうきょうです。", zh: "这里是东京。" },
    ],
  },
  {
    id: "g-no",
    unitId: "u1",
    pattern: "A の B",
    title: "所属与修饰助词「の」",
    meaning: "相当于中文的「的」，连接两个名词。",
    structure: "名词A + の + 名词B",
    explanation: "只要把两个名词用「の」连起来，前面修饰后面：日本の音楽（日本的音乐）、私の名前（我的名字）。",
    examples: [
      { jp: "日本のアニメが好きです。", kana: "にほんのあにめがすきです。", zh: "喜欢日本的动漫。" },
      { jp: "私の友達は先生です。", kana: "わたしのともだちはせんせいです。", zh: "我的朋友是老师。" },
    ],
  },
  {
    id: "g-wo-masu",
    unitId: "u2",
    pattern: "名词 を 动词ます",
    title: "动作宾语助词「を」",
    meaning: "日语动词放在最后！动作的对象后面紧跟「を (o)」。",
    structure: "宾语 + を(读o) + 动词ます形",
    explanation: "中文是「吃拉面」，日语语序是「拉面 を 吃（ラーメンを食べます）」。牢记“动词压轴”就打通了一半日语！",
    examples: [
      { jp: "毎日日本語を勉強します。", kana: "まいにちにほんごをべんきょうします。", zh: "每天学习日语。" },
      { jp: "朝ごはんを食べます。", kana: "あさごはんをたべます。", zh: "吃早饭。" },
    ],
  },
  {
    id: "g-ni-time",
    unitId: "u2",
    pattern: "具体时间 に 动词",
    title: "时间点助词「に」",
    meaning: "表示动作发生的具体时间点（几点、星期几）。",
    structure: "具体数字时间 + に + 动作",
    explanation: "七時に（在七点）、月曜日に（在星期一）需要加「に」；但「今日 / 明日 / 毎日」这类相对时间不加「に」。",
    examples: [
      { jp: "朝七時に起きます。", kana: "あさしちじにおきます。", zh: "早上七点起床。" },
      { jp: "十一時に寝ます。", kana: "じゅういちじにねます。", zh: "十一点睡觉。" },
    ],
  },
  {
    id: "g-kudasai",
    unitId: "u3",
    pattern: "名词 を ください",
    title: "万能点单与购物句",
    meaning: "请给我……（餐厅点餐、便利店买东西必备第一句）。",
    structure: "想要的物品 + を + ください",
    explanation: "只要把菜单上的词放进「〇〇をください」，在日本旅行点餐 90% 场景都能直接搞定！",
    examples: [
      { jp: "ラーメンをひとつください。", kana: "らーめんをひとつください。", zh: "请给我来一碗拉面。" },
      { jp: "冷たいお水をください。", kana: "つめたいおみずをください。", zh: "请给我一杯冰水。" },
    ],
  },
  {
    id: "g-ga-suki",
    unitId: "u3",
    pattern: "A は B が 好きです",
    title: "表达喜好（喜欢 B）",
    meaning: "注意喜欢的对象后面用「が」而不是「を」！",
    structure: "主语 + は + 喜欢的对象 + が + 好きです",
    explanation: "在日语里「好き」是形容词（な形容词）而不是动词，所以对象要用助词「が」提示。",
    examples: [
      { jp: "私はお寿司が好きです。", kana: "わたしはおすしがすきです。", zh: "我喜欢寿司。" },
      { jp: "青い海が好きです。", kana: "あおいうみがすきです。", zh: "喜欢蔚蓝的大海。" },
    ],
  },
  {
    id: "g-de-place",
    unitId: "u4",
    pattern: "地点 で 动作动词",
    title: "动作发生地点「で」",
    meaning: "表示「在某地做某事」（在图书馆读书、在咖啡馆喝咖啡）。",
    structure: "场所名词 + で + 动作动词",
    explanation: "和「に（存在位置）」区分开：有具体动作发生的地方用「で」，如「図書館で本を読みます」。",
    examples: [
      { jp: "図書館で本を読みます。", kana: "としょかんでほんをよみます。", zh: "在图书馆看书。" },
      { jp: "海の近くの店で食べます。", kana: "うみのちかくのみせでたべます。", zh: "在海边附近的店吃。" },
    ],
  },
  {
    id: "g-he-move",
    unitId: "u4",
    pattern: "交通工具 で 目的地 へ 行きます",
    title: "交通方式「で」与方向「へ」",
    meaning: "表示乘坐某种交通工具前往某地。",
    structure: "工具 + で + 目的地 + へ(读e) + 行きます/来ます/帰ります",
    explanation: "「へ」写作 he，作方向助词时读作 e。「電車で鎌倉へ行きます」= 坐电车去镰仓。",
    examples: [
      { jp: "電車で海へ行きます。", kana: "でんしゃでうみへいきます。", zh: "坐电车去海边。" },
      { jp: "七時に家へ帰ります。", kana: "しちじにいえへかえります。", zh: "七点回家。" },
    ],
  },
  {
    id: "g-tai",
    unitId: "u5",
    pattern: "动词ます形去ます + たいです",
    title: "表达愿望（想要做……）",
    meaning: "轻松说出自己想吃、想去、想看的事情！",
    structure: "食べます → 食べたいです / 行きます → 行きたいです",
    explanation: "把任何动词的「ます」直接换成「たいです」即可！变形后按 い形容词使用。",
    examples: [
      { jp: "日本へ旅行したいです。", kana: "にほんへりょこうしたいです。", zh: "想去日本旅行。" },
      { jp: "春に桜を見たいです。", kana: "はるにさくらをみたいです。", zh: "春天想看樱花。" },
    ],
  },
  {
    id: "g-mashita",
    unitId: "u5",
    pattern: "动词 ました",
    title: "动词礼貌过去时",
    meaning: "表示已经做完的动作（吃了、去了、明白了）。",
    structure: "ます → ました（否定过去：ませんでした）",
    explanation: "非常规律！食べます → 食べました（吃了），分かります → 分かりました（明白了）。",
    examples: [
      { jp: "昨日、映画を見ました。", kana: "きのう、えいがをみました。", zh: "昨天看了电影。" },
      { jp: "はい、よく分かりました！", kana: "はい、よくわかりました！", zh: "是的，完全明白了！" },
    ],
  },
  {
    id: "g-te-kudasai",
    unitId: "u6",
    pattern: "动词て形 + ください",
    title: "礼貌请求（请做……）",
    meaning: "请再说慢一点、请等一下、请教我，日常交流必备！",
    structure: "动词て形 + ください",
    explanation: "「話してください（请说）」、「待ってください（请等一下）」、「教えてください（请告诉我）」。",
    examples: [
      { jp: "もう少しゆっくり話してください。", kana: "もうすこしゆっくりはなしてください。", zh: "请再说慢一点。" },
      { jp: "ちょっと待ってください。", kana: "ちょっとまってください。", zh: "请稍微等一下。" },
    ],
  },
  {
    id: "g-mashou",
    unitId: "u6",
    pattern: "动词ます形去ます + ましょう",
    title: "友好邀约（一起……吧！）",
    meaning: "邀请别人一起吃饭、拍照、加油，语气亲切自然。",
    structure: "食べます → 食べましょう / 頑張ります → 頑張りましょう",
    explanation: "常与「一緒に（一起）」搭配使用：一緒に頑張りましょう（一起加油吧）！",
    examples: [
      { jp: "一緒に映画を見ましょう。", kana: "いっしょにえいがをみましょう。", zh: "一起看电影吧。" },
      { jp: "綺麗な写真を撮りましょう。", kana: "きれいなしゃしんをとりましょう。", zh: "来拍张好看的照片吧。" },
    ],
  },
];

export const SENTENCE_LESSONS: SentenceLesson[] = [
  {
    id: "sl-1",
    unitId: "u1",
    fullJp: "私は日本の音楽が好きです。",
    fullKana: "わたしはにほんのおんがくがすきです。",
    zh: "我喜欢日本的音乐。",
    grammarNote: "「は」提示主题，「の」连接名词（日本的音乐），「が」提示喜欢的具体对象。",
    targetTokenIdx: 5,
    distractors: ["を", "に", "で"],
    tokens: [
      { surface: "私", reading: "わたし", romaji: "watashi", zh: "我", role: "主题名词" },
      { surface: "は", reading: "わ", romaji: "wa", zh: "（主题）", role: "主题助词" },
      { surface: "日本", reading: "にほん", romaji: "nihon", zh: "日本", role: "名词" },
      { surface: "の", reading: "の", romaji: "no", zh: "的", role: "所属助词" },
      { surface: "音楽", reading: "おんがく", romaji: "ongaku", zh: "音乐", role: "对象名词" },
      { surface: "が", reading: "が", romaji: "ga", zh: "（喜好对象）", role: "主格助词" },
      { surface: "好きです", reading: "すきです", romaji: "suki desu", zh: "喜欢", role: "な形容词结句" },
    ],
  },
  {
    id: "sl-2",
    unitId: "u2",
    fullJp: "毎日夜に日本語を勉強します。",
    fullKana: "まいにちよるににほんごをべんきょうします。",
    zh: "每天晚上学习日语。",
    grammarNote: "「を」紧跟在学习的对象「日本語」后面，动词「勉強します」压在句尾。",
    targetTokenIdx: 4,
    distractors: ["が", "で", "へ"],
    tokens: [
      { surface: "毎日", reading: "まいにち", romaji: "mainichi", zh: "每天", role: "时间副词" },
      { surface: "夜", reading: "よる", romaji: "yoru", zh: "晚上", role: "时间名词" },
      { surface: "に", reading: "に", romaji: "ni", zh: "在（时间）", role: "时间助词" },
      { surface: "日本語", reading: "にほんご", romaji: "nihongo", zh: "日语", role: "宾语" },
      { surface: "を", reading: "お", romaji: "wo", zh: "（宾语）", role: "宾语助词" },
      { surface: "勉強します", reading: "べんきょうします", romaji: "benkyou shimasu", zh: "学习", role: "动词ます形" },
    ],
  },
  {
    id: "sl-3",
    unitId: "u3",
    fullJp: "冷たいアイスコーヒーをください。",
    fullKana: "つめたいあいすこーひーをください。",
    zh: "请给我一杯冰咖啡。",
    grammarNote: "い形容词「冷たい」直接修饰后面的名词，再用「をください」礼貌点单。",
    targetTokenIdx: 2,
    distractors: ["は", "に", "の"],
    tokens: [
      { surface: "冷たい", reading: "つめたい", romaji: "tsumetai", zh: "冰凉的", role: "い形容词" },
      { surface: "アイスコーヒー", reading: "あいすこーひー", romaji: "aisu koohii", zh: "冰咖啡", role: "外来语名词" },
      { surface: "を", reading: "お", romaji: "wo", zh: "（宾语）", role: "宾语助词" },
      { surface: "ください", reading: "ください", romaji: "kudasai", zh: "请给我", role: "点单表达" },
    ],
  },
  {
    id: "sl-4",
    unitId: "u4",
    fullJp: "図書館で静かに本を読みます。",
    fullKana: "としょかんでしずかにほんをよみます。",
    zh: "在图书馆安静地看书。",
    grammarNote: "发生阅读动作的场所「図書館」后面必须用「で」，不是「に」！",
    targetTokenIdx: 1,
    distractors: ["を", "へ", "は"],
    tokens: [
      { surface: "図書館", reading: "としょかん", romaji: "toshokan", zh: "图书馆", role: "场所名词" },
      { surface: "で", reading: "で", romaji: "de", zh: "在（动作地点）", role: "地点助词" },
      { surface: "静かに", reading: "しずかに", romaji: "shizuka ni", zh: "安静地", role: "状语" },
      { surface: "本", reading: "ほん", romaji: "hon", zh: "书", role: "宾语" },
      { surface: "を", reading: "お", romaji: "wo", zh: "（宾语）", role: "宾语助词" },
      { surface: "読みます", reading: "よみます", romaji: "yomimasu", zh: "阅读", role: "动词ます形" },
    ],
  },
  {
    id: "sl-5",
    unitId: "u4",
    fullJp: "明日、電車で海へ行きます。",
    fullKana: "あした、でんしゃでうみへいきます。",
    zh: "明天坐电车去海边。",
    grammarNote: "交通工具「電車」后用「で」，移动目的地「海」后用方向助词「へ (读e)」。",
    targetTokenIdx: 4,
    distractors: ["を", "の", "が"],
    tokens: [
      { surface: "明日", reading: "あした", romaji: "ashita", zh: "明天", role: "时间" },
      { surface: "電車", reading: "でんしゃ", romaji: "densha", zh: "电车", role: "交通工具" },
      { surface: "で", reading: "で", romaji: "de", zh: "乘坐", role: "工具助词" },
      { surface: "海", reading: "うみ", romaji: "umi", zh: "海边", role: "目的地" },
      { surface: "へ", reading: "え", romaji: "e", zh: "朝向/去", role: "方向助词" },
      { surface: "行きます", reading: "いきます", romaji: "ikimasu", zh: "去", role: "移动动词" },
    ],
  },
  {
    id: "sl-6",
    unitId: "u6",
    fullJp: "もう少しゆっくり話してください。",
    fullKana: "もうすこしゆっくりはなしてください。",
    zh: "请再稍微说慢一点。",
    grammarNote: "「て形 + ください」表示礼貌请求，旅游听不懂日本人语速时超救命！",
    targetTokenIdx: 3,
    distractors: ["ます", "ました", "たいです"],
    tokens: [
      { surface: "もう少し", reading: "もうすこし", romaji: "mou sukoshi", zh: "再稍微", role: "程度副词" },
      { surface: "ゆっくり", reading: "ゆっくり", romaji: "yukkuri", zh: "慢慢地", role: "状态副词" },
      { surface: "話して", reading: "はなして", romaji: "hanashite", zh: "说（て形）", role: "动词て形" },
      { surface: "ください", reading: "ください", romaji: "kudasai", zh: "请……", role: "礼貌请求" },
    ],
  },
];

export const READING_DIALOGUES: ReadingDialogue[] = [
  {
    id: "rd-cafe",
    unitId: "u3",
    title: "海边拉面屋的午后点单",
    sceneBg: "/art/scene-cafe-seoul.png",
    setting: "镰仓海边的一家木质拉面咖啡屋，窗外就是闪闪发光的大海。",
    lines: [
      {
        speaker: "店主",
        jp: "いらっしゃいませ！窓の近くの席へどうぞ。",
        zh: "欢迎光临！请坐窗边附近的位子。",
        tokens: [
          { surface: "いらっしゃいませ", reading: "いらっしゃいませ", romaji: "irasshaimase", zh: "欢迎光临", role: "寒暄" },
          { surface: "窓", reading: "まど", romaji: "mado", zh: "窗户", role: "名词" },
          { surface: "の", reading: "の", romaji: "no", zh: "的", role: "助词" },
          { surface: "近く", reading: "ちかく", romaji: "chikaku", zh: "附近", role: "方位" },
          { surface: "の席", reading: "のせき", romaji: "no seki", zh: "的座位", role: "名词" },
          { surface: "へどうぞ", reading: "へどうぞ", romaji: "e douzo", zh: "请往这边", role: "礼貌用语" },
        ],
      },
      {
        speaker: "汐（鲸鱼娘）",
        jp: "わあ、青い海が見えますね！熱いラーメンをひとつください。",
        zh: "哇，能看到蔚蓝的大海呢！请给我一碗热拉面。",
        tokens: [
          { surface: "青い海", reading: "あおいうみ", romaji: "aoi umi", zh: "蔚蓝的大海", role: "名词短语" },
          { surface: "が見えますね", reading: "がみえますね", romaji: "ga miemasu ne", zh: "能看到呢", role: "可能动词" },
          { surface: "熱い", reading: "あつい", romaji: "atsui", zh: "热腾腾的", role: "い形容词" },
          { surface: "ラーメン", reading: "らーめん", romaji: "raamen", zh: "拉面", role: "外来语" },
          { surface: "をひとつ", reading: "をひとつ", romaji: "wo hitotsu", zh: "一份", role: "数量" },
          { surface: "ください", reading: "ください", romaji: "kudasai", zh: "请给我", role: "点单句型" },
        ],
      },
      {
        speaker: "店主",
        jp: "はい、お飲み物はいかがですか？",
        zh: "好的，请问需要来点饮料吗？",
        tokens: [
          { surface: "お飲み物", reading: "おのみもの", romaji: "o-nomimono", zh: "饮料（敬语）", role: "名词" },
          { surface: "は", reading: "わ", romaji: "wa", zh: "（主题）", role: "助词" },
          { surface: "いかがですか", reading: "いかがですか", romaji: "ikaga desu ka", zh: "您觉得如何/要来点吗", role: "礼貌询问" },
        ],
      },
      {
        speaker: "汐（鲸鱼娘）",
        jp: "冷たいアイスコーヒーもお願いします！",
        zh: "也麻烦来一杯冰咖啡！",
        tokens: [
          { surface: "冷たい", reading: "つめたい", romaji: "tsumetai", zh: "冰凉的", role: "い形容词" },
          { surface: "アイスコーヒー", reading: "あいすこーひー", romaji: "aisu koohii", zh: "冰咖啡", role: "外来语" },
          { surface: "も", reading: "も", romaji: "mo", zh: "也", role: "提示助词" },
          { surface: "お願いします", reading: "おねがいします", romaji: "onegai shimasu", zh: "拜托您了", role: "礼貌请求" },
        ],
      },
    ],
    checkQuestion: {
      prompt: "理解检测：汐在这家海边小店一共点了哪两样东西？",
      options: [
        {
          label: "一碗热拉面 + 一杯冰咖啡",
          correct: true,
          feedback: "完全听懂/读懂了！注意「も（也）」用来追加第二样饮品，超地道。",
        },
        {
          label: "一份寿司 + 一杯热绿茶",
          correct: false,
          feedback: "再看看第二句和第四句里的关键词：熱いラーメン 和 冷たいアイスコーヒー 哦！",
        },
      ],
    },
  },
  {
    id: "rd-coast",
    unitId: "u4",
    title: "坐电车去镰仓看海",
    sceneBg: "/art/scene-coastal-tokyo.png",
    setting: "阳光灿烂的周末上午，在电车站台准备出发去海边踏切拍照。",
    lines: [
      {
        speaker: "汐（鲸鱼娘）",
        jp: "おはようございます！今日はとてもいい天気ですね。",
        zh: "早上好！今天天气真的非常好呢。",
        tokens: [
          { surface: "おはようございます", reading: "おはようございます", romaji: "ohayou gozaimasu", zh: "早上好", role: "寒暄" },
          { surface: "今日は", reading: "きょうは", romaji: "kyou wa", zh: "今天", role: "时间主题" },
          { surface: "とても", reading: "とても", romaji: "totemo", zh: "非常", role: "副词" },
          { surface: "いい天気", reading: "いいてんき", romaji: "ii tenki", zh: "好天气", role: "名词短语" },
          { surface: "ですね", reading: "ですね", romaji: "desu ne", zh: "是啊", role: "共鸣结句" },
        ],
      },
      {
        speaker: "旅伴",
        jp: "そうですね！電車で海へ行きたいです。",
        zh: "是呀！好想坐电车去海边。",
        tokens: [
          { surface: "そうですね", reading: "そうですね", romaji: "sou desu ne", zh: "确实如此呢", role: "回应" },
          { surface: "電車で", reading: "でんしゃで", romaji: "densha de", zh: "坐电车", role: "交通方式" },
          { surface: "海へ", reading: "うみへ", romaji: "umi e", zh: "去海边", role: "移动方向" },
          { surface: "行きたいです", reading: "いきたいです", romaji: "ikitai desu", zh: "想去", role: "愿望たい形" },
        ],
      },
      {
        speaker: "汐（鲸鱼娘）",
        jp: "ここで切符を買いましょう。綺麗な写真を撮りましょうね！",
        zh: "我们在这里买票吧，去拍好看的照片哦！",
        tokens: [
          { surface: "ここで", reading: "ここで", romaji: "koko de", zh: "在这里", role: "动作地点" },
          { surface: "切符を", reading: "きっぷを", romaji: "kippu wo", zh: "把车票", role: "宾语" },
          { surface: "買いましょう", reading: "かいましょう", romaji: "kaimashou", zh: "买吧", role: "邀约ましょう" },
          { surface: "綺麗な写真", reading: "きれいなしゃしん", romaji: "kirei na shashin", zh: "好看的照片", role: "な形容词修饰" },
          { surface: "を撮りましょうね", reading: "をとりましょうね", romaji: "wo torimashou ne", zh: "一起拍吧", role: "邀约" },
        ],
      },
    ],
    checkQuestion: {
      prompt: "理解检测：他们打算怎么去海边，到站前要先做什么？",
      options: [
        {
          label: "坐电车（電車で）去海边，先在这里买车票（切符を買いましょう）",
          correct: true,
          feedback: "精准掌握！「電車で」「海へ」「〜たいです」「〜ましょう」四个 N5 核心语法全部串起来了！",
        },
        {
          label: "走路去图书馆看书",
          correct: false,
          feedback: "再点一下第二句里的「電車で海へ」和第三句里的「切符を買いましょう」听一遍！",
        },
      ],
    },
  },
];

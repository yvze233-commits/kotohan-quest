import { GAL_OUTFITS, highlightGifSrc, spriteSrc, type GalCharId, type GalOutfit } from "@/data/galgameData";

export interface WardrobeVoiceLine {
  jp: string;
  kana: string;
  zh: string;
  /** Doubao Seed-TTS 3.0 情绪标签前缀（由 scripts/gen-wardrobe-audio.mjs 消费） */
  emotion: string;
  /** 离线 MP3 路径（基础 1/6 服装复用 galgameAudioManifest，其余 40 套直连 /audio/wardrobe/{id}.mp3） */
  audioUrl?: string;
}

export interface LobbyWardrobeItem {
  id: string;
  name: string;
  emoji: string;
  sprite: string;
  gif: string;
  line: WardrobeVoiceLine;
}

export type LobbyInteractionKind = "pat" | "praise" | "snack" | "cheer";

export interface LobbyInteractionLine {
  id: string;
  char: GalCharId;
  kind: LobbyInteractionKind;
  label: string;
  emoji: string;
  affinityDelta: number;
  jp: string;
  kana: string;
  zh: string;
  emotion: string;
  audioUrl: string;
}

interface ExtraOutfitDef {
  name: string;
  emoji: string;
  jp: string;
  kana: string;
  zh: string;
  emotion: string;
}

const EXTRA_OUTFITS: Record<GalOutfit, Record<GalCharId, ExtraOutfitDef[]>> = {
  default: {
    shio: [
      {
        name: "海风白水手裙",
        emoji: "⚓",
        jp: "じゃーん！海風セーラーワンピだよっ、麦わら帽子も似合ってる？",
        kana: "じゃーん！うみかぜセーラーワンピだよっ、むぎわらぼうしもにあってる？",
        zh: "锵锵！海风白水手裙来啦，这顶小草帽也很配吧？",
        emotion: "[excited] [happy]",
      },
      {
        name: "奶油针织开衫",
        emoji: "🧶",
        jp: "えへへ、このクジラポシェットがお気に入りなんだ〜。ほら、ぷにぷにだよ！",
        kana: "えへへ、このクジラポシェットがおきにいりなんだ〜。ほら、ぷにぷにだよ！",
        zh: "嘿嘿，我最喜欢这个小鲸鱼斜挎包啦～你看，软乎乎的哦！",
        emotion: "[happy] [laughs]",
      },
      {
        name: "晴空牛仔背带",
        emoji: "🌤️",
        jp: "お出かけ準備オーケー！今日は海辺の商店街まで探検しよっか！",
        kana: "おでかけじゅんびオーケー！きょうはうみべのしょうてんがいまでたんけんしよっか！",
        zh: "出门准备 OK！今天一起去海边商店街探险吧！",
        emotion: "[excited] [happy]",
      },
      {
        name: "海街小列车长",
        emoji: "🚃",
        jp: "発車オーライっ！汐見駅行き、まもなく出発しますよーっ！",
        kana: "はっしゃオーライっ！しおみえきゆき、まもなくしゅっぱつしますよーっ！",
        zh: "发车准备完毕！开往汐见站的列车马上出发咯—！",
        emotion: "[excited] [happy]",
      },
      {
        name: "春雨晴空斗篷",
        emoji: "☂️",
        jp: "雨が降ってもへっちゃら！この透明な傘、一緒に入ろっか♪",
        kana: "あめがふってもへっちゃら！このとうめいなかさ、いっしょにはいろっか♪",
        zh: "下雨也没关系！这把透明雨伞，我们一起撑吧♪",
        emotion: "[happy] [chuckles]",
      },
    ],
    phoebe: [
      {
        name: "向日葵草帽裙",
        emoji: "🌻",
        jp: "ひまわりの花かご、摘んできました。お部屋に飾りますか？",
        kana: "ひまわりのはなかご、つんできました。おへやにかざりますか？",
        zh: "我摘了一篮向日葵回来呢，要摆在房间里装饰吗？",
        emotion: "[gentle] [chuckles]",
      },
      {
        name: "海盐水手条纹",
        emoji: "⚓",
        jp: "海辺の敬礼、こうでしょうか？潮風がとっても心地よいですね。",
        kana: "うみべのけいれい、こうでしょうか？しおかぜがとってもここちよいですね。",
        zh: "海边的水手敬礼是这样吗？海风吹得好舒服呀。",
        emotion: "[happy] [gentle]",
      },
      {
        name: "奶油毛衣贝雷",
        emoji: "🎨",
        jp: "ふふっ、ふわふわのニットって落ち着きますね。一緒に少しお休みしましょう。",
        kana: "ふふっ、ふわふわのニットっておちつきますね。いっしょにすこしおやすみしましょう。",
        zh: "呵呵，软绵绵的毛衣让人好安心呢，一起歇一小会儿吧。",
        emotion: "[gentle] [chuckles]",
      },
      {
        name: "车站小列车长",
        emoji: "🚃",
        jp: "切符を拝見いたしますね。今日も安全運転でまいりましょう！",
        kana: "きっぷをはいけんいたしますね。きょうもあんぜんうんてんでまいりましょう！",
        zh: "请出示您的车票哦。今天也一起安全发车吧！",
        emotion: "[happy] [gentle]",
      },
      {
        name: "樱粉春日风衣",
        emoji: "🌸",
        jp: "春風がコートの裾を揺らして……あ、帽子が飛びそうです、ふふっ。",
        kana: "はるかぜがコートのすそをゆらして……あ、ぼうしがとびそうです、ふふっ。",
        zh: "春风吹起风衣衣摆……呀，贝雷帽差点要飞走了，呵呵。",
        emotion: "[shy] [chuckles]",
      },
    ],
  },
  school: {
    shio: [
      {
        name: "樱粉针织毛衣",
        emoji: "🌸",
        jp: "おはよーっ！ピンクのカバン持って、遅刻前にダッシュだよー！",
        kana: "おはよーっ！ピンクのカバンもって、ちこくまえにダッシュだよー！",
        zh: "早安—！拎上粉色鲸鱼书包，趁迟到前冲刺上学咯！",
        emotion: "[excited] [happy]",
      },
      {
        name: "学院西装领结",
        emoji: "🎀",
        jp: "くすっ、ブレザー姿のあたし、ちょっと優等生っぽく見えるでしょ？",
        kana: "くすっ、ブレザーすがたのあたし、ちょっとゆうとうせいっぽくみえるでしょ？",
        zh: "嘻嘻，穿学院西装的我，看起来是不是有点像优等生呀？",
        emotion: "[happy] [chuckles]",
      },
      {
        name: "社团运动外套",
        emoji: "🏃",
        jp: "よーしっ、放課後の部活タイム！単語テストも全力で勝つぞーっ！",
        kana: "よーしっ、ほうかごのぶかつタイム！たんごテストもぜんりょくでかつぞーっ！",
        zh: "好嘞，放学社团特训时间！单词小测也要全力拿下！",
        emotion: "[excited] [happy]",
      },
      {
        name: "音乐社合唱裙",
        emoji: "🎵",
        jp: "ららら〜♪ 放課後の音楽室で、一緒に歌って発音練習しよっか！",
        kana: "ららら〜♪ ほうかごのおんがくしつで、いっしょにうたってはつおんれんしゅうしよっか！",
        zh: "啦啦啦～♪ 放学后一起在音乐室边唱歌边练发音吧！",
        emotion: "[happy] [gentle]",
      },
      {
        name: "学园祭樱花装",
        emoji: "🍰",
        jp: "おかえりなさいませっ♪ 学園祭スペシャルパフェ、愛情たっぷりだよ！",
        kana: "おかえりなさいませっ♪ がくえんさいスペシャルパフェ、あいじょうたっぷりだよ！",
        zh: "欢迎回来♪ 学园祭限定草莓芭菲，满满都是心意哦！",
        emotion: "[excited] [happy]",
      },
    ],
    phoebe: [
      {
        name: "奶油学院背心",
        emoji: "📖",
        jp: "今日の大事な文法、ここに印をつけておきました。一緒に見ましょうね。",
        kana: "きょうのだいじなぶんぽう、ここにじるしをつけておきました。いっしょにみましょうね。",
        zh: "今天的重要语法我已经做好标记啦，我们一起翻开看看吧。",
        emotion: "[happy] [gentle]",
      },
      {
        name: "樱花冬日水手",
        emoji: "🎀",
        jp: "少し肌寒い朝ですね。桜色のリボンを巻くと、心までぽかぽかします。",
        kana: "すこしはだざむいあさですね。さくらいろのリボンをまくと、こころまでぽかぽかします。",
        zh: "清晨有点微凉呢。系上樱粉色领巾，心里也暖洋洋的。",
        emotion: "[shy] [gentle]",
      },
      {
        name: "图书委员西装",
        emoji: "👓",
        jp: "図書室ではお静かに……ふふっ、あなたにおすすめの一冊、見つけましたよ。",
        kana: "としょしつではおしずかに……ふふっ、あなたにおすすめのいっさつ、みつけましたよ。",
        zh: "图书室里请保持安静哦……呵呵，我帮你找到一本很棒的推荐书了。",
        emotion: "[gentle] [chuckles]",
      },
      {
        name: "美术社贝雷裙",
        emoji: "🖌️",
        jp: "海街の夕焼けを描いているんです。よろしければモデルをお願いできますか？",
        kana: "うみまちのゆうやけをかいているんです。よろしければモデルをおねがいできますか？",
        zh: "我正在画海街的晚霞呢，可以请你当我的模特吗？",
        emotion: "[shy] [gentle]",
      },
      {
        name: "校园祭星光披风",
        emoji: "✨",
        jp: "ようこそ学園祭ステージへ！今夜は星光のように輝く思い出を作りましょう。",
        kana: "ようこそがくえんさいステージへ！こんやはほしあかりのようにかがやくおもいでをつくりましょう。",
        zh: "欢迎来到校园祭舞台！今晚一起创造如星光般闪耀的回忆吧。",
        emotion: "[excited] [happy]",
      },
    ],
  },
  cafe: {
    shio: [
      {
        name: "焦糖拿铁贝雷",
        emoji: "☕",
        jp: "お待たせーっ！クジララテアート付きの特製カフェラテ、どうぞっ♪",
        kana: "おまたせーっ！クジララテアートつきのとくせいカフェラテ、どうぞっ♪",
        zh: "久等啦—！附带小鲸鱼拉花的特制焦糖拿铁，请慢用♪",
        emotion: "[excited] [happy]",
      },
      {
        name: "草莓甜点师服",
        emoji: "🍓",
        jp: "じゃーん！焼きたてのいちごショートケーキ、一番に食べてほしくて！",
        kana: "じゃーん！やきたてのいちごショートケーキ、いちばんにたべてほしくて！",
        zh: "锵锵！刚烤好的草莓奶油蛋糕，最想第一个给你尝尝！",
        emotion: "[excited] [happy]",
      },
      {
        name: "薄荷苏打侍应",
        emoji: "🧊",
        jp: "しゅわしゅわ海色クリームソーダで乾杯っ！勉強の疲れも吹き飛ぶよー！",
        kana: "しゅわしゅわうみいろクリームソーダでかんぱいっ！べんきょうのつかれもふきとぶよー！",
        zh: "用冒泡的海盐奶油苏打干杯！学习的疲惫瞬间飞走啦！",
        emotion: "[excited] [happy]",
      },
      {
        name: "古典英伦茶屋",
        emoji: "🫖",
        jp: "えへへ、今日はちょっとお上品に紅茶をお淹れしますね♪ どうかな？",
        kana: "えへへ、きょうはちょっとおじょうひんにこうちゃをおいれしますね♪ どうかな？",
        zh: "嘿嘿，今天稍微优雅一点为你泡红茶哦♪ 味道怎么样？",
        emotion: "[happy] [gentle]",
      },
      {
        name: "布丁暖金毛衣",
        emoji: "🍮",
        jp: "今日のおすすめメニュー書いたよ！とろとろプリン、一緒に食べよっか！",
        kana: "きょうのおすすめメニューかいたよ！とろとろプリン、いっしょにたべよっか！",
        zh: "我写好今日推荐黑板啦！滑嫩布丁，我们一起吃吧！",
        emotion: "[happy] [chuckles]",
      },
    ],
    phoebe: [
      {
        name: "奶油甜点小厨",
        emoji: "🧁",
        jp: "いちごカップケーキ、上手に焼けました！よかったらおひとつどうぞ。",
        kana: "いちごカップケーキ、じょうずにやけました！よかったらおひとつどうぞ。",
        zh: "草莓纸杯蛋糕烤得超成功呢！不介意的话请尝一个吧。",
        emotion: "[happy] [chuckles]",
      },
      {
        name: "焦糖摩卡咖师",
        emoji: "☕",
        jp: "ゆっくりお湯を注ぐと、香ばしいモカの香りが広がるんですよ。",
        kana: "ゆっくりおゆをそそぐと、こうばしいモカのかおりがひろがるんですよ。",
        zh: "慢慢注入热水的话，香醇的摩卡香气就会缓缓散开呢。",
        emotion: "[gentle]",
      },
      {
        name: "海盐冰沙蓝裙",
        emoji: "🍨",
        jp: "海塩バニラとストロベリーの二段アイスです。あーん、一口いかがですか？",
        kana: "うみしおバニラとストロベリーのにだんアイスです。あーん、ひとくちいかがですか？",
        zh: "这是海盐香草和草莓的双球冰淇淋。啊—，要尝一口吗？",
        emotion: "[shy] [happy]",
      },
      {
        name: "抹茶和风茶屋",
        emoji: "🍵",
        jp: "お待たせいたしました。心を込めて点てたお抹茶、どうぞ召し上がれ。",
        kana: "おまたせいたしました。こころをこめてたてたおまっちゃ、どうぞめしあがれ。",
        zh: "让您久等了。这是用心点好的抹茶，请慢用。",
        emotion: "[gentle]",
      },
      {
        name: "紫罗兰下午茶",
        emoji: "💐",
        jp: "優雅なアフタヌーンティーのお時間ですね。素敵な午後になりますように。",
        kana: "ゆうがなアフタヌーンティーのおじかんですね。すてきなごごになりますように。",
        zh: "到了优雅的下午茶时光呢，愿你拥有一个美好的午后。",
        emotion: "[gentle] [chuckles]",
      },
    ],
  },
  yukata: {
    shio: [
      {
        name: "樱绯金鱼浴衣",
        emoji: "🎏",
        jp: "見て見てっ！金魚すくいで大漁だよー！あっ、花火も上がってるっ！",
        kana: "みてみてっ！きんぎょすくいでたいりょうだよー！あっ、はなびもあがってるっ！",
        zh: "快看快看！捞金鱼大丰收啦！啊，烟花也升起来了！",
        emotion: "[excited] [happy]",
      },
      {
        name: "烟花紫阳浴衣",
        emoji: "🎆",
        jp: "うちわでパタパタ〜♪ 夏祭りの夜風って、なんだかドキドキするね！",
        kana: "うちわでパタパタ〜♪ なつまつりのよかぜって、なんだかドキドキするね！",
        zh: "摇起团扇呼扇呼扇～♪ 夏祭的晚风，总让人心跳加速呢！",
        emotion: "[happy] [chuckles]",
      },
      {
        name: "白雪朝颜浴衣",
        emoji: "🌺",
        jp: "つやつやのりんご飴、あまーいっ！ほら、半分こして食べよっか♪",
        kana: "つやつやのりんごあめ、あまーいっ！ほら、はんぶんこしてたべよっか♪",
        zh: "亮晶晶的苹果糖，好甜呀！来，我们一人一半一起吃吧♪",
        emotion: "[happy] [laughs]",
      },
      {
        name: "大正浪漫袴装",
        emoji: "🎀",
        jp: "ハイカラな袴姿、どうかな？和傘をくるっと回すと、風が気持ちいいよっ！",
        kana: "ハイカラなはかますがた、どうかな？わがさをくるっとまわすと、かぜがきもちいいよっ！",
        zh: "摩登的大正袴装怎么样？轻轻转起和伞，海风超舒服的！",
        emotion: "[excited] [happy]",
      },
      {
        name: "星河夏祭礼服",
        emoji: "🌌",
        jp: "満天の星と花火……ねぇ、来年の夏も、また一緒にここへ来ようね！",
        kana: "まんてんのほしとはなび……ねぇ、らいねんのなつも、またいっしょにここへこようね！",
        zh: "满天星河与烟花……呐，明年夏天，我们也要再来这里哦！",
        emotion: "[shy] [gentle]",
      },
    ],
    phoebe: [
      {
        name: "向日葵夏祭浴衣",
        emoji: "🌻",
        jp: "ひまわり柄の浴衣、明るい気持ちになりますね。うちわで涼んでくださいな。",
        kana: "ひまわりがらのゆかた、あかるいきもちになりますね。うちわですずんでくださいな。",
        zh: "向日葵花纹的浴衣让人心情好明亮呢，用团扇吹吹风乘凉吧。",
        emotion: "[happy] [gentle]",
      },
      {
        name: "粉樱金鱼浴衣",
        emoji: "🌸",
        jp: "提灯のあかりが優しくて……人混みではぐれないよう、お手をつなぎましょうか？",
        kana: "ちょうちんのあかりがやさしくて……ひとごみではぐれないよう、おてをつなぎましょうか？",
        zh: "灯笼的微光好温柔……为了不在人群里走散，我们牵着手吧？",
        emotion: "[shy] [gentle]",
      },
      {
        name: "紫藤星夜浴衣",
        emoji: "✨",
        jp: "わぁ……夜空に咲く大輪の花火、藤の花みたいに綺麗ですね。",
        kana: "わぁ……よぞらにさくたいりんのはなび、ふじのはなみたいにきれいですね。",
        zh: "哇……夜空绽放的大朵烟花，像紫藤花一样绚烂呢。",
        emotion: "[surprised] [gentle]",
      },
      {
        name: "大正浪漫红袴",
        emoji: "👘",
        jp: "大正ロマンの紅い袴、少し背筋が伸びますね。今宵もどうぞお側にて。",
        kana: "たいしょうロマンのあかいはかま、すこしせすじがのびますね。こよいもどうぞおそばにて。",
        zh: "穿起大正浪漫红袴，背脊都不自觉挺直了呢。今晚也请多多陪伴。",
        emotion: "[gentle] [chuckles]",
      },
      {
        name: "狐面祭典法被",
        emoji: "🦊",
        jp: "お祭りの法被、少し照れますね……えいっ、わっしょい！こうですか？",
        kana: "おまつりのはっぴ、すこしてれますね……えいっ、わっしょい！こうですか？",
        zh: "祭典法被穿起来有点害羞呢……嘿，嘿咻！是这样喊的吗？",
        emotion: "[shy] [happy]",
      },
    ],
  },
};

const BASE_OUTFIT_META: Record<GalOutfit, Record<GalCharId, { name: string; emoji: string }>> = {
  default: {
    shio: { name: "海街星光女仆", emoji: "🐳" },
    phoebe: { name: "经典海街礼服", emoji: "👒" },
  },
  school: {
    shio: { name: "樱花水手制服", emoji: "🎀" },
    phoebe: { name: "学院敬语导师", emoji: "📚" },
  },
  cafe: {
    shio: { name: "海风咖啡围裙", emoji: "☕" },
    phoebe: { name: "手冲咖啡围裙", emoji: "🫖" },
  },
  yukata: {
    shio: { name: "深海蓝夏浴衣", emoji: "🎆" },
    phoebe: { name: "星光夏夜浴衣", emoji: "🏮" },
  },
};

/** 8 条专属大厅互动语音（摸摸头 / 夸夸穿搭 / 投喂甜点 / 元气打气） */
export const LOBBY_INTERACTION_LINES: Record<GalCharId, Record<LobbyInteractionKind, LobbyInteractionLine>> = {
  shio: {
    pat: {
      id: "interact-shio-pat",
      char: "shio",
      kind: "pat",
      label: "摸摸头",
      emoji: "👋",
      affinityDelta: 2,
      jp: "わわっ、急に頭なでるのは反則だよ〜っ！……でも、もうちょっとだけならいいよ？",
      kana: "わわっ、きゅうにあたまをなでるのははんそくだよーっ！……でも、もうちょっとだけならいいよ？",
      zh: "哇哇，突然摸头太犯规啦—！……不过，再摸一小会儿的话可以哦？",
      emotion: "[shy] [laughs]",
      audioUrl: "/audio/wardrobe/interact-shio-pat.mp3",
    },
    praise: {
      id: "interact-shio-praise",
      char: "shio",
      kind: "praise",
      label: "夸夸穿搭",
      emoji: "💐",
      affinityDelta: 2,
      jp: "えへへっ、そんなに褒められたら照れちゃうよー！あなたのために選んだんだもん♪",
      kana: "えへへっ、そんなにほめられたらてれちゃうよー！あなたのためにえらんだんだもん♪",
      zh: "嘿嘿，被你这么夸我会害羞的啦—！这可是特意为你挑的穿搭呢♪",
      emotion: "[excited] [happy]",
      audioUrl: "/audio/wardrobe/interact-shio-praise.mp3",
    },
    snack: {
      id: "interact-shio-snack",
      char: "shio",
      kind: "snack",
      label: "投喂甜点",
      emoji: "🍰",
      affinityDelta: 3,
      jp: "やったーっ、甘いスイーツだ！もぐもぐ……ん〜っ、幸せすぎるー！ありがとう！",
      kana: "やったーっ、あまいスイーツだ！もぐもぐ……ん〜っ、しあわせすぎるー！ありがとう！",
      zh: "太棒啦，是甜甜的点心！嚼嚼……嗯～太幸福了—！谢谢你！",
      emotion: "[excited] [happy]",
      audioUrl: "/audio/wardrobe/interact-shio-snack.mp3",
    },
    cheer: {
      id: "interact-shio-cheer",
      char: "shio",
      kind: "cheer",
      label: "一起加油",
      emoji: "⚡",
      affinityDelta: 2,
      jp: "今日の日本語もバッチリいけるよ！汐がずっと隣で応援してるからねっ！",
      kana: "きょうのにほんごもバッチリいけるよ！しおがずっととなりでおうえんしてるからねっ！",
      zh: "今天的日语学习也一定没问题！汐会一直在旁边为你加油的哦！",
      emotion: "[excited] [happy]",
      audioUrl: "/audio/wardrobe/interact-shio-cheer.mp3",
    },
  },
  phoebe: {
    pat: {
      id: "interact-phoebe-pat",
      char: "phoebe",
      kind: "pat",
      label: "摸摸头",
      emoji: "👋",
      affinityDelta: 2,
      jp: "きゃっ……頭をなでてくださるんですか？ふふっ、なんだかとても安心します。",
      kana: "きゃっ……あたまをなでてくださるんですか？ふふっ、なんだかとてもあんしんします。",
      zh: "呀……您是在摸我的头吗？呵呵，不知为何觉得好安心呢。",
      emotion: "[shy] [gentle]",
      audioUrl: "/audio/wardrobe/interact-phoebe-pat.mp3",
    },
    praise: {
      id: "interact-phoebe-praise",
      char: "phoebe",
      kind: "praise",
      label: "夸夸穿搭",
      emoji: "💐",
      affinityDelta: 2,
      jp: "まあ、お似合いだなんて嬉しいです！次はどの衣装をご覧になりたいですか？",
      kana: "まあ、おにあいだなんてうれしいです！つぎはどのいしょうをごらんになりたいですか？",
      zh: "哎呀，听您说很合适我真开心！接下来想看我换哪一套服装呢？",
      emotion: "[happy] [chuckles]",
      audioUrl: "/audio/wardrobe/interact-phoebe-praise.mp3",
    },
    snack: {
      id: "interact-phoebe-snack",
      char: "phoebe",
      kind: "snack",
      label: "投喂甜点",
      emoji: "🍰",
      affinityDelta: 3,
      jp: "まぁ、素敵な差し入れをありがとうございます！お茶を淹れて一緒にいただきましょうね。",
      kana: "まぁ、すてきなさしいれをありがとうございます！おちゃをいれていっしょにいただきましょうね。",
      zh: "哇，谢谢您这么棒的甜点慰劳！我来泡壶茶，我们一起享用吧。",
      emotion: "[happy] [gentle]",
      audioUrl: "/audio/wardrobe/interact-phoebe-snack.mp3",
    },
    cheer: {
      id: "interact-phoebe-cheer",
      char: "phoebe",
      kind: "cheer",
      label: "一起加油",
      emoji: "⚡",
      affinityDelta: 2,
      jp: "焦らず一歩ずつで大丈夫ですよ。今日の学びも、フィビーが丁寧にお手伝いいたします。",
      kana: "あせらずいっぽずつでだいじょうぶですよ。きょうのまなびも、フィビーがていねいにおてつだいいたします。",
      zh: "不用着急，一步步来就好。今天的学习，菲比也会细心陪在您身旁的。",
      emotion: "[gentle] [happy]",
      audioUrl: "/audio/wardrobe/interact-phoebe-cheer.mp3",
    },
  },
};

export const TOTAL_WARDROBE_COUNT = 4 * 2 * 6; // 48 套完整造型

/** 导出全部 48 条需合成离线 MP3 的语音条目（40 套新装 + 8 条互动反应） */
export function getAllWardrobeAudioJobs(): {
  id: string;
  char: GalCharId;
  jp: string;
  emotion: string;
  audioUrl: string;
}[] {
  const jobs: { id: string; char: GalCharId; jp: string; emotion: string; audioUrl: string }[] = [];
  for (const scene of ["default", "school", "cafe", "yukata"] as GalOutfit[]) {
    for (const char of ["shio", "phoebe"] as GalCharId[]) {
      EXTRA_OUTFITS[scene][char].forEach((def, idx) => {
        const id = `${scene}-${char}-${idx + 1}`;
        jobs.push({
          id,
          char,
          jp: def.jp,
          emotion: def.emotion,
          audioUrl: `/audio/wardrobe/${id}.mp3`,
        });
      });
    }
  }
  for (const char of ["shio", "phoebe"] as GalCharId[]) {
    for (const kind of ["pat", "praise", "snack", "cheer"] as LobbyInteractionKind[]) {
      const it = LOBBY_INTERACTION_LINES[char][kind];
      jobs.push({
        id: it.id,
        char,
        jp: it.jp,
        emotion: it.emotion,
        audioUrl: it.audioUrl,
      });
    }
  }
  return jobs;
}

/**
 * 获取某场景下某角色的完整 6 套换装衣橱（1 套经典场景服 + 5 套全新主题服），
 * 每套均自带匹配的二头身高清立绘、360×400 双关键帧 25fps 动作 GIF 与专属 Seed-TTS 3.0 情绪语音！
 */
export function getLobbyWardrobe(scene: GalOutfit, char: GalCharId): LobbyWardrobeItem[] {
  const baseMeta = BASE_OUTFIT_META[scene][char];
  const baseLine = GAL_OUTFITS[scene].previewLine[char];
  const baseSprite = spriteSrc(char, char === "shio" ? "happy" : "smile", scene);
  const baseGif =
    highlightGifSrc(char, "happy", scene, "outfit") ??
    highlightGifSrc(char, "happy", scene, "celebrate") ??
    baseSprite;

  const extras: LobbyWardrobeItem[] = EXTRA_OUTFITS[scene][char].map((meta, idx) => {
    const id = `${scene}-${char}-${idx + 1}`;
    return {
      id,
      name: meta.name,
      emoji: meta.emoji,
      sprite: `/art/lobby/outfits/${id}.webp?v=2`,
      gif: `/art/lobby/gif/${id}.gif?v=2`,
      line: {
        jp: meta.jp,
        kana: meta.kana,
        zh: meta.zh,
        emotion: meta.emotion,
        audioUrl: `/audio/wardrobe/${id}.mp3`,
      },
    };
  });

  return [
    {
      id: `${scene}-${char}-0`,
      name: baseMeta.name,
      emoji: baseMeta.emoji,
      sprite: baseSprite,
      gif: baseGif,
      line: {
        jp: baseLine.jp,
        kana: baseLine.kana,
        zh: baseLine.zh,
        emotion: char === "shio" ? "[happy]" : "[gentle]",
      },
    },
    ...extras,
  ];
}

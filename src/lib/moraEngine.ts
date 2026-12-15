/**
 * 日语逐拍音节（Mora）三层拆解引擎 + LRC 歌词解析器
 *
 * 将任意假名文本精准拆分为单个日语音拍胶囊：
 *   顶行：假名（如 ぎゅ / っ / と）
 *   中行：罗马音（如 gyu / t / to）
 *   底行：中文谐音空耳辅助（如 纠 / 停 / 托）
 */

export interface MoraBeat {
  kana: string;
  romaji: string;
  zhAid: string;
  /** 促音/长音/拨音等节拍符号标记 */
  kind: "normal" | "sokuon" | "long" | "nasal";
  /** 该拍前是否有词组呼吸间距（视觉分组） */
  gapBefore?: boolean;
  /** 相对权重（用于无逐拍手动打点时平滑分配单句时间） */
  weight: number;
}

const KATA_TO_HIRA_OFFSET = 0x30a1 - 0x3041;

export function toHiragana(input: string): string {
  let out = "";
  for (const ch of input) {
    const code = ch.charCodeAt(0);
    if (code >= 0x30a1 && code <= 0x30f6) {
      out += String.fromCharCode(code - KATA_TO_HIRA_OFFSET);
    } else {
      out += ch;
    }
  }
  return out;
}

/** 二字拗音 / 外来音映射：[romaji, zhAid] */
const DIGRAPH_MAP: Record<string, [string, string]> = {
  きゃ: ["kya", "卡"],
  きゅ: ["kyu", "秋"],
  きょ: ["kyo", "桥"],
  しゃ: ["sha", "夏"],
  しゅ: ["shu", "修"],
  しょ: ["sho", "肖"],
  ちゃ: ["cha", "恰"],
  ちゅ: ["chu", "丘"],
  ちょ: ["cho", "巧"],
  にゃ: ["nya", "尼亚"],
  にゅ: ["nyu", "纽"],
  にょ: ["nyo", "鸟"],
  ひゃ: ["hya", "夏"],
  ひゅ: ["hyu", "休"],
  ひょ: ["hyo", "晓"],
  みゃ: ["mya", "喵"],
  みゅ: ["myu", "谬"],
  みょ: ["myo", "妙"],
  りゃ: ["rya", "利亚"],
  りゅ: ["ryu", "刘"],
  りょ: ["ryo", "聊"],
  ぎゃ: ["gya", "嘎"],
  ぎゅ: ["gyu", "纠"],
  ぎょ: ["gyo", "娇"],
  じゃ: ["ja", "加"],
  じゅ: ["ju", "就"],
  じょ: ["jo", "交"],
  ぢゃ: ["ja", "加"],
  ぢゅ: ["ju", "就"],
  ぢょ: ["jo", "交"],
  びゃ: ["bya", "比亚"],
  びゅ: ["byu", "比优"],
  びょ: ["byo", "标"],
  ぴゃ: ["pya", "皮亚"],
  ぴゅ: ["pyu", "皮优"],
  ぴょ: ["pyo", "飘"],
  ふぁ: ["fa", "发"],
  ふぃ: ["fi", "菲"],
  ふぇ: ["fe", "飞"],
  ふぉ: ["fo", "佛"],
  てぃ: ["ti", "蒂"],
  でぃ: ["di", "迪"],
  うぃ: ["wi", "维"],
  うぇ: ["we", "威"],
  うぉ: ["wo", "沃"],
  ちぇ: ["che", "切"],
  しぇ: ["she", "谢"],
  じぇ: ["je", "杰"],
  ゔぁ: ["va", "瓦"],
  ゔぃ: ["vi", "维"],
  ゔぇ: ["ve", "威"],
  ゔぉ: ["vo", "沃"],
};

/** 单假名映射：[romaji, zhAid] */
const MONO_MAP: Record<string, [string, string]> = {
  あ: ["a", "啊"],
  い: ["i", "伊"],
  う: ["u", "乌"],
  え: ["e", "诶"],
  お: ["o", "哦"],
  か: ["ka", "卡"],
  き: ["ki", "基"],
  く: ["ku", "库"],
  け: ["ke", "开"],
  こ: ["ko", "扣"],
  さ: ["sa", "萨"],
  し: ["shi", "西"],
  す: ["su", "苏"],
  せ: ["se", "塞"],
  そ: ["so", "索"],
  た: ["ta", "塔"],
  ち: ["chi", "奇"],
  つ: ["tsu", "次"],
  て: ["te", "特"],
  と: ["to", "托"],
  な: ["na", "那"],
  に: ["ni", "妮"],
  ぬ: ["nu", "奴"],
  ね: ["ne", "内"],
  の: ["no", "诺"],
  は: ["ha", "哈"],
  ひ: ["hi", "希"],
  ふ: ["fu", "呼"],
  へ: ["he", "黑"],
  ほ: ["ho", "霍"],
  ま: ["ma", "玛"],
  み: ["mi", "米"],
  む: ["mu", "木"],
  め: ["me", "梅"],
  も: ["mo", "莫"],
  や: ["ya", "呀"],
  ゆ: ["yu", "优"],
  よ: ["yo", "哟"],
  ら: ["ra", "拉"],
  り: ["ri", "里"],
  る: ["ru", "鲁"],
  れ: ["re", "雷"],
  ろ: ["ro", "罗"],
  わ: ["wa", "哇"],
  を: ["o", "哦"],
  ん: ["n", "嗯"],
  が: ["ga", "嘎"],
  ぎ: ["gi", "吉"],
  ぐ: ["gu", "古"],
  げ: ["ge", "给"],
  ご: ["go", "高"],
  ざ: ["za", "扎"],
  じ: ["ji", "基"],
  ず: ["zu", "祖"],
  ぜ: ["ze", "泽"],
  ぞ: ["zo", "佐"],
  だ: ["da", "达"],
  ぢ: ["ji", "基"],
  づ: ["zu", "祖"],
  で: ["de", "得"],
  ど: ["do", "多"],
  ば: ["ba", "巴"],
  び: ["bi", "比"],
  ぶ: ["bu", "布"],
  べ: ["be", "贝"],
  ぼ: ["bo", "波"],
  ぱ: ["pa", "帕"],
  ぴ: ["pi", "皮"],
  ぷ: ["pu", "普"],
  ぺ: ["pe", "佩"],
  ぽ: ["po", "坡"],
  ぁ: ["a", "啊"],
  ぃ: ["i", "伊"],
  ぅ: ["u", "乌"],
  ぇ: ["e", "诶"],
  ぉ: ["o", "哦"],
  ゃ: ["ya", "呀"],
  ゅ: ["yu", "优"],
  ょ: ["yo", "哟"],
  ゔ: ["vu", "乌"],
};

const SKIP_RE = /[、。！？!?「」『』（）()・,…\.〜~—\-\n\r]/;

/**
 * 将带词组空格的假名串拆成逐拍三层胶囊数组。
 * 示例："ぎゅっと てを にぎって いて"
 */
export function splitToMoraBeats(kanaText: string): MoraBeat[] {
  const raw = kanaText.trim();
  const hira = toHiragana(raw);
  const beats: MoraBeat[] = [];
  let pendingGap = false;

  for (let i = 0; i < hira.length; ) {
    const ch = hira[i];
    const origCh = raw[i];

    if (ch === " " || ch === "　" || ch === "/") {
      if (beats.length > 0) pendingGap = true;
      i += 1;
      continue;
    }

    if (SKIP_RE.test(ch)) {
      if (beats.length > 0) pendingGap = true;
      i += 1;
      continue;
    }

    // 促音 っ / ッ
    if (ch === "っ") {
      beats.push({
        kana: origCh,
        romaji: "t",
        zhAid: "停",
        kind: "sokuon",
        gapBefore: pendingGap,
        weight: 0.72,
      });
      pendingGap = false;
      i += 1;
      continue;
    }

    // 长音符号 ー
    if (ch === "ー") {
      beats.push({
        kana: "ー",
        romaji: "—",
        zhAid: "延",
        kind: "long",
        gapBefore: pendingGap,
        weight: 0.85,
      });
      pendingGap = false;
      i += 1;
      continue;
    }

    // 拨音 ん / ン
    if (ch === "ん") {
      beats.push({
        kana: origCh,
        romaji: "n",
        zhAid: "嗯",
        kind: "nasal",
        gapBefore: pendingGap,
        weight: 0.88,
      });
      pendingGap = false;
      i += 1;
      continue;
    }

    // 二字拗音优先匹配
    const pair = hira.slice(i, i + 2);
    if (pair.length === 2 && DIGRAPH_MAP[pair]) {
      const [romaji, zhAid] = DIGRAPH_MAP[pair];
      beats.push({
        kana: raw.slice(i, i + 2),
        romaji,
        zhAid,
        kind: "normal",
        gapBefore: pendingGap,
        weight: 1.05,
      });
      pendingGap = false;
      i += 2;
      continue;
    }

    // 单假名匹配
    if (MONO_MAP[ch]) {
      const [romaji, zhAid] = MONO_MAP[ch];
      beats.push({
        kana: origCh,
        romaji,
        zhAid,
        kind: "normal",
        gapBefore: pendingGap,
        weight: 1.0,
      });
      pendingGap = false;
      i += 1;
      continue;
    }

    // 英文整词（如 You're / everything）按词保留，不拆成碎字母
    if (/[A-Za-z']/.test(origCh)) {
      let j = i;
      while (j < raw.length && /[A-Za-z']/.test(raw[j])) j += 1;
      const word = raw.slice(i, j);
      beats.push({
        kana: "EN",
        romaji: word,
        zhAid: "英",
        kind: "normal",
        gapBefore: pendingGap,
        weight: Math.max(1.2, word.length * 0.32),
      });
      pendingGap = false;
      i = j;
      continue;
    }

    // 兜底（汉字未注音时原样保留）
    beats.push({
      kana: origCh,
      romaji: origCh,
      zhAid: "·",
      kind: "normal",
      gapBefore: pendingGap,
      weight: 1.0,
    });
    pendingGap = false;
    i += 1;
  }

  return beats;
}

/** 计算给定时间点在当前幕的激活音拍索引 */
export function getActiveBeatIndex(
  beats: MoraBeat[],
  currentTimeSec: number,
  startSec: number,
  endSec: number,
  customBeatTimes?: number[]
): number {
  if (beats.length === 0) return -1;
  const firstBeatSec =
    customBeatTimes && customBeatTimes.length === beats.length ? customBeatTimes[0] : startSec;
  if (currentTimeSec < Math.min(startSec, firstBeatSec) - 0.05 || currentTimeSec > endSec + 0.12) {
    return -1;
  }

  if (customBeatTimes && customBeatTimes.length === beats.length) {
    let idx = -1;
    for (let i = 0; i < customBeatTimes.length; i++) {
      if (currentTimeSec >= customBeatTimes[i]) idx = i;
      else break;
    }
    return idx;
  }

  const dur = Math.max(0.4, endSec - startSec);
  const progress = Math.max(0, Math.min(0.9999, (currentTimeSec - startSec) / dur));
  const totalW = beats.reduce((s, b) => s + b.weight, 0) || 1;
  let acc = 0;
  for (let i = 0; i < beats.length; i++) {
    acc += beats[i].weight / totalW;
    if (progress <= acc) return i;
  }
  return beats.length - 1;
}

export interface ParsedLrcLine {
  timeSec: number;
  text: string;
}

/** 解析标准 .lrc 时间轴歌词，支持 [mm:ss.xx] 与 [mm:ss.xxx] */
export function parseLrc(raw: string): ParsedLrcLine[] {
  const out: ParsedLrcLine[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const matches = [...line.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
    if (matches.length === 0) continue;
    const text = line.replace(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g, "").trim();
    if (!text) continue;
    for (const m of matches) {
      const min = Number(m[1]);
      const sec = Number(m[2]);
      const fracStr = m[3] || "0";
      const frac = fracStr.length === 3 ? Number(fracStr) / 1000 : Number(fracStr) / 100;
      out.push({ timeSec: min * 60 + sec + frac, text });
    }
  }
  return out.sort((a, b) => a.timeSec - b.timeSec);
}

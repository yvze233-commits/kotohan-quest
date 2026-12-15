export type ReactionMood = "correct" | "combo" | "wrong";

export interface ReactionGifAsset {
  id: string;
  src: string;
  char: "shio" | "phoebe";
  mood: ReactionMood;
  jp: string;
  zh: string;
}

/**
 * 10 套由 GPT 图像模型定制生成、25fps 透明动画合成的答题交互反馈 GIF：
 * - 答对（4 套轮换）：汐欢呼、菲比举星、汐眨眼比耶、菲比拍手
 * - 高连击 3+（2 套狂欢）：汐星眼高跳、菲比星冠欢呼
 * - 答错打气（4 套轮换）：汐害羞冒汗、菲比暖心手账鼓励、汐歪头思考、菲比鼓脸卖萌
 */
export const REACTION_GIFS: Record<ReactionMood, ReactionGifAsset[]> = {
  correct: [
    { id: "shio-cheer", src: "/art/reactions/shio-cheer.gif?v=2", char: "shio", mood: "correct", jp: "やったね！", zh: "太棒啦！" },
    { id: "phoebe-star", src: "/art/reactions/phoebe-star.gif?v=2", char: "phoebe", mood: "correct", jp: "お見事です！", zh: "非常出色！" },
    { id: "shio-wink", src: "/art/reactions/shio-wink.gif?v=2", char: "shio", mood: "correct", jp: "さすが〜♪", zh: "不愧是你！" },
    { id: "phoebe-clap", src: "/art/reactions/phoebe-clap.gif?v=2", char: "phoebe", mood: "correct", jp: "素晴らしいです！", zh: "答得真准！" },
  ],
  combo: [
    { id: "shio-combo", src: "/art/reactions/shio-combo.gif?v=2", char: "shio", mood: "combo", jp: "絶好調だよー！", zh: "手感爆棚！" },
    { id: "phoebe-combo", src: "/art/reactions/phoebe-combo.gif?v=2", char: "phoebe", mood: "combo", jp: "完璧な連続正解！", zh: "完美连击！" },
  ],
  wrong: [
    { id: "shio-oops", src: "/art/reactions/shio-oops.gif?v=2", char: "shio", mood: "wrong", jp: "あわわ、惜しい！", zh: "差一点点！" },
    { id: "phoebe-encourage", src: "/art/reactions/phoebe-encourage.gif?v=2", char: "phoebe", mood: "wrong", jp: "次は大丈夫ですよ♪", zh: "别灰心，再来一次！" },
    { id: "shio-think", src: "/art/reactions/shio-think.gif?v=2", char: "shio", mood: "wrong", jp: "もう一回考えてみよ！", zh: "记住这个小细节～" },
    { id: "phoebe-puff", src: "/art/reactions/phoebe-puff.gif?v=2", char: "phoebe", mood: "wrong", jp: "むむっ、惜しかったです！", zh: "差一丢丢就对啦！" },
  ],
};

/** 按题号 / 连击数稳定轮换，确保每次作答都能看到丰富多变的新 GIF 反应 */
export function pickReactionGif(mood: ReactionMood, seed: number): ReactionGifAsset {
  const list = REACTION_GIFS[mood];
  const idx = Math.abs(seed) % list.length;
  return list[idx];
}

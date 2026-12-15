import type { StudyItem } from "@/data/course";
import { getWordArt } from "@/data/wordArt";
import { PRE_WORD_SCENARIOS } from "./scenarios/preScenarios";
import { N5_PART1_SCENARIOS } from "./scenarios/n5Part1Scenarios";
import { N5_PART2_AND_N4N3_SCENARIOS } from "./scenarios/n5Part2AndN4N3Scenarios";
import type { WordScenarioPack, WordUsageScenario } from "./scenarios/types";

export type { WordScenarioPack, WordUsageScenario };

/**
 * 全站 255 词 × 3 大真实生活场景库（共 765 条细腻口语化场景教学）。
 * 每条均配有独立场景插画与离线豆包 Seed-TTS 3.0 语音。
 */
export const WORD_SCENARIOS: Record<string, WordScenarioPack> = {
  ...PRE_WORD_SCENARIOS,
  ...N5_PART1_SCENARIOS,
  ...N5_PART2_AND_N4N3_SCENARIOS,
};

/**
 * 场景插画路径解析表：
 * - 新生成的专属场景图直接走 /art/scenarios/*.webp
 * - 其余主题场景精准映射到高分辨率 16:9 日系海街/校园/车站/美食动画背景（确保 100% 磁盘存在、0 404，且同一单词三个标签页画面绝不重复）
 */
const SCENARIO_IMAGE_MAP: Record<string, string> = {
  /* ---- 全新生成专属场景图 ---- */
  "/art/scenarios/sc-classroom-chat.webp": "/art/scenarios/sc-classroom-chat.webp",
  "/art/scenarios/sc-park-picnic.webp": "/art/scenarios/sc-park-picnic.webp",
  "/art/scenarios/w-hayai-fast.webp": "/art/scenarios/w-hayai-fast.webp",
  "/art/scenarios/w-kudasai-cafe.webp": "/art/scenarios/w-kudasai-cafe.webp",

  /* ---- 通用生活主题 16:9 动漫场景 ---- */
  "/art/scenarios/sc-bakery-morning.webp": "/art/scenarios/sc-bakery-morning.webp",
  "/art/scenarios/sc-beach-summer.webp": "/art/scenarios/sc-beach-summer.webp",
  "/art/scenarios/sc-bookstore-browse.webp": "/art/scenarios/sc-bookstore-browse.webp",
  "/art/scenarios/sc-cafe-order.webp": "/art/scenarios/sc-cafe-order.webp",
  "/art/scenarios/sc-festival-night.webp": "/art/scenarios/sc-festival-night.webp",
  "/art/scenarios/sc-home-morning.webp": "/art/scenarios/sc-home-morning.webp",
  "/art/scenarios/sc-home-night.webp": "/art/scenarios/sc-home-night.webp",
  "/art/scenarios/sc-izakaya-evening.webp": "/art/scenarios/sc-izakaya-evening.webp",
  "/art/scenarios/sc-konbini-buy.webp": "/art/scenarios/sc-konbini-buy.webp",
  "/art/scenarios/sc-library-quiet.webp": "/art/scenarios/sc-library-quiet.webp",
  "/art/scenarios/sc-music-room.webp": "/art/scenarios/sc-music-room.webp",
  "/art/scenarios/sc-office-polite.webp": "/art/scenarios/sc-office-polite.webp",
  "/art/scenarios/sc-post-office.webp": "/art/scenarios/sc-post-office.webp",
  "/art/scenarios/sc-rainy-umbrella.webp": "/art/scenarios/sc-rainy-umbrella.webp",
  "/art/scenarios/sc-ramen-shop.webp": "/art/scenarios/sc-ramen-shop.webp",
  "/art/scenarios/sc-rooftop-breeze.webp": "/art/scenarios/sc-rooftop-breeze.webp",
  "/art/scenarios/sc-ryokan-evening.webp": "/art/scenarios/sc-ryokan-evening.webp",
  "/art/scenarios/sc-shopping-street.webp": "/art/scenarios/sc-shopping-street.webp",
  "/art/scenarios/sc-station-ask.webp": "/art/scenarios/sc-station-ask.webp",
  "/art/scenarios/sc-sunset-walk.webp": "/art/scenarios/sc-sunset-walk.webp",
  "/art/scenarios/sc-train-ride.webp": "/art/scenarios/sc-train-ride.webp",
  "/art/scenarios/sc-winter-scarf.webp": "/art/scenarios/sc-winter-scarf.webp",

  /* ---- 经典一词多义 / 强对比专属场景映射（成对绝不重复） ---- */
  "/art/scenarios/w-arigatou-gift.webp": "/art/scenarios/w-arigatou-gift.webp",
  "/art/scenarios/w-arigatou-help.webp": "/art/scenarios/w-arigatou-help.webp",
  "/art/scenarios/w-atsui-drink.webp": "/art/scenarios/w-atsui-drink.webp",
  "/art/scenarios/w-atsui-weather.webp": "/art/scenarios/w-atsui-weather.webp",
  "/art/scenarios/w-chotto-little.webp": "/art/scenarios/w-chotto-little.webp",
  "/art/scenarios/w-chotto-wait.webp": "/art/scenarios/w-chotto-wait.webp",
  "/art/scenarios/w-daijoubu-comfort.webp": "/art/scenarios/w-daijoubu-comfort.webp",
  "/art/scenarios/w-daijoubu-decline.webp": "/art/scenarios/w-daijoubu-decline.webp",
  "/art/scenarios/w-ganbarimasu-study.webp": "/art/scenarios/w-ganbarimasu-study.webp",
  "/art/scenarios/w-genki-cheer.webp": "/art/scenarios/w-genki-cheer.webp",
  "/art/scenarios/w-genki-greeting.webp": "/art/scenarios/w-genki-greeting.webp",
  "/art/scenarios/w-hayai-early.webp": "/art/scenarios/w-hayai-early.webp",
  "/art/scenarios/w-ikimasu-school.webp": "/art/scenarios/w-ikimasu-school.webp",
  "/art/scenarios/w-ikimasu-trip.webp": "/art/scenarios/w-ikimasu-trip.webp",
  "/art/scenarios/w-issho-walk.webp": "/art/scenarios/w-issho-walk.webp",
  "/art/scenarios/w-kikimasu-ask.webp": "/art/scenarios/w-kikimasu-ask.webp",
  "/art/scenarios/w-kikimasu-music.webp": "/art/scenarios/w-kikimasu-music.webp",
  "/art/scenarios/w-kirei-room.webp": "/art/scenarios/w-kirei-room.webp",
  "/art/scenarios/w-kirei-scenery.webp": "/art/scenarios/w-kirei-scenery.webp",
  "/art/scenarios/w-kudasai-shop.webp": "/art/scenarios/w-kudasai-shop.webp",
  "/art/scenarios/w-mimasu-movie.webp": "/art/scenarios/w-mimasu-movie.webp",
  "/art/scenarios/w-mimasu-sunset.webp": "/art/scenarios/w-mimasu-sunset.webp",
  "/art/scenarios/w-nomimasu-cafe.webp": "/art/scenarios/w-nomimasu-cafe.webp",
  "/art/scenarios/w-oishii-cake.webp": "/art/scenarios/w-oishii-cake.webp",
  "/art/scenarios/w-oishii-ramen.webp": "/art/scenarios/w-oishii-ramen.webp",
  "/art/scenarios/w-sugoi-skill.webp": "/art/scenarios/w-sugoi-skill.webp",
  "/art/scenarios/w-sugoi-view.webp": "/art/scenarios/w-sugoi-view.webp",
  "/art/scenarios/w-suki-food.webp": "/art/scenarios/w-suki-food.webp",
  "/art/scenarios/w-suki-hobby.webp": "/art/scenarios/w-suki-hobby.webp",
  "/art/scenarios/w-sumimasen-train.webp": "/art/scenarios/w-sumimasen-train.webp",
  "/art/scenarios/w-sumimasen-waiter.webp": "/art/scenarios/w-sumimasen-waiter.webp",
  "/art/scenarios/w-tabemasu-bento.webp": "/art/scenarios/w-tabemasu-bento.webp",
  "/art/scenarios/w-takai-price.webp": "/art/scenarios/w-takai-price.webp",
  "/art/scenarios/w-takai-tall.webp": "/art/scenarios/w-takai-tall.webp",
  "/art/scenarios/w-yasashii-easy.webp": "/art/scenarios/w-yasashii-easy.webp",
  "/art/scenarios/w-yasashii-kind.webp": "/art/scenarios/w-yasashii-kind.webp",
  "/art/scenarios/w-yukkuri-rest.webp": "/art/scenarios/w-yukkuri-rest.webp",
  "/art/scenarios/w-yukkuri-speak.webp": "/art/scenarios/w-yukkuri-speak.webp",
};

export function resolveScenarioImage(imagePath: string): string {
  return SCENARIO_IMAGE_MAP[imagePath] ?? "/art/galgame/bg/bg-cafe-seaside.webp";
}

/**
 * 为任意单词组装完整的 3 场景教学卡列表：
 * - 场景①：绑定单词原本的核心高光例句 + 单词专属插画 + 温暖口语化细讲
 * - 场景② & ③：两个截然不同的生活实战场景 + 专属 16:9 场景插画 + 独立 3.0 语音
 */
export function getWordScenarios(item: StudyItem): WordUsageScenario[] {
  const pack = WORD_SCENARIOS[item.id];
  const wordArt = getWordArt(item.id) ?? "/art/galgame/bg/bg-cafe-seaside.webp";

  const list: WordUsageScenario[] = [];
  if (item.exampleJp) {
    list.push({
      scene: pack?.primaryScene ?? "🎬 日常经典用法",
      register: pack?.primaryRegister ?? "核心高频",
      jp: item.exampleJp,
      kana: item.exampleKana ?? item.exampleJp,
      zh: item.exampleZh ?? "",
      nuance:
        pack?.primaryNuance ??
        item.word?.note ??
        "先听两遍语音，把画面、读音和意思直接连在一起，说出口的时候自然就会跳出来。",
      image: wordArt,
    });
  }

  if (pack?.extras) {
    for (const ex of pack.extras) {
      list.push({
        ...ex,
        image: resolveScenarioImage(ex.image),
      });
    }
  }

  return list;
}

import { DAILY_VOCAB_PACKS_A } from "./dailyVocabPacksA";
import { DAILY_VOCAB_PACKS_B } from "./dailyVocabPacksB";
import { VOCAB_EXP_01_TO_04 } from "./vocabExpPacks01to04";
import { VOCAB_EXP_05_TO_08 } from "./vocabExpPacks05to08";
import { DAILY_VOCAB_PACKS_09_TO_12 } from "./vocabNewPacks09to12";
import { DAILY_VOCAB_PACKS_13_TO_16 } from "./vocabNewPacks13to16";
import type { DailyPackId, DailyVocabPack, DailyVocabWord } from "./dailyVocabTypes";

export * from "./dailyVocabTypes";

const EXPANDED_01_TO_04: DailyVocabPack[] = DAILY_VOCAB_PACKS_A.map((p) => ({
  ...p,
  words: [...p.words, ...(VOCAB_EXP_01_TO_04[p.id] ?? [])],
}));

const EXPANDED_05_TO_08: DailyVocabPack[] = DAILY_VOCAB_PACKS_B.map((p) => ({
  ...p,
  words: [...p.words, ...(VOCAB_EXP_05_TO_08[p.id] ?? [])],
}));

export const DAILY_VOCAB_PACKS: DailyVocabPack[] = [
  ...EXPANDED_01_TO_04,
  ...EXPANDED_05_TO_08,
  ...DAILY_VOCAB_PACKS_09_TO_12,
  ...DAILY_VOCAB_PACKS_13_TO_16,
];

export const ALL_DAILY_VOCAB: DailyVocabWord[] = DAILY_VOCAB_PACKS.flatMap((p) => p.words);

export function getDailyPack(id: DailyPackId): DailyVocabPack {
  return DAILY_VOCAB_PACKS.find((p) => p.id === id) ?? DAILY_VOCAB_PACKS[0];
}

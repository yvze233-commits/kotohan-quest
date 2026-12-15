import type { GalEpisode } from "./galgameTypes";
import { GAL_EPISODES_1_3 } from "./galgameEp1to3";
import { GAL_EPISODES_4_6 } from "./galgameEp4to6";
import { GAL_EPISODES_7_8 } from "./galgameEp7to8";

export * from "./galgameTypes";

export const GAL_EPISODES: GalEpisode[] = [
  ...GAL_EPISODES_1_3,
  ...GAL_EPISODES_4_6,
  ...GAL_EPISODES_7_8,
];

export function getGalEpisode(id: string): GalEpisode | undefined {
  const normalized = id.trim().toLowerCase().replace(/^ep-0+(\d+)$/, "ep-$1");
  return GAL_EPISODES.find((e) => e.id === id || e.id === normalized);
}

"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GalCharId, GalOutfit, VocabPin } from "@/data/galgameTypes";

export type LobbyWardrobeMap = Record<GalOutfit, Record<GalCharId, number>>;
export type LobbyUiTheme = "p5" | "vocal" | "paper" | "slate";

export function isMinimalTheme(theme?: LobbyUiTheme | null): boolean {
  return theme === "paper" || theme === "slate";
}

const DEFAULT_WARDROBE: LobbyWardrobeMap = {
  default: { shio: 0, phoebe: 0 },
  school: { shio: 0, phoebe: 0 },
  cafe: { shio: 0, phoebe: 0 },
  yukata: { shio: 0, phoebe: 0 },
};

const DEFAULT_TRIED_OUTFITS = [
  "default-shio-0",
  "default-phoebe-0",
  "school-shio-0",
  "school-phoebe-0",
  "cafe-shio-0",
  "cafe-phoebe-0",
  "yukata-shio-0",
  "yukata-phoebe-0",
];

interface StoryState {
  affinity: Record<GalCharId, number>;
  completedEpisodes: Record<string, { completedAt: number }>;
  unlockedCgs: string[];
  savedVocab: VocabPin[];
  lobbyWardrobe: LobbyWardrobeMap;
  triedOutfits: string[];
  lobbyUiTheme: LobbyUiTheme;
  showKana: boolean;
  showZh: boolean;

  addAffinity: (char: GalCharId, delta: number) => void;
  setLobbyOutfit: (scene: GalOutfit, char: GalCharId, idx: number, outfitId: string) => void;
  setLobbyUiTheme: (theme: LobbyUiTheme) => void;
  completeEpisode: (episodeId: string, cgId: string) => void;
  pinVocab: (v: VocabPin) => void;
  toggleKana: () => void;
  toggleZh: () => void;
  resetStory: () => void;
}

const INITIAL = {
  affinity: { shio: 0, phoebe: 0 } as Record<GalCharId, number>,
  completedEpisodes: {} as Record<string, { completedAt: number }>,
  unlockedCgs: [] as string[],
  savedVocab: [] as VocabPin[],
  lobbyWardrobe: DEFAULT_WARDROBE,
  triedOutfits: DEFAULT_TRIED_OUTFITS,
  // 新用户默认进入标准学习工作台，动态主题仍可从右上角切换。
  lobbyUiTheme: "paper" as LobbyUiTheme,
  showKana: true,
  showZh: true,
};

export const useStory = create<StoryState>()(
  persist(
    (set) => ({
      ...INITIAL,
      addAffinity: (char, delta) =>
        set((s) => ({
          affinity: {
            ...s.affinity,
            [char]: Math.max(0, (s.affinity[char] ?? 0) + delta),
          },
        })),
      setLobbyOutfit: (scene, char, idx, outfitId) =>
        set((s) => {
          const curMap = s.lobbyWardrobe ?? DEFAULT_WARDROBE;
          const curTried = s.triedOutfits ?? DEFAULT_TRIED_OUTFITS;
          return {
            lobbyWardrobe: {
              ...DEFAULT_WARDROBE,
              ...curMap,
              [scene]: {
                ...(curMap[scene] ?? { shio: 0, phoebe: 0 }),
                [char]: idx,
              },
            },
            triedOutfits: curTried.includes(outfitId) ? curTried : [...curTried, outfitId],
          };
        }),
      setLobbyUiTheme: (theme) => set({ lobbyUiTheme: theme }),
      completeEpisode: (episodeId, cgId) =>
        set((s) => ({
          completedEpisodes: {
            ...s.completedEpisodes,
            [episodeId]: { completedAt: Date.now() },
          },
          unlockedCgs: s.unlockedCgs.includes(cgId) ? s.unlockedCgs : [...s.unlockedCgs, cgId],
        })),
      pinVocab: (v) =>
        set((s) => {
          if (s.savedVocab.some((x) => x.jp === v.jp)) return s;
          return { savedVocab: [v, ...s.savedVocab] };
        }),
      toggleKana: () => set((s) => ({ showKana: !s.showKana })),
      toggleZh: () => set((s) => ({ showZh: !s.showZh })),
      resetStory: () => set(INITIAL),
    }),
    {
      name: "kujira-story-v3",
      // 将旧版本默认的动漫大厅迁移到标准工作台，保留用户主动选择的极简深灰与电音主题。
      version: 4,
      migrate: (persistedState, version) => {
        const state = persistedState as Partial<StoryState> | undefined;
        if (version < 4 && state?.lobbyUiTheme === "p5") {
          return { ...state, lobbyUiTheme: "paper" as LobbyUiTheme };
        }
        return state ?? {};
      },
    }
  )
);

"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WorldMode = "coast" | "bubbles" | "cafe" | "brush" | "album";

export interface CollectedWord {
  id: string;
  jp: string;
  kana: string;
  romaji: string;
  zh: string;
  scene: "coast" | "cafe" | "bubbles" | "brush";
  note: string;
  discoveredAt: number;
}

interface KujiraState {
  world: WorldMode;
  soundEnabled: boolean;
  slowSpeech: boolean;
  collected: CollectedWord[];
  whaleLine: string;
  whaleJp: string;

  setWorld: (world: WorldMode) => void;
  toggleSound: () => void;
  toggleSlowSpeech: () => void;
  collectWord: (word: Omit<CollectedWord, "discoveredAt">) => boolean;
  setWhaleSpeech: (jp: string, zh: string) => void;
}

const WORLD_INTRO: Record<WorldMode, { jp: string; zh: string }> = {
  coast: {
    jp: "うみの けしきを タップしてみて！",
    zh: "直接点击画面里的云鲸、铁道口、绣球花或大海，听听它们的日语名字吧！",
  },
  bubbles: {
    jp: "あわを じゅんばんに わってみよう！",
    zh: "听鲸鱼娘读出日语词，按顺序戳破漂浮的假名气泡（气泡会真实碰撞弹开哦）！",
  },
  cafe: {
    jp: "おみせの なかを さがしてみよう！",
    zh: "点画面里的拉面、冰拿铁或小蓝鲸探索词汇，或者开启「寻物点单」把东西递给我！",
  },
  brush: {
    jp: "おとを かなでながら かいてみよう！",
    zh: "沿着星光轨迹写下平假名，每一笔都会漾开海浪粒子并奏出柔和乐音～",
  },
  album: {
    jp: "あつめた ことばの ポラロイドだよ！",
    zh: "左右拖拽甩动拍立得词卡翻页，点击卡片就能重温标准日语发音！",
  },
};

export const useKujiraStore = create<KujiraState>()(
  persist(
    (set, get) => ({
      world: "coast",
      soundEnabled: true,
      slowSpeech: false,
      collected: [],
      whaleJp: WORLD_INTRO.coast.jp,
      whaleLine: WORLD_INTRO.coast.zh,

      setWorld: (world) =>
        set({
          world,
          whaleJp: WORLD_INTRO[world].jp,
          whaleLine: WORLD_INTRO[world].zh,
        }),

      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
      toggleSlowSpeech: () => set((s) => ({ slowSpeech: !s.slowSpeech })),

      collectWord: (word) => {
        const exists = get().collected.some((w) => w.id === word.id);
        if (exists) return false;
        set((s) => ({
          collected: [{ ...word, discoveredAt: Date.now() }, ...s.collected],
        }));
        return true;
      },

      setWhaleSpeech: (whaleJp, whaleLine) => set({ whaleJp, whaleLine }),
    }),
    {
      name: "kujira-umi-jp-v1",
      partialize: (s) => ({
        soundEnabled: s.soundEnabled,
        slowSpeech: s.slowSpeech,
        collected: s.collected,
      }),
    }
  )
);

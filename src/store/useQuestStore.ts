"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CityMode = "tokyo" | "seoul";
export type GameMode =
  | "hub"
  | "hangul-blocks"
  | "kana-dojo"
  | "conveyor-rush"
  | "cognate-match"
  | "street-theatre";

export type MascotMood = "idle" | "happy" | "fever" | "thinking" | "oops";

export interface StampInfo {
  id: string;
  title: string;
  subtitle: string;
  nativeText: string;
  city: CityMode;
  emoji: string;
  rewardItem: string;
}

export const ALL_STAMPS: StampInfo[] = [
  {
    id: "stamp-hangul-builder",
    title: "谚文积木匠人",
    subtitle: "成功用磁吸积木拼出 3 个韩文词汇",
    nativeText: "참 잘했어요!",
    city: "seoul",
    emoji: "🧱",
    rewardItem: "圣水洞手冲咖啡壶 ☕",
  },
  {
    id: "stamp-kana-master",
    title: "五十音描红达人",
    subtitle: "完成日文假名手写与读音演练",
    nativeText: "よくできました!",
    city: "tokyo",
    emoji: "🖌️",
    rewardItem: "下北泽樱花风铃 🎐",
  },
  {
    id: "stamp-conveyor-chef",
    title: "回转美食快手",
    subtitle: "在听音传送带中达成 5 连击",
    nativeText: "すごい! 대박!",
    city: "tokyo",
    emoji: "🍣",
    rewardItem: "深夜食堂招财猫 🐱",
  },
  {
    id: "stamp-cognate-genius",
    title: "三语同源侦探",
    subtitle: "通关中日韩汉字同源词连连看",
    nativeText: "完璧! 완벽해!",
    city: "seoul",
    emoji: "⚡",
    rewardItem: "跨海新干线车票 🎫",
  },
  {
    id: "stamp-street-traveler",
    title: "街角小店常客",
    subtitle: "在东京/首尔情景剧场成功点单互动",
    nativeText: "また来てね!",
    city: "tokyo",
    emoji: "🍜",
    rewardItem: "街头暖橘灯笼 🏮",
  },
];

interface QuestState {
  city: CityMode;
  activeGame: GameMode;
  xp: number;
  streak: number;
  combo: number;
  maxCombo: number;
  soundEnabled: boolean;
  slowSpeech: boolean;
  mascotMood: MascotMood;
  mascotMessage: string;
  stamps: string[];
  shopItems: string[];
  masteredWords: string[];
  celebrationStamp: StampInfo | null;
  passportOpen: boolean;

  setCity: (city: CityMode) => void;
  setActiveGame: (game: GameMode) => void;
  addXp: (amount: number, wordTag?: string) => void;
  incrementCombo: () => void;
  resetCombo: () => void;
  toggleSound: () => void;
  toggleSlowSpeech: () => void;
  setMascot: (mood: MascotMood, message: string) => void;
  unlockStamp: (stampId: string) => void;
  closeCelebration: () => void;
  setPassportOpen: (open: boolean) => void;
}

export const useQuestStore = create<QuestState>()(
  persist(
    (set, get) => ({
      city: "tokyo",
      activeGame: "hub",
      xp: 30,
      streak: 1,
      combo: 0,
      maxCombo: 0,
      soundEnabled: true,
      slowSpeech: false,
      mascotMood: "idle",
      mascotMessage: "欢迎来到东京×首尔双城手账！点一个街角小摊开始玩吧～",
      stamps: [],
      shopItems: ["初遇旅行手账本 📒"],
      masteredWords: [],
      celebrationStamp: null,
      passportOpen: false,

      setCity: (city) => {
        if (typeof document !== "undefined") {
          document.documentElement.setAttribute("data-city", city);
        }
        set({
          city,
          mascotMood: "happy",
          mascotMessage:
            city === "tokyo"
              ? "叮咚！列车已抵达东京下北泽～ こんにちは！(你好)"
              : "欢迎降落首尔圣水洞！안녕하세요! (你好) 来杯冰美式吗？",
        });
      },

      setActiveGame: (activeGame) => {
        const prompts: Record<GameMode, string> = {
          hub: "回到双城街区啦！今天想去哪一家小店打卡呢？",
          "hangul-blocks": "把辅音、元音和收音像乐高一样拼起来，听听韩文怎么发音！",
          "kana-dojo": "跟着发光笔顺画一画假名，再听听地道东京发音吧～",
          "conveyor-rush": "竖起耳朵！在美食盘子溜出传送带前，抓起听到的那个词！",
          "cognate-match": "启动中文母语者外挂！把中日韩长得/听起来像的同源词连起来！",
          "street-theatre": "走进街角小店实战点单！点任意外语词都可以偷看小贴士哦～",
        };
        set({
          activeGame,
          combo: 0,
          mascotMood: "idle",
          mascotMessage: prompts[activeGame],
        });
      },

      addXp: (amount, wordTag) =>
        set((state) => {
          const nextMastered =
            wordTag && !state.masteredWords.includes(wordTag)
              ? [...state.masteredWords, wordTag]
              : state.masteredWords;
          return {
            xp: state.xp + amount,
            masteredWords: nextMastered,
          };
        }),

      incrementCombo: () =>
        set((state) => {
          const nextCombo = state.combo + 1;
          return {
            combo: nextCombo,
            maxCombo: Math.max(state.maxCombo, nextCombo),
            mascotMood: nextCombo >= 3 ? "fever" : "happy",
          };
        }),

      resetCombo: () => set({ combo: 0 }),

      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),

      toggleSlowSpeech: () => set((state) => ({ slowSpeech: !state.slowSpeech })),

      setMascot: (mascotMood, mascotMessage) => set({ mascotMood, mascotMessage }),

      unlockStamp: (stampId) => {
        const state = get();
        const found = ALL_STAMPS.find((s) => s.id === stampId);
        if (!found) return;
        const alreadyHas = state.stamps.includes(stampId);
        set({
          stamps: alreadyHas ? state.stamps : [...state.stamps, stampId],
          shopItems:
            alreadyHas || state.shopItems.includes(found.rewardItem)
              ? state.shopItems
              : [...state.shopItems, found.rewardItem],
          xp: state.xp + (alreadyHas ? 20 : 60),
          celebrationStamp: found,
          mascotMood: "fever",
          mascotMessage: `太棒啦！盖下「${found.title}」旅行印章，解锁道具：${found.rewardItem}`,
        });
      },

      closeCelebration: () => set({ celebrationStamp: null }),

      setPassportOpen: (passportOpen) => set({ passportOpen }),
    }),
    {
      name: "kotohan-quest-v1",
      partialize: (state) => ({
        city: state.city,
        xp: state.xp,
        streak: state.streak,
        maxCombo: state.maxCombo,
        soundEnabled: state.soundEnabled,
        slowSpeech: state.slowSpeech,
        stamps: state.stamps,
        shopItems: state.shopItems,
        masteredWords: state.masteredWords,
      }),
    }
  )
);

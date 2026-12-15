"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AppLocale = "zh" | "en";

interface LocaleState {
  locale: AppLocale;
  /** auto = 跟随浏览器语言自动判定；manual = 用户手动点击切换后锁定 */
  source: "auto" | "manual";
  setLocale: (locale: AppLocale, manual?: boolean) => void;
  toggleLocale: () => void;
  detectFromBrowser: () => void;
}

export function detectBrowserLocale(): AppLocale {
  if (typeof window === "undefined") return "zh";
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language || ""];
  const first = (langs[0] || "").toLowerCase();
  if (first.startsWith("zh")) return "zh";
  if (first) return "en";
  return "zh";
}

function applyDocumentLocale(locale: AppLocale) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale === "en" ? "en" : "zh-CN";
}

export const useLocale = create<LocaleState>()(
  persist(
    (set, get) => ({
      locale: "zh",
      source: "auto",
      setLocale: (locale, manual = true) => {
        applyDocumentLocale(locale);
        set({ locale, source: manual ? "manual" : get().source });
      },
      toggleLocale: () => {
        const next: AppLocale = get().locale === "zh" ? "en" : "zh";
        applyDocumentLocale(next);
        set({ locale: next, source: "manual" });
      },
      detectFromBrowser: () => {
        if (typeof window === "undefined") return;
        const path = window.location.pathname;
        if (path === "/en" || path.startsWith("/en/")) {
          applyDocumentLocale("en");
          if (get().locale !== "en") set({ locale: "en", source: "manual" });
          return;
        }
        const params = new URLSearchParams(window.location.search);
        const queryLang = params.get("lang")?.toLowerCase();
        if (queryLang === "en" || queryLang === "zh") {
          applyDocumentLocale(queryLang);
          set({ locale: queryLang, source: "manual" });
          return;
        }
        const cur = get();
        if (cur.source === "manual") {
          applyDocumentLocale(cur.locale);
          return;
        }
        const detected = detectBrowserLocale();
        applyDocumentLocale(detected);
        if (detected !== cur.locale) {
          set({ locale: detected, source: "auto" });
        }
      },
    }),
    {
      name: "kujira-locale-v1",
      partialize: (s) => ({ locale: s.locale, source: s.source }),
    }
  )
);

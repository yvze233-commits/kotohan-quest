"use client";

import { useCallback } from "react";
import { useLocale, type AppLocale } from "@/store/useLocale";

export type { AppLocale };

/**
 * 极简强类型双语 Hook：
 * - 自动随浏览器语言（非中文默认英文）或用户手动点击 `中 / EN` 实时切换全站 UI
 * - 支持 URL `?lang=en` / `?lang=zh` 直达演示，方便开源项目面向全球用户分享
 */
export function useI18n() {
  const locale = useLocale((s) => s.locale);
  const setLocale = useLocale((s) => s.setLocale);
  const toggleLocale = useLocale((s) => s.toggleLocale);
  const isEn = locale === "en";

  const pick = useCallback(
    <T,>(zh: T, en: T): T => (locale === "en" ? en : zh),
    [locale]
  );

  return { locale, isEn, setLocale, toggleLocale, pick };
}

"use client";

import { useEffect } from "react";
import { useLocale } from "@/store/useLocale";

/** Sets <html lang="en"> and locks English UI when visiting /en/* routes. */
export function EnLocaleLock() {
  const setLocale = useLocale((s) => s.setLocale);
  useEffect(() => {
    document.documentElement.lang = "en";
    setLocale("en", true);
  }, [setLocale]);
  return null;
}

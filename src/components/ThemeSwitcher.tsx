"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, FileText, Moon, Music2, Zap } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { type LobbyUiTheme, useStory } from "@/store/useStory";

interface ThemeOption {
  id: LobbyUiTheme;
  nameZh: string;
  nameEn: string;
  shortZh: string;
  shortEn: string;
  descZh: string;
  descEn: string;
  swatchBg: string;
  swatchAccent: string;
  icon: typeof Zap;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "p5",
    nameZh: "P5 怪盗",
    nameEn: "P5 Phantom",
    shortZh: "P5",
    shortEn: "P5",
    descZh: "二次元立绘 · 红黑黄动漫风",
    descEn: "Anime lobby · Bold comic HUD",
    swatchBg: "#060d1f",
    swatchAccent: "#ffe135",
    icon: Zap,
  },
  {
    id: "vocal",
    nameZh: "未来电音",
    nameEn: "Future Synth",
    shortZh: "电音",
    shortEn: "Synth",
    descZh: "二次元立绘 · 青粉霓虹律动",
    descEn: "Anime lobby · Teal & pink neon",
    swatchBg: "#061822",
    swatchAccent: "#39c5bb",
    icon: Music2,
  },
  {
    id: "paper",
    nameZh: "日系素白",
    nameEn: "MUJI Paper",
    shortZh: "素白",
    shortEn: "Paper",
    descZh: "极简卡片 · 无立绘浅色隐身",
    descEn: "Minimal cards · Clean light mode",
    swatchBg: "#f8fafc",
    swatchAccent: "#2563eb",
    icon: FileText,
  },
  {
    id: "slate",
    nameZh: "极简深灰",
    nameEn: "Linear Slate",
    shortZh: "深灰",
    shortEn: "Slate",
    descZh: "极简卡片 · 无立绘护眼暗黑",
    descEn: "Minimal cards · Calm dark mode",
    swatchBg: "#0f141c",
    swatchAccent: "#38bdf8",
    icon: Moon,
  },
];

export function ThemeSwitcher({
  compact = false,
  align = "right",
}: {
  compact?: boolean;
  align?: "left" | "right";
}) {
  const { pick } = useI18n();
  const theme = (useStory((s) => s.lobbyUiTheme) ?? "p5") as LobbyUiTheme;
  const setTheme = useStory((s) => s.setLobbyUiTheme);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [theme]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = THEME_OPTIONS.find((t) => t.id === theme) ?? THEME_OPTIONS[0];
  const CurIcon = current.icon;
  const isVocal = theme === "vocal";
  const isPaper = theme === "paper";
  const isSlate = theme === "slate";

  const triggerClass = isPaper
    ? "inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-[11px] font-bold text-slate-700 shadow-xs transition-colors hover:border-blue-500 hover:text-blue-600"
    : isSlate
    ? "inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#161d29] px-2.5 text-[11px] font-bold text-slate-200 transition-colors hover:border-sky-400 hover:text-sky-300"
    : isVocal
    ? "vocal-chamfer-sm inline-flex h-8 cursor-pointer items-center gap-1 border border-[#39c5bb] bg-[#39c5bb]/20 px-2.5 text-[11px] font-black text-[#7ef9ff] transition-colors hover:bg-[#39c5bb] hover:text-[#05141c]"
    : "p5-shadow-sm inline-flex h-8 -skew-x-12 cursor-pointer items-center border-2 border-[#00d4ff] bg-[#060d1f] px-2.5 text-[11px] font-black text-[#00d4ff] transition-colors hover:bg-[#00d4ff] hover:text-[#050a18]";

  const isSkewed = theme === "p5";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={pick("切换界面风格", "Switch UI Theme")}
        title={pick("切换 4 套风格（含极简卡片防社死模式）", "Switch 4 UI Themes (including Minimal Stealth)")}
        className={triggerClass}
      >
        <span className={isSkewed ? "inline-flex skew-x-12 items-center gap-1" : "inline-flex items-center gap-1"}>
          <CurIcon className="h-3.5 w-3.5 shrink-0" />
          <span className={compact ? "text-[10px]" : "hidden sm:inline"}>
            {pick(compact ? current.shortZh : current.nameZh, compact ? current.shortEn : current.nameEn)}
          </span>
          <ChevronDown className={`h-3 w-3 opacity-70 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      {open && (
        <div
          className={`absolute top-full z-50 mt-1.5 w-60 rounded-xl border p-1.5 shadow-2xl ${
            align === "left" ? "left-0" : "right-0"
          } ${
            isPaper
              ? "border-slate-200 bg-white text-slate-900"
              : isSlate
              ? "border-slate-700/90 bg-[#141b26] text-slate-100"
              : isVocal
              ? "border-[#39c5bb]/70 bg-[#061822]/98 text-white"
              : "border-white/30 bg-[#081228]/98 text-white"
          }`}
        >
          <div
            className={`px-2 py-1 text-[10px] font-bold tracking-wider ${
              isPaper ? "text-slate-500" : "text-white/55"
            }`}
          >
            {pick("界面风格 · 支持隐身极简卡片", "THEME · STEALTH MINIMAL MODE")}
          </div>
          <div className="mt-0.5 space-y-1">
            {THEME_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = opt.id === theme;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setTheme(opt.id);
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors ${
                    active
                      ? isPaper
                        ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                        : isSlate
                        ? "bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/40"
                        : isVocal
                        ? "bg-[#39c5bb]/22 text-[#7ef9ff] ring-1 ring-[#39c5bb]/60"
                        : "bg-[#ffe135]/18 text-[#ffe135] ring-1 ring-[#ffe135]/60"
                      : isPaper
                      ? "text-slate-700 hover:bg-slate-100"
                      : "text-white/85 hover:bg-white/8"
                  }`}
                >
                  <span
                    className="relative grid h-7 w-7 shrink-0 place-items-center rounded-md border border-black/15"
                    style={{ backgroundColor: opt.swatchBg, color: opt.swatchAccent }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span
                      className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-1 ring-black/20"
                      style={{ backgroundColor: opt.swatchAccent }}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-black">{pick(opt.nameZh, opt.nameEn)}</span>
                      {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </div>
                    <div
                      className={`truncate text-[10px] ${
                        isPaper ? "text-slate-500" : "text-white/55"
                      }`}
                    >
                      {pick(opt.descZh, opt.descEn)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

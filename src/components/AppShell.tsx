"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Compass, Flame, Globe, GraduationCap, Grid2x2, Home, Layers, Library, Music2, UserRound, Wand2, X, Zap } from "lucide-react";
import { useOverview } from "@/lib/useOverview";
import { stopJapanese } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import { useHydrated } from "@/store/useProgress";
import { isMinimalTheme, type LobbyUiTheme, useStory } from "@/store/useStory";
import { useLocale } from "@/store/useLocale";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const ov = useOverview();
  const { pick, locale, toggleLocale } = useI18n();
  const detectFromBrowser = useLocale((s) => s.detectFromBrowser);
  const lobbyUiTheme = (useStory((s) => s.lobbyUiTheme) ?? "paper") as LobbyUiTheme;

  const isVocal = lobbyUiTheme === "vocal";
  const isPaper = lobbyUiTheme === "paper";
  const isSlate = lobbyUiTheme === "slate";
  const isMinimal = isMinimalTheme(lobbyUiTheme);
  const due = hydrated ? ov.dueCount : 0;
  const streak = hydrated ? ov.streak : 0;
  const [moreOpen, setMoreOpen] = useState(false);

  // 同步当前主题到 <html data-ui-theme="..."> 驱动全局素白/深灰隐身样式
  useEffect(() => {
    document.documentElement.dataset.uiTheme = lobbyUiTheme;
  }, [lobbyUiTheme]);

  // 路由切换时自动关闭手机「更多」抽屉并停止上一页残留语音
  useEffect(() => {
    setMoreOpen(false);
    stopJapanese();
  }, [pathname]);

  // 首次访问时自动识别浏览器语言（非中文浏览器自动切换英文；也支持 ?lang=en / ?lang=zh）
  useEffect(() => {
    detectFromBrowser();
  }, [detectFromBrowser]);

  const NAV = [
    { href: "/vocab", label: pick("常用词", "Vocab"), short: pick("常用词", "Vocab"), icon: Zap },
    { href: "/grammar", label: pick("语法工坊", "Grammar"), short: pick("语法", "Grammar"), icon: Compass },
    { href: "/exam", label: pick("JLPT 真题", "JLPT"), short: pick("真题", "JLPT"), icon: GraduationCap },
    { href: "/story", label: pick("音漫解析", "Lyrics"), short: pick("音漫", "Lyrics"), icon: Music2 },
    { href: "/review", label: pick("复习", "SRS"), short: pick("复习", "SRS"), icon: Layers },
    { href: "/library", label: pick("资料库", "Codex"), short: pick("资料库", "Codex"), icon: Library },
    ...(!isMinimal ? [{ href: "/rig", label: "2.5D", short: "2.5D", icon: Wand2 }] : []),
    { href: "/me", label: pick("档案", "Me"), short: pick("我的", "Me"), icon: UserRound },
  ];

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // 首页（看板娘主大厅）、英文独立 SEO 页(/en/*)、2.5D 动作工坊、课程页与 Galgame 剧情播放页(/story/[id])是独立/全屏模式
  if (
    pathname === "/" ||
    pathname === "/en" ||
    pathname.startsWith("/en/") ||
    pathname.startsWith("/rig") ||
    pathname.startsWith("/lesson") ||
    pathname.startsWith("/story/")
  ) {
    return <>{children}</>;
  }

  const MOBILE_PRIMARY_NAV = NAV.slice(0, 4);
  const MOBILE_MORE_NAV = NAV.slice(4);
  const activeNavItem = NAV.find((n) => isActive(n.href));
  const isMoreActive = MOBILE_MORE_NAV.some((n) => isActive(n.href));

  return (
    <div
      className={`workspace-shell relative flex h-dvh flex-col overflow-hidden md:block md:h-auto md:min-h-dvh md:overflow-x-clip md:overflow-y-visible ${
        isPaper
          ? "bg-[#f5f6f8] text-slate-900"
          : isSlate
          ? "bg-[#0d1117] text-slate-100"
          : isVocal
          ? "bg-[#05131a] text-white"
          : "bg-[#060d1f] text-white"
      }`}
    >
      {/* 主题背景层（极简模式下彻底隐藏动漫底图与网格） */}
      {!isMinimal && (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <img
            src="/art/galgame/bg/bg-seaside-station.webp"
            alt=""
            className="h-full w-full scale-105 object-cover opacity-20 blur-[3px]"
            draggable={false}
          />
          {isVocal ? (
            <>
              <div className="absolute inset-0 bg-gradient-to-b from-[#041219]/84 via-[#061822]/90 to-[#041016]/96" />
              <div className="vocal-grid-bg absolute inset-0 opacity-45" />
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(50% 35% at 14% 0%, rgba(57,197,187,0.25), transparent 70%), radial-gradient(42% 30% at 88% 10%, rgba(255,59,154,0.18), transparent 68%)",
                }}
              />
            </>
          ) : (
            <>
              <div className="absolute inset-0 bg-gradient-to-b from-[#050b1c]/84 via-[#071128]/90 to-[#050a18]/96" />
              <div className="p5-halftone absolute inset-0 opacity-35" />
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(48% 34% at 15% 0%, rgba(0,212,255,0.2), transparent 70%), radial-gradient(40% 28% at 88% 8%, rgba(255,46,91,0.16), transparent 68%)",
                }}
              />
            </>
          )}
        </div>
      )}

      {/* 顶部四主题导航栏 */}
      <header
        className={`workspace-header relative z-30 shrink-0 backdrop-blur-xl md:sticky md:top-0 ${
          isPaper
            ? "border-b border-slate-200 bg-white/95"
            : isSlate
            ? "border-b border-slate-800 bg-[#111622]/95"
            : isVocal
            ? "border-b-2 border-[#39c5bb]/50 bg-[#05151e]/88 shadow-[0_6px_28px_rgba(57,197,187,0.12)]"
            : "border-b-2 border-white/25 bg-[#060d1f]/92 shadow-[0_6px_0_rgba(5,10,24,0.65)]"
        }`}
      >
        <div className="mx-auto flex h-11 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6 md:h-15">
          {/* 左侧：返回首页 + 品牌标 */}
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/"
              className={
                isPaper
                  ? "inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-[11px] font-bold text-slate-700 transition-colors hover:border-blue-500 hover:text-blue-600 md:h-8 md:px-3 md:text-xs"
                  : isSlate
                  ? "inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-[#161d29] px-2.5 text-[11px] font-bold text-slate-200 transition-colors hover:border-sky-400 hover:text-sky-300 md:h-8 md:px-3 md:text-xs"
                  : isVocal
                  ? "vocal-chamfer-sm inline-flex h-7 shrink-0 items-center gap-1 border border-[#39c5bb]/65 bg-[#061822] px-2.5 text-[11px] font-black text-[#7ef9ff] transition-all hover:bg-[#39c5bb] hover:text-[#05141c] md:h-8 md:gap-1.5 md:px-3 md:text-xs"
                  : "p5-shadow-sm inline-flex h-7 shrink-0 -skew-x-12 items-center border-2 border-white bg-[#060d1f] px-2.5 text-[11px] font-black text-white transition-all hover:-translate-y-0.5 hover:bg-[#ffe135] hover:text-[#050a18] md:h-8 md:px-3 md:text-xs"
              }
            >
              <span className={lobbyUiTheme === "p5" ? "inline-flex skew-x-12 items-center gap-1" : "inline-flex items-center gap-1"}>
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{isMinimal ? pick("工作台", "Home") : pick("返回大厅", "Lobby")}</span>
                <span className="sm:hidden">{isMinimal ? pick("首页", "Home") : pick("大厅", "Home")}</span>
              </span>
            </Link>

            {/* 移动端当前页标题徽标 */}
            {activeNavItem && (
              <span
                className={`truncate font-black tracking-tight md:hidden ${
                  isPaper
                    ? "text-xs text-slate-900"
                    : isSlate
                    ? "text-xs text-slate-100"
                    : isVocal
                    ? "text-xs text-[#7ef9ff]"
                    : "text-xs text-[#ffe135]"
                }`}
              >
                {activeNavItem.label}
              </span>
            )}

            <Link href="/" className="hidden items-center gap-2 lg:flex">
              {!isMinimal && (
                <span
                  className={`grid h-8 w-8 place-items-center overflow-hidden bg-white ${
                    isVocal ? "rounded-sm border border-[#39c5bb]" : "border-2 border-[#ffe135]"
                  }`}
                >
                  <img src="/art/chibi-welcome.webp" alt="" className="h-full w-full scale-125 object-cover object-top" />
                </span>
              )}
              <span className={`jp text-sm font-black tracking-wide ${isPaper ? "text-slate-900" : "text-white"}`} lang="ja">
                鯨語{" "}
                <span
                  className={`font-mono text-[10px] font-black ${
                    isPaper ? "text-blue-600" : isSlate ? "text-sky-400" : isVocal ? "text-[#39c5bb]" : "text-[#00d4ff]"
                  }`}
                >
                  {isPaper ? "STUDY" : isSlate ? "STUDIO" : isVocal ? "SYNTH 39" : "KUJIRA"}
                </span>
              </span>
            </Link>
          </div>

          {/* 中间：主导航 */}
          <nav className="hidden items-center gap-1.5 md:flex">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              if (isMinimal) {
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`workspace-nav-item inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? isPaper
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/40"
                        : isPaper
                        ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                    {href === "/review" && due > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none ${
                          active ? "bg-white/25 text-white" : "bg-rose-500 text-white"
                        }`}
                      >
                        {due}
                      </span>
                    )}
                  </Link>
                );
              }

              if (isVocal) {
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`vocal-chamfer-sm relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border px-2.5 py-1.5 text-xs font-black transition-all ${
                      active
                        ? "vocal-glow-teal border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                        : "border-[#39c5bb]/35 bg-[#061822]/85 text-white/80 hover:border-[#7ef9ff] hover:text-[#7ef9ff]"
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${active ? "text-[#05141c]" : "text-[#39c5bb]"}`} />
                    <span>{label}</span>
                    {href === "/review" && due > 0 && (
                      <span
                        className={`px-1.5 py-0.5 font-mono text-[10px] font-black leading-none ${
                          active ? "bg-[#05141c] text-[#7ef9ff]" : "bg-[#ff3b9a] text-white"
                        }`}
                      >
                        {due}
                      </span>
                    )}
                    {active && <span className="absolute inset-x-2 bottom-0 h-[2px] bg-[#ff3b9a]" />}
                  </Link>
                );
              }

              return (
                <Link
                  key={href}
                  href={href}
                  className={`shrink-0 -skew-x-12 whitespace-nowrap border-2 px-2.5 py-1.5 text-xs font-black transition-all ${
                    active
                      ? "-translate-y-0.5 border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                      : "border-white/40 bg-[#081228] text-white/82 shadow-[2px_2px_0_#050a18] hover:-translate-y-0.5 hover:border-white hover:text-white"
                  }`}
                >
                  <span className="inline-flex skew-x-12 items-center gap-1.5">
                    <Icon className={`h-3.5 w-3.5 ${active ? "text-[#ff2e5b]" : "text-[#00d4ff]"}`} />
                    <span>{label}</span>
                    {href === "/review" && due > 0 && (
                      <span
                        className={`px-1.5 py-0.5 font-mono text-[10px] font-black leading-none ${
                          active ? "bg-[#050a18] text-[#ffe135]" : "bg-[#ff2e5b] text-white"
                        }`}
                      >
                        {due}
                      </span>
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* 右侧：4 主题切换器 + 中/EN + 连续打卡 */}
          <div className="flex items-center gap-1.5">
            <ThemeSwitcher />

            {/* 全球中/EN 一键语言切换 */}
            <button
              type="button"
              onClick={toggleLocale}
              title={pick("Switch to English UI", "切换为中文界面")}
              className={
                isPaper
                  ? "inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-[11px] font-bold text-slate-700 transition-colors hover:border-blue-500 hover:text-blue-600"
                  : isSlate
                  ? "inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#161d29] px-2.5 font-mono text-[11px] font-bold text-slate-200 transition-colors hover:border-sky-400"
                  : isVocal
                  ? "vocal-chamfer-sm inline-flex h-8 cursor-pointer items-center gap-1 border border-[#ff3b9a]/75 bg-[#061822] px-2.5 font-mono text-[11px] font-black text-white transition-colors hover:bg-[#ff3b9a]"
                  : "p5-shadow-sm inline-flex h-8 -skew-x-12 cursor-pointer items-center border-2 border-white bg-white px-2.5 font-mono text-[11px] font-black text-[#050a18] transition-colors hover:bg-[#ffe135]"
              }
            >
              <span className={lobbyUiTheme === "p5" ? "inline-flex skew-x-12 items-center gap-1" : "inline-flex items-center gap-1"}>
                <Globe className="h-3 w-3" />
                <span>{locale === "en" ? "EN" : "中"}</span>
              </span>
            </button>

            <span
              className={
                isPaper
                  ? "hidden h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-700 sm:inline-flex"
                  : isSlate
                  ? "hidden h-8 items-center gap-1.5 rounded-lg border border-slate-700 bg-[#161d29] px-2.5 text-xs font-bold text-slate-200 sm:inline-flex"
                  : isVocal
                  ? "vocal-chamfer-sm hidden h-8 items-center gap-1.5 border border-[#39c5bb]/45 bg-[#061822]/90 px-2.5 text-xs font-black text-[#5cece6] sm:inline-flex"
                  : "p5-shadow-sm hidden h-8 -skew-x-12 items-center border-2 border-white/50 bg-[#060d1f] px-2.5 text-xs font-black text-[#ffe135] sm:inline-flex"
              }
            >
              <span className={lobbyUiTheme === "p5" ? "inline-flex skew-x-12 items-center gap-1" : "inline-flex items-center gap-1"}>
                <Flame className={`h-3.5 w-3.5 ${streak > 0 ? "fill-current text-amber-500" : "opacity-45"}`} />
                <span>{pick(`连续 ${streak} 天`, `${streak}d`)}</span>
              </span>
            </span>
          </div>
        </div>
      </header>

      <main key={pathname} className="workspace-main relative z-10 min-h-0 min-w-0 flex-1 overflow-hidden md:flex-none md:overflow-visible md:pb-8">
        {children}
      </main>

      {/* 桌面端紧凑底部信任页脚 */}
      <footer
        className={`relative z-10 hidden border-t py-3 text-[11px] md:block ${
          isPaper
            ? "border-slate-200 bg-white text-slate-500"
            : isSlate
            ? "border-slate-800 bg-[#111622] text-slate-400"
            : "border-white/10 bg-[#050a18]/75 text-white/55"
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-6">
          <span>© 2026 鯨語 KUJIRA · 零基础免费互动日语自学平台</span>
          <div className="flex items-center gap-4">
            <Link href="/about" className={isPaper ? "hover:text-blue-600" : "hover:text-[#ffe135]"}>
              {pick("关于我们", "About")}
            </Link>
            <Link href="/privacy" className={isPaper ? "hover:text-blue-600" : "hover:text-[#ffe135]"}>
              {pick("隐私政策", "Privacy")}
            </Link>
            <a href="mailto:hello@wind7.cn" className={isPaper ? "hover:text-blue-600" : "hover:text-[#7dd3fc]"}>
              hello@wind7.cn
            </a>
          </div>
        </div>
      </footer>

      {/* 移动端「更多」紧凑弹层 */}
      {moreOpen && (
        <div
          className="workspace-modal-backdrop fixed inset-0 z-40 bg-black/55 backdrop-blur-sm md:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className={`workspace-modal absolute inset-x-3 bottom-[64px] p-3 shadow-2xl ${
              isPaper
                ? "rounded-2xl border border-slate-200 bg-white text-slate-900"
                : isSlate
                ? "rounded-2xl border border-slate-700 bg-[#141b26] text-slate-100"
                : isVocal
                ? "vocal-chamfer border-2 border-[#39c5bb] bg-[#061822]/96"
                : "p5-shadow border-2 border-white bg-[#060d1f]/98"
            }`}
          >
            <div className="mb-2.5 flex items-center justify-between">
              <span
                className={`font-mono text-[11px] font-black ${
                  isPaper ? "text-blue-600" : isSlate ? "text-sky-400" : isVocal ? "text-[#7ef9ff]" : "text-[#ffe135]"
                }`}
              >
                {pick("更多功能模块", "MORE MODULES")}
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
                className={`grid h-7 w-7 cursor-pointer place-items-center rounded-lg border ${
                  isPaper
                    ? "border-slate-200 bg-slate-100 text-slate-700"
                    : "border-white/25 bg-white/10 text-white"
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {MOBILE_MORE_NAV.map(({ href, label, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMoreOpen(false)}
                    aria-current={active ? "page" : undefined}
                    data-active={active ? "true" : "false"}
                    className={`workspace-nav-item flex min-h-11 items-center justify-between border px-3 py-2.5 text-xs font-black transition-colors ${
                      isMinimal ? "rounded-xl" : ""
                    } ${
                      active
                        ? isPaper
                          ? "border-blue-600 bg-blue-600 text-white"
                          : isSlate
                          ? "border-sky-400 bg-sky-500/20 text-sky-300"
                          : isVocal
                          ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                          : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                        : isPaper
                        ? "border-slate-200 bg-slate-50 text-slate-800"
                        : isSlate
                        ? "border-slate-700 bg-[#1b2434] text-slate-200"
                        : isVocal
                        ? "border-[#39c5bb]/35 bg-[#05141c]/80 text-white"
                        : "border-white/25 bg-[#0b1736] text-white"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      {label}
                    </span>
                    {href === "/review" && due > 0 && (
                      <span className="rounded bg-[#ff2e5b] px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                        {due}
                      </span>
                    )}
                  </Link>
                );
              })}
              <Link
                href="/"
                onClick={() => setMoreOpen(false)}
                className={`workspace-nav-item col-span-2 flex min-h-11 items-center justify-center gap-2 border px-3 py-2 text-xs font-black ${
                  isPaper
                    ? "rounded-xl border-blue-200 bg-blue-50 text-blue-700"
                    : isSlate
                    ? "rounded-xl border-sky-500/40 bg-sky-500/12 text-sky-300"
                    : isVocal
                    ? "border-[#ff3b9a]/60 bg-[#ff3b9a]/15 text-[#ff85c0]"
                    : "border-[#00d4ff]/50 bg-[#00d4ff]/12 text-[#7dd3fc]"
                }`}
              >
                <Home className="h-3.5 w-3.5" />
                {isMinimal ? pick("返回极简卡片工作台", "Back to Minimal Dashboard") : pick("返回海街看板娘主大厅", "Back to Character Lobby")}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 手机单行底部导航（严格 5 格单行，绝不折行） */}
      <nav
        className={`workspace-mobile-nav pb-safe relative z-30 shrink-0 backdrop-blur-xl md:hidden ${
          isPaper
            ? "border-t border-slate-200 bg-white/96"
            : isSlate
            ? "border-t border-slate-800 bg-[#111622]/96"
            : isVocal
            ? "border-t-2 border-[#39c5bb]/50 bg-[#05151e]/96"
            : "border-t-2 border-white/25 bg-[#060d1f]/98"
        }`}
      >
        <div className="mx-auto grid h-[54px] max-w-md grid-cols-5">
          {MOBILE_PRIMARY_NAV.map(({ href, short, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                data-active={active ? "true" : "false"}
                className={`workspace-nav-item relative flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[10px] font-black transition-colors ${
                  active
                    ? isPaper
                      ? "text-blue-600"
                      : isSlate
                      ? "text-sky-400"
                      : isVocal
                      ? "text-[#39c5bb]"
                      : "text-[#ffe135]"
                    : isPaper
                    ? "text-slate-500 hover:text-slate-900"
                    : "text-white/65 hover:text-white"
                }`}
              >
                {active && (
                  <span
                    className={`absolute inset-x-3 top-0 h-[2px] ${
                      isPaper ? "bg-blue-600" : isSlate ? "bg-sky-400" : isVocal ? "bg-[#39c5bb]" : "bg-[#ffe135]"
                    }`}
                  />
                )}
                <Icon className="h-4 w-4" strokeWidth={active ? 2.4 : 2} />
                <span>{short}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            data-active={moreOpen || isMoreActive ? "true" : "false"}
            className={`workspace-nav-item relative flex min-h-[58px] cursor-pointer flex-col items-center justify-center gap-0.5 text-[10px] font-black transition-colors ${
              moreOpen || isMoreActive
                ? isPaper
                  ? "text-blue-600"
                  : isSlate
                  ? "text-sky-400"
                  : isVocal
                  ? "text-[#39c5bb]"
                  : "text-[#ffe135]"
                : isPaper
                ? "text-slate-500 hover:text-slate-900"
                : "text-white/65 hover:text-white"
            }`}
          >
            {(moreOpen || isMoreActive) && (
              <span
                className={`absolute inset-x-3 top-0 h-[2px] ${
                  isPaper ? "bg-blue-600" : isSlate ? "bg-sky-400" : isVocal ? "bg-[#39c5bb]" : "bg-[#ffe135]"
                }`}
              />
            )}
            <Grid2x2 className="h-4 w-4" strokeWidth={moreOpen || isMoreActive ? 2.4 : 2} />
            <span>{pick("更多", "More")}</span>
            {due > 0 && (
              <span
                className={`absolute left-1/2 top-1 ml-2 min-w-[15px] rounded-full px-1 text-center font-mono text-[9px] font-black leading-[15px] ${
                  isVocal ? "bg-[#ff3b9a] text-white" : "bg-[#ff2e5b] text-white"
                }`}
              >
                {due > 99 ? "99+" : due}
              </span>
            )}
          </button>
        </div>
      </nav>
    </div>
  );
}

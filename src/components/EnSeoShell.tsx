import Link from "next/link";
import { ArrowRight, BookOpen, Compass, Globe, GraduationCap, Library, Music2, Zap } from "lucide-react";
import { EnLocaleLock } from "@/components/EnLocaleLock";

const EN_NAV = [
  { href: "/en", label: "Overview" },
  { href: "/en/library", label: "Kana 104" },
  { href: "/en/vocab", label: "512 Vocab" },
  { href: "/en/grammar", label: "Grammar Lab" },
  { href: "/en/exam", label: "JLPT N5–N3" },
  { href: "/en/story", label: "MV Lyrics" },
];

export function EnSeoShell({
  currentPath,
  zhHref,
  launchHref,
  launchLabel,
  children,
}: {
  currentPath: string;
  zhHref: string;
  launchHref: string;
  launchLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-[#060d1f] text-slate-100" lang="en">
      <EnLocaleLock />
      {/* Sharp KUJIRA Editorial Navigation Header */}
      <header className="sticky top-0 z-30 border-b-2 border-white/20 bg-[#060d1f]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/en" className="flex items-center gap-2.5 font-black tracking-tight text-white">
              <span className="grid h-8 w-8 -skew-x-12 place-items-center border-2 border-[#050a18] bg-[#ffe135] font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
                <span className="skew-x-12">鯨</span>
              </span>
              <span className="tracking-wide">
                KUJIRA <span className="border border-[#00d4ff]/50 bg-[#00d4ff]/15 px-1.5 py-0.5 font-mono text-[10px] font-black text-[#7dd3fc]">EN</span>
              </span>
            </Link>

            <nav aria-label="English navigation" className="hidden items-center gap-1 md:flex">
              {EN_NAV.map((item) => {
                const active = currentPath === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`border px-2.5 py-1 font-mono text-xs font-black transition-colors ${
                      active
                        ? "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                        : "border-transparent text-slate-300 hover:border-white/25 hover:bg-[#081228] hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={zhHref}
              hrefLang="zh-CN"
              className="inline-flex h-8 items-center gap-1 border-2 border-white/25 bg-[#081228] px-2.5 font-mono text-xs font-black text-slate-200 transition-colors hover:border-[#ffe135] hover:text-[#ffe135]"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>中文</span>
            </Link>
            <Link
              href={launchHref}
              className="inline-flex h-8 items-center gap-1 border-2 border-[#050a18] bg-[#ffe135] px-3 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b] transition-colors hover:bg-white"
            >
              <span>{launchLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Pure-English Semantic Content */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>

      {/* Cross-Module Quick Links & Footer */}
      <footer className="mt-10 border-t border-white/12 bg-[#050a18] py-8 text-xs text-slate-400">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <div className="font-black text-white">KUJIRA — Free Japanese Learning Platform</div>
              <p className="mt-2 leading-relaxed text-slate-400">
                Zero login, zero paywalls, 6,893 native 3.0 Japanese MP3 audio clips. Learn Hiragana &amp; Katakana,
                512 Japan travel words, verb conjugations, JLPT N5–N3 mock exams, and mora-synced Japanese songs.
              </p>
            </div>
            <div>
              <div className="font-black text-white">English Study Guides</div>
              <ul className="mt-2 space-y-1.5">
                <li>
                  <Link href="/en/library" className="inline-flex items-center gap-1.5 hover:text-[#ffe135]">
                    <Library className="h-3.5 w-3.5" /> 104 Hiragana &amp; Katakana Audio Chart
                  </Link>
                </li>
                <li>
                  <Link href="/en/vocab" className="inline-flex items-center gap-1.5 hover:text-[#ffe135]">
                    <Zap className="h-3.5 w-3.5" /> 512 Japan Survival Vocabulary Words
                  </Link>
                </li>
                <li>
                  <Link href="/en/grammar" className="inline-flex items-center gap-1.5 hover:text-[#ffe135]">
                    <Compass className="h-3.5 w-3.5" /> Verb Conjugation Lab &amp; Particle Atlas
                  </Link>
                </li>
                <li>
                  <Link href="/en/exam" className="inline-flex items-center gap-1.5 hover:text-[#ffe135]">
                    <GraduationCap className="h-3.5 w-3.5" /> Free JLPT N5 / N4 / N3 Mock Exams
                  </Link>
                </li>
                <li>
                  <Link href="/en/story" className="inline-flex items-center gap-1.5 hover:text-[#ffe135]">
                    <Music2 className="h-3.5 w-3.5" /> Learn Japanese with Anime &amp; J-Pop Songs
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <div className="font-black text-white">Interactive App &amp; Info</div>
              <ul className="mt-2 space-y-1.5">
                <li>
                  <Link href="/?lang=en" className="inline-flex items-center gap-1.5 hover:text-[#7dd3fc]">
                    <BookOpen className="h-3.5 w-3.5" /> Open Interactive Web App (English UI)
                  </Link>
                </li>
                <li>
                  <Link href="/" hrefLang="zh-CN" className="hover:text-[#7dd3fc]">
                    中文版入口（Chinese Version）
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#7dd3fc]">
                    About KUJIRA
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-[#7dd3fc]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <a href="mailto:hello@wind7.cn" className="hover:text-[#7dd3fc]">
                    hello@wind7.cn
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-6 border-t border-white/10 pt-4 text-[11px] text-slate-500">
            © 2026 KUJIRA (japan.wind7.cn) · Free Interactive Japanese Self-Study Platform
          </div>
        </div>
      </footer>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Library } from "lucide-react";
import { DAKUON_LIST, SEION_LIST, YOON_LIST } from "@/data/gojuonFull";
import { getKanaMnemonic } from "@/data/kanaMnemonics";
import { EnSeoShell } from "@/components/EnSeoShell";
import { buildBilingualAlternates, buildEnBreadcrumbJsonLd } from "@/lib/enSeoSchema";
import { SITE_URL } from "@/lib/seoSchema";

export const metadata: Metadata = {
  title: "Complete 104 Hiragana & Katakana Chart with Romaji, Audio & Mnemonics",
  description:
    "Free complete Japanese Hiragana and Katakana chart covering all 46 Seion, 25 Dakuon/Handakuon, and 33 Yoon characters with romaji readings, kanji origins, visual English mnemonics, and click-to-hear native Japanese audio.",
  keywords: [
    "hiragana chart with audio",
    "katakana chart with romaji",
    "complete 104 Japanese kana chart",
    "hiragana mnemonics English",
    "dakuon and yoon Japanese chart",
    "learn hiragana katakana free",
  ],
  alternates: buildBilingualAlternates("/library", "/en/library", "en"),
  openGraph: {
    title: "Complete 104 Hiragana & Katakana Chart with Audio & Mnemonics | KUJIRA",
    description: "All 46 Seion, 25 Dakuon, and 33 Yoon Japanese kana with romaji, English mnemonics, and native audio.",
    url: `${SITE_URL}/en/library`,
    locale: "en_US",
  },
};

export default function EnLibraryPage() {
  const breadcrumb = buildEnBreadcrumbJsonLd([
    { name: "KUJIRA Home", path: "/en" },
    { name: "104 Hiragana & Katakana Chart", path: "/en/library" },
  ]);

  return (
    <EnSeoShell currentPath="/en/library" zhHref="/library" launchHref="/library?lang=en" launchLabel="Open Audio Chart">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      <section className="p5-shadow-lg relative overflow-hidden border-2 border-white bg-[#081228] p-6 sm:p-8">
        <span className="inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-3 py-1 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
          <span className="inline-flex skew-x-12 items-center gap-1.5">
            <Library className="h-3.5 w-3.5 text-[#ff2e5b]" /> 46 SEION · 25 DAKUON · 33 YOON = 104 KANA
          </span>
        </span>
        <h1 className="mt-3 text-2xl font-black text-white sm:text-4xl">
          Complete 104 Japanese Hiragana &amp; Katakana Chart with Romaji &amp; Mnemonics
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
          Every Japanese sound is built from 46 basic <strong>Seion</strong> characters, 25 voiced/p-sound{" "}
          <strong>Dakuon &amp; Handakuon</strong> characters, and 33 blended <strong>Yoon</strong> syllables. Study the
          full reference chart below, or open the interactive audio codex to hear native 3.0 pronunciation for every
          character.
        </p>
        <div className="mt-5">
          <Link
            href="/library?lang=en"
            className="inline-flex items-center gap-2 border-2 border-[#050a18] bg-[#ffe135] px-5 py-2.5 font-mono text-sm font-black text-[#050a18] shadow-[3px_3px_0_#ff2e5b] hover:bg-white"
          >
            <span>Open Interactive Click-to-Hear 104 Kana Codex</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 46 Seion Table with English Mnemonics */}
      <section className="mt-8">
        <h2 className="text-xl font-black text-white">1. Basic 46 Seion (Hiragana / Katakana / Romaji / Mnemonic)</h2>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
          {SEION_LIST.map((k) => {
            const m = getKanaMnemonic(k.romaji, k.hiragana, k.katakana);
            return (
              <div key={k.id} className="border-2 border-white/20 bg-[#081228] p-3 transition-colors hover:border-[#ffe135]">
                <div className="flex items-baseline justify-between">
                  <span className="jp text-2xl font-black text-white" lang="ja">
                    {k.hiragana} <span className="text-base font-bold text-slate-400">{k.katakana}</span>
                  </span>
                  <span className="font-mono text-xs font-black text-[#ffe135]">{k.romaji}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-slate-300">{m.hiraStoryEn}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 25 Dakuon & Handakuon */}
      <section className="mt-8">
        <h2 className="text-xl font-black text-white">2. Voiced Dakuon &amp; Handakuon (25 Characters)</h2>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-5">
          {DAKUON_LIST.map((k) => (
            <div key={k.id} className="flex items-center justify-between border-2 border-white/20 bg-[#081228] px-3 py-2.5">
              <span className="jp text-lg font-black text-white" lang="ja">
                {k.hiragana} <span className="text-sm text-slate-400">{k.katakana}</span>
              </span>
              <span className="font-mono text-xs font-black text-[#7dd3fc]">{k.romaji}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 33 Yoon */}
      <section className="mt-8">
        <h2 className="text-xl font-black text-white">3. Contracted Yoon Syllables (33 Characters)</h2>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {YOON_LIST.map((k) => (
            <div key={k.id} className="flex items-center justify-between border-2 border-white/20 bg-[#081228] px-3 py-2">
              <span className="jp text-base font-black text-white" lang="ja">
                {k.hiragana} <span className="text-xs text-slate-400">{k.katakana}</span>
              </span>
              <span className="font-mono text-[11px] font-black text-emerald-300">{k.romaji}</span>
            </div>
          ))}
        </div>
      </section>
    </EnSeoShell>
  );
}

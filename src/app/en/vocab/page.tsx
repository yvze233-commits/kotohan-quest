import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Volume2, Zap } from "lucide-react";
import { DAILY_VOCAB_PACKS } from "@/data/dailyVocabPacks";
import { EnSeoShell } from "@/components/EnSeoShell";
import { buildBilingualAlternates, buildEnBreadcrumbJsonLd } from "@/lib/enSeoSchema";
import { SITE_URL } from "@/lib/seoSchema";

export const metadata: Metadata = {
  title: "512 Survival Japanese Vocabulary Words for Travel & Daily Life (With Audio)",
  description:
    "Learn 512 high-frequency Japanese words across 16 real Japan scenarios—Convenience Store, Ramen Shop, Tokyo Trains, Hotel, Shopping, Izakaya, and Workplace—with pitch accent and 3-track native 3.0 Japanese MP3 audio.",
  keywords: [
    "512 Japanese survival vocabulary",
    "Japan travel Japanese phrases with audio",
    "convenience store Japanese phrases",
    "ramen shop Japanese vocabulary",
    "Japanese pitch accent vocabulary",
    "JLPT N5 N4 N3 daily vocabulary",
  ],
  alternates: buildBilingualAlternates("/vocab", "/en/vocab", "en"),
  openGraph: {
    title: "512 Survival Japanese Words across 16 Real-Life Japan Scenarios | KUJIRA",
    description: "Free interactive vocabulary deck with pitch accent, casual & polite example audio, guided flow, and speed rush quizzes.",
    url: `${SITE_URL}/en/vocab`,
    locale: "en_US",
    images: ["/art/vocab/pack-ramen.webp"],
  },
};

export default function EnVocabPage() {
  const breadcrumb = buildEnBreadcrumbJsonLd([
    { name: "KUJIRA Home", path: "/en" },
    { name: "512 Survival Japanese Vocabulary", path: "/en/vocab" },
  ]);

  return (
    <EnSeoShell currentPath="/en/vocab" zhHref="/vocab" launchHref="/vocab?lang=en" launchLabel="Open Vocab Deck">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      <section className="p5-shadow-lg relative overflow-hidden border-2 border-white bg-[#081228] p-6 sm:p-8">
        <span className="inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-3 py-1 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
          <span className="inline-flex skew-x-12 items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-[#ff2e5b]" /> 16 REAL JAPAN SCENES · 512 WORDS · 3-TRACK AUDIO
          </span>
        </span>
        <h1 className="mt-3 text-2xl font-black text-white sm:text-4xl">
          512 Survival Japanese Vocabulary Words for Travel &amp; Daily Life
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
          Stop memorizing random textbook lists. Every word in KUJIRA&apos;s 512-word survival deck is grouped into 16
          practical Japanese situations—from checking out at a Japanese convenience store (<em>konbini</em>) and ordering
          ramen to navigating Tokyo trains and speaking polite business Japanese. Each entry includes{" "}
          <strong>pitch accent markers</strong>, <strong>standard narrator audio</strong>,{" "}
          <strong>casual conversational examples</strong>, and <strong>polite keigo examples</strong>.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/vocab?lang=en"
            className="inline-flex items-center gap-2 border-2 border-[#050a18] bg-[#ffe135] px-5 py-2.5 font-mono text-sm font-black text-[#050a18] shadow-[3px_3px_0_#ff2e5b] hover:bg-white"
          >
            <Volume2 className="h-4 w-4" />
            <span>Launch Interactive 512-Word Audio Deck</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-black text-white">All 16 Japanese Vocabulary Scenario Packs</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {DAILY_VOCAB_PACKS.map((pack) => (
            <article key={pack.id} className="p5-shadow-sm border-2 border-white/25 bg-[#081228] p-5 transition-colors hover:border-[#ffe135]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-black text-white">
                  {pack.emoji} {pack.no}. {pack.titleEn}
                </h3>
                <span className="border border-[#00d4ff]/40 bg-[#00d4ff]/12 px-2 py-0.5 font-mono text-[11px] font-black text-[#7dd3fc]">
                  {pack.levelRange} · {pack.words.length} words
                </span>
              </div>
              <ul className="mt-3 divide-y divide-white/10 text-xs">
                {pack.words.slice(0, 4).map((w) => (
                  <li key={w.id} className="flex items-baseline justify-between gap-2 py-1.5">
                    <span className="min-w-0">
                      <span className="jp font-black text-white" lang="ja">{w.jp}</span>{" "}
                      <span className="jp text-[#7dd3fc]" lang="ja">({w.kana})</span>{" "}
                      <span className="font-mono text-[10px] text-slate-400">{w.romaji}</span>
                    </span>
                    <span className="shrink-0 font-semibold text-[#ffe135]">{w.en}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 pt-1">
                <Link href="/vocab?lang=en" className="inline-flex items-center gap-1 text-xs font-bold text-[#7dd3fc] hover:underline">
                  Practice all {pack.words.length} words with audio <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </EnSeoShell>
  );
}

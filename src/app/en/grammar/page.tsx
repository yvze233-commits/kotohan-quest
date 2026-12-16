import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { CONJUGATION_ENTRIES, PARTICLE_ATLAS } from "@/data/grammarLabData";
import { EnSeoShell } from "@/components/EnSeoShell";
import { buildBilingualAlternates, buildEnBreadcrumbJsonLd } from "@/lib/enSeoSchema";
import { SITE_URL } from "@/lib/seoSchema";

export const metadata: Metadata = {
  title: "Japanese Verb Conjugation Lab & Particle Contrast Chart (N5–N3 Grammar)",
  description:
    "Interactive Japanese verb and adjective conjugation guide covering Godan (u-verbs), Ichidan (ru-verbs), Suru/Kuru irregulars, i/na-adjectives across 8 forms (masu, te, ta, nai, potential, volitional) plus core particle contrasts (wa vs ga, ni vs de).",
  keywords: [
    "Japanese verb conjugation chart",
    "Godan vs Ichidan verb conjugation",
    "Japanese te-form conjugation rules",
    "Japanese particles wa vs ga",
    "Japanese particles ni vs de",
    "JLPT N5 N4 N3 grammar guide",
  ],
  alternates: buildBilingualAlternates("/grammar", "/en/grammar", "en"),
  openGraph: {
    title: "Japanese Verb Conjugation Chart & Particle Contrast Atlas | KUJIRA",
    description: "Color-coded 8-form conjugations, wa/ga & ni/de particle contrasts, and timed grammar rhythm drills — 100% free.",
    url: `${SITE_URL}/en/grammar`,
    locale: "en_US",
  },
};

export default function EnGrammarPage() {
  const breadcrumb = buildEnBreadcrumbJsonLd([
    { name: "KUJIRA Home", path: "/en" },
    { name: "Japanese Verb Conjugation & Grammar Lab", path: "/en/grammar" },
  ]);

  return (
    <EnSeoShell currentPath="/en/grammar" zhHref="/grammar" launchHref="/grammar?lang=en" launchLabel="Open Grammar Lab">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      <section className="p5-shadow-lg relative overflow-hidden border-2 border-white bg-[#081228] p-6 sm:p-8">
        <span className="inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-3 py-1 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
          <span className="inline-flex skew-x-12 items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-[#ff2e5b]" /> 8-FORM CONJUGATION · PARTICLE ATLAS · 95 GRAMMAR PATTERNS
          </span>
        </span>
        <h1 className="mt-3 text-2xl font-black text-white sm:text-4xl">
          Japanese Verb Conjugation Lab &amp; Particle Contrast Guide
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
          Master Japanese conjugation patterns visually without memorizing endless charts. KUJIRA breaks down{" "}
          <strong>Godan (u-verbs)</strong>, <strong>Ichidan (ru-verbs)</strong>,{" "}
          <strong>Irregular verbs (する / 来る)</strong>, and <strong>い / な adjectives</strong> across 8 core forms with
          color-highlighted stems and endings, English memory hooks, native audio examples, and an 8-second timed
          Grammar Rhythm Battle.
        </p>
        <div className="mt-5">
          <Link
            href="/grammar?lang=en"
            className="inline-flex items-center gap-2 border-2 border-[#050a18] bg-[#ffe135] px-5 py-2.5 font-mono text-sm font-black text-[#050a18] shadow-[3px_3px_0_#ff2e5b] hover:bg-white"
          >
            <span>Start Interactive Conjugation &amp; Rhythm Battle</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Conjugation Reference Table */}
      <section className="mt-8">
        <h2 className="text-xl font-black text-white">Japanese Verb &amp; Adjective 8-Form Conjugation Reference</h2>
        <div className="mt-4 space-y-4">
          {CONJUGATION_ENTRIES.map((entry) => (
            <article key={entry.id} className="p5-shadow-sm border-2 border-white/25 bg-[#081228] p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="border border-[#00d4ff]/40 bg-[#00d4ff]/12 px-2 py-0.5 font-mono text-[10px] font-black text-[#7dd3fc]">
                    {entry.level} · {entry.groupTagEn}
                  </span>
                  <h3 className="jp mt-1.5 text-xl font-black text-white" lang="ja">
                    {entry.dict} <span className="text-sm font-semibold text-slate-400">({entry.kana} / {entry.romaji})</span> —{" "}
                    <span className="text-[#ffe135]">{entry.en}</span>
                  </h3>
                </div>
              </div>
              <p className="mt-2 border-l-4 border-[#ffe135] bg-[#060d1f] px-3 py-1.5 text-xs text-[#fef08a]">
                {entry.mnemonicEn}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {entry.forms.slice(0, 8).map((f) => (
                  <div key={f.key} className="border border-white/15 bg-[#060d1f] p-2.5">
                    <div className="font-mono text-[10px] font-bold text-slate-400">{f.labelEn}</div>
                    <div className="jp mt-0.5 text-sm font-black text-white" lang="ja">
                      {f.stem}
                      <span className="text-[#ffe135]">{f.ending}</span>
                    </div>
                    <div className="mt-1 line-clamp-1 text-[10px] text-slate-400">{f.exampleEn}</div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Particle Contrast Guide */}
      <section className="mt-10">
        <h2 className="text-xl font-black text-white">Essential Japanese Particle Contrasts (は vs が, に vs で, を vs へ)</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {PARTICLE_ATLAS.map((card) => (
            <article key={card.id} className="p5-shadow-sm border-2 border-white/25 bg-[#081228] p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-black text-white">{card.titleEn}</h3>
                <div className="flex gap-1">
                  {card.particles.map((p) => (
                    <span key={p} className="jp bg-[#ffe135] px-2 py-0.5 text-xs font-black text-[#050a18]" lang="ja">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{card.coreRuleEn}</p>
              <p className="mt-2 border-l-4 border-[#ff2e5b] bg-[#ff2e5b]/12 px-2.5 py-1.5 text-xs text-rose-200">
                Common trap: {card.trapEn}
              </p>
              <div className="mt-3 space-y-2">
                {card.pairs.map((pair, idx) => (
                  <div key={idx} className="border border-white/15 bg-[#060d1f] p-2.5 text-xs">
                    <div className="font-bold text-[#7dd3fc]">{pair.tagEn}</div>
                    <div className="jp mt-0.5 font-black text-white" lang="ja">{pair.jp}</div>
                    <div className="text-slate-300">{pair.en}</div>
                    <div className="mt-1 text-[11px] text-[#fef08a]">▸ {pair.noteEn}</div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </EnSeoShell>
  );
}

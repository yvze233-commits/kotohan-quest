import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Music2 } from "lucide-react";
import { ANIME_MEDIA_TRACKS } from "@/data/animeMediaData";
import { EnSeoShell } from "@/components/EnSeoShell";
import { buildBilingualAlternates, buildEnBreadcrumbJsonLd } from "@/lib/enSeoSchema";
import { SITE_URL } from "@/lib/seoSchema";

export const metadata: Metadata = {
  title: "Learn Japanese with Songs & Anime MVs — Mora-Synced Romaji Lyrics & Grammar",
  description:
    "Learn Japanese through frame-accurate mora-synchronized original J-Pop and anime music videos including MISIA — Everything (48 lines / 442 beats) and EGOIST — Euterpe (24 lines / 209 beats) with kana, romaji, 0.75× slow line looping, and live grammar breakdowns.",
  keywords: [
    "learn Japanese with songs",
    "MISIA Everything romaji lyrics Japanese study",
    "EGOIST Euterpe Japanese lyrics grammar",
    "Japanese mora sync karaoke",
    "learn Japanese with anime music videos",
  ],
  alternates: buildBilingualAlternates("/story", "/en/story", "en"),
  openGraph: {
    title: "Learn Japanese with Mora-Synced Anime & J-Pop Music Videos | KUJIRA",
    description: "Beat-by-beat mora karaoke lyrics with romaji, 0.75× slow line loop, and real-time Japanese grammar breakdowns.",
    url: `${SITE_URL}/en/story`,
    locale: "en_US",
  },
};

export default function EnStoryPage() {
  const breadcrumb = buildEnBreadcrumbJsonLd([
    { name: "KUJIRA Home", path: "/en" },
    { name: "Learn Japanese with Songs & MVs", path: "/en/story" },
  ]);

  return (
    <EnSeoShell currentPath="/en/story" zhHref="/story" launchHref="/story?lang=en" launchLabel="Open MV Stage">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      <section className="p5-shadow-lg relative overflow-hidden border-2 border-white bg-[#081228] p-6 sm:p-8">
        <span className="inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-3 py-1 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
          <span className="inline-flex skew-x-12 items-center gap-1.5">
            <Music2 className="h-3.5 w-3.5 text-[#ff2e5b]" /> 651 CALIBRATED MORA BEATS · 0.75× LOOP · LIVE GRAMMAR
          </span>
        </span>
        <h1 className="mt-3 text-2xl font-black text-white sm:text-4xl">
          Learn Japanese with Original Music Videos — Mora-Synced Lyrics &amp; Live Grammar
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
          Japanese is a mora-timed language where every kana occupies one rhythmic beat. KUJIRA&apos;s Anime &amp; J-Pop
          Music Stage synchronizes every single mora beat to the original vocal track—lighting up kana and romaji in
          real time while displaying instant grammar notes and key vocabulary right beneath each lyric line.
        </p>
        <div className="mt-5">
          <Link
            href="/story?lang=en"
            className="inline-flex items-center gap-2 border-2 border-[#050a18] bg-[#ffe135] px-5 py-2.5 font-mono text-sm font-black text-[#050a18] shadow-[3px_3px_0_#ff2e5b] hover:bg-white"
          >
            <span>Open Interactive MV Mora-Sync Stage</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="mt-8 space-y-6">
        {ANIME_MEDIA_TRACKS.map((track) => (
          <article key={track.id} className="p5-shadow-sm border-2 border-white/25 bg-[#081228] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="border border-[#00d4ff]/40 bg-[#00d4ff]/12 px-2 py-0.5 font-mono text-[10px] font-black text-[#7dd3fc]">
                  {track.catalogNo} · {track.level} · {track.durationLabel} · {track.acts.length} Synced Lines
                </span>
                <h2 className="mt-2 text-xl font-black text-white">
                  {track.artist} — {track.displayTitle}
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">{track.subtitleEn} ({track.animeEn})</p>
              </div>
              <Link
                href="/story?lang=en"
                className="inline-flex items-center gap-1.5 border-2 border-[#050a18] bg-[#ffe135] px-4 py-2 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b] hover:bg-white"
              >
                <span>Sing &amp; Study Track</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {track.acts.slice(0, 6).map((act) => (
                <div key={act.id} className="border border-white/15 bg-[#060d1f] p-3">
                  <div className="font-mono text-[10px] font-bold text-[#7dd3fc]">{act.sectionEn} · {act.labelEn}</div>
                  <div className="jp mt-1 text-sm font-black text-white" lang="ja">{act.jp}</div>
                  <div className="mt-0.5 text-xs text-slate-300">{act.en}</div>
                  <div className="mt-1.5 border-t border-white/10 pt-1.5 text-[11px] text-[#fef08a]">
                    <strong>{act.grammarTitleEn}:</strong> {act.grammarNoteEn}
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>
    </EnSeoShell>
  );
}

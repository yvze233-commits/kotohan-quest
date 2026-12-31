"use client";

import { useEffect, useRef, useState } from "react";
import { Clapperboard, Play, RotateCcw, Square, Volume2 } from "lucide-react";
import { getGrammar, getLesson, getSentence, SPECIAL_POINTS } from "@/data/course";
import { speakJapanese, stopJapanese } from "@/lib/audio";
import { useProgress } from "@/store/useProgress";
import { useStory } from "@/store/useStory";
import { SpeakButton } from "@/components/SpeakButton";
import KaraokeSentence from "@/components/KaraokeSentence";
import { WhaleCompanion } from "@/components/WhaleCompanion";

function unitArt(lessonId: string): string {
  const custom = getLesson(lessonId)?.content?.sceneImage;
  if (custom) return custom;
  const m = lessonId.match(/^n5-(\d+)$/);
  if (!m) return "/art/scenes/stage-n4.webp";
  const idx = Math.floor((Number(m[1]) - 1) / 2) % 6;
  return `/art/ui/unit-${idx + 1}.webp`;
}

/* ------------------------------ 语法公式工作台 ------------------------------ */

const PARTICLES = new Set(["は", "が", "を", "に", "で", "へ", "の", "と", "も", "か", "ね", "よ", "から"]);

function tokenTone(seg: string): string {
  const s = seg.trim();
  if (/^[はがをにでへのともかねよ]/.test(s) || PARTICLES.has(s.replace(/\(.*\)/, ""))) {
    return "border-sun/45 bg-sun/16 text-sun";
  }
  if (/です|ます|ください|たい|ましょう|でした/.test(s)) {
    return "border-ok/45 bg-ok/18 text-[#86efac]";
  }
  return "border-[#60a5fa]/40 bg-brand/25 text-[#93c5fd]";
}

function GrammarExampleText({ text, pattern }: { text: string; pattern: string }) {
  const targetParticles = [...PARTICLES].filter((p) => pattern.includes(p));
  const politeForms = ["たいですか", "ませんか", "ましょう", "ください", "でした", "ません", "たいです", "ですか", "です", "ます"];
  const tokens: { s: string; kind: "main" | "particle" | "polite" }[] = [];
  let i = 0;
  while (i < text.length) {
    const polite = politeForms.find((f) => text.startsWith(f, i));
    if (polite) {
      tokens.push({ s: polite, kind: "polite" });
      i += polite.length;
      continue;
    }
    const part = targetParticles.find((p) => text.startsWith(p, i));
    if (part && i > 0) {
      tokens.push({ s: part, kind: "particle" });
      i += part.length;
      continue;
    }
    const prev = tokens[tokens.length - 1];
    if (prev && prev.kind === "main") prev.s += text[i];
    else tokens.push({ s: text[i], kind: "main" });
    i += 1;
  }

  return (
    <>
      {tokens.map((tk, idx) =>
        tk.kind === "particle" ? (
          <mark key={idx} className="mx-0.5 rounded-md bg-sun/22 px-1.5 py-0.5 text-sun ring-1 ring-sun/45">
            {tk.s}
          </mark>
        ) : tk.kind === "polite" ? (
          <mark key={idx} className="ml-0.5 rounded-md bg-ok/22 px-1.5 py-0.5 text-[#86efac] ring-1 ring-ok/40">
            {tk.s}
          </mark>
        ) : (
          <span key={idx}>{tk.s}</span>
        )
      )}
    </>
  );
}

export function GrammarStep({ grammarId, lessonId }: { grammarId: string; lessonId: string }) {
  const g = getGrammar(grammarId)!;
  const slow = useProgress((s) => s.slowSpeech);
  const isVocal = (useStory((s) => s.lobbyUiTheme) ?? "paper") === "vocal";
  const formulaParts = g.structure
    .split(/\s*\+\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="animate-pop mx-auto max-w-4xl">
      <div className="mb-3 flex items-center justify-center gap-2.5 text-sm font-semibold text-white/70">
        {isVocal ? (
          <span className="vocal-chamfer-sm border border-[#39c5bb] bg-[#39c5bb]/18 px-3 py-0.5 font-mono text-xs font-black text-[#7ef9ff]">
            GRAMMAR // 核心句型
          </span>
        ) : (
          <span className="-skew-x-12 border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
            <span className="inline-block skew-x-12">核心句型</span>
          </span>
        )}
        <span>掌握这个公式，就能造出成百上千句日语</span>
      </div>

      <div className="grid gap-4 md:grid-cols-[1.05fr_1fr]">
        {/* 左栏：可视化语法积木 + 鲸鱼娘讲解 */}
        <div
          className={`flex flex-col overflow-hidden backdrop-blur-xl ${
            isVocal
              ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/94"
              : "p5-shadow-lg border-2 border-white/85 bg-[#060d1f]/96"
          }`}
        >
          <div className="keep-dark relative h-28 overflow-hidden border-b border-white/15">
            <img src={unitArt(lessonId)} alt="" className="h-full w-full object-cover" draggable={false} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-[#060d1f]/50 to-transparent" />
            <div className="absolute inset-x-5 bottom-3 text-white">
              <div className="jp text-2xl font-black [text-shadow:0_2px_10px_rgba(15,27,61,.55)] sm:text-[26px]" lang="ja">
                {g.pattern}
              </div>
              <div className="text-xs font-black text-[#ffe135]">{g.title}</div>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-4 p-5">
            <div>
              <p className="text-[15px] font-medium leading-relaxed text-white/88">{g.meaning}</p>

              {/* 积木化句型结构 */}
              <div className="mt-4 border-2 border-white/20 bg-[#081228] p-3.5">
                <div className="mb-2 font-mono text-[10px] font-black uppercase tracking-wider text-white/55">
                  FORMULA // 句子积木公式
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {formulaParts.map((part, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <span className={`jp border-2 px-3 py-1 text-sm font-black ${tokenTone(part)}`} lang="ja">
                        {part}
                      </span>
                      {i < formulaParts.length - 1 && <span className="font-mono text-xs font-black text-white/50">+</span>}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <WhaleCompanion pose="study" badge="避坑口诀" text={g.explanation} compact />
          </div>
        </div>

        {/* 右栏：真实日剧/日常例句音频卡 */}
        <div
          className={`flex flex-col justify-between p-5 backdrop-blur-xl ${
            isVocal
              ? "vocal-chamfer border border-[#39c5bb]/55 bg-[#061822]/94"
              : "p5-shadow-lg border-2 border-white/85 bg-[#060d1f]/96"
          }`}
        >
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-black text-white">
                <Clapperboard className="h-4 w-4 text-[#7dd3fc]" />
                <span>真实场景例句</span>
              </div>
              <span className="font-mono text-[11px] font-bold text-white/55">点击整张卡听发音</span>
            </div>

            <div className="space-y-3">
              {g.examples.map((ex, i) => (
                <div
                  key={ex.jp}
                  role="button"
                  tabIndex={0}
                  onClick={() => speakJapanese(ex.kana, slow)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      speakJapanese(ex.kana, slow);
                    }
                  }}
                  className="group flex cursor-pointer items-start gap-3 border-2 border-white/18 bg-[#081228] p-3.5 transition-all hover:border-[#ffe135]"
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center bg-[#ffe135] font-mono text-xs font-black text-[#050a18]">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="jp text-lg font-black leading-snug text-white" lang="ja">
                      <KaraokeSentence
                        text={ex.jp}
                        altMatchText={ex.kana}
                        role="narrator"
                        fallbackNode={<GrammarExampleText text={ex.jp} pattern={g.pattern} />}
                      />
                    </div>
                    <div className="jp mt-0.5 text-xs text-white/58" lang="ja">
                      {ex.kana}
                    </div>
                    <div className="mt-1.5 text-sm font-semibold text-white/85">{ex.zh}</div>
                  </div>
                  <SpeakButton text={ex.kana} size="sm" />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3 border-t border-white/15 pt-3 font-mono text-[11px] font-bold text-white/60">
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 bg-[#00d4ff]" /> 主干词
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 bg-[#ffe135]" /> 关键助词
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 bg-[#34d399]" /> 句尾礼貌形
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ 电影字幕拼句台 ------------------------------ */

export function BuildStep({
  sentenceId,
  lessonId,
  picked,
  setPicked,
  checked,
  correct,
}: {
  sentenceId: string;
  lessonId: string;
  picked: number[];
  setPicked: (p: number[]) => void;
  checked: boolean;
  correct: boolean;
}) {
  const s = getSentence(sentenceId)!;
  const slow = useProgress((st) => st.slowSpeech);
  const isVocal = (useStory((st) => st.lobbyUiTheme) ?? "paper") === "vocal";
  const [order] = useState(() => {
    const idx = s.tokens.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx;
  });

  const isParticle = (t: string) => PARTICLES.has(t);

  return (
    <div className="animate-pop mx-auto max-w-2xl">
      <div className="mb-3 text-center">
        {isVocal ? (
          <span className="vocal-chamfer-sm inline-block border border-[#39c5bb] bg-[#39c5bb]/18 px-3 py-0.5 font-mono text-xs font-black text-[#7ef9ff]">
            BUILD // 语序拼装
          </span>
        ) : (
          <span className="inline-block -skew-x-12 border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
            <span className="inline-block skew-x-12">语序拼装</span>
          </span>
        )}
        <h2 className="mt-2 text-lg font-black text-white sm:text-xl">把词语排成地道的日语句子</h2>
      </div>

      {/* 场景字幕条 */}
      <div
        className={`keep-dark relative overflow-hidden bg-ink ${
          isVocal
            ? "vocal-chamfer border border-[#39c5bb]"
            : "p5-shadow-lg border-2 border-white/85"
        }`}
      >
        <img src={unitArt(lessonId)} alt="" className="h-28 w-full object-cover opacity-75 sm:h-32" draggable={false} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f]/95 via-[#060d1f]/45 to-transparent" />
        <div className="absolute inset-x-5 bottom-3.5 flex items-end justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] font-black text-[#ffe135]">TARGET LINE // 目标台词</span>
            <div className="mt-0.5 text-lg font-black text-white sm:text-xl">「{s.zh}」</div>
          </div>
          {picked.length > 0 && !checked && (
            <button
              type="button"
              onClick={() => setPicked([])}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-white/35 bg-[#060d1f]/85 px-3 py-1.5 text-xs font-black text-white hover:border-[#ffe135] hover:text-[#ffe135]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> 清空
            </button>
          )}
        </div>
      </div>

      {/* 磁吸拼句轨道 */}
      <div
        className={`mt-4 flex min-h-[96px] flex-wrap content-center items-center gap-2 border-2 p-4 transition-colors ${
          checked
            ? correct
              ? "border-ok/80 bg-ok/16"
              : "border-bad/80 bg-bad/16"
            : "border-dashed border-white/30 bg-[#060d1f]/90"
        }`}
      >
        {picked.length === 0 ? (
          <div className="mx-auto flex items-center gap-2 text-sm font-medium text-white/60">
            <span>按日语语序点选下方词块</span>
            <span className="border border-[#ffe135]/40 bg-[#ffe135]/15 px-2.5 py-0.5 font-mono text-[11px] font-black text-[#ffe135]">
              动词放最后
            </span>
          </div>
        ) : (
          picked.map((ti, pi) => {
            const tk = s.tokens[ti];
            return (
              <button
                key={`${ti}-${pi}`}
                type="button"
                disabled={checked}
                onClick={() => setPicked(picked.filter((_, j) => j !== pi))}
                className={`option px-3.5 py-2 ${isParticle(tk.t) ? "border-sun/60 bg-sun/18" : ""}`}
              >
                <span className={`jp block text-lg font-black ${isParticle(tk.t) ? "text-sun" : "text-white"}`} lang="ja">
                  {tk.t}
                </span>
                <span className="block text-[10px] font-semibold text-white/60">{tk.zh}</span>
              </button>
            );
          })
        )}
      </div>

      {/* 候选词块托盘 */}
      <div className="mt-4 flex flex-wrap justify-center gap-2.5">
        {order.map((ti) => {
          const used = picked.includes(ti);
          const t = s.tokens[ti];
          const particle = isParticle(t.t);
          return (
            <button
              key={ti}
              type="button"
              disabled={used || checked}
              onClick={() => {
                speakJapanese(t.t, slow);
                setPicked([...picked, ti]);
              }}
              className={`option px-4 py-2.5 ${used ? "pointer-events-none opacity-20" : ""} ${
                particle ? "border-sun/55 bg-sun/15" : ""
              }`}
            >
              <span className={`jp block text-lg font-black ${particle ? "text-sun" : "text-white"}`} lang="ja">
                {t.t}
              </span>
              <span className="block text-[11px] font-medium text-white/60">{t.zh}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** 词块按文字比较（重复助词可互换） */
export function isBuildCorrect(sentenceId: string, picked: number[]): boolean {
  const s = getSentence(sentenceId)!;
  return picked.length === s.tokens.length && picked.every((ti, i) => s.tokens[ti].t === s.tokens[i].t);
}

/* ------------------------------ 分屏视觉小说阅读 ------------------------------ */

export function ReadingStep({ lessonId }: { lessonId: string }) {
  const r = getLesson(lessonId)!.content!.reading!;
  const slow = useProgress((s) => s.slowSpeech);
  const isVocal = (useStory((s) => s.lobbyUiTheme) ?? "paper") === "vocal";
  const [showZh, setShowZh] = useState(false);
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const playingAll = useRef(false);
  const speakers = [...new Set(r.lines.map((l) => l.speaker))];

  const timerSeq = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      playingAll.current = false;
      if (timerSeq.current !== null) window.clearTimeout(timerSeq.current);
      stopJapanese();
    };
  }, []);

  const stopAll = () => {
    playingAll.current = false;
    setPlayingIdx(null);
    if (timerSeq.current !== null) {
      window.clearTimeout(timerSeq.current);
      timerSeq.current = null;
    }
    stopJapanese();
  };

  const playSequence = () => {
    if (playingAll.current) {
      stopAll();
      return;
    }
    playingAll.current = true;
    const playLine = (i: number) => {
      if (!playingAll.current || i >= r.lines.length) {
        playingAll.current = false;
        setPlayingIdx(null);
        return;
      }
      setPlayingIdx(i);
      speakJapanese(r.lines[i].kana, slow, () => {
        if (!playingAll.current) return;
        timerSeq.current = window.setTimeout(() => playLine(i + 1), 350);
      });
    };
    playLine(0);
  };

  return (
    <div className="animate-pop mx-auto max-w-4xl">
      <div
        className={`overflow-hidden backdrop-blur-xl md:grid md:max-h-[540px] md:grid-cols-[290px_1fr] ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/94"
            : "p5-shadow-lg border-2 border-white/85 bg-[#060d1f]/96"
        }`}
      >
        {/* 左栏：海街剧场海报 + 连播控制 */}
        <div className="keep-dark relative flex min-h-[210px] flex-col justify-end overflow-hidden bg-ink p-5 md:min-h-[420px]">
          <img
            src={r.image || unitArt(lessonId)}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f]/95 via-[#060d1f]/55 to-[#060d1f]/20" />
          <div className="relative z-10 text-white">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 font-mono text-[11px] font-black ${
                isVocal ? "vocal-chamfer-sm bg-[#39c5bb] text-[#05141c]" : "bg-[#ffe135] text-[#050a18]"
              }`}
            >
              <Clapperboard className="h-3 w-3" /> SCENE // 实景小剧场
            </span>
            <h2 className="mt-2 text-xl font-black leading-snug">{r.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-white/82">{r.scene}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={playSequence}
                className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#050a18] bg-[#ffe135] px-3.5 py-2 text-xs font-black text-[#050a18] transition-colors hover:bg-white"
              >
                {playingIdx !== null ? <Square className="h-3.5 w-3.5 fill-current text-[#ff2e5b]" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                {playingIdx !== null ? "停止连播" : "连播整段对话"}
              </button>
              <button
                type="button"
                onClick={() => setShowZh((v) => !v)}
                className="inline-flex cursor-pointer items-center border border-white/40 bg-[#060d1f]/80 px-3 py-2 text-xs font-black text-white hover:border-[#ffe135] hover:text-[#ffe135]"
              >
                {showZh ? "隐藏中文" : "显示中文"}
              </button>
            </div>
          </div>
        </div>

        {/* 右栏：互动脚本流 */}
        <div className="flex flex-col space-y-3 p-5 sm:p-6 md:overflow-y-auto [scrollbar-color:rgba(255,255,255,0.2)_transparent] [scrollbar-width:thin]">
          {r.lines.map((l, i) => {
            const right = speakers.indexOf(l.speaker) % 2 === 1;
            const isWhale = l.speaker.includes("汐") || l.speaker.includes("鲸");
            const active = playingIdx === i;
            return (
              <div
                key={i}
                onClick={() => {
                  stopAll();
                  setPlayingIdx(i);
                  speakJapanese(l.kana, slow);
                }}
                className={`flex cursor-pointer items-end gap-2.5 ${right ? "flex-row-reverse" : ""}`}
              >
                <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden border-2 border-white/75 bg-[#081228] text-xs font-black text-white">
                  {isWhale ? (
                    <img src="/art/chibi-read.webp" alt="" className="h-full w-full scale-120 object-cover object-top" />
                  ) : (
                    l.speaker.slice(0, 1)
                  )}
                </div>
                <div className={`max-w-[82%] ${right ? "items-end text-right" : "items-start text-left"}`}>
                  <div className="mb-0.5 px-1 font-mono text-[11px] font-bold text-white/60">{l.speaker}</div>
                  <div
                    className={`flex items-start gap-2.5 border-2 px-4 py-3 text-left transition-all ${
                      active
                        ? "border-[#ffe135] bg-[#ffe135]/14 shadow-[3px_3px_0_#ff2e5b]"
                        : right
                        ? "border-[#00d4ff]/45 bg-[#081228] hover:border-[#00d4ff]"
                        : "border-white/20 bg-[#081228] hover:border-white/45"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="jp text-[16px] font-bold leading-relaxed text-white" lang="ja">
                        <KaraokeSentence text={l.jp} altMatchText={l.kana} role="narrator" autoScroll />
                      </div>
                      {showZh && <div className="mt-1 text-xs font-medium text-white/78">{l.zh}</div>}
                      {l.note && (
                        <div className="mt-1.5 border-l-2 border-[#00d4ff] bg-[#060d1f] px-2.5 py-1 text-[11px] font-semibold text-[#7dd3fc]">
                          {l.note}
                        </div>
                      )}
                    </div>
                    <SpeakButton text={l.kana} size="sm" className="mt-0.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ 日语节拍（拍/Mora）可视化教学 ------------------------------ */

function splitMora(jp: string): string[] {
  const out: string[] = [];
  for (const ch of jp) {
    if ("ゃゅょャュョ".includes(ch) && out.length > 0) {
      out[out.length - 1] += ch;
    } else {
      out.push(ch);
    }
  }
  return out;
}

export function SpecialStep({ index }: { index: number }) {
  const p = SPECIAL_POINTS[index];
  const slow = useProgress((s) => s.slowSpeech);
  const isVocal = (useStory((s) => s.lobbyUiTheme) ?? "paper") === "vocal";
  const [activeEx, setActiveEx] = useState(0);
  const [beat, setBeat] = useState(-1);
  const timerRef = useRef<number[]>([]);

  useEffect(() => {
    return () => timerRef.current.forEach((id) => window.clearTimeout(id));
  }, []);

  const playExample = (i: number) => {
    setActiveEx(i);
    const ex = p.examples[i];
    speakJapanese(ex.jp, slow);
    timerRef.current.forEach((id) => window.clearTimeout(id));
    timerRef.current = [];
    const morae = splitMora(ex.jp);
    const stepMs = slow ? 270 : 190;
    morae.forEach((_, bi) => {
      timerRef.current.push(window.setTimeout(() => setBeat(bi), bi * stepMs));
    });
    timerRef.current.push(window.setTimeout(() => setBeat(-1), morae.length * stepMs + 220));
  };

  const cur = p.examples[activeEx];
  const morae = splitMora(cur.jp);

  return (
    <div className="animate-pop mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-center gap-2 text-sm font-semibold text-white/65">
        {isVocal ? (
          <span className="vocal-chamfer-sm border border-[#39c5bb] bg-[#39c5bb]/18 px-3 py-0.5 font-mono text-xs font-black text-[#7ef9ff]">
            MORA // 发音节拍 {index + 1} / {SPECIAL_POINTS.length}
          </span>
        ) : (
          <span className="-skew-x-12 border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
            <span className="inline-block skew-x-12">
              发音节拍 {index + 1} / {SPECIAL_POINTS.length}
            </span>
          </span>
        )}
      </div>

      <div
        className={`overflow-hidden backdrop-blur-xl ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/94"
            : "p5-shadow-lg border-2 border-white/85 bg-[#060d1f]/96"
        }`}
      >
        <div className="keep-dark relative h-28 overflow-hidden border-b border-white/15">
          <img src="/art/ui/prompt-listen.webp" alt="" className="h-full w-full object-cover" draggable={false} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-[#060d1f]/50 to-transparent" />
          <h2 className="jp absolute inset-x-6 bottom-3.5 text-2xl font-black text-white [text-shadow:0_2px_10px_rgba(15,27,61,.55)]" lang="ja">
            {p.title}
          </h2>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-[15px] leading-relaxed text-white/85">{p.rule}</p>

          {/* 节拍可视化条 */}
          <div className="mt-5 border-2 border-white/20 bg-[#081228] p-4 text-center">
            <div className="mb-2.5 flex items-center justify-center gap-2 font-mono text-xs font-bold text-white/65">
              <span>节拍拆解：{morae.length} 拍</span>
              <span>·</span>
              <span className="text-[#ffe135]">
                {cur.romaji}（{cur.zh}）
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {morae.map((m, mi) => {
                const special = m === "っ" || m === "ー" || m === "ん";
                const lit = beat === mi;
                return (
                  <div
                    key={mi}
                    className={`flex h-14 min-w-[52px] flex-col items-center justify-center border-2 px-2.5 transition-all duration-150 ${
                      lit
                        ? special
                          ? "scale-110 border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                          : "scale-110 border-[#050a18] bg-[#00d4ff] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                        : special
                        ? "border-[#ffe135]/65 bg-[#ffe135]/15 text-[#ffe135]"
                        : "border-white/20 bg-[#060d1f] text-white"
                    }`}
                  >
                    <span className="jp text-xl font-black leading-none" lang="ja">
                      {m}
                    </span>
                    <span
                      className={`mt-1 text-[10px] font-bold ${
                        lit ? (special ? "text-ink/80" : "text-white/95") : special ? "text-sun/85" : "text-white/55"
                      }`}
                    >
                      {m === "っ" ? "停顿" : m === "ー" ? "拉长" : `第${mi + 1}拍`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3 个可点按示范词 */}
          <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
            {p.examples.map((ex, i) => (
              <button
                key={ex.jp}
                type="button"
                onClick={() => playExample(i)}
                data-state={activeEx === i ? "selected" : undefined}
                className="option flex flex-col items-center px-3 py-3.5"
              >
                <span className="flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5 text-[#7dd3fc]" />
                  <span className="jp text-xl font-black text-white" lang="ja">
                    {ex.jp}
                  </span>
                </span>
                <span className="mt-1 text-xs font-semibold text-white/60">
                  {ex.romaji} · {ex.zh}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

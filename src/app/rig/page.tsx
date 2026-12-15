"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  Layers,
  Mic,
  Sparkles,
  Upload,
  Volume2,
  Wand2,
} from "lucide-react";
import { GAL_CHARACTERS, GAL_OUTFITS, type GalCharId } from "@/data/galgameTypes";
import { speakGalgame } from "@/lib/audio";
import {
  Anime25DActor,
  RIG_EXPRESSIONS,
  type RigDiagnostics,
  type RigExpression,
} from "@/components/rig/Anime25DActor";

const VOICE_SAMPLES: Record<GalCharId, { label: string; jp: string; kana: string; expr: RigExpression }[]> = {
  shio: [
    {
      label: "海街初遇问候",
      jp: GAL_OUTFITS.default.previewLine.shio.jp,
      kana: GAL_OUTFITS.default.previewLine.shio.kana,
      expr: "happy",
    },
    {
      label: "元气冲刺呼喊",
      jp: GAL_OUTFITS.school.previewLine.shio.jp,
      kana: GAL_OUTFITS.school.previewLine.shio.kana,
      expr: "winkL",
    },
    {
      label: "咖啡特调招呼",
      jp: GAL_OUTFITS.cafe.previewLine.shio.jp,
      kana: GAL_OUTFITS.cafe.previewLine.shio.kana,
      expr: "smile",
    },
    {
      label: "夏夜害羞问候",
      jp: GAL_OUTFITS.yukata.previewLine.shio.jp,
      kana: GAL_OUTFITS.yukata.previewLine.shio.kana,
      expr: "shy",
    },
  ],
  phoebe: [
    {
      label: "优雅初见自我介绍",
      jp: GAL_OUTFITS.default.previewLine.phoebe.jp,
      kana: GAL_OUTFITS.default.previewLine.phoebe.kana,
      expr: "neutral",
    },
    {
      label: "温柔学园鼓励",
      jp: GAL_OUTFITS.school.previewLine.phoebe.jp,
      kana: GAL_OUTFITS.school.previewLine.phoebe.kana,
      expr: "smile",
    },
    {
      label: "咖啡馆敬语接待",
      jp: GAL_OUTFITS.cafe.previewLine.phoebe.jp,
      kana: GAL_OUTFITS.cafe.previewLine.phoebe.kana,
      expr: "happy",
    },
    {
      label: "夏夜浴衣轻语",
      jp: GAL_OUTFITS.yukata.previewLine.phoebe.jp,
      kana: GAL_OUTFITS.yukata.previewLine.phoebe.kana,
      expr: "shy",
    },
  ],
};

const STUDIO_BGS = [
  { id: "station", label: "樱花小站", src: "/art/galgame/bg/bg-seaside-station.webp" },
  { id: "book", label: "雨夜古书", src: "/art/galgame/bg/bg-rainy-bookstore.webp" },
  { id: "fireworks", label: "烟花海湾", src: "/art/galgame/bg/bg-fireworks-harbor.webp" },
  { id: "dark", label: "纯暗工作台", src: "" },
];

export default function RigStudioPage() {
  const [char, setChar] = useState<GalCharId>("shio");
  const [expression, setExpression] = useState<RigExpression>("neutral");
  const [autoTalkDemo, setAutoTalkDemo] = useState(false);
  const [bgId, setBgId] = useState("book");
  const [diag, setDiag] = useState<RigDiagnostics | null>(null);
  const [customPsd, setCustomPsd] = useState<{ buffer: ArrayBuffer; key: string; name: string } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [mobileRigTab, setMobileRigTab] = useState<"expr" | "voice" | "scene">("expr");
  const [isDesktop, setIsDesktop] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const bgObj = STUDIO_BGS.find((b) => b.id === bgId) ?? STUDIO_BGS[1];
  const charMeta = GAL_CHARACTERS[char];

  const handleLoadPsdFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".psd")) return;
    const buffer = await file.arrayBuffer();
    setCustomPsd({ buffer, key: `${file.name}-${Date.now()}`, name: file.name });
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const f = e.dataTransfer.files?.[0];
        if (f) handleLoadPsdFile(f);
      }}
      className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#0a1228] text-white"
    >
      {/* 背景层 */}
      {bgObj.src && (
        <div className="pointer-events-none absolute inset-0">
          <img src={bgObj.src} alt="" className="h-full w-full object-cover opacity-55" draggable={false} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#091124]/65 via-[#091124]/40 to-[#091124]/88" />
        </div>
      )}

      {/* 顶栏 */}
      <header className="relative z-30 flex shrink-0 items-center justify-between gap-2 border-b border-white/12 bg-ink/75 px-3 py-2 backdrop-blur-xl sm:px-5 sm:py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/"
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 text-[11px] font-extrabold text-white hover:bg-white hover:text-ink sm:h-8 sm:px-3 sm:text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> 返回大厅
          </Link>
          <h1 className="hidden items-center gap-1.5 rounded-full bg-sun px-2.5 py-1 text-[11px] font-black text-ink sm:inline-flex">
            <Wand2 className="h-3.5 w-3.5" /> Myriad 同款 2.5D 形象与动作工坊
          </h1>
          <span className="hidden text-xs font-semibold text-white/65 lg:inline">
            Anime2.5DRig WebGL · 纯前端 60fps 实时绑定
          </span>
        </div>

        {/* 角色切换 + 背景切换 */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border border-white/20 bg-black/35 p-1">
            {(["shio", "phoebe"] as GalCharId[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setChar(c);
                  setCustomPsd(null);
                  setExpression("neutral");
                }}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-black transition-colors ${
                  char === c && !customPsd ? "bg-white text-ink shadow-sm" : "text-white/75 hover:text-white"
                }`}
              >
                {c === "shio" ? "🐳 鲸鱼娘 · 汐" : "🎀 菲比"}
              </button>
            ))}
          </div>

          <div className="hidden items-center gap-1 rounded-full border border-white/15 bg-black/30 p-1 sm:flex">
            {STUDIO_BGS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBgId(b.id)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-bold ${
                  bgId === b.id ? "bg-brand text-white" : "text-white/70 hover:text-white"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* 手机端单屏 2.5D 工坊（仅 < md 时挂载，避免同时创建双 WebGL 上下文重复解析 PSD） */}
      {!isDesktop && (
      <div className="relative z-20 flex min-h-0 flex-1 flex-col justify-between gap-2 overflow-hidden p-3 md:hidden">
        <section className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-black/25 backdrop-blur-sm">
          <span className="pointer-events-none absolute left-2.5 top-2.5 z-20 rounded-full border border-white/20 bg-ink/75 px-2.5 py-0.5 text-[10px] font-black text-sun">
            {charMeta.name} · 60fps
          </span>
          <Anime25DActor
            char={char}
            psdUrl={`/art/rig/${char}.psd`}
            customPsdBuffer={customPsd}
            expression={expression}
            autoTalkDemo={autoTalkDemo}
            onLoaded={setDiag}
            className="h-full max-h-[42dvh] w-auto max-w-[82vw]"
          />
        </section>

        {/* 底部切换台（表情 / 语音 / 场景） */}
        <div className="shrink-0 rounded-2xl border border-white/20 bg-ink/88 p-2.5 backdrop-blur-xl">
          <div className="mb-2 grid grid-cols-3 gap-1">
            {(
              [
                ["expr", "表情动作"],
                ["voice", "语音口型"],
                ["scene", "背景 / PSD"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={`mr-${k}`}
                type="button"
                onClick={() => setMobileRigTab(k)}
                className={`cursor-pointer rounded-lg py-1 text-[11px] font-black ${
                  mobileRigTab === k ? "bg-sun text-ink" : "bg-white/10 text-white/75"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mobileRigTab === "expr" && (
            <div className="grid grid-cols-3 gap-1.5">
              {RIG_EXPRESSIONS.map((ex) => (
                <button
                  key={`m-ex-${ex.id}`}
                  type="button"
                  onClick={() => setExpression(ex.id)}
                  className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg border py-1.5 text-[11px] font-black ${
                    expression === ex.id ? "border-sun bg-sun text-ink" : "border-white/15 bg-white/5 text-white"
                  }`}
                >
                  <span>{ex.emoji}</span>
                  <span>{ex.label}</span>
                </button>
              ))}
            </div>
          )}

          {mobileRigTab === "voice" && (
            <div className="grid grid-cols-2 gap-1.5">
              {VOICE_SAMPLES[char].map((s) => (
                <button
                  key={`m-vs-${s.label}`}
                  type="button"
                  onClick={() => {
                    setExpression(s.expr);
                    speakGalgame(char, s.kana, false);
                  }}
                  className="cursor-pointer rounded-lg border border-white/15 bg-white/5 px-2.5 py-2 text-left text-[11px] font-bold text-white"
                >
                  <div className="text-[10px] font-black text-sun">{s.label}</div>
                  <div className="jp truncate text-[11px]" lang="ja">{s.jp}</div>
                </button>
              ))}
            </div>
          )}

          {mobileRigTab === "scene" && (
            <div className="space-y-1.5">
              <div className="grid grid-cols-4 gap-1">
                {STUDIO_BGS.map((b) => (
                  <button
                    key={`m-bg-${b.id}`}
                    type="button"
                    onClick={() => setBgId(b.id)}
                    className={`cursor-pointer rounded-lg py-1.5 text-[10px] font-black ${
                      bgId === b.id ? "bg-brand text-white" : "bg-white/10 text-white/75"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAutoTalkDemo((v) => !v)}
                className={`w-full cursor-pointer rounded-lg py-1.5 text-xs font-black ${
                  autoTalkDemo ? "bg-ok text-white" : "bg-white/12 text-white"
                }`}
              >
                {autoTalkDemo ? "🎙️ 演示口型 ON" : "🎙️ 开启模拟对口型"}
              </button>
            </div>
          )}
        </div>
      </div>
      )}

      {/* 主体：桌面端 md+ 原样保留（仅 md+ 时挂载单个 WebGL 画布，切换角色提速 2× 且不丢表情点击） */}
      {isDesktop && (
      <main className="relative z-20 mx-auto hidden w-full max-w-[1560px] flex-1 gap-4 p-4 md:grid md:min-h-0 md:grid-cols-[1fr_400px] xl:grid-cols-[1fr_440px]">
        {/* 左：60fps WebGL 2.5D 实时舞台 */}
        <section className="relative flex min-h-[380px] flex-col items-center justify-center overflow-hidden rounded-[26px] border border-white/20 bg-black/25 backdrop-blur-sm">
          {dragOver && (
            <div className="absolute inset-0 z-40 flex items-center justify-center border-2 border-dashed border-sun bg-ink/80 backdrop-blur-md">
              <div className="text-center">
                <Upload className="mx-auto h-10 w-10 text-sun" />
                <p className="mt-2 text-base font-black text-white">松开鼠标立即加载你的分层 PSD</p>
              </div>
            </div>
          )}

          {/* 左上实时诊断胶囊 */}
          <div className="pointer-events-none absolute left-4 top-4 z-20 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-white/20 bg-ink/75 px-3 py-1 text-[11px] font-black text-sun backdrop-blur-md">
              {customPsd ? `自定义 PSD · ${customPsd.name}` : `${charMeta.name} · ${char}.psd`}
            </span>
            {diag && (
              <span className="rounded-full border border-white/15 bg-ink/70 px-2.5 py-1 text-[10px] font-bold text-[#7dd3fc] backdrop-blur-md">
                {diag.layerCount} 网格层 · {diag.physicsLayers.length} 物理摆动层
              </span>
            )}
          </div>

          <div className="pointer-events-none absolute bottom-3 left-4 z-20 rounded-full bg-ink/65 px-3 py-1 text-[11px] font-semibold text-white/80 backdrop-blur-md">
            💡 移动鼠标试试：瞳孔注视 + 2.5D 景深转头 + 头发/尾巴物理摆动 + 自动自然眨眼
          </div>

          <Anime25DActor
            char={char}
            psdUrl={`/art/rig/${char}.psd`}
            customPsdBuffer={customPsd}
            expression={expression}
            autoTalkDemo={autoTalkDemo}
            onLoaded={setDiag}
            className="h-[min(74dvh,640px)] w-[min(74dvh,640px)] max-w-full"
          />
        </section>

        {/* 右：Myriad 同款「动作调整 + 语音对口型 + PSD 资产导出/热替换」面板 */}
        <aside className="flex flex-col justify-between gap-3 rounded-[26px] border border-white/22 bg-ink/82 p-4 shadow-2xl backdrop-blur-xl">
          <div className="space-y-3.5">
            {/* 1. 表情与二次元符号动作按钮（对标 Myriad 动作调整面板） */}
            <div>
              <div className="flex items-center justify-between">
                <h2 className="inline-flex items-center gap-1.5 text-xs font-black text-sun">
                  <Sparkles className="h-3.5 w-3.5" /> 表情与动作预设（实时形变）
                </h2>
                <span className="text-[10px] font-bold text-white/55">WebGL 60fps</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {RIG_EXPRESSIONS.map((ex) => {
                  const active = expression === ex.id;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => setExpression(ex.id)}
                      className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-black transition-all ${
                        active
                          ? "border-sun bg-sun text-ink shadow-md"
                          : "border-white/14 bg-white/[0.06] text-white/90 hover:border-white/35 hover:bg-white/14"
                      }`}
                    >
                      <span>{ex.emoji}</span>
                      <span>{ex.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Seed-TTS 3.0 实时声波对口型测试台 */}
            <div className="rounded-2xl border border-white/15 bg-black/28 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#7dd3fc]">
                  <Volume2 className="h-3.5 w-3.5" /> Seed-TTS 3.0 实时声波对口型
                </span>
                <button
                  type="button"
                  onClick={() => setAutoTalkDemo((v) => !v)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black transition-colors ${
                    autoTalkDemo ? "bg-ok text-white" : "bg-white/12 text-white/80 hover:bg-white/22"
                  }`}
                >
                  <Mic className="h-3 w-3" /> {autoTalkDemo ? "演示口型 ON" : "模拟说话"}
                </button>
              </div>
              <div className="mt-2 space-y-1.5">
                {VOICE_SAMPLES[char].map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => {
                      setExpression(s.expr);
                      speakGalgame(char, s.kana, false);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-2.5 py-2 text-left transition-colors hover:border-brand hover:bg-brand/20"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-black text-sun">{s.label}</div>
                      <div className="jp truncate text-xs font-bold text-white" lang="ja">
                        {s.jp}
                      </div>
                    </div>
                    <Volume2 className="h-4 w-4 shrink-0 text-[#7dd3fc]" />
                  </button>
                ))}
              </div>
            </div>

            {/* 3. 已绑定的物理图层清单 */}
            {diag && (
              <div className="rounded-2xl border border-white/12 bg-white/[0.04] px-3 py-2">
                <div className="flex items-center gap-1.5 text-[10px] font-black text-white/80">
                  <Layers className="h-3 w-3 text-sun" /> 已识别的物理摆动部件
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {diag.physicsLayers.map((p) => (
                    <span key={p} className="rounded-md bg-brand/25 px-2 py-0.5 text-[10px] font-bold text-[#bfdbfe]">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 4. 分层 PSD 下载 & 自定义 See-through PSD 拖入热替换 */}
          <div className="space-y-2 border-t border-white/12 pt-3">
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`/art/rig/${char}.psd`}
                download={`${char}.psd`}
                rel="nofollow"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 text-xs font-black text-white transition-colors hover:bg-white hover:text-ink"
              >
                <Download className="h-3.5 w-3.5" /> 下载 {char}.psd
              </a>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-brand text-xs font-black text-white shadow hover:bg-brand/90"
              >
                <Upload className="h-3.5 w-3.5" /> 导入自定义 PSD
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".psd"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleLoadPsdFile(f);
                }}
              />
            </div>
            <p className="text-center text-[10px] text-white/55">
              支持直接拖拽画师分层 PSD 或 See-through 自动拆层 PSD 到本页实时预览
            </p>
          </div>
        </aside>
      </main>
      )}
    </div>
  );
}

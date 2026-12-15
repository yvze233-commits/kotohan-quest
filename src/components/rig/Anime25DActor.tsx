"use client";

import { useEffect, useRef, useState } from "react";
import { getLiveSpeechState } from "@/lib/audio";
import type { GalCharId } from "@/data/galgameTypes";

export type RigExpression =
  | "neutral"
  | "smile"
  | "happy"
  | "shy"
  | "surprise"
  | "winkL"
  | "winkR"
  | "cry"
  | "dizzy"
  | "sing";

export const RIG_EXPRESSIONS: {
  id: RigExpression;
  label: string;
  emoji: string;
  symbol?: string;
}[] = [
  { id: "neutral", label: "通常", emoji: "🙂" },
  { id: "smile", label: "闭眼笑", emoji: "😊" },
  { id: "happy", label: "兴奋", emoji: "✨", symbol: "✨" },
  { id: "shy", label: "害羞", emoji: "💕", symbol: "💕" },
  { id: "surprise", label: "惊讶", emoji: "❗", symbol: "!?" },
  { id: "winkL", label: "挤眼", emoji: "😉", symbol: "★" },
  { id: "sing", label: "哼歌", emoji: "🎵", symbol: "♪" },
  { id: "cry", label: "委屈", emoji: "💧", symbol: "💧" },
  { id: "dizzy", label: "晕眩", emoji: "💫", symbol: "🌀" },
];

interface RigRuntimeParams {
  angleX: number;
  angleY: number;
  angleZ: number;
  body: number;
  eyeX: number;
  eyeY: number;
  eyeOpenL: number;
  eyeOpenR: number;
  irisScale: number;
  brow: number;
  browAngL: number;
  browAngR: number;
  mouthOpen: number;
  mouthForm: number;
  mouthScale: number;
  physAmp: number;
  soft: number;
  fhAmp: number;
  fhSoft: number;
  accAmp: number;
  breath: number;
  breathHead: number;
  irisBounceX: number;
  irisBounceY: number;
}

const DEFAULT_PARAMS: RigRuntimeParams = {
  angleX: 0,
  angleY: 0,
  angleZ: 0,
  body: 0,
  eyeX: 0,
  eyeY: 0,
  eyeOpenL: 1,
  eyeOpenR: 1,
  irisScale: 1,
  brow: 0,
  browAngL: 0,
  browAngR: 0,
  mouthOpen: 0,
  mouthForm: 0.2,
  mouthScale: 1,
  physAmp: 1.0,
  soft: 0.72,
  fhAmp: 0.85,
  fhSoft: 0.65,
  accAmp: 1.25,
  breath: 0,
  breathHead: 0,
  irisBounceX: 1,
  irisBounceY: 1,
};

const EXPRESSION_OVERRIDES: Record<RigExpression, Partial<RigRuntimeParams>> = {
  neutral: { eyeOpenL: 1, eyeOpenR: 1, brow: 0, browAngL: 0, browAngR: 0, mouthOpen: 0, mouthForm: 0.25, irisScale: 1 },
  smile: { eyeOpenL: 0, eyeOpenR: 0, brow: 0.35, mouthOpen: 0.22, mouthForm: 0.9, irisScale: 1 },
  happy: { eyeOpenL: 1, eyeOpenR: 1, brow: 0.55, mouthOpen: 0.72, mouthForm: 1.0, irisScale: 1.08, angleZ: 0.22 },
  shy: { eyeOpenL: 0.86, eyeOpenR: 0.86, brow: -0.25, browAngL: -0.45, browAngR: 0.45, mouthOpen: 0.08, mouthForm: 0.45, angleZ: -0.25 },
  surprise: { eyeOpenL: 1, eyeOpenR: 1, brow: 0.95, mouthOpen: 0.88, mouthForm: -0.5, irisScale: 0.84, angleY: 0.22 },
  winkL: { eyeOpenL: 0, eyeOpenR: 1, brow: 0.35, mouthOpen: 0.42, mouthForm: 0.85, angleZ: 0.3 },
  winkR: { eyeOpenL: 1, eyeOpenR: 0, brow: 0.35, mouthOpen: 0.42, mouthForm: 0.85, angleZ: -0.3 },
  sing: { eyeOpenL: 0, eyeOpenR: 0, brow: 0.4, mouthOpen: 0.52, mouthForm: 0.65, angleZ: 0.38 },
  cry: { eyeOpenL: 0.62, eyeOpenR: 0.62, brow: -0.55, browAngL: -0.75, browAngR: 0.75, mouthOpen: 0.38, mouthForm: -0.85, angleY: -0.24 },
  dizzy: { eyeOpenL: 0.75, eyeOpenR: 0.75, brow: -0.3, mouthOpen: 0.45, mouthForm: -0.4, irisScale: 0.78 },
};

/* ---------- 单例加载 Anime2.5DRig WebGL 引擎脚本与 PSD 缓存 ---------- */

interface Anime25DGlobals {
  agPsd?: { readPsd: (buf: ArrayBuffer, opts?: Record<string, unknown>) => unknown };
  Rigger?: { buildRig: (psd: unknown) => any; baseName: (n: string) => string };
  RigRenderer?: { create: (gl: WebGLRenderingContext) => any };
  RigRuntime?: {
    meshSize: (w: number, h: number, cell: number) => { nx: number; ny: number };
    spring: (s: { x: number; v: number }, target: number, k: number, damping: number, dt: number) => void;
    clamp: (v: number, lo: number, hi: number) => number;
  };
}

let engineLoadPromise: Promise<Anime25DGlobals> | null = null;
const rigCache = new Map<string, any>();

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-anime25d="${src}"]`);
    if (existing) {
      if ((existing as HTMLScriptElement).dataset.loaded === "1") return resolve();
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)), { once: true });
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.dataset.anime25d = src;
    s.onload = () => {
      s.dataset.loaded = "1";
      resolve();
    };
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

function ensureAnime25DEngine(): Promise<Anime25DGlobals> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  if (!engineLoadPromise) {
    engineLoadPromise = (async () => {
      const base = "/vendor/anime25d";
      await loadScriptOnce(`${base}/ag-psd.min.js`);
      await loadScriptOnce(`${base}/genericparts.js`);
      await loadScriptOnce(`${base}/runtime.js`);
      await loadScriptOnce(`${base}/rigger.js`);
      await loadScriptOnce(`${base}/renderer.js`);
      return window as unknown as Anime25DGlobals;
    })();
  }
  return engineLoadPromise;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smoothstep = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

export interface RigDiagnostics {
  layerCount: number;
  physicsLayers: string[];
  canvasW: number;
  canvasH: number;
}

/**
 * 基于 MIT 协议 Anime2.5DRig WebGL 引擎的 60fps 实时 2.5D 活体立绘组件：
 * - 自动解析分层 PSD -> WebGL 网格 + FBO 抗锯齿瞳孔裁剪
 * - 实时鼠标跟随 2.5D 转头 + 视线追踪 + 自然眨眼与瞳孔弹性回弹
 * - 自动联动 Seed-TTS 3.0 离线音频包络实现 60fps 实时对口型
 * - 头发 / 呆毛 / 鲸鱼尾巴物理弹簧摆动 + Myriad 风格表情与二次元符号层
 */
export function Anime25DActor({
  char,
  psdUrl,
  customPsdBuffer,
  expression = "neutral",
  mouseNorm,
  autoTalkDemo = false,
  className = "",
  onLoaded,
  onClick,
}: {
  char: GalCharId;
  psdUrl?: string;
  customPsdBuffer?: { buffer: ArrayBuffer; key: string } | null;
  expression?: RigExpression;
  /** 可选外部鼠标归一化坐标 (-1 ~ 1)，未传入时自动监听窗口鼠标 */
  mouseNorm?: { x: number; y: number };
  /** 工作台测试对口型演示 */
  autoTalkDemo?: boolean;
  className?: string;
  onLoaded?: (diag: RigDiagnostics) => void;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const exprRef = useRef<RigExpression>(expression);
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const extMouseRef = useRef(mouseNorm);
  const demoTalkRef = useRef(autoTalkDemo);
  const charRef = useRef(char);
  const onLoadedRef = useRef(onLoaded);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  exprRef.current = expression;
  extMouseRef.current = mouseNorm;
  demoTalkRef.current = autoTalkDemo;
  charRef.current = char;
  onLoadedRef.current = onLoaded;

  // 全局鼠标柔和追踪（无需悬停在画布上即可自然注视用户指针！）
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (extMouseRef.current) return;
      const nx = clamp((e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2, -1, 1);
      const ny = clamp((e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2, -1, 1);
      mouseRef.current = { x: nx, y: ny };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const sourceKey = customPsdBuffer ? `custom:${customPsdBuffer.key}` : psdUrl || `/art/rig/${char}.psd`;

  useEffect(() => {
    let disposed = false;
    let rafId = 0;
    let renderer: any = null;
    let uploadedLayers: any[] = [];

    const start = async () => {
      setError(null);
      try {
        const eng = await ensureAnime25DEngine();
        if (disposed) return;
        const { agPsd, Rigger, RigRenderer, RigRuntime: RT } = eng;
        if (!agPsd || !Rigger || !RigRenderer || !RT) {
          throw new Error("Anime2.5DRig 引擎加载不完整");
        }

        let rig = !customPsdBuffer ? rigCache.get(sourceKey) : null;
        if (!rig) {
          let buf: ArrayBuffer;
          if (customPsdBuffer) {
            buf = customPsdBuffer.buffer.slice(0);
          } else {
            const resp = await fetch(`${sourceKey}?v=6`);
            if (!resp.ok) throw new Error(`PSD 加载失败 (${resp.status})`);
            buf = await resp.arrayBuffer();
          }
          if (disposed) return;
          const psd = agPsd.readPsd(buf, { useImageData: true });
          rig = Rigger.buildRig(psd);
          if (!customPsdBuffer) rigCache.set(sourceKey, rig);
        }

        if (disposed) return;
        const cv = canvasRef.current;
        if (!cv) return;
        const gl = cv.getContext("webgl", {
          alpha: true,
          premultipliedAlpha: true,
          antialias: true,
          preserveDrawingBuffer: false,
        });
        if (!gl) throw new Error("当前浏览器不支持 WebGL");

        renderer = RigRenderer.create(gl);

        const CW = rig.canvas.w;
        const CH = rig.canvas.h;
        cv.width = CW;
        cv.height = CH;

        const A = rig.anchors;
        // 统一头部图层含耳饰/帽檐，钳制 faceScale 保持五官位移与转头景深柔和自然
        const FS = Math.min(A.faceScale, 0.84);
        const NP = A.neckPivot;
        const FC = { x: A.face.cx, y: A.face.cy };
        const fh = A.face.y1 - A.face.y0;
        const CHEST = {
          cx: NP.cx,
          cy: A.neckBottom + fh * 0.6,
          rx: Math.max(1, (A.face.x1 - A.face.x0) * 0.6),
          ry: Math.max(1, fh * 0.45),
        };

        // 为每个图层生成 WebGL 变形网格与物理发束弹簧
        const prepared: any[] = [];
        for (const Lr of rig.layers) {
          const L: any = { ...Lr, visible: true, opacity: Lr.opacity ?? 1 };
          const cell = (L.phys ? 28 : 40) * Math.max(0.6, CW / 768);
          const { nx, ny } = RT.meshSize(L.w, L.h, cell);
          const nv = (nx + 1) * (ny + 1);
          const base = new Float32Array(nv * 2);
          const uv = new Float32Array(nv * 2);
          let k = 0;
          for (let j = 0; j <= ny; j++) {
            for (let i = 0; i <= nx; i++) {
              base[k] = L.x + (L.w * i) / nx;
              base[k + 1] = L.y + (L.h * j) / ny;
              uv[k] = i / nx;
              uv[k + 1] = j / ny;
              k += 2;
            }
          }
          const idx = new Uint16Array(nx * ny * 6);
          let q = 0;
          for (let j = 0; j < ny; j++) {
            for (let i = 0; i < nx; i++) {
              const a = j * (nx + 1) + i;
              const b = a + 1;
              const c = a + nx + 1;
              const d = c + 1;
              idx[q++] = a;
              idx[q++] = b;
              idx[q++] = c;
              idx[q++] = b;
              idx[q++] = d;
              idx[q++] = c;
            }
          }
          L.base = base;
          L.cur = new Float32Array(base);
          L.bn = Rigger.baseName(L.name.replace(/_(l|r)$/, ""));

          if (L.strands && L.strands.length) {
            const S = L.strands;
            const nS = S.length;
            let spacing = 120;
            if (nS > 1) {
              const ds: number[] = [];
              for (let s = 1; s < nS; s++) ds.push(S[s].x - S[s - 1].x);
              ds.sort((a, b) => a - b);
              spacing = ds[ds.length >> 1];
            }
            const sig = Math.max(1, spacing * 0.6);
            L.sw = new Float32Array(nv * nS);
            L.su = new Float32Array(nv);
            L.spr = S.map((_: unknown, si: number) => ({
              stiff: { x: 0, v: 0, dx: 0 },
              soft: { x: 0, v: 0, dx: 0 },
              phase: si * 1.37 + L.z,
            }));
            for (let v = 0; v < nv; v++) {
              const vx = base[v * 2];
              const vy = base[v * 2 + 1];
              let tot = 0;
              for (let s = 0; s < nS; s++) {
                const w = Math.exp(-Math.pow((vx - S[s].x) / sig, 2));
                L.sw[v * nS + s] = w;
                tot += w;
              }
              let rY = 0;
              let tY = 0;
              if (tot > 1e-6) {
                for (let s = 0; s < nS; s++) {
                  L.sw[v * nS + s] /= tot;
                  rY += L.sw[v * nS + s] * S[s].rootY;
                  tY += L.sw[v * nS + s] * S[s].tipY;
                }
              } else {
                L.sw[v * nS] = 1;
                rY = S[0].rootY;
                tY = S[0].tipY;
              }
              L.su[v] = clamp((vy - rY) / Math.max(1, tY - rY), 0, 1);
            }
          }

          const imgData = new ImageData(new Uint8ClampedArray(Lr.img.data), Lr.img.width, Lr.img.height);
          renderer.upload(L, { positions: L.cur, uvs: uv, indices: idx, image: imgData });
          prepared.push(L);
        }

        uploadedLayers = prepared;
        setReady(true);
        onLoadedRef.current?.({
          layerCount: prepared.length,
          physicsLayers: prepared.filter((l) => l.phys).map((l) => `${l.name} (${l.phys})`),
          canvasW: CW,
          canvasH: CH,
        });

        // 实时状态机（60fps 平滑插值 + 眨眼 + 瞳孔弹性回弹 + 发丝物理弹簧 + 声波口型）
        const cur: RigRuntimeParams = { ...DEFAULT_PARAMS };
        let blinkT = -1;
        let nextBlink = performance.now() + 1400 + Math.random() * 2400;
        let blinkBounceStarted = false;
        let irisBounceT = -1;
        let prevAx = 0;
        let prevAz = 0;
        let lastTs = performance.now();
        let simMs = 0;
        let maskFailed = false;

        const FRONTISH: Record<string, number> = { "front hair": 1, "side hair": 1, ahoge: 1 };

        const fadeAlpha = (L: any, e: RigRuntimeParams) => {
          if (!L.fade) return 1;
          if (L.fade === "eyeOpen") {
            const v = L.side === "L" ? e.eyeOpenL : e.eyeOpenR;
            return smoothstep((v - 0.14) / 0.18);
          }
          if (L.fade === "eyeClose") {
            const v = L.side === "L" ? e.eyeOpenL : e.eyeOpenR;
            return 1 - smoothstep((v - 0.14) / 0.18);
          }
          if (L.fade === "eyeClose2") return 0;
          if (L.fade === "mouthOpen") return smoothstep((e.mouthOpen - 0.08) / 0.14);
          if (L.fade === "mouthClose") return 1 - smoothstep((e.mouthOpen - 0.08) / 0.14);
          return 1;
        };

        const hasVisibleSclera = uploadedLayers.some((l) => l.bn === "eyewhite" && l.opacity > 0.02);

        const deform = (L: any, e: RigRuntimeParams) => {
          const b: Float32Array = L.base;
          const o: Float32Array = L.cur;
          const n = b.length;
          const isHead = L.group === "head";
          const az = e.angleZ * 0.075;
          const cz = Math.cos(az);
          const sz = Math.sin(az);
          const ab = e.body * 0.025;
          const cb = Math.cos(ab);
          const sb = Math.sin(ab);
          const bn: string = L.bn;
          const eyeSide = L.side;
          const EA = eyeSide === "L" ? A.eyeL : eyeSide === "R" ? A.eyeR : null;
          const vOpen = eyeSide === "L" ? e.eyeOpenL : e.eyeOpenR;
          const mo = e.mouthOpen;
          const mHalfW = (A.mouth.x1 - A.mouth.x0) / 2;
          const nS = L.strands ? L.strands.length : 0;
          const bcx = L.x + L.w / 2;
          const bcy = L.y + L.h / 2;
          const kind = L.phys === "sway" ? "acc" : FRONTISH[bn] ? "fh" : "bh";
          const physOn = Boolean(nS && L.su);
          const ampK = kind === "acc" ? e.accAmp * 1.45 : kind === "fh" ? e.fhAmp : e.physAmp;
          const softK = kind === "acc" ? 0.85 : kind === "fh" ? e.fhSoft : e.soft;
          const powA = kind === "acc" ? 1.15 : kind === "fh" ? 1.7 : 2.0;

          for (let k = 0; k < n; k += 2) {
            let x = b[k];
            let y = b[k + 1];
            const vi = k >> 1;

            if (L.fade === "eyeOpen" && EA) {
              if (bn === "irides") {
                x = EA.icx + (x - EA.icx) * e.irisScale * e.irisBounceX;
                y = EA.icy + (y - EA.icy) * e.irisScale * e.irisBounceY;
                // Q 版无眼白全瞳（如菲比）使用克制可爱的整体注视位移，避免脱离眼位
                const gazeX = hasVisibleSclera ? 10.5 : 5.2;
                const gazeY = hasVisibleSclera ? 6.2 : 3.2;
                x += e.eyeX * gazeX * FS;
                y += e.eyeY * gazeY * FS;
                const tl = smoothstep((0.32 - vOpen) / 0.32);
                y = EA.closeY + (y - EA.closeY) * (1 - 0.8 * tl);
              } else {
                y = EA.closeY + (y - EA.closeY) * (1 - 0.85 * (1 - vOpen));
              }
            }
            if (L.fade === "eyeClose" && EA) {
              y -= vOpen * 3;
            }
            if (bn === "eyebrow") {
              y += (-e.brow * 5.2 + (1 - vOpen) * 2.2) * FS;
              const th = (eyeSide === "L" ? e.browAngL : e.browAngR) * 0.28;
              if (th) {
                const ct = Math.cos(th);
                const st = Math.sin(th);
                const rx = x - bcx;
                const ry = y - bcy;
                x = bcx + rx * ct - ry * st;
                y = bcy + rx * st + ry * ct;
              }
            }
            if (L.fade === "mouthOpen") {
              y = A.mouth.y0 + (y - A.mouth.y0) * (0.48 + 0.58 * mo);
              const q = Math.pow(Math.abs(x - A.mouth.cx) / (mHalfW + 4), 1.5);
              y -= e.mouthForm * 2.4 * FS * (q - 0.35);
            }
            if (bn === "face" && y > A.mouth.cy && Math.abs(x - A.mouth.cx) < mHalfW * 2.6) {
              const horizFade = 1 - smoothstep(Math.abs(x - A.mouth.cx) / Math.max(1, mHalfW * 2.6));
              y += mo * 2.4 * FS * horizFade * smoothstep((y - A.mouth.cy) / Math.max(1, A.face.y1 - A.mouth.cy));
            }

            // 2.5D 景深转头变换
            let hw = isHead ? 1 : L.group === "body" ? 0.16 : 0;
            if (bn === "neck") hw = 0.55 * smoothstep((A.neckBottom - y) / Math.max(1, A.neckBottom - A.neckTop));
            if (hw > 0) {
              const rx = x - NP.cx;
              const ry = y - NP.cy;
              const rx2 = rx * cz - ry * sz;
              const ry2 = rx * sz + ry * cz;
              x += (rx2 - rx) * hw;
              y += (ry2 - ry) * hw;
              const dd = L.depth;
              x += hw * FS * (e.angleX * (13 + 38 * (dd - 1)) + e.angleX * (NP.cy - y) * 0.025);
              y += hw * FS * (-e.angleY * (8.5 + 28 * (dd - 1)) - e.angleY * (dd - 1) * (y - FC.y) * 0.045);
            }

            // 呼吸起伏
            y -= (L.group === "body" ? e.breath * 2.2 : e.breathHead * 1.8) * FS;
            if (bn === "topwear" && y < CHEST.cy) {
              y -= e.breath * 2.2 * FS * smoothstep((CHEST.cy - y) / (CHEST.ry * 2));
            }

            // 身体轻微摆动
            if (ab) {
              const rx = x - A.bodyPivot.cx;
              const ry = y - A.bodyPivot.cy;
              x = A.bodyPivot.cx + rx * cb - ry * sb;
              y = A.bodyPivot.cy + rx * sb + ry * cb;
            }

            // 头发 / 呆毛 / 鲸鱼尾巴二阶弹簧物理
            if (physOn) {
              const u = kind === "fh" ? Math.min(1, L.su[vi] * 1.55) : L.su[vi];
              const amp = Math.pow(u, powA) * ampK;
              const softMix = Math.min(1, Math.pow(u, 1.2) * softK);
              let dx = 0;
              for (let s = 0; s < nS; s++) {
                const w = L.sw[vi * nS + s];
                if (w < 0.001) continue;
                const sp = L.spr[s];
                dx += w * (sp.stiff.dx * (1 - softMix) + sp.soft.dx * softMix);
              }
              x += dx * amp;
              y += Math.abs(dx) * amp * 0.14;
            }

            o[k] = x;
            o[k + 1] = y;
          }
        };

        const tick = (now: number) => {
          if (disposed) return;
          rafId = requestAnimationFrame(tick);
          const dt = Math.max(0.001, Math.min(0.05, (now - lastTs) / 1000));
          lastTs = now;
          simMs += dt * 1000;
          const t = simMs / 1000;

          const expr = exprRef.current;
          const ov = EXPRESSION_OVERRIDES[expr] || EXPRESSION_OVERRIDES.neutral;
          const m = extMouseRef.current ?? mouseRef.current;

          const tgt: RigRuntimeParams = { ...DEFAULT_PARAMS, ...ov };

          // 鼠标跟随 + 呼吸轻晃（柔和贴合 AI 精绘原画，绝不过度拉伸）
          tgt.angleX = clamp((ov.angleX ?? 0) + m.x * 0.52 + 0.11 * Math.sin(t * 0.65), -1, 1);
          tgt.angleY = clamp((ov.angleY ?? 0) - m.y * 0.34 + 0.07 * Math.sin(t * 0.48 + 1.1), -1, 1);
          tgt.angleZ = clamp((ov.angleZ ?? 0) + m.x * 0.14 + 0.09 * Math.sin(t * 0.55 + 0.4), -1, 1);
          tgt.body = clamp(m.x * 0.22 + 0.1 * Math.sin(t * 0.42 + 1.8), -1, 1);
          tgt.eyeX = clamp(m.x * 0.72, -1, 1);
          tgt.eyeY = clamp(m.y * 0.52, -1, 1);

          if (expr === "dizzy") {
            tgt.eyeX = Math.cos(t * 7.5) * 0.75;
            tgt.eyeY = Math.sin(t * 7.5) * 0.65;
            tgt.angleZ = Math.sin(t * 4.2) * 0.45;
          } else if (expr === "sing") {
            tgt.angleZ = Math.sin(t * 3.1) * 0.45;
            tgt.mouthOpen = 0.25 + 0.42 * (0.5 + 0.5 * Math.sin(t * 6.4));
          }

          // 实时声波对口型（直接联动 Seed-TTS 3.0 离线 MP3！）
          const speech = getLiveSpeechState();
          if (speech.active && speech.char === charRef.current) {
            tgt.mouthOpen = Math.max(tgt.mouthOpen, clamp(speech.level, 0, 1));
            tgt.angleZ = clamp(tgt.angleZ + Math.sin(t * 3.8) * 0.12, -1, 1);
          } else if (demoTalkRef.current) {
            const talkWave = Math.max(0, 0.42 + 0.48 * Math.sin(t * 9.2) + 0.22 * Math.sin(t * 17.5));
            tgt.mouthOpen = Math.max(tgt.mouthOpen, clamp(talkWave, 0, 1));
          }

          // 自动自然眨眼（闭眼表情时不覆盖）
          const wantsOpenEyes = (ov.eyeOpenL ?? 1) > 0.3 && (ov.eyeOpenR ?? 1) > 0.3;
          if (wantsOpenEyes) {
            if (blinkT < 0 && now > nextBlink) {
              blinkT = 0;
              blinkBounceStarted = false;
              nextBlink = now + 2200 + Math.random() * 3200;
              if (Math.random() < 0.16) nextBlink = now + 320;
            }
            if (blinkT >= 0) {
              blinkT += dt;
              let v = 1;
              if (blinkT < 0.08) v = 1 - blinkT / 0.08;
              else if (blinkT < 0.18) v = 0;
              else if (blinkT < 0.34) {
                v = (blinkT - 0.18) / 0.16;
                if (!blinkBounceStarted && v > 0.14) {
                  blinkBounceStarted = true;
                  irisBounceT = 0;
                }
              } else {
                v = 1;
                blinkT = -1;
              }
              tgt.eyeOpenL = Math.min(tgt.eyeOpenL, v);
              tgt.eyeOpenR = Math.min(tgt.eyeOpenR, v);
            }
          }
          if (irisBounceT >= 0) {
            irisBounceT += dt;
            if (irisBounceT > 0.48) irisBounceT = -1;
          }

          const kSmooth = 1 - Math.exp(-dt * 14);
          (Object.keys(cur) as (keyof RigRuntimeParams)[]).forEach((key) => {
            cur[key] += (tgt[key] - cur[key]) * kSmooth;
          });

          const e: RigRuntimeParams = { ...cur };
          e.breath = 0.5 + 0.5 * Math.sin((t * 2 * Math.PI) / 3.4);
          e.breathHead = 0.5 + 0.5 * Math.sin((t * 2 * Math.PI) / 3.4 - 0.6);
          e.irisBounceX = 1;
          e.irisBounceY = 1;
          if (irisBounceT >= 0) {
            const p = irisBounceT / 0.48;
            const damp = Math.exp(-2.3 * p);
            const sc = 1 + 0.14 * Math.sin(p * Math.PI * 3.5) * damp;
            const sq = 0.08 * Math.sin(p * Math.PI * 3.5 + Math.PI / 2) * damp;
            e.irisBounceX = sc * (1 + sq);
            e.irisBounceY = sc * (1 - sq);
          }

          // 二阶弹簧物理更新（头发、呆毛、鲸鱼尾）
          const dax = (e.angleX - prevAx) / dt;
          const daz = (e.angleZ - prevAz) / dt;
          prevAx = e.angleX;
          prevAz = e.angleZ;
          const inertia = clamp(-dax * 10 - daz * 8, -36, 36);

          for (const L of uploadedLayers) {
            if (!L.spr) continue;
            const isTail = L.phys === "sway";
            for (const sp of L.spr) {
              const breeze =
                (isTail ? 14 : 6.5) * Math.sin(t * (isTail ? 2.1 : 1.55) + sp.phase) +
                (isTail ? 5 : 2.5) * Math.sin(t * 3.1 + sp.phase * 1.7);
              const targetX = inertia + breeze - e.angleZ * 14;
              RT.spring(sp.stiff, targetX, isTail ? 48 : 85, isTail ? 6.5 : 9.5, dt);
              RT.spring(sp.soft, targetX * 1.25, isTail ? 28 : 42, isTail ? 4.5 : 6.2, dt);
              sp.stiff.dx = clamp(sp.stiff.x, -42, 42);
              sp.soft.dx = clamp(sp.soft.x, -54, 54);
            }
          }

          // WebGL FBO 抗锯齿裁剪渲染（仅当存在真实可见眼白层时才对瞳孔启用裁剪遮罩）
          const items: any[] = [];
          const masks: any[] = [];
          for (const L of uploadedLayers) {
            const isMask = L.bn === "eyewhite" && Boolean(L.side) && L.opacity > 0.02;
            const alpha = L.visible ? fadeAlpha(L, e) * L.opacity : 0;
            if (alpha < 0.004 && !isMask) continue;
            deform(L, e);
            renderer.positions(L, L.cur);
            if (isMask) masks.push({ L, side: L.side });
            if (alpha >= 0.004) {
              items.push({
                L,
                alpha,
                clip: L.bn === "irides" && L.side && hasVisibleSclera ? L.side : null,
              });
            }
          }

          try {
            renderer.draw({
              width: CW,
              height: CH,
              background: [0, 0, 0, 0],
              masks: maskFailed ? [] : masks,
              items,
            });
          } catch {
            maskFailed = true;
            renderer.draw({
              width: CW,
              height: CH,
              background: [0, 0, 0, 0],
              masks: [],
              items,
            });
          }
        };

        rafId = requestAnimationFrame(tick);
      } catch (err) {
        if (!disposed) {
          setError(err instanceof Error ? err.message : "2.5D 模型加载失败");
        }
      }
    };

    start();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (renderer && uploadedLayers.length) {
        uploadedLayers.forEach((l) => renderer.dispose(l));
      }
    };
  }, [sourceKey, customPsdBuffer]);

  const activeMeta = RIG_EXPRESSIONS.find((x) => x.id === expression);

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex items-center justify-center select-none ${className}`}
    >
      {/* Myriad 风格二次元动态情绪特效层 */}
      {ready && expression === "shy" && (
        <div className="pointer-events-none absolute inset-x-[26%] top-[44%] z-10 flex justify-between opacity-75">
          <span className="h-5 w-10 rounded-full bg-[#fb7185]/60 blur-md" />
          <span className="h-5 w-10 rounded-full bg-[#fb7185]/60 blur-md" />
        </div>
      )}
      {ready && activeMeta?.symbol && (
        <span
          key={`${char}-${expression}`}
          className="animate-pop pointer-events-none absolute right-[12%] top-[14%] z-20 grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-ink/82 text-sm font-black text-sun shadow-xl backdrop-blur-md"
        >
          {activeMeta.symbol}
        </span>
      )}

      <canvas
        ref={canvasRef}
        className={`h-full w-full object-contain transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`}
      />

      {!ready && !error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="rounded-full bg-ink/60 px-3 py-1 text-[11px] font-bold text-white/80 backdrop-blur-md">
            2.5D LIVE...
          </span>
        </div>
      )}
      {error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-2">
          <span className="rounded-xl bg-bad/85 px-3 py-1.5 text-[11px] font-bold text-white">{error}</span>
        </div>
      )}
    </div>
  );
}

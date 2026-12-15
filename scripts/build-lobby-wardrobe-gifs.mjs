#!/usr/bin/env node
/**
 * [Stage 3] 合成 40 组高帧率（360×400 · 25fps · 30帧 · loop: 1 单次丝滑演出）
 * 真·双关键帧换装动画 GIF（public/art/lobby/gif/{id}.gif）：
 * - 每套服装从「基础立绘 outfits/{id}.webp」像素级平滑过渡到「专属动态关键帧 poses/{id}-action.webp」
 * - 10 套差异化物理运动轨迹（同场景 5 套绝不重样！）+ 8 套主题动态粒子（樱花/星光/音符/咖啡蒸汽/爱心/雨滴/提灯/烟花）
 * - 严格使用 sharp raw { pages, pageHeight } 编码标准多帧 GIF
 *
 * 用法：node scripts/build-lobby-wardrobe-gifs.mjs [--force] [--only=id1,id2]
 */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_DIR = path.join(ROOT, "public/art/lobby/outfits");
const POSE_DIR = path.join(ROOT, "public/art/lobby/poses");
const OUT_DIR = path.join(ROOT, "public/art/lobby/gif");
const FORCE = process.argv.includes("--force");
const ONLY_ARG = process.argv.find((a) => a.startsWith("--only="));
const ONLY_SET = ONLY_ARG
  ? new Set(ONLY_ARG.slice("--only=".length).split(",").map((s) => s.trim()).filter(Boolean))
  : null;
mkdirSync(OUT_DIR, { recursive: true });

const W = 360;
const H = 400;
const PAD_BOTTOM = 10;
const FRAMES = 30; // 30 帧 @ 40ms = 25fps，1.2 秒高帧率丝滑单次演出！
const DELAY_MS = 40;

const clamp01 = (t) => Math.max(0, Math.min(1, t));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp01(t);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const easeInOutSine = (t) => -(Math.cos(Math.PI * clamp01(t)) - 1) / 2;

/** 8 套逐帧动态粒子 SVG 叠加层 */
function makeParticleSvg(theme, t) {
  const f = (n) => n.toFixed(1);
  let shapes = "";

  if (theme === "sakura") {
    const pts = [
      { x: 52, y: 72, dx: 36, dy: 84, c: "#f9a8d4", ph: 0.02, sc: 1.05 },
      { x: 304, y: 60, dx: -32, dy: 92, c: "#fbcfe8", ph: 0.16, sc: 0.95 },
      { x: 282, y: 175, dx: 24, dy: 68, c: "#f472b6", ph: 0.34, sc: 0.85 },
      { x: 74, y: 185, dx: -22, dy: 66, c: "#fde68a", ph: 0.24, sc: 0.8 },
    ];
    for (const p of pts) {
      const lt = (t - p.ph) / 0.72;
      if (lt <= 0 || lt >= 1) continue;
      const op = Math.sin(lt * Math.PI);
      const cx = p.x + p.dx * easeOutCubic(lt);
      const cy = p.y + p.dy * lt;
      const rot = lt * 210;
      shapes += `<g transform="translate(${f(cx)},${f(cy)}) rotate(${rot.toFixed(0)}) scale(${p.sc})" opacity="${op.toFixed(2)}"><ellipse rx="8.5" ry="4.8" fill="${p.c}" stroke="#fff" stroke-width="1.2"/></g>`;
    }
  } else if (theme === "music") {
    const pts = [
      { x: 64, y: 150, dx: -18, dy: -66, c: "#60a5fa", ph: 0.06, sc: 1.0 },
      { x: 296, y: 138, dx: 18, dy: -72, c: "#fde047", ph: 0.22, sc: 0.95 },
      { x: 270, y: 205, dx: 14, dy: -56, c: "#f472b6", ph: 0.38, sc: 0.85 },
    ];
    for (const p of pts) {
      const lt = (t - p.ph) / 0.65;
      if (lt <= 0 || lt >= 1) continue;
      const op = Math.sin(lt * Math.PI);
      const cx = p.x + p.dx * easeOutCubic(lt) + 6 * Math.sin(lt * Math.PI * 3);
      const cy = p.y + p.dy * easeOutCubic(lt);
      shapes += `<g transform="translate(${f(cx)},${f(cy)}) scale(${p.sc})" opacity="${op.toFixed(2)}"><circle cx="-3" cy="6" r="4.5" fill="${p.c}" stroke="#fff" stroke-width="1.2"/><path d="M1 6 L1 -10 L10 -7 L10 -2 L1 -5" fill="${p.c}" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></g>`;
    }
  } else if (theme === "coffee") {
    const pts = [
      { x: 66, y: 175, dx: -10, dy: -62, c: "#fef3c7", ph: 0.05, sc: 1.0 },
      { x: 296, y: 162, dx: 12, dy: -68, c: "#f9a8d4", ph: 0.2, sc: 0.92 },
      { x: 266, y: 222, dx: 10, dy: -52, c: "#fde68a", ph: 0.36, sc: 0.85 },
    ];
    for (const p of pts) {
      const lt = (t - p.ph) / 0.68;
      if (lt <= 0 || lt >= 1) continue;
      const op = Math.sin(lt * Math.PI);
      const cx = p.x + p.dx * easeOutCubic(lt);
      const cy = p.y + p.dy * easeOutCubic(lt);
      shapes += `<g transform="translate(${f(cx)},${f(cy)}) scale(${p.sc})" opacity="${op.toFixed(2)}"><path d="M0 7 C-9 -1 -11 -9 -4 -11 C-1 -12 0 -8 0 -8 C0 -8 1 -12 4 -11 C11 -9 9 -1 0 7 Z" fill="${p.c}" stroke="#fff" stroke-width="1.3"/></g>`;
    }
  } else if (theme === "rain") {
    const pts = [
      { x: 60, y: 65, dx: -14, dy: 96, c: "#7dd3fc", ph: 0.04, sc: 1.0 },
      { x: 300, y: 58, dx: -12, dy: 102, c: "#bae6fd", ph: 0.2, sc: 0.9 },
      { x: 274, y: 140, dx: -10, dy: 76, c: "#fde047", ph: 0.34, sc: 0.85 },
    ];
    for (const p of pts) {
      const lt = (t - p.ph) / 0.65;
      if (lt <= 0 || lt >= 1) continue;
      const op = Math.sin(lt * Math.PI);
      const cx = p.x + p.dx * lt;
      const cy = p.y + p.dy * lt;
      shapes += `<g transform="translate(${f(cx)},${f(cy)}) scale(${p.sc})" opacity="${op.toFixed(2)}"><path d="M0 -9 C5 -1 6 5 0 8 C-6 5 -5 -1 0 -9 Z" fill="${p.c}" stroke="#fff" stroke-width="1.2"/></g>`;
    }
  } else if (theme === "heart") {
    const pts = [
      { x: 60, y: 135, dx: -18, dy: -62, c: "#f472b6", ph: 0.08, sc: 1.05 },
      { x: 298, y: 122, dx: 18, dy: -68, c: "#fb7185", ph: 0.24, sc: 0.92 },
      { x: 270, y: 185, dx: 14, dy: -52, c: "#fbbf24", ph: 0.4, sc: 0.82 },
    ];
    for (const p of pts) {
      const lt = (t - p.ph) / 0.65;
      if (lt <= 0 || lt >= 1) continue;
      const op = Math.sin(lt * Math.PI);
      const cx = p.x + p.dx * easeOutCubic(lt);
      const cy = p.y + p.dy * easeOutCubic(lt);
      const sc = p.sc * (0.65 + 0.55 * op);
      shapes += `<g transform="translate(${f(cx)},${f(cy)}) scale(${sc.toFixed(2)})" opacity="${op.toFixed(2)}"><path d="M0 7 C-9 -1 -11 -10 -4 -12 C-1 -13 0 -9 0 -9 C0 -9 1 -13 4 -12 C11 -10 9 -1 0 7 Z" fill="${p.c}" stroke="#fff" stroke-width="1.4"/></g>`;
    }
  } else if (theme === "lantern") {
    const pts = [
      { x: 54, y: 220, dx: -12, dy: -78, c: "#fde68a", ph: 0.04, sc: 1.0 },
      { x: 306, y: 180, dx: 14, dy: -72, c: "#c4b5fd", ph: 0.22, sc: 0.9 },
      { x: 82, y: 140, dx: -10, dy: -58, c: "#93c5fd", ph: 0.36, sc: 0.82 },
      { x: 276, y: 245, dx: 12, dy: -76, c: "#fef08a", ph: 0.16, sc: 0.86 },
    ];
    for (const p of pts) {
      const lt = (t - p.ph) / 0.68;
      if (lt <= 0 || lt >= 1) continue;
      const op = Math.sin(lt * Math.PI);
      const cx = p.x + p.dx * easeOutCubic(lt);
      const cy = p.y + p.dy * easeOutCubic(lt);
      const sc = p.sc * (0.7 + 0.5 * op);
      shapes += `<g transform="translate(${f(cx)},${f(cy)}) scale(${sc.toFixed(2)})" opacity="${op.toFixed(2)}"><circle r="6.5" fill="${p.c}" opacity="0.35"/><path d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z" fill="${p.c}" stroke="#fff" stroke-width="1.1"/></g>`;
    }
  } else if (theme === "firework") {
    const pts = [
      { x: 56, y: 112, dx: -16, dy: -58, c: "#fde047", ph: 0.05, sc: 1.1 },
      { x: 304, y: 98, dx: 18, dy: -62, c: "#f472b6", ph: 0.18, sc: 1.05 },
      { x: 276, y: 196, dx: 14, dy: -50, c: "#38bdf8", ph: 0.32, sc: 0.92 },
      { x: 76, y: 204, dx: -14, dy: -52, c: "#c084fc", ph: 0.44, sc: 0.88 },
    ];
    for (const p of pts) {
      const lt = (t - p.ph) / 0.64;
      if (lt <= 0 || lt >= 1) continue;
      const op = Math.sin(lt * Math.PI);
      const cx = p.x + p.dx * easeOutCubic(lt);
      const cy = p.y + p.dy * easeOutCubic(lt);
      const sc = p.sc * (0.65 + 0.6 * op);
      shapes += `<g transform="translate(${f(cx)},${f(cy)}) scale(${sc.toFixed(2)})" opacity="${op.toFixed(2)}"><path d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3 Z" fill="${p.c}" stroke="#fff" stroke-width="1.2"/></g>`;
    }
  } else {
    // star
    const pts = [
      { x: 58, y: 125, dx: -16, dy: -56, c: "#fde047", ph: 0.06, sc: 1.05 },
      { x: 302, y: 108, dx: 16, dy: -60, c: "#7dd3fc", ph: 0.2, sc: 0.95 },
      { x: 276, y: 190, dx: 14, dy: -48, c: "#ffffff", ph: 0.34, sc: 0.82 },
      { x: 82, y: 198, dx: -12, dy: -48, c: "#fef08a", ph: 0.46, sc: 0.78 },
    ];
    for (const p of pts) {
      const lt = (t - p.ph) / 0.65;
      if (lt <= 0 || lt >= 1) continue;
      const op = Math.sin(lt * Math.PI);
      const cx = p.x + p.dx * easeOutCubic(lt);
      const cy = p.y + p.dy * easeOutCubic(lt);
      const sc = p.sc * (0.65 + 0.55 * op);
      shapes += `<g transform="translate(${f(cx)},${f(cy)}) scale(${sc.toFixed(2)})" opacity="${op.toFixed(2)}"><path d="M0 -11 L2.8 -2.8 L11 0 L2.8 2.8 L0 11 L-2.8 2.8 L-11 0 L-2.8 -2.8 Z" fill="${p.c}" stroke="#fff" stroke-width="1.1"/></g>`;
    }
  }
  if (!shapes) return null;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${shapes}</svg>`);
}

async function renderPoseRgba(srcPath, { dx = 0, dy = 0, sx = 1, sy = 1, deg = 0 } = {}) {
  const maxW = Math.max(40, Math.round((W - 34) * sx));
  const maxH = Math.max(40, Math.round((H - 42) * sy));

  let pipe = sharp(srcPath).ensureAlpha().resize(maxW, maxH, { fit: "inside", withoutEnlargement: false });
  if (Math.abs(deg) > 0.08) {
    pipe = pipe.rotate(deg, { background: { r: 0, g: 0, b: 0, alpha: 0 } });
  }
  const { data: fg, info } = await pipe.png().toBuffer({ resolveWithObject: true });
  const left = Math.max(0, Math.min(W - info.width, Math.round((W - info.width) / 2 + dx)));
  const top = Math.max(0, Math.min(H - info.height, Math.round(H - PAD_BOTTOM - info.height + dy)));

  return sharp({
    create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: fg, left, top }])
    .raw()
    .toBuffer();
}

function blendRgba(bufA, bufB, alphaB) {
  const out = Buffer.allocUnsafe(bufA.length);
  const a1 = 1 - alphaB;
  const a2 = alphaB;
  for (let i = 0; i < bufA.length; i += 4) {
    const wa = (bufA[i + 3] / 255) * a1;
    const wb = (bufB[i + 3] / 255) * a2;
    const w = wa + wb;
    if (w < 0.004) {
      out[i] = out[i + 1] = out[i + 2] = out[i + 3] = 0;
    } else {
      out[i] = Math.round((bufA[i] * wa + bufB[i] * wb) / w);
      out[i + 1] = Math.round((bufA[i + 1] * wa + bufB[i + 1] * wb) / w);
      out[i + 2] = Math.round((bufA[i + 2] * wa + bufB[i + 2] * wb) / w);
      out[i + 3] = Math.min(255, Math.round(w * 255));
    }
  }
  return out;
}

/** 10 套差异化动作编排物理曲线 */
function evalMotion(motion, t) {
  let dx = 0, dy = 0, sx = 1, sy = 1, deg = 0, mix = 0;

  if (motion === "cheerJump") {
    if (t < 0.16) {
      const p = easeInOutSine(t / 0.16);
      dy = 8 * p; sx = 1 + 0.05 * p; sy = 1 - 0.055 * p;
    } else if (t < 0.66) {
      const p = (t - 0.16) / 0.5;
      const arc = Math.sin(p * Math.PI);
      dy = -28 * arc + 3 * (1 - p); sx = 1 - 0.03 * arc; sy = 1 + 0.045 * arc;
      deg = -3.8 * Math.sin(p * Math.PI);
      mix = easeInOutSine(clamp01((p - 0.06) / 0.34));
    } else {
      const p = (t - 0.66) / 0.34;
      const settle = Math.sin(p * Math.PI) * (1 - p);
      dy = 6 * settle; sx = 1 + 0.032 * settle; sy = 1 - 0.036 * settle;
      mix = 1;
    }
  } else if (motion === "twirlReveal") {
    // 轻盈转身换装展示（水平挤压模拟转身 + 跃起展裙）
    const spin = Math.sin(clamp01(t / 0.62) * Math.PI);
    sx = 1 - 0.24 * spin * spin;
    sy = 1 + 0.05 * spin;
    dy = -16 * spin;
    deg = 5.5 * Math.sin(t * Math.PI * 2) * (1 - t * 0.6);
    mix = easeInOutSine(clamp01((t - 0.18) / 0.26));
  } else if (motion === "dashSlide") {
    // 活力小跑入场急刹弹起
    const slide = 1 - easeOutBack(clamp01(t / 0.72));
    dx = -40 * slide;
    const hop = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t * 0.85);
    dy = -13 * hop;
    deg = -5.2 * slide + 2 * Math.sin(t * Math.PI * 3) * (1 - t);
    mix = easeInOutSine(clamp01((t - 0.12) / 0.3));
  } else if (motion === "politeBow") {
    // 优雅鞠躬致意 -> 抬头呈献
    const dip = Math.sin(clamp01(t / 0.72) * Math.PI);
    dy = 11 * dip;
    deg = 3.2 * dip;
    sx = 1 + 0.02 * dip;
    sy = 1 - 0.03 * dip;
    mix = easeInOutSine(clamp01((t - 0.16) / 0.36));
  } else if (motion === "salutePop") {
    // 列车长/水手元气立正敬礼弹跳
    const pop = Math.sin(clamp01(t / 0.52) * Math.PI);
    dy = -18 * pop;
    sx = 1 - 0.025 * pop + 0.03 * Math.sin(clamp01((t - 0.52) / 0.48) * Math.PI) * (t > 0.52 ? 1 : 0);
    sy = 1 + 0.04 * pop;
    deg = 3.6 * Math.sin(t * Math.PI * 1.6) * (1 - t * 0.7);
    mix = easeInOutSine(clamp01((t - 0.1) / 0.28));
  } else if (motion === "serveLift") {
    // 咖啡端盘/甜点托举轻步滑出
    const sway = Math.sin(t * Math.PI * 2) * (1 - t * 0.7);
    dx = 10 * sway;
    dy = -12 * Math.sin(clamp01(t / 0.68) * Math.PI);
    deg = -3.5 * sway;
    mix = easeInOutSine(clamp01((t - 0.14) / 0.32));
  } else if (motion === "musicSway") {
    // 音乐/艺术节拍优雅摇曳
    const s = Math.sin(t * Math.PI * 2.5) * (1 - t * 0.55);
    dx = 9 * s;
    dy = -9 * Math.abs(s);
    deg = 4.8 * s;
    mix = easeInOutSine(clamp01((t - 0.16) / 0.34));
  } else if (motion === "fanBounce") {
    // 夏祭摇扇/摇铃双击小跳
    const b = Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t * 0.4);
    dy = -16 * b;
    dx = 5 * Math.sin(t * Math.PI * 2) * (1 - t * 0.5);
    deg = 3.8 * Math.sin(t * Math.PI * 2.5) * (1 - t * 0.5);
    mix = easeInOutSine(clamp01((t - 0.12) / 0.3));
  } else if (motion === "shyGiggle") {
    // 害羞捂嘴/抱包轻晃
    const wiggle = Math.sin(t * Math.PI * 3) * (1 - t * 0.65);
    dx = 4.5 * wiggle;
    dy = 4 * Math.sin(clamp01(t / 0.65) * Math.PI);
    deg = 3.2 * wiggle;
    mix = easeInOutSine(clamp01((t - 0.15) / 0.35));
  } else {
    // lanternFloat: 星空/提灯轻盈飘起定格
    const lift = Math.sin(clamp01(t / 0.78) * Math.PI);
    dy = -15 * lift;
    dx = 4 * Math.sin(t * Math.PI * 1.5) * (1 - t * 0.6);
    deg = 2.4 * Math.sin(t * Math.PI * 1.5) * (1 - t * 0.65);
    mix = easeInOutSine(clamp01((t - 0.16) / 0.34));
  }

  return { dx, dy, sx, sy, deg, mix };
}

// 40 套服装各自的专属编排（同一场景内 5 套动作曲线与粒子搭配全部差异化！）
const SPECS = [
  // default - shio
  { id: "default-shio-1", motion: "twirlReveal", particle: "star" },
  { id: "default-shio-2", motion: "shyGiggle", particle: "heart" },
  { id: "default-shio-3", motion: "cheerJump", particle: "star" },
  { id: "default-shio-4", motion: "salutePop", particle: "star" },
  { id: "default-shio-5", motion: "lanternFloat", particle: "rain" },
  // default - phoebe
  { id: "default-phoebe-1", motion: "politeBow", particle: "sakura" },
  { id: "default-phoebe-2", motion: "salutePop", particle: "star" },
  { id: "default-phoebe-3", motion: "shyGiggle", particle: "heart" },
  { id: "default-phoebe-4", motion: "dashSlide", particle: "star" },
  { id: "default-phoebe-5", motion: "twirlReveal", particle: "sakura" },

  // school - shio
  { id: "school-shio-1", motion: "dashSlide", particle: "sakura" },
  { id: "school-shio-2", motion: "shyGiggle", particle: "heart" },
  { id: "school-shio-3", motion: "cheerJump", particle: "star" },
  { id: "school-shio-4", motion: "musicSway", particle: "music" },
  { id: "school-shio-5", motion: "serveLift", particle: "sakura" },
  // school - phoebe
  { id: "school-phoebe-1", motion: "salutePop", particle: "star" },
  { id: "school-phoebe-2", motion: "fanBounce", particle: "sakura" },
  { id: "school-phoebe-3", motion: "politeBow", particle: "star" },
  { id: "school-phoebe-4", motion: "musicSway", particle: "heart" },
  { id: "school-phoebe-5", motion: "twirlReveal", particle: "sakura" },

  // cafe - shio
  { id: "cafe-shio-1", motion: "serveLift", particle: "coffee" },
  { id: "cafe-shio-2", motion: "cheerJump", particle: "heart" },
  { id: "cafe-shio-3", motion: "fanBounce", particle: "star" },
  { id: "cafe-shio-4", motion: "politeBow", particle: "coffee" },
  { id: "cafe-shio-5", motion: "dashSlide", particle: "heart" },
  // cafe - phoebe
  { id: "cafe-phoebe-1", motion: "fanBounce", particle: "heart" },
  { id: "cafe-phoebe-2", motion: "serveLift", particle: "coffee" },
  { id: "cafe-phoebe-3", motion: "cheerJump", particle: "star" },
  { id: "cafe-phoebe-4", motion: "politeBow", particle: "sakura" },
  { id: "cafe-phoebe-5", motion: "twirlReveal", particle: "coffee" },

  // yukata - shio
  { id: "yukata-shio-1", motion: "cheerJump", particle: "firework" },
  { id: "yukata-shio-2", motion: "fanBounce", particle: "lantern" },
  { id: "yukata-shio-3", motion: "shyGiggle", particle: "heart" },
  { id: "yukata-shio-4", motion: "twirlReveal", particle: "sakura" },
  { id: "yukata-shio-5", motion: "lanternFloat", particle: "firework" },
  // yukata - phoebe
  { id: "yukata-phoebe-1", motion: "fanBounce", particle: "star" },
  { id: "yukata-phoebe-2", motion: "lanternFloat", particle: "lantern" },
  { id: "yukata-phoebe-3", motion: "shyGiggle", particle: "firework" },
  { id: "yukata-phoebe-4", motion: "politeBow", particle: "sakura" },
  { id: "yukata-phoebe-5", motion: "cheerJump", particle: "firework" },
];

async function buildOne({ id, motion, particle }) {
  if (ONLY_SET && !ONLY_SET.has(id)) return false;
  const fromPath = path.join(SRC_DIR, `${id}.webp`);
  const toPath = path.join(POSE_DIR, `${id}-action.webp`);
  const outPath = path.join(OUT_DIR, `${id}.gif`);

  if (!existsSync(fromPath)) {
    throw new Error(`缺少基础立绘: ${fromPath}`);
  }
  if (!existsSync(toPath)) {
    throw new Error(`缺少专属动态关键帧: ${toPath}`);
  }
  if (!FORCE && existsSync(outPath)) return true;

  const frames = [];
  for (let i = 0; i < FRAMES; i++) {
    const t = i / (FRAMES - 1);
    const { dx, dy, sx, sy, deg, mix } = evalMotion(motion, t);

    let rgba;
    if (mix <= 0.01) {
      rgba = await renderPoseRgba(fromPath, { dx, dy, sx, sy, deg });
    } else if (mix >= 0.99) {
      rgba = await renderPoseRgba(toPath, { dx, dy, sx, sy, deg });
    } else {
      const [aBuf, bBuf] = await Promise.all([
        renderPoseRgba(fromPath, { dx, dy, sx, sy, deg }),
        renderPoseRgba(toPath, { dx, dy, sx, sy, deg }),
      ]);
      rgba = blendRgba(aBuf, bBuf, mix);
    }

    const svg = makeParticleSvg(particle, t);
    if (svg) {
      rgba = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
        .composite([{ input: svg, left: 0, top: 0 }])
        .raw()
        .toBuffer();
    }
    frames.push(rgba);
  }

  // 最后一帧多停留 240ms 稳稳定格，loop: 1 单次丝滑演出绝不抽搐！
  const delays = frames.map((_, idx) => (idx === frames.length - 1 ? 240 : DELAY_MS));
  await sharp(Buffer.concat(frames), {
    raw: { width: W, height: H * frames.length, channels: 4, pages: frames.length, pageHeight: H },
  })
    .gif({
      delay: delays,
      loop: 1,
      effort: 7,
      dither: 0.35,
      interFrameMaxError: 3,
    })
    .toFile(outPath);

  console.log(`🎬 ${id}.gif (${motion} + ${particle}, 360x400, 30f @ 25fps, loop:1)`);
  return true;
}

console.log(`🎞️  开始合成 ${SPECS.length} 组真·双关键帧高帧率（360×400 · 25fps · 30帧）换装 GIF...`);
const t0 = Date.now();
let done = 0;
for (const spec of SPECS) {
  const ok = await buildOne(spec);
  if (ok) done += 1;
}
console.log(`\n🎉 完成：共合成 ${done} / ${SPECS.length} 组双关键帧 25fps 透明换装 GIF！耗时 ${((Date.now() - t0) / 1000).toFixed(1)}s`);

#!/usr/bin/env node
/**
 * 将 GPT 生成的 10 张透明答题反应立绘（public/art/reactions/src/*.png）
 * 合成 25fps 高帧率、轻量级透明动态 GIF（public/art/reactions/*.gif），
 * 配以专属物理弹性曲线与二次元粒子特效（星光/对勾/连击火焰/汗滴/问号/爱心）。
 *
 * 用法：node scripts/build-reaction-gifs.mjs
 */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_DIR = path.join(ROOT, "public/art/reactions/src");
const OUT_DIR = path.join(ROOT, "public/art/reactions");
mkdirSync(OUT_DIR, { recursive: true });

const W = 240;
const H = 256;
const PAD_BOTTOM = 12;
const FRAMES = 24; // 24 帧 @ 40ms = 25fps，0.96 秒丝滑无缝循环
const DELAY_MS = 40;

const TAU = Math.PI * 2;

function makeParticleSvg(kind, phase) {
  const s = (v) => v.toFixed(1);
  let shapes = "";

  if (kind === "star") {
    const pts = [
      { x: 38, y: 82, dy: -26, dx: -8, c: "#fde047", ph: 0.0, sc: 1.0 },
      { x: 204, y: 74, dy: -28, dx: 8, c: "#7dd3fc", ph: 0.33, sc: 0.9 },
      { x: 194, y: 146, dy: -20, dx: 6, c: "#34d399", ph: 0.62, sc: 0.8 },
      { x: 48, y: 152, dy: -22, dx: -6, c: "#ffffff", ph: 0.18, sc: 0.72 },
    ];
    for (const p of pts) {
      const lt = (phase + p.ph) % 1;
      const op = Math.sin(lt * Math.PI);
      const cx = p.x + p.dx * lt;
      const cy = p.y + p.dy * lt;
      const sc = p.sc * (0.65 + 0.55 * op);
      shapes += `<g transform="translate(${s(cx)},${s(cy)}) scale(${sc.toFixed(2)})" opacity="${op.toFixed(2)}"><path d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 Z" fill="${p.c}" stroke="#fff" stroke-width="1"/></g>`;
    }
  } else if (kind === "combo") {
    const pts = [
      { x: 34, y: 92, dy: -38, dx: -10, c: "#fbbf24", ph: 0.0, sc: 1.1 },
      { x: 206, y: 86, dy: -40, dx: 10, c: "#f97316", ph: 0.25, sc: 1.05 },
      { x: 184, y: 46, dy: -24, dx: 8, c: "#fde047", ph: 0.5, sc: 0.95 },
      { x: 56, y: 48, dy: -24, dx: -8, c: "#38bdf8", ph: 0.72, sc: 0.9 },
      { x: 120, y: 34, dy: -20, dx: 0, c: "#ffffff", ph: 0.15, sc: 0.85 },
    ];
    for (const p of pts) {
      const lt = (phase + p.ph) % 1;
      const op = Math.sin(lt * Math.PI);
      const cx = p.x + p.dx * lt;
      const cy = p.y + p.dy * lt;
      const sc = p.sc * (0.7 + 0.55 * op);
      shapes += `<g transform="translate(${s(cx)},${s(cy)}) scale(${sc.toFixed(2)})" opacity="${op.toFixed(2)}"><path d="M0 -11 L3 -3 L11 0 L3 3 L0 11 L-3 3 L-11 0 L-3 -3 Z" fill="${p.c}" stroke="#fff" stroke-width="1.2"/></g>`;
    }
  } else if (kind === "heart") {
    const pts = [
      { x: 40, y: 96, dy: -32, dx: -8, c: "#f472b6", ph: 0.0, sc: 0.95 },
      { x: 202, y: 88, dy: -34, dx: 8, c: "#fb7185", ph: 0.42, sc: 0.9 },
      { x: 186, y: 152, dy: -24, dx: 6, c: "#fde047", ph: 0.72, sc: 0.78 },
    ];
    for (const p of pts) {
      const lt = (phase + p.ph) % 1;
      const op = Math.sin(lt * Math.PI);
      const cx = p.x + p.dx * lt;
      const cy = p.y + p.dy * lt;
      const sc = p.sc * (0.7 + 0.45 * op);
      shapes += `<g transform="translate(${s(cx)},${s(cy)}) scale(${sc.toFixed(2)})" opacity="${op.toFixed(2)}"><path d="M0 6 C-8 -2 -10 -9 -4 -11 C-1 -12 0 -8 0 -8 C0 -8 1 -12 4 -11 C10 -9 8 -2 0 6 Z" fill="${p.c}" stroke="#fff" stroke-width="1.3"/></g>`;
    }
  } else if (kind === "sweat") {
    const lt1 = phase;
    const op1 = Math.sin(lt1 * Math.PI);
    const cy1 = 44 + lt1 * 28;
    shapes += `<g transform="translate(198,${s(cy1)}) scale(${(0.85 + 0.25 * op1).toFixed(2)})" opacity="${op1.toFixed(2)}"><path d="M0 -10 C5 -2 8 3 8 7 A8 8 0 1 1 -8 7 C-8 3 -5 -2 0 -10 Z" fill="#38bdf8" stroke="#fff" stroke-width="1.4"/></g>`;
    const lt2 = (phase + 0.48) % 1;
    const op2 = Math.sin(lt2 * Math.PI);
    shapes += `<g transform="translate(42,${s(78 - lt2 * 18)}) scale(${(0.75 + 0.3 * op2).toFixed(2)})" opacity="${op2.toFixed(2)}"><text x="0" y="6" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="22" fill="#fbbf24" stroke="#0f1b3d" stroke-width="2.5">!</text></g>`;
  } else if (kind === "question") {
    const pts = [
      { x: 42, y: 76, ph: 0.0, c: "#fbbf24", sc: 1.0 },
      { x: 200, y: 66, ph: 0.48, c: "#7dd3fc", sc: 0.9 },
    ];
    for (const p of pts) {
      const lt = (phase + p.ph) % 1;
      const op = Math.sin(lt * Math.PI);
      const cy = p.y - 20 * lt;
      const rot = Math.sin(lt * TAU) * 10;
      shapes += `<g transform="translate(${p.x},${s(cy)}) rotate(${rot.toFixed(1)}) scale(${(p.sc * (0.75 + 0.35 * op)).toFixed(2)})" opacity="${op.toFixed(2)}"><text x="0" y="7" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="24" fill="${p.c}" stroke="#0f1b3d" stroke-width="2.5">?</text></g>`;
    }
  }

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${shapes}</svg>`);
}

async function buildReactionGif({ id, motion, particle, fallbackSrc }) {
  let srcPath = path.join(SRC_DIR, `${id}.png`);
  if (!existsSync(srcPath) && fallbackSrc && existsSync(fallbackSrc)) {
    srcPath = fallbackSrc;
  }
  if (!existsSync(srcPath)) {
    throw new Error(`Missing source PNG: ${srcPath}`);
  }
  const outPath = path.join(OUT_DIR, `${id}.gif`);
  const frames = [];

  for (let i = 0; i < FRAMES; i++) {
    const t = i / FRAMES; // 0..1 seamless loop
    let dx = 0, dy = 0, sx = 1, sy = 1, deg = 0;

    if (motion === "hop") {
      // 欢呼弹跳：两段活力小跳 + 弹性挤压
      const b = Math.abs(Math.sin(t * Math.PI * 2));
      dy = -18 * Math.pow(b, 0.85);
      sx = 1 + 0.045 * (1 - b) - 0.025 * b;
      sy = 1 - 0.045 * (1 - b) + 0.035 * b;
      deg = 3.2 * Math.sin(t * TAU);
    } else if (motion === "combo") {
      // 连击高跳狂欢：大幅弹起 + 俏皮左右摇摆
      const b = Math.abs(Math.sin(t * Math.PI * 2));
      dy = -24 * Math.pow(b, 0.78);
      sx = 1 + 0.055 * (1 - b) - 0.03 * b;
      sy = 1 - 0.055 * (1 - b) + 0.045 * b;
      deg = 5.0 * Math.sin(t * TAU);
    } else if (motion === "sway") {
      // 俏皮眨眼/鼓掌：柔和节奏左右摇摆 + 轻弹
      const s1 = Math.sin(t * TAU);
      const b = Math.abs(Math.sin(t * TAU));
      dx = 4.5 * s1;
      dy = -8 * b;
      sx = 1 + 0.025 * (1 - b);
      sy = 1 - 0.025 * (1 - b) + 0.02 * b;
      deg = 4.2 * s1;
    } else if (motion === "wobble") {
      // 答错卖萌晃头：左右轻颤 + 呼吸感
      const s2 = Math.sin(t * TAU * 2);
      dx = 6.5 * s2 * (0.5 + 0.5 * Math.sin(t * Math.PI));
      dy = 3 * Math.sin(t * TAU);
      deg = 3.8 * Math.sin(t * TAU);
      sx = 1 + 0.02 * Math.sin(t * TAU);
      sy = 1 - 0.02 * Math.sin(t * TAU);
    } else if (motion === "nod") {
      // 温柔鼓励点头打气
      const c = Math.sin(t * TAU);
      dy = 5 * c;
      deg = 3.5 * Math.sin(t * TAU);
      sx = 1 + 0.025 * Math.max(0, c);
      sy = 1 - 0.025 * Math.max(0, c);
    }

    const maxW = Math.max(40, Math.round((W - 28) * sx));
    const maxH = Math.max(40, Math.round((H - 36) * sy));
    let pipe = sharp(srcPath).ensureAlpha().resize(maxW, maxH, { fit: "inside" });
    if (Math.abs(deg) > 0.08) {
      pipe = pipe.rotate(deg, { background: { r: 0, g: 0, b: 0, alpha: 0 } });
    }
    const { data: fg, info } = await pipe.png().toBuffer({ resolveWithObject: true });
    const left = Math.max(0, Math.min(W - info.width, Math.round((W - info.width) / 2 + dx)));
    const top = Math.max(0, Math.min(H - info.height, Math.round(H - PAD_BOTTOM - info.height + dy)));

    const composites = [{ input: fg, left, top }];
    const pSvg = makeParticleSvg(particle, t);
    if (pSvg) composites.push({ input: pSvg, left: 0, top: 0 });

    const frame = await sharp({
      create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite(composites)
      .raw()
      .toBuffer();
    frames.push(frame);
  }

  const stacked = Buffer.concat(frames);
  await sharp(stacked, {
    raw: { width: W, height: H * FRAMES, channels: 4, pages: FRAMES, pageHeight: H },
  })
    .gif({
      delay: Array(FRAMES).fill(DELAY_MS),
      loop: 0,
      colours: 128,
      effort: 7,
      dither: 0.25,
      interFrameMaxError: 3,
    })
    .toFile(outPath);

  console.log(`🎬 生成透明反应 GIF: public/art/reactions/${id}.gif`);
}

const SPECS = [
  { id: "shio-cheer", motion: "hop", particle: "star" },
  { id: "phoebe-star", motion: "hop", particle: "star" },
  { id: "shio-wink", motion: "sway", particle: "heart" },
  { id: "phoebe-clap", motion: "sway", particle: "star" },
  { id: "shio-combo", motion: "combo", particle: "combo", fallbackSrc: path.join(ROOT, "public/art/galgame/poses/shio-default-jump.webp") },
  { id: "phoebe-combo", motion: "combo", particle: "combo" },
  { id: "shio-oops", motion: "wobble", particle: "sweat" },
  { id: "phoebe-encourage", motion: "nod", particle: "heart" },
  { id: "shio-think", motion: "wobble", particle: "question" },
  { id: "phoebe-puff", motion: "wobble", particle: "sweat" },
];

for (const spec of SPECS) {
  await buildReactionGif(spec);
}
console.log(`\n✨ 全部 ${SPECS.length} 张答题反馈透明 GIF 合成完毕！`);

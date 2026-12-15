#!/usr/bin/env node
/**
 * 合成高帧率（25fps · 30帧 · loop: 1 单次演出不抽搐！）Galgame 特定高光场景透明动作 GIF（public/art/galgame/anim/*.gif）。
 * 采用连续物理缓动曲线（起跳蓄力/弹性落地/丝滑渐融换姿 + 逐帧星光/爱心/音符粒子），播放一次后自然定格在最终动作。
 * 用法：node scripts/build-galgame-gifs.mjs --force
 */
import { existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SPRITE_DIR = path.join(ROOT, "public/art/galgame");
const POSE_DIR = path.join(ROOT, "public/art/galgame/poses");
const OUT_DIR = path.join(ROOT, "public/art/galgame/anim");

const W = 360;
const H = 400;
const PAD_BOTTOM = 10;
const FRAMES = 30; // 30 帧 @ 40ms = 25fps，1.2 秒高帧率丝滑单次演出！
const DELAY_MS = 40;

const pSprite = (n) => path.join(SPRITE_DIR, `${n}.webp`);
const pPose = (n) => path.join(POSE_DIR, `${n}.webp`);

// 数学缓动函数
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp01(t);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const easeInOutSine = (t) => -(Math.cos(Math.PI * clamp01(t)) - 1) / 2;

/** 生成逐帧动态微光粒子 SVG 叠加层（星光 / 爱心 / 音符 / 萤火） */
function makeSparkleSvg(theme, t) {
  const specs =
    theme === "heart"
      ? [
          { x: 64, y: 120, dx: -16, dy: -56, c: "#f472b6", s: 1.0, phase: 0.1 },
          { x: 292, y: 112, dx: 18, dy: -62, c: "#fb7185", s: 0.85, phase: 0.28 },
          { x: 266, y: 165, dx: 12, dy: -48, c: "#f9a8d4", s: 0.72, phase: 0.45 },
        ]
      : theme === "shock"
      ? [
          { x: 66, y: 82, dx: -12, dy: -16, c: "#ef4444", s: 1.05, phase: 0.05 },
          { x: 294, y: 78, dx: 14, dy: -18, c: "#fbbf24", s: 0.95, phase: 0.12 },
        ]
      : theme === "lantern"
      ? [
          { x: 54, y: 210, dx: -10, dy: -72, c: "#fde68a", s: 0.9, phase: 0.05 },
          { x: 306, y: 170, dx: 12, dy: -64, c: "#93c5fd", s: 0.85, phase: 0.25 },
          { x: 82, y: 130, dx: -8, dy: -52, c: "#c4b5fd", s: 0.75, phase: 0.42 },
          { x: 280, y: 240, dx: 10, dy: -75, c: "#fef08a", s: 0.8, phase: 0.18 },
        ]
      : [
          { x: 60, y: 125, dx: -14, dy: -52, c: "#fde047", s: 1.0, phase: 0.08 },
          { x: 298, y: 108, dx: 16, dy: -56, c: "#7dd3fc", s: 0.9, phase: 0.22 },
          { x: 274, y: 188, dx: 14, dy: -46, c: "#ffffff", s: 0.75, phase: 0.36 },
          { x: 82, y: 196, dx: -12, dy: -48, c: "#fef08a", s: 0.7, phase: 0.48 },
        ];

  let shapes = "";
  for (const p of specs) {
    const lt = (t - p.phase) / 0.65;
    if (lt <= 0 || lt >= 1) continue;
    const op = Math.sin(lt * Math.PI);
    const cx = (p.x + p.dx * easeOutCubic(lt)).toFixed(1);
    const cy = (p.y + p.dy * easeOutCubic(lt)).toFixed(1);
    const sc = (p.s * (0.65 + 0.55 * Math.sin(lt * Math.PI))).toFixed(2);
    if (theme === "heart") {
      shapes += `<g transform="translate(${cx},${cy}) scale(${sc})" opacity="${op.toFixed(2)}"><path d="M0 6 C-9 -2 -11 -10 -4 -12 C-1 -13 0 -9 0 -9 C0 -9 1 -13 4 -12 C11 -10 9 -2 0 6 Z" fill="${p.c}" stroke="#fff" stroke-width="1.5"/></g>`;
    } else if (theme === "shock") {
      shapes += `<g transform="translate(${cx},${cy}) scale(${sc})" opacity="${op.toFixed(2)}"><rect x="-3" y="-14" width="6" height="16" rx="3" fill="${p.c}" stroke="#fff" stroke-width="1.4"/><circle cx="0" cy="8" r="3.4" fill="${p.c}" stroke="#fff" stroke-width="1.4"/></g>`;
    } else {
      shapes += `<g transform="translate(${cx},${cy}) scale(${sc})" opacity="${op.toFixed(2)}"><path d="M0 -11 L2.8 -2.8 L11 0 L2.8 2.8 L0 11 L-2.8 2.8 L-11 0 L-2.8 -2.8 Z" fill="${p.c}" stroke="#fff" stroke-width="1.1"/></g>`;
    }
  }
  if (!shapes) return null;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${shapes}</svg>`);
}

/** 渲染单个角色图层到 WxH 透明 RGBA buffer */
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

/** 像素级平滑 Alpha 融合（避免 A→B 硬切抽搐） */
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

/**
 * 构建 30 帧 25fps 单次演出 GIF（loop: 1）：
 * 前段微蓄力 → 中段丝滑跨姿跃动/旋转/鞠躬/奔跑 + 粒子光效 → 尾段弹性缓落并稳定停在目标姿态！
 */
async function buildOneShotGif(id, { from, to, motion, particle = "star" }) {
  const outPath = path.join(OUT_DIR, `${id}.gif`);
  const frames = [];

  for (let i = 0; i < FRAMES; i++) {
    const t = i / (FRAMES - 1); // 0 -> 1
    let dx = 0, dy = 0, sx = 1, sy = 1, deg = 0;
    let mix = 0; // 0 = from, 1 = to

    if (motion === "jump") {
      // 0..0.18 蓄力下蹲 -> 0.18..0.62 跃起高抛 + 丝滑切姿 -> 0.62..1.0 弹性落地定格
      if (t < 0.18) {
        const p = easeInOutSine(t / 0.18);
        dy = 7 * p;
        sx = 1 + 0.045 * p;
        sy = 1 - 0.05 * p;
      } else if (t < 0.65) {
        const p = (t - 0.18) / 0.47;
        const arc = Math.sin(p * Math.PI);
        dy = -26 * arc + 3 * (1 - p);
        sx = 1 - 0.03 * arc;
        sy = 1 + 0.04 * arc;
        deg = -3.2 * Math.sin(p * Math.PI);
        mix = easeInOutSine(clamp01((p - 0.08) / 0.35));
      } else {
        const p = (t - 0.65) / 0.35;
        const settle = Math.sin(p * Math.PI) * (1 - p);
        dy = 5 * settle;
        sx = 1 + 0.03 * settle;
        sy = 1 - 0.035 * settle;
        mix = 1;
      }
    } else if (motion === "wave") {
      // 轻盈起手挥动 1 次弧线后灿烂定格
      const p = easeOutCubic(t);
      const sway = Math.sin(t * Math.PI * 2) * (1 - t * 0.75);
      dx = 6 * sway;
      dy = -10 * Math.sin(clamp01(t * 1.4) * Math.PI) * (1 - t * 0.5);
      deg = 3.5 * sway;
      mix = easeInOutSine(clamp01((t - 0.15) / 0.32));
      sx = 1 + 0.015 * Math.sin(p * Math.PI);
      sy = 1 + 0.015 * Math.sin(p * Math.PI);
    } else if (motion === "bow") {
      // 优雅微躬行礼 -> 柔和抬头定格
      const dip = Math.sin(clamp01(t / 0.78) * Math.PI);
      dy = 9 * dip;
      deg = 2.6 * dip;
      sx = 1 + 0.015 * dip;
      sy = 1 - 0.025 * dip;
      mix = easeInOutSine(clamp01((t - 0.14) / 0.35));
    } else if (motion === "dash") {
      // 从左侧冲刺滑步入场 -> 急刹弹起定格
      const slide = 1 - easeOutBack(clamp01(t / 0.72));
      dx = -44 * slide;
      const hop = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t);
      dy = -12 * hop;
      deg = -5.5 * slide + 1.8 * Math.sin(t * Math.PI * 3) * (1 - t);
      mix = easeInOutSine(clamp01((t - 0.1) / 0.28));
    } else if (motion === "shock") {
      // 惊吓瞬间弹起 -> 阻尼微颤 -> 站定
      const damp = Math.exp(-3.4 * t);
      dx = 9 * Math.sin(t * Math.PI * 6) * damp;
      dy = -18 * Math.sin(clamp01(t / 0.45) * Math.PI) * (t < 0.45 ? 1 : 0);
      deg = 3.2 * Math.sin(t * Math.PI * 6) * damp;
      mix = 1;
    } else {
      // gentle reveal（咖啡端盘 / 浴衣提灯 / 害羞偷笑 / 指点笔记）
      const lift = Math.sin(clamp01(t / 0.75) * Math.PI);
      dy = -11 * lift;
      deg = 2.4 * Math.sin(t * Math.PI * 1.5) * (1 - t * 0.65);
      mix = easeInOutSine(clamp01((t - 0.16) / 0.34));
    }

    let rgba;
    if (from === to || mix >= 0.99) {
      rgba = await renderPoseRgba(to, { dx, dy, sx, sy, deg });
    } else if (mix <= 0.01) {
      rgba = await renderPoseRgba(from, { dx, dy, sx, sy, deg });
    } else {
      const [aBuf, bBuf] = await Promise.all([
        renderPoseRgba(from, { dx, dy, sx, sy, deg }),
        renderPoseRgba(to, { dx, dy, sx, sy, deg }),
      ]);
      rgba = blendRgba(aBuf, bBuf, mix);
    }

    const svg = makeSparkleSvg(particle, t);
    if (svg) {
      rgba = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
        .composite([{ input: svg, left: 0, top: 0 }])
        .raw()
        .toBuffer();
    }
    frames.push(rgba);
  }

  // 最后一帧多停 200ms 稳稳定格，loop: 1 严格只播放一次绝不反复抽搐！
  const delays = frames.map((_, idx) => (idx === frames.length - 1 ? 200 : DELAY_MS));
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
}

const ONE_SHOT_GIFS = [
  { id: "shio-wave", from: pSprite("shio-smile"), to: pPose("shio-default-wave"), motion: "wave", particle: "star" },
  { id: "shio-jump", from: pSprite("shio-happy"), to: pPose("shio-default-jump"), motion: "jump", particle: "star" },
  { id: "shio-giggle", from: pSprite("shio-shy"), to: pPose("shio-default-giggle"), motion: "gentle", particle: "heart" },
  { id: "shio-shock", from: pSprite("shio-surprised"), to: pSprite("shio-surprised"), motion: "shock", particle: "shock" },

  { id: "phoebe-bow", from: pSprite("phoebe-smile"), to: pPose("phoebe-default-bow"), motion: "bow", particle: "star" },
  { id: "phoebe-clap", from: pSprite("phoebe-happy"), to: pPose("phoebe-default-clap"), motion: "jump", particle: "star" },
  { id: "phoebe-note", from: pSprite("phoebe-explain"), to: pPose("phoebe-default-note"), motion: "gentle", particle: "star" },

  { id: "shio-school-dash", from: pSprite("shio-school-surprised"), to: pPose("shio-school-run"), motion: "dash", particle: "shock" },
  { id: "shio-school-jump", from: pSprite("shio-school-smile"), to: pSprite("shio-school-happy"), motion: "jump", particle: "star" },
  { id: "phoebe-school-point", from: pSprite("phoebe-school-smile"), to: pPose("phoebe-school-point"), motion: "gentle", particle: "star" },

  { id: "shio-cafe-serve", from: pSprite("shio-cafe-smile"), to: pPose("shio-cafe-serve"), motion: "wave", particle: "star" },
  { id: "phoebe-cafe-pour", from: pSprite("phoebe-cafe-smile"), to: pPose("phoebe-cafe-pour"), motion: "bow", particle: "heart" },

  { id: "shio-yukata-fan", from: pSprite("shio-yukata-smile"), to: pPose("shio-yukata-fan"), motion: "jump", particle: "lantern" },
  { id: "phoebe-yukata-lantern", from: pSprite("phoebe-yukata-smile"), to: pPose("phoebe-yukata-lantern"), motion: "gentle", particle: "lantern" },
];

// 清空旧抽搐循环 GIF，只保留高帧率单次演出 GIF
if (existsSync(OUT_DIR)) rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

console.log(`🎞️  开始合成 ${ONE_SHOT_GIFS.length} 组高帧率（25fps · 30帧 · 单次演出）透明动作 GIF...`);
const t0 = Date.now();
for (const job of ONE_SHOT_GIFS) {
  await buildOneShotGif(job.id, job);
  console.log(`✅ ${job.id}.gif (30 frames @ 25fps, loop: 1)`);
}
console.log(`\n🎉 全部 ${ONE_SHOT_GIFS.length} 组高帧率单次动作 GIF 合成完成！耗时 ${((Date.now() - t0) / 1000).toFixed(1)}s`);

#!/usr/bin/env node
/**
 * 基于 AI 精绘像素对齐图层（public/art/rig/layers/{shio,phoebe}/*.png）封装
 * 100% 无缝、零恐怖谷、标准 Anime2.5DRig 分层 Photoshop PSD：
 *   - tail       : AI 独立鲸鱼尾（汐）
 *   - back hair  : AI 完整补全后发（物理弹簧摆动）
 *   - topwear    : AI 完整无头身体与服饰（呼吸与柔和跟随）
 *   - face       : AI 完整无缝无五官头部（含自然腮红、刘海、发箍/遮阳帽，绝无拼接裂痕）
 *   - eyewhite / irides / eyelash / eyebrow / mouth_close : 原图 vs blank-face 精确像素差分提取
 *   - eye_close  : AI 精绘 eye-close vs blank-face 精确像素差分提取（原画级柔和闭眼）
 *   - mouth_open : AI 精绘 mouth-open vs blank-face 精确像素差分提取（原画级可爱开口）
 */
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { initializeCanvas, readPsd, writePsdBuffer } from "ag-psd";

initializeCanvas(
  (width, height) => ({ width, height }),
  (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) })
);

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");
const LAYERS_DIR = path.join(ROOT, "public/art/rig/layers");
const RIG_DIR = path.join(ROOT, "public/art/rig");
mkdirSync(RIG_DIR, { recursive: true });

const W = 1024;
const H = 1024;

async function loadRgba(filePath) {
  const { data } = await sharp(filePath)
    .resize(W, H, { fit: "fill" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength);
}

function makeBuf() {
  return new Uint8ClampedArray(W * H * 4);
}

/** 清除封闭纯白背景洞（如汐呆毛内圈） */
function clearWhiteSeeds(buf, seeds) {
  if (!seeds?.length) return;
  const isW = (o) => {
    if (buf[o + 3] < 25) return false;
    const r = buf[o], g = buf[o + 1], b = buf[o + 2];
    const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
    return mn >= 232 && mx - mn <= 20;
  };
  const vis = new Uint8Array(W * H);
  const q = new Int32Array(W * H);
  for (const [sx, sy] of seeds) {
    const start = sy * W + sx;
    if (!isW(start * 4)) continue;
    let head = 0, tail = 0;
    vis[start] = 1;
    q[tail++] = start;
    while (head < tail) {
      const p = q[head++];
      buf[p * 4 + 3] = 0;
      const x = p % W, y = (p / W) | 0;
      for (const n of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) {
        if (n >= 0 && !vis[n] && isW(n * 4)) {
          vis[n] = 1;
          q[tail++] = n;
        }
      }
    }
  }
}

/** 2px 外轮廓去浅白光晕（保留纯白帽子/围裙主体的非边缘像素） */
function defringeSilhouette(buf) {
  for (let pass = 0; pass < 2; pass++) {
    const aCopy = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) aCopy[i] = buf[i * 4 + 3];
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (aCopy[i] < 10) continue;
        if (aCopy[i - 1] >= 10 && aCopy[i + 1] >= 10 && aCopy[i - W] >= 10 && aCopy[i + W] >= 10) continue;
        const o = i * 4;
        const lum = (buf[o] + buf[o + 1] + buf[o + 2]) / 3;
        const sat = Math.max(buf[o], buf[o + 1], buf[o + 2]) - Math.min(buf[o], buf[o + 1], buf[o + 2]);
        if (lum > 180 && sat < 30 && aCopy[i] < 245) buf[o + 3] = 0;
      }
    }
  }
}

/** 精确像素差分：从 target 相比 blankFace 发生变化的区域中提取原画级部件（抗锯齿柔边） */
function extractDiffPart(target, blank, dst, box, diffThr = 24, filterFn = null) {
  const cx = (box.x0 + box.x1) / 2;
  const cy = (box.y0 + box.y1) / 2;
  const rx = (box.x1 - box.x0) / 2;
  const ry = (box.y1 - box.y0) / 2;

  for (let y = box.y0; y <= box.y1; y++) {
    for (let x = box.x0; x <= box.x1; x++) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1.12) continue;
      const o = (y * W + x) * 4;
      if (target[o + 3] < 20) continue;
      const r = target[o], g = target[o + 1], b = target[o + 2];
      const dr = Math.abs(r - blank[o]);
      const dg = Math.abs(g - blank[o + 1]);
      const db = Math.abs(b - blank[o + 2]);
      const diff = Math.max(dr, dg, db) * 0.65 + (dr + dg + db) * 0.18;
      if (diff <= diffThr) continue;
      if (filterFn && !filterFn(r, g, b, diff, nx, ny, x, y)) continue;
      const soft = Math.min(1, (diff - diffThr) / 26);
      dst[o] = r;
      dst[o + 1] = g;
      dst[o + 2] = b;
      dst[o + 3] = Math.round(target[o + 3] * soft);
    }
  }
}

/** Q 版无眼白全瞳模式（如原版 Q 版菲比）：整颗亮晶晶圆眼完整放入 irides，不撕裂高光/上瞳、绝不露假眼白！ */
function extractChibiWholeEye(base, blank, layers, box) {
  const cx = (box.x0 + box.x1) / 2;
  const cy = (box.y0 + box.y1) / 2;
  const rx = (box.x1 - box.x0) / 2;
  const ry = (box.y1 - box.y0) / 2;

  for (let y = box.y0; y <= box.y1; y++) {
    for (let x = box.x0; x <= box.x1; x++) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      const r2 = nx * nx + ny * ny;
      if (r2 > 1.06) continue;
      const o = (y * W + x) * 4;
      if (base[o + 3] < 20) continue;
      const r = base[o], g = base[o + 1], b = base[o + 2];
      const dr = Math.abs(r - blank[o]);
      const dg = Math.abs(g - blank[o + 1]);
      const db = Math.abs(b - blank[o + 2]);
      const diff = Math.max(dr, dg, db) * 0.65 + (dr + dg + db) * 0.18;
      if (diff <= 16) continue;

      // 过滤掉边缘误触的肤色、浅黄发丝或眼框外浅白防锯齿边缘
      const lum = (r + g + b) / 3;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      const isWarmHairOrSkin = r > 205 && g > 165 && r - b > 24 && lum > 170;
      if (isWarmHairOrSkin) continue;
      // 眼框外缘（r2 > 0.68）绝不保留亮白杂边（仅保留深棕/紫轮廓与柔和薰衣草底）
      const isOuterBrightRim = r2 > 0.68 && lum > 192 && b - r < 14;
      if (isOuterBrightRim) continue;

      // 眼内上半部纯白高光泡强制 100% 实心纯白，杜绝差分导致的淡灰圈
      const isSpecHighlight = r2 < 0.62 && ny < -0.05 && lum > 232 && sat < 22;
      const soft = isSpecHighlight ? 1 : Math.min(1, (diff - 16) / 22);
      const a = Math.round(base[o + 3] * soft);
      layers.irides[o] = r;
      layers.irides[o + 1] = g;
      layers.irides[o + 2] = b;
      layers.irides[o + 3] = a;

      // 同步写入透明定位锚点层（opacity=0，仅提供精确 eyeL/eyeR 锚点，永不绘制白底）
      layers.eyewhite[o] = 220;
      layers.eyewhite[o + 1] = 210;
      layers.eyewhite[o + 2] = 245;
      layers.eyewhite[o + 3] = a;
    }
  }
}

/** 写实二次元眼（含真实眼白，如汐）：用精准椭圆眼眶 + 圆形虹膜区分离 eyewhite / irides / eyelash，杜绝夹带蓝发或撕裂上瞳 */
function extractAnimeEyeParts(base, blank, layers, box, irisCircle) {
  const cx = (box.x0 + box.x1) / 2;
  const cy = (box.y0 + box.y1) / 2;
  const rx = (box.x1 - box.x0) / 2;
  const ry = (box.y1 - box.y0) / 2;

  for (let y = box.y0; y <= box.y1; y++) {
    for (let x = box.x0; x <= box.x1; x++) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1.06) continue;
      const o = (y * W + x) * 4;
      if (base[o + 3] < 20) continue;
      const r = base[o], g = base[o + 1], b = base[o + 2];
      const dr = Math.abs(r - blank[o]);
      const dg = Math.abs(g - blank[o + 1]);
      const db = Math.abs(b - blank[o + 2]);
      const diff = Math.max(dr, dg, db) * 0.65 + (dr + dg + db) * 0.18;
      if (diff <= 18) continue;

      const soft = Math.min(1, (diff - 18) / 22);
      const a = Math.round(base[o + 3] * soft);
      const lum = (r + g + b) / 3;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);

      const inx = (x - irisCircle.cx) / irisCircle.rx;
      const iny = (y - irisCircle.cy) / irisCircle.ry;
      const ir2 = inx * inx + iny * iny;
      const inIris = ir2 <= 1.0;
      const isBrownLash = lum < 118 && r >= b - 12 && (y < irisCircle.cy - irisCircle.ry * 0.55 || !inIris);
      const isIrisHighlight = inIris && ir2 <= 0.85 && lum > 228 && sat < 26;

      if (isBrownLash) {
        layers.eyelash[o] = r;
        layers.eyelash[o + 1] = g;
        layers.eyelash[o + 2] = b;
        layers.eyelash[o + 3] = a;
      } else if (inIris && (b >= r + 8 || lum < 185 || isIrisHighlight)) {
        // 整个圆形虹膜（含深蓝上瞳与纯白高光点）完整保留在 irides，背后铺满纯白眼白
        const ia = isIrisHighlight ? 255 : a;
        layers.irides[o] = r;
        layers.irides[o + 1] = g;
        layers.irides[o + 2] = b;
        layers.irides[o + 3] = ia;
        layers.eyewhite[o] = 252;
        layers.eyewhite[o + 1] = 252;
        layers.eyewhite[o + 2] = 255;
        layers.eyewhite[o + 3] = 255;
      } else if (lum >= 195 && sat <= 46 && y >= cy - ry * 0.55) {
        layers.eyewhite[o] = r;
        layers.eyewhite[o + 1] = g;
        layers.eyewhite[o + 2] = b;
        layers.eyewhite[o + 3] = a;
      } else if (lum < 145) {
        layers.eyelash[o] = r;
        layers.eyelash[o + 1] = g;
        layers.eyelash[o + 2] = b;
        layers.eyelash[o + 3] = a;
      }
    }
  }
}

/** 打包单层并保留 6px 纯透明安全边（彻底消除 WebGL 贴图边界线） */
function toPsdLayer(name, buf, opacity = 1) {
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) {
    const ro = y * W;
    for (let x = 0; x < W; x++) {
      if (buf[(ro + x) * 4 + 3] > 6) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  const pad = 6;
  const bx0 = Math.max(0, x0 - pad);
  const by0 = Math.max(0, y0 - pad);
  const bx1 = Math.min(W - 1, x1 + pad);
  const by1 = Math.min(H - 1, y1 + pad);
  const lw = bx1 - bx0 + 1;
  const lh = by1 - by0 + 1;
  const out = new Uint8ClampedArray(lw * lh * 4);
  for (let y = 0; y < lh; y++) {
    const sy = y + by0;
    if (sy < y0 || sy > y1) continue;
    for (let x = 0; x < lw; x++) {
      const sx = x + bx0;
      if (sx < x0 || sx > x1) continue;
      const so = (sy * W + sx) * 4;
      const doff = (y * lw + x) * 4;
      out[doff] = buf[so];
      out[doff + 1] = buf[so + 1];
      out[doff + 2] = buf[so + 2];
      out[doff + 3] = buf[so + 3];
    }
  }
  return {
    name,
    opacity,
    left: bx0,
    top: by0,
    right: bx0 + lw,
    bottom: by0 + lh,
    imageData: { width: lw, height: lh, data: out },
  };
}

async function assembleAiPsd(cfg) {
  const dir = path.join(LAYERS_DIR, cfg.char);
  const base = await loadRgba(path.join(dir, "base-clean.png"));
  const blank = await loadRgba(path.join(dir, "blank-face.png"));
  const eyeCloseImg = await loadRgba(path.join(dir, "eye-close.png"));
  const mouthOpenImg = await loadRgba(path.join(dir, "mouth-open.png"));
  const bodyOnly = await loadRgba(path.join(dir, "body-only.png"));
  const backHair = await loadRgba(path.join(dir, "back-hair.png"));
  const headOnly = await loadRgba(path.join(dir, "head-only.png"));
  const tailPath = path.join(dir, "tail-only.png");
  const tailOnly = existsSync(tailPath) ? await loadRgba(tailPath) : null;

  if (cfg.headWhiteSeeds) clearWhiteSeeds(headOnly, cfg.headWhiteSeeds);
  defringeSilhouette(bodyOnly);
  defringeSilhouette(backHair);
  defringeSilhouette(headOnly);
  if (tailOnly) defringeSilhouette(tailOnly);

  const layers = {
    eyewhite: makeBuf(),
    irides: makeBuf(),
    eyelash: makeBuf(),
    eye_close: makeBuf(),
    eyebrow: makeBuf(),
    mouth_close: makeBuf(),
    mouth_open: makeBuf(),
  };

  // 1. 精确像素差分提取双眼、眉毛、闭嘴、AI闭眼、AI张嘴（100% 原画笔触，零恐怖谷！）
  if (cfg.chibiWholeEye) {
    extractChibiWholeEye(base, blank, layers, cfg.eyeL);
    extractChibiWholeEye(base, blank, layers, cfg.eyeR);
  } else {
    extractAnimeEyeParts(base, blank, layers, cfg.eyeL, cfg.irisL);
    extractAnimeEyeParts(base, blank, layers, cfg.eyeR, cfg.irisR);
  }
  const darkStroke = (r, g, b) => (r + g + b) / 3 < 140;
  const darkBrow = (r, g, b) => (r + g + b) / 3 < 122;
  const notInsideEye = (eyeBox) => {
    const ecx = (eyeBox.x0 + eyeBox.x1) / 2;
    const ecy = (eyeBox.y0 + eyeBox.y1) / 2;
    const erx = (eyeBox.x1 - eyeBox.x0) / 2 + 5;
    const ery = (eyeBox.y1 - eyeBox.y0) / 2 + 6;
    return (r, g, b, _diff, _nx, _ny, x, y) => {
      if ((r + g + b) / 3 >= 122) return false;
      const ex = (x - ecx) / erx;
      const ey = (y - ecy) / ery;
      return ex * ex + ey * ey > 1.0;
    };
  };
  extractDiffPart(
    base,
    blank,
    layers.eyebrow,
    cfg.browL,
    24,
    cfg.chibiWholeEye ? notInsideEye(cfg.eyeL) : darkBrow
  );
  extractDiffPart(
    base,
    blank,
    layers.eyebrow,
    cfg.browR,
    24,
    cfg.chibiWholeEye ? notInsideEye(cfg.eyeR) : darkBrow
  );
  extractDiffPart(base, blank, layers.mouth_close, cfg.mouthBox, 20);
  extractDiffPart(eyeCloseImg, blank, layers.eye_close, cfg.eyeCloseL || cfg.eyeL, 30, darkStroke);
  extractDiffPart(eyeCloseImg, blank, layers.eye_close, cfg.eyeCloseR || cfg.eyeR, 30, darkStroke);
  extractDiffPart(mouthOpenImg, blank, layers.mouth_open, cfg.mouthOpenBox, 22);

  // 2. 按从底到顶顺序封装为标准 Photoshop PSD
  const ordered = [
    ...(tailOnly ? [["tail", tailOnly, 1]] : []),
    ["back hair", backHair, 1],
    ["topwear", bodyOnly, 1],
    ["face", headOnly, 1],
    ["eyewhite", layers.eyewhite, cfg.chibiWholeEye ? 0 : 1],
    ["irides", layers.irides, 1],
    ["eyelash", layers.eyelash, 1],
    ["eye_close", layers.eye_close, 1],
    ["eyebrow", layers.eyebrow, 1],
    ["mouth_close", layers.mouth_close, 1],
    ["mouth_open", layers.mouth_open, 1],
  ];

  const children = [];
  for (const [name, buf, op] of ordered) {
    const l = toPsdLayer(name, buf, op);
    if (l) children.push(l);
  }

  const outPath = path.join(RIG_DIR, `${cfg.char}.psd`);
  const psdBuffer = writePsdBuffer(
    { width: W, height: H, channels: 3, bitsPerChannel: 8, colorMode: 3, children },
    { noBackground: true }
  );
  writeFileSync(outPath, psdBuffer);
  console.log(`✅ 封装 AI 精绘分层 PSD: ${outPath} (${(psdBuffer.byteLength / 1024).toFixed(0)} KB, ${children.length} 图层)`);

  // 3. Anime2.5DRig rigger.js 自动绑定自检
  const Rigger = require(path.join(ROOT, "public/vendor/anime25d/rigger.js"));
  const parsed = readPsd(readFileSync(outPath), { useImageData: true });
  const rig = Rigger.buildRig(parsed);
  const physNames = rig.layers.filter((l) => l.phys).map((l) => `${l.name}(${l.phys})`);
  const A = rig.anchors;
  console.log(
    `   ↳ Rigger 自检通过！总绑定位图 ${rig.layers.length} 层 | face=(${Math.round(A.face.cx)},${Math.round(A.face.cy)}) | eyeL=(${Math.round(A.eyeL.icx)},${Math.round(A.eyeL.icy)}) | eyeR=(${Math.round(A.eyeR.icx)},${Math.round(A.eyeR.icy)}) | mouth=(${Math.round(A.mouth.cx)},${Math.round(A.mouth.cy)})`
  );
  console.log(`   ↳ 物理摆动层: ${physNames.join(", ")}`);
}

await assembleAiPsd({
  char: "shio",
  chibiWholeEye: false,
  headWhiteSeeds: [[465, 146]],
  eyeL: { x0: 400, y0: 374, x1: 476, y1: 446 },
  eyeR: { x0: 548, y0: 374, x1: 624, y1: 446 },
  irisL: { cx: 446, cy: 416, rx: 20, ry: 23 },
  irisR: { cx: 578, cy: 416, rx: 20, ry: 23 },
  browL: { x0: 398, y0: 325, x1: 470, y1: 364 },
  browR: { x0: 554, y0: 325, x1: 626, y1: 364 },
  mouthBox: { x0: 476, y0: 458, x1: 548, y1: 496 },
  mouthOpenBox: { x0: 472, y0: 452, x1: 552, y1: 514 },
});

await assembleAiPsd({
  char: "phoebe",
  chibiWholeEye: true,
  headWhiteSeeds: [],
  eyeL: { x0: 371, y0: 440, x1: 468, y1: 540 },
  eyeR: { x0: 526, y0: 440, x1: 629, y1: 542 },
  eyeCloseL: { x0: 368, y0: 466, x1: 466, y1: 522 },
  eyeCloseR: { x0: 528, y0: 466, x1: 626, y1: 522 },
  browL: { x0: 344, y0: 404, x1: 464, y1: 464 },
  browR: { x0: 528, y0: 404, x1: 648, y1: 464 },
  mouthBox: { x0: 472, y0: 526, x1: 518, y1: 556 },
  mouthOpenBox: { x0: 468, y0: 520, x1: 522, y1: 559 },
});

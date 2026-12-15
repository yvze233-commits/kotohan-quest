import { mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
mkdirSync(path.join(ROOT, "public/art/rig/source"), { recursive: true });

const srcs = [
  {
    name: "shio",
    inPath: "C:/Users/33954/.gemini/antigravity/brain/60c70ad3-580b-4e3d-b4e5-95ce5414345c/shio_live2d_front_portrait_1796383396533.jpg",
    outPath: path.join(ROOT, "public/art/rig/source/shio-front.png"),
  },
  {
    name: "phoebe",
    inPath: "C:/Users/33954/.gemini/antigravity/brain/60c70ad3-580b-4e3d-b4e5-95ce5414345c/phoebe_live2d_front_portrait_1796383363277.jpg",
    outPath: path.join(ROOT, "public/art/rig/source/phoebe-front.png"),
  },
];

for (const s of srcs) {
  const { data, info } = await sharp(s.inPath)
    .resize(1024, 1024, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width, H = info.height;
  const bg = new Uint8Array(W * H);
  const q = new Int32Array(W * H);
  let head = 0, tail = 0;

  const isNearWhite = (i) => {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const mn = Math.min(r, g, b);
    const mx = Math.max(r, g, b);
    return mn >= 232 && mx - mn <= 20;
  };

  for (let x = 0; x < W; x++) {
    for (const y of [0, H - 1]) {
      const idx = y * W + x;
      if (!bg[idx] && isNearWhite(idx * 4)) { bg[idx] = 1; q[tail++] = idx; }
    }
  }
  for (let y = 0; y < H; y++) {
    for (const x of [0, W - 1]) {
      const idx = y * W + x;
      if (!bg[idx] && isNearWhite(idx * 4)) { bg[idx] = 1; q[tail++] = idx; }
    }
  }
  while (head < tail) {
    const p = q[head++];
    const x = p % W, y = (p / W) | 0;
    const ns = [
      x > 0 ? p - 1 : -1,
      x < W - 1 ? p + 1 : -1,
      y > 0 ? p - W : -1,
      y < H - 1 ? p + W : -1,
    ];
    for (const n of ns) {
      if (n >= 0 && !bg[n] && isNearWhite(n * 4)) { bg[n] = 1; q[tail++] = n; }
    }
  }

  for (let i = 0; i < W * H; i++) {
    if (bg[i]) {
      data[i * 4 + 3] = 0;
    } else {
      const x = i % W, y = (i / W) | 0;
      const nearBg =
        (x > 0 && bg[i - 1]) || (x < W - 1 && bg[i + 1]) || (y > 0 && bg[i - W]) || (y < H - 1 && bg[i + W]);
      if (nearBg) {
        const lum = (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3;
        if (lum > 215) data[i * 4 + 3] = Math.round(Math.max(0, (245 - lum) / 30) * 255);
      }
    }
  }

  // Pad top/sides so ahoge/hair/tail have generous room for 2.5D head rotation & physics sway
  await sharp(data, { raw: { width: W, height: H, channels: 4 } })
    .extend({ top: 72, bottom: 12, left: 96, right: 96, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize(1024, 1024, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(s.outPath);

  console.log("✅ Saved clean transparent 2.5D source:", s.outPath);
}

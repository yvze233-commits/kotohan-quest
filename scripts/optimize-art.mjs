// Convert heavy PNG artwork in public/art to responsive WebP files.
// Usage: node scripts/optimize-art.mjs
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const dir = path.resolve("public/art");
const files = (await readdir(dir)).filter((f) => f.endsWith(".png"));

for (const file of files) {
  const base = file.replace(/\.png$/, "");
  const src = path.join(dir, file);
  const isChibi = base.startsWith("chibi-");
  const widths = isChibi ? [480] : [1600, 800];

  for (const w of widths) {
    const suffix = isChibi || w === 1600 ? "" : `-${w}`;
    const out = path.join(dir, `${base}${suffix}.webp`);
    await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: isChibi ? 82 : 72 }).toFile(out);
    const { size } = await stat(out);
    console.log(`${path.basename(out)}  ${(size / 1024).toFixed(0)} KB`);
  }
}

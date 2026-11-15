// Converts the raster design assets in assets-src/ into compressed WebP files in public/images/.
// SVGs are kept as-is (already in public/images).
import { readdir, mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = path.resolve("assets-src");
const OUT = path.resolve("public/images");

// Largest width each asset is ever displayed at (×2 for retina where it matters).
const MAX_WIDTH = {
  hero: 2560,
  services: 2000,
  contact: 1400,
  "about-team": 1300,
};
const DEFAULT_MAX = 1000;

await mkdir(OUT, { recursive: true });
const files = (await readdir(SRC)).filter((f) => /\.(png|jpe?g)$/i.test(f));

for (const file of files) {
  const name = file.replace(/\.(png|jpe?g)$/i, "");
  const key = Object.keys(MAX_WIDTH).find((k) => name.startsWith(k));
  const width = name.startsWith("avatar")
    ? 160
    : name.startsWith("client")
      ? 400
      : name.startsWith("pay-")
        ? 120
        : (MAX_WIDTH[key] ?? DEFAULT_MAX);
  await sharp(path.join(SRC, file))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(path.join(OUT, `${name}.webp`));
  console.log(`✓ ${name}.webp`);
}

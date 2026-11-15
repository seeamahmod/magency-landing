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
  services: 2620, // shown 1310px wide → 2× for retina
  contact: 1300,
  "about-team": 1300,
  "team-": 1100,
  "blog-": 900,
  // Unsplash photos for the inner pages (see CREDITS.md)
  "page-": 1920,
  "post-": 1920,
  "cta-": 1600,
  "project-": 1000,
  "about-story": 1400,
  "contact-side": 1300,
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
  const isPhoto = !/^(client|pay-)/.test(name);
  await sharp(path.join(SRC, file))
    .resize({ width, withoutEnlargement: true, kernel: "lanczos3" })
    // High quality + sharp chroma for photos (faces/skin tones), effort 6 for the best size/quality ratio.
    .webp({ quality: isPhoto ? 86 : 90, smartSubsample: true, effort: 6 })
    .toFile(path.join(OUT, `${name}.webp`));
  console.log(`✓ ${name}.webp`);
}

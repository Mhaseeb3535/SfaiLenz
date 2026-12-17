// Generates transparent logo assets from the original logo ("logo 1.png" in the project root).
// Run with: npm run logos
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, "../../logo 1.png");
const OUT = path.resolve(here, "../public/brand");
mkdirSync(OUT, { recursive: true });

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;

// Background colour = average of the four corners.
const corner = (x, y) => [0, 1, 2].map((c) => data[(y * W + x) * 4 + c]);
const corners = [corner(2, 2), corner(W - 3, 2), corner(2, H - 3), corner(W - 3, H - 3)];
const bg = [0, 1, 2].map((c) => corners.reduce((s, p) => s + p[c], 0) / 4);

// "Colour to alpha": remove the background colour, keep soft edges.
function toTransparent(src) {
  const out = Buffer.from(src);
  for (let i = 0; i < out.length; i += 4) {
    let a = 0;
    for (let c = 0; c < 3; c++) a = Math.max(a, (bg[c] - out[i + c]) / bg[c]);
    a = Math.min(1, Math.max(0, (a - 0.03) / 0.97));
    if (a <= 0) {
      out[i] = out[i + 1] = out[i + 2] = out[i + 3] = 0;
      continue;
    }
    for (let c = 0; c < 3; c++) {
      out[i + c] = Math.round(Math.min(255, Math.max(0, (out[i + c] - (1 - a) * bg[c]) / a)));
    }
    out[i + 3] = Math.round(a * 255);
  }
  return out;
}

// Light version for dark backgrounds: only the dark text and the camera-frame corners
// become near-white. The leaves keep their own colours (their dark shading stays green).
const sx = W / 1536, sy = H / 1024; // regions were measured on the 1536x1024 original
const LIGHT_REGIONS = [
  [455, 140, 492, 285], [455, 140, 590, 180],     // top-left corner
  [455, 405, 492, 552], [455, 512, 580, 552],     // bottom-left corner
  [1010, 140, 1048, 285], [930, 140, 1048, 180],  // top-right corner
  [1010, 405, 1048, 552], [930, 512, 1048, 552],  // bottom-right corner
  [0, 590, 1536, 1024],                           // "SafaiLens AI" + tagline
].map(([x1, y1, x2, y2]) => [x1 * sx, y1 * sy, x2 * sx, y2 * sy]);
const KEEP_COLOUR = [[1135 * sx, 615 * sy, 1350 * sx, 800 * sy]]; // the green "AI"
const inBox = (x, y) => ([x1, y1, x2, y2]) => x >= x1 && x <= x2 && y >= y1 && y <= y2;
const inLightRegion = (x, y) => LIGHT_REGIONS.some(inBox(x, y)) && !KEEP_COLOUR.some(inBox(x, y));

function toLight(rgba) {
  const out = Buffer.from(rgba);
  const light = [236, 253, 243];
  for (let i = 0; i < out.length; i += 4) {
    if (!out[i + 3]) continue;
    const p = i / 4;
    if (!inLightRegion(p % W, Math.floor(p / W))) continue;
    const peak = Math.max(out[i], out[i + 1], out[i + 2]);
    const t = Math.min(1, Math.max(0, (115 - peak) / 30));
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(out[i + c] * (1 - t) + light[c] * t);
  }
  return out;
}

const transparent = toTransparent(data);
const raw = { raw: { width: W, height: H, channels: 4 } };

async function save(buffer, file, { crop, width } = {}) {
  let img = sharp(buffer, raw);
  if (crop) img = img.extract(crop);
  const trimmed = await img.png().toBuffer();
  let pipe = sharp(trimmed).trim({ threshold: 1 });
  if (width) pipe = pipe.resize({ width, withoutEnlargement: true });
  await pipe.png({ compressionLevel: 9 }).toFile(path.join(OUT, file));
  console.log("saved", file);
}

const markCrop = { left: 430, top: 30, width: 680, height: 570 };
const light = toLight(transparent);

await save(transparent, "logo-full.png", { width: 900 });
await save(light, "logo-full-light.png", { width: 900 });
await save(transparent, "logo-mark.png", { crop: markCrop, width: 512 });
await save(light, "logo-mark-light.png", { crop: markCrop, width: 512 });

// Favicons: the mark centred on a soft mint square.
const markBuf = await sharp(transparent, raw).extract(markCrop).png().toBuffer();
const markTrim = await sharp(markBuf).trim({ threshold: 1 }).png().toBuffer();
for (const size of [32, 180]) {
  const inner = Math.round(size * 0.82);
  const icon = await sharp(markTrim).resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: size === 32 ? { r: 0, g: 0, b: 0, alpha: 0 } : { r: 243, g: 248, b: 244, alpha: 1 } } })
    .composite([{ input: icon, gravity: "center" }])
    .png()
    .toFile(path.join(OUT, size === 32 ? "favicon-32.png" : "apple-touch-icon.png"));
  console.log("saved favicon", size);
}
console.log("background colour removed:", bg.map(Math.round));

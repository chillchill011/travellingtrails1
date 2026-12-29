// Everything the templates need to know about image files: do they exist, how big are they, and how deep is the scene.
// `sharp` is only used at build time. Without it the site still builds: no size attributes, no automatic depth maps.
const fs = require("node:fs");
const path = require("node:path");

const INPUT = "src";
let sharp = null;
try { sharp = require("sharp"); } catch { console.warn("[images] sharp not installed: skipping sizes and automatic depth maps"); }

const sizes = new Map();
const isLocal = (src) => typeof src === "string" && src.startsWith("/");
const onDisk = (src) => path.join(INPUT, src);
const depthName = (src) => path.basename(src).replace(/\.(jpe?g|png|webp)$/i, ".png");

const exists = (src) => !!src && (!isLocal(src) || fs.existsSync(onDisk(src)));
const size = (src) => sizes.get(src) || null;
const ratio = (src) => { const s = sizes.get(src); return s ? +(s.w / s.h).toFixed(3) : 1.5; };
/** Path of the depth map for a photo, or "" when there is none (the photo is then simply shown flat). */
const depth = (src) => (autoDepth.has(src) || (isLocal(src) && fs.existsSync(path.join(INPUT, "assets/images/depth", depthName(src)))) ? "/assets/images/depth/" + depthName(src) : "");

const autoDepth = new Set();

/** Read every image size once per build. */
async function measure(dir = "assets/images") {
  if (!sharp) return;
  const root = path.join(INPUT, dir);
  for (const f of fs.readdirSync(root).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))) {
    const m = await sharp(path.join(root, f)).metadata();
    sizes.set(`/${dir}/${f}`, { w: m.width, h: m.height });
  }
}

/** Optional: guess a depth map (sky far, ground near) for photos that have no hand-made one in assets/images/depth/. */
async function guessDepth(out, files) {
  if (!sharp) return;
  const to = path.join(out, "assets/images/depth"); fs.mkdirSync(to, { recursive: true });
  for (const src of files) {
    if (!isLocal(src) || !fs.existsSync(onDisk(src)) || fs.existsSync(path.join(INPUT, "assets/images/depth", depthName(src)))) continue;
    autoDepth.add(src);
    const file = path.join(to, depthName(src)); if (fs.existsSync(file)) continue;
    const { data, info } = await sharp(onDisk(src)).resize(160).blur(1).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width: w, height: h } = info, top = new Float32Array(w), at = (x, y, c) => data[(y * w + x) * 3 + c];
    for (let x = 0; x < w; x++) {
      let y = 1;
      for (; y < h * 0.75; y++) { const d = Math.hypot(at(x, y, 0) - at(x, y - 1, 0), at(x, y, 1) - at(x, y - 1, 1), at(x, y, 2) - at(x, y - 1, 2)); if (d > 15 || at(x, y, 0) + at(x, y, 1) + at(x, y, 2) < 190) break; }
      top[x] = y;
    }
    const px = Buffer.alloc(w * h);
    for (let x = 0; x < w; x++) { const near = [...top.slice(Math.max(0, x - 4), x + 5)].sort((a, b) => a - b), t = near[near.length >> 1]; for (let y = 0; y < h; y++) px[y * w + x] = y < t ? 0 : Math.round(255 * (0.12 + 0.88 * Math.pow((y - t) / Math.max(1, h - t), 0.85))); }
    await sharp(px, { raw: { width: w, height: h, channels: 1 } }).blur(2).png().toFile(file);
  }
}

module.exports = {exists, size, ratio, depth, measure, guessDepth};

// Everything the templates need to know about image files: do they exist, and how big are they.
// `sharp` is only used at build time. Without it the site still builds: no size attributes.
const fs = require("node:fs");
const path = require("node:path");

const INPUT = "src";
let sharp = null;
try { sharp = require("sharp"); } catch { console.warn("[images] sharp not installed: skipping image sizes"); }

const sizes = new Map();
const isLocal = (src) => typeof src === "string" && src.startsWith("/");
const onDisk = (src) => path.join(INPUT, src);

const exists = (src) => !!src && (!isLocal(src) || fs.existsSync(onDisk(src)));
const size = (src) => sizes.get(src) || null;
const ratio = (src) => { const s = sizes.get(src); return s ? +(s.w / s.h).toFixed(3) : 1.5; };

/** Read every image size once per build. */
async function measure(dir = "assets/images") {
  if (!sharp) return;
  const root = path.join(INPUT, dir);
  for (const f of fs.readdirSync(root).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))) {
    let m; try { m = await sharp(path.join(root, f)).metadata(); } catch { continue; }
    sizes.set(`/${dir}/${f}`, { w: m.width, h: m.height });
  }
}

module.exports = {exists, size, ratio, measure};

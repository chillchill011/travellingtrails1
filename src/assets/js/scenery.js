// Drawing for the sky, the hills, the motorcycle and the camp. Plain canvas, shared by sky.js and ride.js.
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), D = () => window.Day;
const noise = (x, s) => 0.5 + 0.5 * (Math.sin(x * 1.0 + s) * 0.5 + Math.sin(x * 2.17 + s * 1.7) * 0.3 + Math.sin(x * 4.31 + s * 2.9) * 0.2);
export const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const oval = (g, x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const poly = (g, pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };

/** Where the sun or moon is: k runs 0 to 1 from rising to setting. k is null when neither is up. */
export function heavens() { const d = D(), t = d.t, day = (t - d.sunrise) / (d.sunset - d.sunrise); if (day > -0.04 && day < 1.04) return { sun: true, k: day }; return { sun: false, k: d.moonAt }; }

/** How much cloud hides the sky, from rain and snow. */
export const veil = () => { const s = D().season; return Math.max(s.rain, s.snow) * 0.9; };
const STARS = Array.from({ length: 130 }, (_, i) => ({ x: (i * 0.6180339) % 1, y: ((i * 0.7548776) % 1) ** 1.3, r: 0.5 + ((i * 37) % 10) / 9, p: i }));
/** Sky from y = 0 to h. `end` is the colour it settles into; box is the area the sun and moon cross. */
export function sky(g, W, h, T, end, box, stars) {
  const c = D().c, f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, c.top); f.addColorStop(0.55, c.mid); f.addColorStop(end ? 0.8 : 1, end ? D().mix(c.low, c.bg, 0.5) : c.low); if (end) f.addColorStop(1, end); g.fillStyle = f; g.fillRect(0, 0, W, h);
  const t = D().t, dark = D().light ? 0 : clamp(Math.min(Math.abs(t - D().sunset), Math.abs(t - D().sunrise)) * 1.1 - 0.15, 0.15, 1);
  if (dark && stars) stars(dark * (1 - veil())); else if (dark) for (const s of STARS) { const a = dark * (0.45 + 0.55 * Math.abs(Math.sin(T * 0.6 + s.p))) * (1 - s.y * 0.75); g.globalAlpha = a; dot(g, s.x * W, s.y * h * 0.8, s.r, "#fff"); } g.globalAlpha = 1;
  if (dark > 0.8 && veil() < 0.4) { const q = (T % 13) / 0.9; if (q < 1) { const x = W * (0.25 + 0.5 * ((Math.floor(T / 13) * 0.618) % 1)), y = h * 0.12; g.globalAlpha = Math.sin(q * Math.PI); const m = g.createLinearGradient(x - q * 150, y + q * 70, x - q * 150 + 70, y + q * 70 - 33); m.addColorStop(0, "#fff"); m.addColorStop(1, "rgba(255,255,255,0)"); line(g, [[x - q * 150, y + q * 70], [x - q * 150 + 70, y + q * 70 - 33]], m, 1.8); g.globalAlpha = 1; } }
  const e = heavens(); if (e.k == null && box.always) e.k = clamp((t - D().sunset) / 9, 0.12, 0.88); if (e.k == null) return; const x = box.x + box.w * e.k, y = box.y + box.h * (1 - Math.sin(clamp(e.k, -0.1, 1.1) * Math.PI)), r = box.r || 30, seen = 1 - veil() * 0.75; g.globalAlpha = seen;
  if (e.sun) { const lowness = 1 - Math.sin(clamp(e.k) * Math.PI), hue = D().mix("#ffd257", "#ff7a3c", clamp(lowness * 1.3 - 0.25)); const glow = g.createRadialGradient(x, y, r * 0.6, x, y, r * 5); glow.addColorStop(0, hue + "88"); glow.addColorStop(1, hue + "00"); g.fillStyle = glow; g.fillRect(x - r * 5, Math.max(0, y - r * 5), r * 10, Math.min(h, y + r * 5) - Math.max(0, y - r * 5)); dot(g, x, y, r * (1 + lowness * 0.25), hue); }
  else moon(g, x, y, r * 0.82, D().moon); g.globalAlpha = 1;
}
/** The real phase of the moon tonight. */
export function moon(g, x, y, r, age) {
  const glow = g.createRadialGradient(x, y, r * 0.7, x, y, r * 4); glow.addColorStop(0, "rgba(240,232,205,.22)"); glow.addColorStop(1, "rgba(240,232,205,0)"); g.fillStyle = glow; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  dot(g, x, y, r, "rgba(190,200,225,.13)"); const lit = Math.cos(age * TAU), side = age < 0.5 ? 1 : -1; if (lit > 0.985) return; g.fillStyle = "#f5edd3"; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, Math.PI / 2, side < 0); g.ellipse(x, y, Math.abs(lit) * r, r, 0, Math.PI / 2, -Math.PI / 2, side > 0 ? lit > 0 : lit < 0); g.fill();
}
export function clouds(g, W, y, T, n = 4, size = 1) { const c = D().c, col = D().light ? D().mix(c.low, "#ffffff", 0.72) : D().mix(c.mid, c.low, 0.5); g.globalAlpha = D().light ? 0.75 : 0.35; for (let i = 0; i < n; i++) { const w = (70 + ((i * 53) % 60)) * size, x = ((i * 0.37 * W + T * (4 + i * 1.3)) % (W + w * 4)) - w * 2, v = y + ((i * 47) % 90) * size; g.fillStyle = col; g.beginPath(); g.ellipse(x, v, w, w * 0.12, 0, 0, TAU); g.ellipse(x - w * 0.25, v - w * 0.1, w * 0.42, w * 0.15, 0, 0, TAU); g.ellipse(x + w * 0.24, v - w * 0.06, w * 0.35, w * 0.11, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; }
/** A flock going home, from golden hour to sunset. */
export function flock(g, W, y, T) { const d = D(), to = d.sunset - d.t; if (to < -0.3 || to > 1.6) return; g.strokeStyle = d.c.ink; g.globalAlpha = 0.55; g.lineWidth = 1.6; g.lineCap = "round"; const lead = ((T * 26) % (W + 420)) - 100; for (let i = 0; i < 9; i++) { const row = Math.ceil(i / 2), x = lead - row * 21, v = y + (i % 2 ? -1 : 1) * row * 9 + Math.sin(T * 0.9 + i) * 3, f = Math.sin(T * 5 + i * 0.9) * 4; g.beginPath(); g.moveTo(x - 7, v - f); g.quadraticCurveTo(x - 2, v - 2, x, v + 1); g.quadraticCurveTo(x + 2, v - 2, x + 7, v - f); g.stroke(); } g.globalAlpha = 1; }

// Sahyadri outlines: long slopes with flat tops and the odd pinnacle.
const ridge = (x, s) => { const n = noise(x, s), flat = Math.min(n, 0.66) + (n > 0.66 ? (n - 0.66) * 0.18 : 0); return flat / 0.7; };
/** The outline of one range: gives the ridge height at x. */
export const outline = (base, high, seed, scroll = 0, wide = 260) => (x) => base - high * (0.25 + 0.75 * ridge((x + scroll) / wide, seed));
/** One range of hills. near: 0 far to 1 close. Returns a function giving the ridge height at x. */
export function hills(g, W, base, high, seed, near, scroll, wide = 260) { const c = D().c, y = outline(base, high, seed, scroll, wide); g.fillStyle = D().mix(D().mix(c.mid, c.low, 0.5), c.hill, 0.28 + near * 0.72); g.beginPath(); g.moveTo(0, base + 2); for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, y(x)); g.lineTo(W + 6, base + 2); g.fill(); return y; }

/** The motorcycle and rider, facing right, wheels on (0, 0). */
export function bike(g, x, y, s, spin, tilt = 0, rider = true, lamp = true) {
  const n = !D().light, dim = (c) => (n ? D().mix(c, "#0f1931", 0.34) : c), tyre = dim("#26272a"), steel = dim("#8b9094"), red = dim("#c8412c");
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
  if (n && lamp) { const b = g.createLinearGradient(18, -30, 170, 0); b.addColorStop(0, "rgba(255,232,170,.5)"); b.addColorStop(1, "rgba(255,232,170,0)"); poly(g, [[17, -31], [175, -48], [175, 4], [60, 2]], b); }
  for (const wx of [-20, 20]) { g.strokeStyle = tyre; g.lineWidth = 4.4; g.beginPath(); g.arc(wx, -11, 9, 0, TAU); g.stroke(); g.strokeStyle = steel; g.lineWidth = 0.9; for (let i = 0; i < 5; i++) { const a = spin + (i * TAU) / 5; g.beginPath(); g.moveTo(wx, -11); g.lineTo(wx + Math.cos(a) * 7, -11 + Math.sin(a) * 7); g.stroke(); } dot(g, wx, -11, 2.1, steel); }
  line(g, [[20, -11], [12.5, -33]], steel, 2.6); line(g, [[-20, -11], [-3, -15]], steel, 2.4); line(g, [[-4, -13], [-25, -19]], dim("#5f6468"), 3.2);
  poly(g, [[-7, -24], [8, -25], [9, -12], [-5, -11]], dim("#4a4d51")); line(g, [[-6, -13], [7, -23]], steel, 1.2);
  g.fillStyle = red; g.beginPath(); g.moveTo(-5, -25); g.quadraticCurveTo(-4, -34, 6, -34); g.quadraticCurveTo(14, -33, 13, -26); g.closePath(); g.fill();
  poly(g, [[-22, -30], [-4, -29], [-4, -25.5], [-20, -26]], tyre); line(g, [[13, -34], [7, -40]], tyre, 2.2); line(g, [[12, -24], [27, -21]], red, 2.4); line(g, [[-14, -25], [-29, -21]], tyre, 2.2); dot(g, 16, -31, 3.4, n && lamp ? "#fff0bd" : dim("#e6e2d6"));
  g.fillStyle = dim("#8a6a48"); g.fillRect(-29, -39, 12, 10); line(g, [[-29, -34], [-17, -34]], dim("#5f4731"), 1.2);
  if (rider) { line(g, [[-9, -30], [4, -25], [-1, -12]], dim("#35445a"), 5.6); line(g, [[-1, -11.5], [4, -11.5]], tyre, 3.6); line(g, [[-9, -31], [-4, -47]], dim("#d98a3c"), 10); line(g, [[-3, -46], [3, -37], [8, -39]], dim("#c0742c"), 4.6); dot(g, -1, -57, 7, dim("#f2efe8")); poly(g, [[0, -60.5], [6.4, -59], [6, -54.5], [0.5, -54]], dim("#2b3440")); }
  g.restore();
}
/** Tree and tent, after the logo. The tent is lit at night. */
export function camp(g, x, y, s, T) {
  const n = !D().light, k = D().mix, inkc = n ? "#e9edf8" : "#22242a", tint = (c) => (n ? k(c, "#0f1931", 0.42) : k(c, D().c.low, 0.12)); g.save(); g.translate(x, y); g.scale(s, s);
  if (n) { const r = 60 + Math.sin(T * 7) * 2 + Math.sin(T * 11) * 1.4, f = g.createRadialGradient(40, -8, 3, 40, -8, r); f.addColorStop(0, "rgba(255,196,90,.42)"); f.addColorStop(1, "rgba(255,196,90,0)"); g.fillStyle = f; g.fillRect(-30, -75, 140, 77); }
  poly(g, [[-18, -50], [-1, -9], [-35, -9]], tint("#4c9a2f")); line(g, [[-20, -50], [-38, -9], [-3, -9], [-20, -50]], inkc, 1.5); line(g, [[-19, 0], [-19, -30]], inkc, 1.5); line(g, [[-25, -29], [-19, -23], [-13, -28]], inkc, 1.4); line(g, [[-25, -20], [-19, -14], [-13, -20]], inkc, 1.4);
  poly(g, [[42, -54], [64, 0], [20, 0]], tint("#5b93d3")); line(g, [[41, -58], [18, 0]], inkc, 1.5); line(g, [[37, -58], [60, 0]], inkc, 1.5); line(g, [[39.5, -52], [39.5, -18]], inkc, 1.4); poly(g, [[39.5, -18], [47, 0], [32, 0]], n ? "#ffcb57" : "#db832c"); line(g, [[32, 0], [39.5, -18], [47, 0]], inkc, 1.4); g.restore();
}

// ---------- details of the home landscape
const shade = (c, k = 0.5) => { const d = D(); return d.light ? d.mix(c, d.c.hill, k * 0.45) : d.mix(c, d.c.hill, 0.74); };
/** A tree standing on (x, y). s is its height in pixels, kind 0 round, 1 wide, 2 tall. */
export function tree(g, x, y, s, kind, T, far = 0) {
  const d = D(), e = d.season, sway = Math.sin(T * 0.8 + x * 0.02) * s * 0.012, leaf = shade(e.tree, far), sun = d.mix(leaf, d.light ? "#fff3c4" : d.c.mid, d.light ? 0.2 : 0.16), deep = d.mix(leaf, d.c.hill, 0.4), trunk = shade("#6d5138", far);
  g.fillStyle = trunk; g.beginPath(); g.moveTo(x - s * 0.045, y); g.lineTo(x - s * 0.022 + sway, y - s * 0.5); g.lineTo(x + s * 0.022 + sway, y - s * 0.5); g.lineTo(x + s * 0.045, y); g.fill(); if (s > 24) line(g, [[x + sway * 0.5, y - s * 0.3], [x + s * 0.14 + sway, y - s * 0.5]], trunk, s * 0.024);
  const blobs = kind === 1 ? [[-0.26, 0.55, 0.2], [0.27, 0.56, 0.2], [0, 0.62, 0.25], [-0.13, 0.72, 0.18], [0.14, 0.73, 0.17]] : kind === 2 ? [[0, 0.46, 0.17], [-0.07, 0.62, 0.17], [0.07, 0.66, 0.16], [0, 0.82, 0.14]] : [[-0.16, 0.52, 0.19], [0.17, 0.54, 0.19], [0, 0.68, 0.24], [0.02, 0.5, 0.2]];
  if (e.cold && e.key === "snow") { g.strokeStyle = trunk; g.lineCap = "round"; for (const [bx, by] of blobs) { g.lineWidth = Math.max(0.8, s * 0.022); g.beginPath(); g.moveTo(x + sway * 0.5, y - s * 0.36); g.quadraticCurveTo(x + bx * s * 0.6, y - s * (by - 0.06), x + bx * s * 1.25 + sway, y - s * (by + 0.13)); g.stroke(); } for (const [bx, by, r] of blobs) { g.globalAlpha = 0.75; oval(g, x + bx * s * 1.1 + sway, y - s * (by + 0.1), r * s * 0.75, r * s * 0.2, 0, d.light ? "#ffffff" : d.mix("#ffffff", d.c.hill, 0.55)); g.globalAlpha = 1; } return; }
  for (const [bx, by, r] of blobs) dot(g, x + bx * s + sway, y - by * s, r * s, deep); for (const [bx, by, r] of blobs) dot(g, x + bx * s - s * 0.015 + sway, y - (by + 0.035) * s, r * s * 0.9, leaf); for (const [bx, by, r] of blobs) dot(g, x + (bx - 0.05) * s + sway, y - (by + 0.08) * s, r * s * 0.5, sun);
  if (e.bloom && kind !== 2) { const c = shade(e.bloom, far); for (let i = 0; i < 22; i++) { const b = blobs[i % blobs.length], a = i * 2.4, q = b[2] * (0.35 + ((i * 7) % 10) / 16); dot(g, x + (b[0] + Math.cos(a) * q) * s + sway, y - (b[1] + 0.03 + Math.sin(a) * q) * s, Math.max(0.8, s * 0.034), c); } }
}
/** A distant wind turbine, blades turning slowly. */
export function windmill(g, x, y, s, turn) {
  const d = D(), c = d.light ? d.mix("#5b7683", d.c.mid, 0.42) : d.mix("#cfd8ee", d.c.hill, 0.5); g.fillStyle = c; g.beginPath(); g.moveTo(x - s * 0.022, y); g.lineTo(x - s * 0.01, y - s); g.lineTo(x + s * 0.01, y - s); g.lineTo(x + s * 0.022, y); g.fill();
  for (let i = 0; i < 3; i++) { const a = turn + (i * TAU) / 3, u = Math.cos(a), v = Math.sin(a), L = s * 0.56; g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x + u * L * 0.3 - v * s * 0.05, y - s + v * L * 0.3 + u * s * 0.05, x + u * L, y - s + v * L); g.lineTo(x, y - s); g.fill(); } dot(g, x, y - s, s * 0.03, c); if (!d.light && Math.sin(turn * 2) > 0.2) dot(g, x, y - s * 1.04, 1.2, "#ff6a5a");
}
/** A small waterfall from a notch in the ridge at top to the trees at foot. flow: 0 dry to 1 monsoon. */
export function waterfall(g, x, top, foot, flow, T, s) {
  const d = D(), h = foot - top, w = 5 * s + flow * 9 * s, wide = 30 * s, tone = (k) => d.mix(d.mix(d.mix(d.c.mid, d.c.low, 0.5), d.c.hill, 0.53), d.light ? "#4d4a3c" : "#03060d", k); if (h < 12) return;
  // the gully: the hillside, a little darker, fading out at both sides and at the foot
  const rough = (v, k) => Math.sin((v / h) * 7 + k * 2) * 3 * s + Math.sin((v / h) * 15 + k * 5) * 1.3 * s;
  for (const [spread, k] of [[1.35, 0.06], [0.95, 0.12], [0.55, 0.22]]) { g.fillStyle = tone(d.light ? k : k * 0.8); g.beginPath(); g.moveTo(x - wide * spread * 0.45, top + 1); g.lineTo(x + wide * spread * 0.5, top + 1); for (let v = 0; v <= h; v += 2) g.lineTo(x + wide * spread * (0.5 + 0.55 * (v / h)) + rough(v, spread), top + 1 + v); for (let v = h; v >= 0; v -= 2) g.lineTo(x - wide * spread * (0.45 + 0.6 * (v / h)) + rough(v, spread + 3), top + 1 + v); g.fill(); }
  if (flow < 0.05) return; const water = d.light ? "#f7fcff" : d.mix("#dfe9ff", d.c.hill, 0.35), step = h * 0.42, off = 5 * s; g.fillStyle = water; g.globalAlpha = 0.5 + flow * 0.35;
  // two drops with a ledge between them
  g.beginPath(); g.moveTo(x - w * 0.3, top); g.lineTo(x + w * 0.3, top); g.quadraticCurveTo(x + w * 0.4, top + step * 0.6, x + w * 0.5 + off * 0.4, top + step); g.lineTo(x + w * 0.62 + off, top + step + 3 * s); g.quadraticCurveTo(x + w * 0.6 + off, top + h * 0.7, x + w * 0.85 + off, foot); g.lineTo(x - w * 0.65 + off, foot); g.quadraticCurveTo(x - w * 0.4 + off, top + h * 0.7, x - w * 0.4 + off, top + step + 3 * s); g.quadraticCurveTo(x - w * 0.5, top + step * 0.6, x - w * 0.3, top); g.fill();
  g.strokeStyle = d.light ? "#a9cbd8" : "#ffffff"; g.lineWidth = Math.max(0.7, s); const n = Math.round(2 + flow * 4); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5; for (let q = 0; q < 3; q++) { const k = (T * (0.5 + (i % 3) * 0.1) + q / 3 + i * 0.37) % 1, a = top + h * k, b = Math.min(foot, a + h * 0.13), m = a - top > step ? off : 0; g.globalAlpha = (d.light ? 0.75 : 0.35) * Math.sin(k * Math.PI); g.beginPath(); g.moveTo(x + m + u * w * (0.6 + k * 0.6), a); g.lineTo(x + m + u * w * (0.65 + k * 0.62), b); g.stroke(); } }
  g.globalAlpha = 1; for (let i = 0; i < 3; i++) { const r = (7 + flow * 13) * s * (0.8 + 0.2 * Math.sin(T * 0.9 + i * 1.7)), mx = x + off + (i - 1) * w * 0.6, m = g.createRadialGradient(mx, foot - 2, 0, mx, foot - 2, r); m.addColorStop(0, d.light ? "rgba(255,255,255,.7)" : "rgba(200,215,245,.2)"); m.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = m; g.fillRect(mx - r, foot - 2 - r, r * 2, r * 2); }
}

// ---------- weather, over the scenery. quiet(x, y) is 1 in the open and less behind the page's words.
export function fog(g, W, y, h, T, amount) { if (amount < 0.04) return; const d = D(), c = d.light ? d.mix("#ffffff", d.c.low, 0.25) : d.mix(d.c.low, "#8fa0c4", 0.25), rgb = [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16)).join(); for (let i = 0; i < 5; i++) { const r = W * (0.34 + (i % 3) * 0.1), x = ((i * 0.29 * W + T * (5 + i * 2)) % (W + r * 2)) - r, v = y + h * ((i * 0.37) % 1); g.save(); g.translate(x, v); g.scale(1, 0.16); const f = g.createRadialGradient(0, 0, 0, 0, 0, r); f.addColorStop(0, `rgba(${rgb},${(amount * (d.light ? 0.78 : 0.42)).toFixed(2)})`); f.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = f; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); } }
export function falling(g, W, H, T, quiet) {
  const d = D(), { rain, snow } = d.season; if (rain > 0.04) { g.strokeStyle = d.light ? "#5f7683" : "#b9c8e6"; g.lineWidth = 1; const n = Math.round((W / 9) * rain); for (let i = 0; i < n; i++) { const k = (T * (0.95 + (i % 5) * 0.1) + i * 0.6180339) % 1, y = k * (H + 40) - 20, x = ((i * 0.7548776 * (W + 160) + 7 * i) % (W + 160)) - k * 70, l = 11 + (i % 4) * 4; g.globalAlpha = (d.light ? 0.34 : 0.26) * quiet(x, y); g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * 0.13, y + l); g.stroke(); } }
  if (snow > 0.04) { const n = Math.round((W / 11) * snow); for (let i = 0; i < n; i++) { const k = (T * (0.045 + (i % 6) * 0.009) + i * 0.6180339) % 1, x = (i * 0.7548776 * W + Math.sin(T * 0.5 + i) * 18 + W) % W, y = k * (H + 20) - 10, r = 1.2 + (i % 4) * 0.6; g.globalAlpha = 0.85 * quiet(x, y); if (d.light) dot(g, x, y, r + 0.9, "rgba(120,146,168,.4)"); dot(g, x, y, r, "#ffffff"); } } g.globalAlpha = 1;
}

// ---------- a few small lives
export function bird(g, x, y, s, beat, dir, c) { g.strokeStyle = c; g.lineWidth = Math.max(1.2, s * 0.2); g.lineCap = "round"; const f = Math.sin(beat) * s * 0.55; g.beginPath(); g.moveTo(x - s, y - f); g.quadraticCurveTo(x - s * 0.35, y - s * 0.3, x, y); g.quadraticCurveTo(x + s * 0.35, y - s * 0.3, x + s, y - f); g.stroke(); oval(g, x + dir * s * 0.08, y + s * 0.06, s * 0.34, s * 0.13, 0, c); }
export function butterfly(g, x, y, s, T, c) { const f = 0.25 + 0.75 * Math.abs(Math.sin(T * 9)); g.save(); g.translate(x, y); g.rotate(Math.sin(T * 0.9) * 0.4); for (const k of [-1, 1]) { oval(g, k * s * 0.5 * f, -s * 0.24, s * 0.56 * f, s * 0.5, k * 0.5, c); oval(g, k * s * 0.38 * f, s * 0.32, s * 0.4 * f, s * 0.34, -k * 0.4, D().mix(c, "#2b2118", 0.25)); } line(g, [[0, -s * 0.45], [0, s * 0.5]], "#2b2118", Math.max(1, s * 0.15)); g.restore(); }
export function bee(g, x, y, s, T, dir) { g.save(); g.translate(x, y); g.scale(dir * s, s); const f = 0.35 + 0.65 * Math.abs(Math.sin(T * 40)); oval(g, -1, -3.5, 1.8, 3.4 * f, -0.4, "rgba(120,140,155,.55)"); oval(g, 1.2, -3.5, 1.8, 3.4 * f, 0.35, "rgba(120,140,155,.55)"); oval(g, 0, 0, 4.3, 2.8, 0.06, "#e9a820"); g.fillStyle = "#2b2a28"; g.fillRect(-1.8, -2.5, 1.2, 5); g.fillRect(0.8, -2.6, 1.2, 5.2); dot(g, 3.9, -0.2, 1.7, "#2b2a28"); g.restore(); }
export function firefly(g, x, y, k, r = 9) { if (k < 0.03) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(236,248,140,.95)"); q.addColorStop(0.22, "rgba(222,240,110,.45)"); q.addColorStop(1, "rgba(200,230,90,0)"); g.globalAlpha = k; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }
/** An owl in flight, or sitting when beat is null. */
export function owl(g, x, y, s, beat, dir, T) {
  const k = D().mix, body = k("#a4866a", "#26345c", 0.25), dark = k("#6f573f", "#1a2446", 0.3), face = "#eadbc2"; g.save(); g.translate(x, y); g.scale(s, s);
  if (beat != null) { g.scale(dir, 1); const f = Math.sin(beat) * 0.8; for (const w of [-1, 1]) { g.fillStyle = w < 0 ? dark : body; g.beginPath(); g.moveTo(5, -2); g.quadraticCurveTo(-1, -6 - f * 18, -13, -3 - f * 21 + w); g.quadraticCurveTo(-9, 2 - f * 6, -4, 4); g.fill(); } oval(g, 0, 0, 11, 5.6, -0.05, body); dot(g, 10, -2, 5.6, body); oval(g, 13, -1.6, 2.7, 3.6, 0, face); dot(g, 13.2, -2.4, 1.1, "#1a1a1a"); g.restore(); return; }
  oval(g, 0, -10, 7.4, 10.2, 0, body); oval(g, 0, -8, 4.8, 7.2, 0, k("#cdb594", "#26345c", 0.2)); oval(g, -6.2, -10, 2.6, 8, 0.12, dark); oval(g, 6.2, -10, 2.6, 8, -0.12, dark); const h = Math.round(Math.sin(T * 0.37) * 1.4) * 2, wink = Math.sin(T * 1.3) > 0.985 ? 0.15 : 1; oval(g, 0, -21.5, 7.8, 6.8, 0, body); poly(g, [[-7.4, -23.5], [-6.4, -30.5], [-2, -27]], dark); poly(g, [[7.4, -23.5], [6.4, -30.5], [2, -27]], dark); for (const e of [-3, 3]) { oval(g, e + h, -21.5, 3.6, 3.9, 0, face); oval(g, e + h, -21.8, 2.2, 2.2 * wink, 0, "#f0b83c"); oval(g, e + h, -21.8, 1.15, 1.15 * wink, 0, "#15151a"); } poly(g, [[h - 1, -20], [h + 1, -20], [h, -17.6]], "#3b3026"); g.restore();
}
/** Sizes a canvas to its box at the screen's sharpness, up to 2. */
export function fit(cv, g) { const d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } g.setTransform(d, 0, 0, d, 0, 0); return [W, H]; }
export { clamp, noise };

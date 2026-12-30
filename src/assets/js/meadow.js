// The end of the road, above the footer: the same hills, trees, road and camp as the home page, drawn low, with a strip of grass in
// front. The grass sways and parts around the pointer; bees, ladybirds and birds visit by day, an owl and fireflies at night.
// The motorcycle passes now and then by day and is parked at the lit tent after dark. The ground runs into the footer.
// Usage: const stop = meadow(element). Draws only while on screen; with reduced motion it draws one still picture.
import { bike, camp, falling, fog, hills, tree, veil } from "./scenery.js";
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const LOOK = {
  light: { back: ["#cbd9b2", "#bccd9e"], front: ["#8fae66", "#7a9d52", "#a3bb78"], stem: "#86a45f", sonki: "#efb82e", heart: "#a8661c", karvi: "#8d7cc6", terda: "#e08aa4", white: "#ffffff", rim: "#d5d2c6", wing: "rgba(120,140,155,.5)", ink: "#2b2a28", bee: "#e9a820", lady: "#d3412b", sparrow: ["#8c6b4d", "#6c4f37", "#eadfcd"], fly: ["#4582a8", "#2f6485", "#e19a62"], beak: "#4a4038" },
  dark: { back: ["#27311f", "#2f3b26"], front: ["#4b6338", "#5a7544", "#40562f"], stem: "#516a3d", sonki: "#dba83a", heart: "#8a5419", karvi: "#8a7bc4", terda: "#c77890", white: "#e4e0d6", rim: "#8f8b80", wing: "rgba(215,225,235,.4)", ink: "#121212", bee: "#dfa42c", lady: "#cf4a34", sparrow: ["#a08062", "#7d6049", "#e0d3c0"], fly: ["#5b98bd", "#417899", "#dc975f"], beak: "#c9b9a4" },
};
const isDark = () => !window.Day.light;
/** The palette for this minute, taken from the ground and hills of the scenery so the grass belongs to it. */
function now() { const D = window.Day, L = isDark() ? LOOK.dark : LOOK.light, { ground, hill, low } = D.c, lit = isDark() ? D.mix(ground, low, 0.32) : D.mix(ground, "#fffbe0", 0.24), deep = D.mix(ground, isDark() ? "#070d1c" : "#2c4a26", isDark() ? 0.3 : D.season.key === "snow" ? 0.1 : 0.24); return { ...L, back: [deep, D.mix(ground, hill, 0.5)], front: [lit, D.mix(ground, lit, 0.4), D.mix(ground, deep, 0.6)], stem: deep }; }
/** No insects or flowers in the cold; insects also shelter from rain. */
const cold = () => window.Day.season.cold, sheltering = () => cold() || window.Day.season.rain > 0.35;
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), pick = (l) => l[(Math.random() * l.length) | 0];
const TAU = Math.PI * 2;

export function meadow(host) {
  const cv = document.createElement("canvas"), g = cv.getContext("2d"); if (!g) return () => {};
  cv.setAttribute("aria-hidden", "true"); host.append(cv);
  const stop = new AbortController(), on = (t, e, f) => t.addEventListener(e, f, { signal: stop.signal, passive: true });
  let W = 0, H = 0, x0 = 0, x1 = 0, base = 0, tall = 60, C = LOOK.light, back = [], front = [], flowers = [], bees = [], ladies = [], birds = [], flies = [], owl = null, post = 0, awake = 1, raf = 0, seen = false, last = 0, T = rnd(0, 50), px = -999, py = -999, qx = -999;

  function sow() {
    const b = host.getBoundingClientRect(), c = cv.getBoundingClientRect(); if (!c.width) return false;
    const d = Math.min(devicePixelRatio || 1, 2); W = c.width; H = c.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    x0 = Math.max(0, b.left - c.left); x1 = Math.min(W, b.right - c.left); base = H; tall = parseFloat(getComputedStyle(host).getPropertyValue("--grass")) || 58;
    const wide = x1 - x0, seed = rnd(0, 99), mound = (x) => { const e = Math.min(1, Math.min(x - x0, x1 - x) / 70); return (0.5 + 0.28 * Math.sin(x * 0.0071 + seed) + 0.22 * Math.sin(x * 0.019 + seed * 2)) * (0.25 + 0.75 * Math.max(0, e)); };
    const row = (step, lo, hi, tones, w) => { const l = []; for (let x = x0 + 2; x < x1 - 2; x += rnd(step * 0.5, step * 1.5)) l.push({ x, h: tall * (lo + (hi - lo) * clamp(mound(x), 0, 1)) * rnd(0.62, 1.08), lean: rnd(-0.26, 0.26), w: rnd(w * 0.7, w * 1.3), p: rnd(0, 1.2), c: (Math.random() * tones.length) | 0 }); return l; };
    back = row(11, 0.4, 1.05, [0, 1], 6.4); front = row(12, 0.2, 0.72, [0, 1, 2], 6);
    flowers = []; for (let x = x0 + rnd(20, 60); x < x1 - 20; x += rnd(46, 150)) { const kind = pick(["sonki", "sonki", "karvi", "terda", "white"]), n = kind === "karvi" ? 1 : 1 + ((Math.random() * 1.8) | 0); for (let i = 0; i < n; i++) flowers.push({ x: x + i * rnd(7, 13), h: tall * rnd(0.5, 0.78) + tall * 0.34 * clamp(mound(x), 0, 1), lean: rnd(-0.16, 0.16), p: rnd(0, 1), kind, r: rnd(3.1, 4.5), a: rnd(0, 6) }); }
    flowers = flowers.filter((f) => f.x < x1 - 10);
    const small = wide < 620; if (!flowers.length) flowers.push({ x: (x0 + x1) / 2, h: tall * 0.7, lean: 0, p: 0, kind: "sonki", r: 4, a: 0 });
    bees = Array.from({ length: small ? 2 : 3 }, () => { const f = pick(flowers); return { x: f.x + rnd(-40, 40), y: base - tall - rnd(0, 30), vx: 0, vy: 0, f, wait: 0, p: rnd(0, 9), d: 1 }; });
    ladies = Array.from({ length: small ? 1 : 2 }, (_, i) => ({ on: pick(flowers), s: rnd(0.2, 0.7), mode: "climb", wait: 0, k: 0, i }));
    if (calm.matches && isDark()) owl && (owl.mode = "sit"); birds = [make("sparrow", rnd(0.55, 0.8), 1), make("fly", rnd(0.15, 0.4), 1)]; if (!small) { birds.push(make("sparrow", 0, 1)); Object.assign(birds[2], { mode: "away", wait: rnd(7, 12) }); }
    flies = Array.from({ length: small ? 6 : 13 }, () => ({ x: rnd(x0 + 20, x1 - 20), y: rnd(20, tall * 1.7), p: rnd(0, 9), s: rnd(0.5, 1.1) }));
    post = x0 + wide * (small ? 0.76 : 0.7); awake = isDark() || sheltering() ? 0 : 1; owl = { mode: isDark() ? "sit" : "away", k: 0, wait: rnd(9, 16), x: post, y: 0, d: -1, look: 0, turn: 1 }; if (isDark()) birds.forEach((b) => { b.mode = "away"; b.wait = 1; });
    return true;
  }
  const make = (kind, at, s) => ({ kind, x: x0 + (x1 - x0) * at, y: 0, d: pick([-1, 1]), s, mode: "idle", wait: rnd(0.5, 2), k: 0, hops: 0, nod: 0 });

  // ---------- the scenery behind the grass, in the same shapes as the home page
  let ride = -1, rideWait = 3; const STARS = Array.from({ length: 46 }, (_, i) => [Math.abs(Math.sin(i * 127.1) * 43758.5) % 1, Math.abs(Math.sin(i * 311.7) * 24634.6) % 1, 0.6 + (i % 4) * 0.25]);
  function place(dt) {
    const D = window.Day, c = D.c, small = W < 700, up = small ? 0.72 : 1, road = (x) => H - tall * 1.28 - Math.sin(x / (W * 0.21) + 2.4) * H * 0.018, far = H - tall;
    const f = g.createLinearGradient(0, 0, 0, H * 0.75), clear = c.bg + "00"; f.addColorStop(0, clear); f.addColorStop(1, D.mix(c.low, c.bg, D.light ? 0.35 : 0.2)); g.fillStyle = f; g.fillRect(0, 0, W, H);
    if (!D.light) { g.fillStyle = "#fff"; for (const [x, y, r] of STARS) { const v = y * H * 0.5; g.globalAlpha = (0.3 + 0.35 * Math.abs(Math.sin(T * 0.6 + x * 40))) * Math.min(1, v / 50) * (1 - veil()); g.beginPath(); g.arc(x * W, v, r, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    hills(g, W, far, H * 0.5, 4.4, 0.05, 0, 340 * up); const near = hills(g, W, far, H * 0.33, 7.9, 0.6, 0, 250 * up); fog(g, W, H * 0.45, H * 0.25, T, D.season.fog);
    for (let i = 0; i < (small ? 7 : 17); i++) { const x = W * ((i * 0.6180339 + 0.31) % 1); tree(g, x, Math.min(near(x) + 6 + ((i * 29) % 13), road(x) - 2), (small ? 10 : 14) + ((i * 13) % 8), i % 3, T, 0.75); }
    g.fillStyle = c.ground; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, road(x)); g.lineTo(W + 8, H); g.fill();
    for (const [k, h, kd] of small ? [[0.1, 42, 0], [0.5, 34, 2]] : [[0.045, 78, 1], [0.115, 50, 2], [0.43, 56, 0], [0.57, 70, 1], [0.955, 60, 0]]) tree(g, W * k, road(W * k) + 1, h, kd, T, 0.15);
    g.strokeStyle = D.mix(c.hill, D.light ? "#ffffff" : c.mid, 0.4); g.lineWidth = small ? 4 : 7; g.beginPath(); for (let x = 0; x <= W + 8; x += 8) g[x ? "lineTo" : "moveTo"](x, road(x) + 3); g.stroke();
    const tent = W * (small ? 0.8 : 0.85), z = small ? 0.52 : 0.8; camp(g, tent, road(tent) + 2, z, T);
    const slope = (x) => Math.atan2(road(x + 14) - road(x - 14), 28);
    if (!D.light) { const x = tent - 105 * z; bike(g, x, road(x) + 1, z, 0, slope(x), false, false); ride = -1; }
    else if (calm.matches) bike(g, W * 0.3, road(W * 0.3) + 1, z, 0, slope(W * 0.3)); else if (ride >= 0) { ride += dt * (small ? 46 : 92); bike(g, ride - 60, road(ride - 60) + 1 - Math.abs(Math.sin(T * 6)) * 0.5, z, T * 8, slope(ride - 60)); if (ride > W + 130) { ride = -1; rideWait = rnd(9, 18); } } else if ((rideWait -= dt) <= 0) ride = 0;
  }

  // ---------- wind and stems
  const wind = (x) => 0.55 * Math.sin(T * 0.85 - x * 0.011) + 0.3 * Math.sin(T * 0.37 - x * 0.004 + 1.3) + 0.15 * Math.sin(T * 2.1 - x * 0.03);
  const bend = (b) => { let o = b.lean + wind(b.x + b.p * 30) * 0.17; const dx = b.x - qx, near = clamp(1 - Math.abs(dx) / 80, 0, 1) * clamp(1 - Math.max(0, base - tall * 1.5 - py) / 60, 0, 1); if (near > 0 && py < base + 30) o += (dx < 0 ? -1 : 1) * near * near * 0.75; return o * b.h; };
  const along = (b, s) => { const o = bend(b), a = 1 - s, cx = b.x + o * 0.3, cy = base - b.h * 0.6, ex = b.x + o, ey = base - b.h * (1 - Math.min(0.3, Math.abs(o / b.h) * 0.22)); return { x: a * a * b.x + 2 * a * s * cx + s * s * ex, y: a * a * base + 2 * a * s * cy + s * s * ey, r: Math.atan2(2 * a * (cy - base) + 2 * s * (ey - cy), 2 * a * (cx - b.x) + 2 * s * (ex - cx)) }; };
  const grass = (l, tones) => tones.forEach((c, i) => { const f = g.createLinearGradient(0, base - tall * 0.8, 0, base); f.addColorStop(0, c); f.addColorStop(1, window.Day.c.ground); g.fillStyle = f; g.beginPath(); for (const b of l) { if (b.c !== i) continue; const o = bend(b), cy = base - b.h * 0.6, ey = base - b.h * (1 - Math.min(0.3, Math.abs(o / b.h) * 0.22)); g.moveTo(b.x - b.w / 2, base); g.quadraticCurveTo(b.x - b.w / 2 + o * 0.3, cy, b.x + o, ey); g.quadraticCurveTo(b.x + b.w / 2 + o * 0.3, cy, b.x + b.w / 2, base); } g.fill(); });
  const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const oval = (x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
  function flower(f) {
    const o = bend(f), e = along(f, 1); g.strokeStyle = C.stem; g.lineWidth = 1.3; g.beginPath(); g.moveTo(f.x, base); g.quadraticCurveTo(f.x + o * 0.3, base - f.h * 0.6, e.x, e.y); g.stroke();
    if (f.kind === "karvi") { for (let i = 0; i < 6; i++) { const q = along(f, 1 - i * 0.055); oval(q.x + (i % 2 ? 2 : -2) * (i ? 1 : 0), q.y, 1.5 + i * 0.16, 2.1, (i % 2 ? -1 : 1) * 0.5, C.karvi); } return; }
    const n = f.kind === "white" ? 7 : 5, long = 0.62; g.save(); g.translate(e.x, e.y); g.rotate(f.a + o * 0.012); g.scale(1, 0.88);
    for (let i = 0; i < n; i++) { g.rotate(TAU / n); g.beginPath(); g.ellipse(f.r * 0.82, 0, f.r * long, f.r * (n === 5 ? 0.52 : 0.36), 0, 0, TAU); g.fillStyle = C[f.kind]; g.fill(); }
    g.restore(); dot(e.x, e.y, f.r * 0.42, f.kind === "white" ? C.sonki : C.heart);
  }

  // ---------- bees: flower to flower, with a rest on each
  function bee(b, dt) {
    const e = along(b.f, 1), ty = e.y - 5, dx = e.x - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
    if (b.wait > 0) { b.wait -= dt; b.x += (e.x - b.x) * 0.2; b.y += (ty - b.y) * 0.2; if (b.wait <= 0) { const near = flowers.filter((f) => f !== b.f && Math.abs(f.x - b.x) < 340); b.f = near.length ? pick(near) : pick(flowers); b.vy = -46; } }
    else { const sp = 52; b.vx += ((dx / (d || 1)) * sp - b.vx) * dt * 2.2; b.vy += ((dy / (d || 1)) * sp - 16 * (d > 60) - b.vy) * dt * 2.2; b.x += (b.vx + Math.sin(T * 3.1 + b.p) * 24) * dt; b.y += (b.vy + Math.cos(T * 4.3 + b.p) * 26) * dt; if (Math.abs(b.vx) > 6) b.d = Math.sign(b.vx); if (d < 6) b.wait = rnd(2, 5); }
    g.save(); g.globalAlpha = awake; g.translate(b.x, b.y); g.scale(b.d, 1); const f = calm.matches ? 0.5 : 0.35 + 0.65 * Math.abs(Math.sin(T * (b.wait > 0 ? 9 : 42)));
    oval(-1.6, -3.6, 1.9, 3.4 * f, -0.5, C.wing); oval(1, -3.7, 1.9, 3.6 * f, 0.35, C.wing); oval(0, 0, 4.5, 3, 0.08, C.bee); g.fillStyle = C.ink; g.fillRect(-1.8, -2.7, 1.3, 5.4); g.fillRect(0.8, -2.8, 1.3, 5.6); dot(4.1, -0.3, 1.8, C.ink); g.restore();
  }
  // ---------- ladybirds: up a stem, a pause at the top, then a short flight
  function lady(l, dt) {
    let p, r, open = 0;
    if (l.mode === "climb") { l.s += dt * 0.055; p = along(l.on, l.s); r = p.r; if (l.s >= 0.9) { l.mode = "rest"; l.wait = rnd(2, 4); } }
    else if (l.mode === "rest") { l.wait -= dt; p = along(l.on, 0.9); r = p.r; if (l.wait < 0.7) open = clamp(1 - l.wait / 0.7, 0, 1); if (l.wait <= 0) { l.mode = "fly"; l.k = 0; l.a = p; const near = flowers.filter((f) => f !== l.on && Math.abs(f.x - p.x) < 260); l.on = near.length ? pick(near) : pick(flowers); l.s = 0.12; } }
    else { l.k += dt / 2.6; const e = along(l.on, 0.12), k = l.k * l.k * (3 - 2 * l.k); p = { x: l.a.x + (e.x - l.a.x) * k, y: l.a.y + (e.y - l.a.y) * k - Math.sin(k * Math.PI) * 30 + Math.sin(T * 7) * 1.5 }; r = Math.atan2(-0.5, Math.sign(e.x - l.a.x) || 1); open = 1; if (l.k >= 1) l.mode = "climb"; }
    g.save(); g.globalAlpha = awake; g.translate(p.x, p.y); g.rotate(r); g.translate(0, -2.4); if (open) { const f = 0.5 + 0.5 * Math.abs(Math.sin(T * 38)); oval(-2, -3, 4 * open, 1.7 * f, 0.7, C.wing); oval(-2, 3, 4 * open, 1.7 * f, -0.7, C.wing); }
    dot(3, 0, 1.8, C.ink); if (open) { oval(-0.6, -1.9 * open, 3.3, 1.7, 0.35 * open, C.lady); oval(-0.6, 1.9 * open, 3.3, 1.7, -0.35 * open, C.lady); } else { oval(0, 0, 3.7, 3.1, 0, C.lady); g.fillStyle = C.ink; g.fillRect(-3.6, -0.3, 6.6, 0.6); dot(-1.2, -1.5, 0.7, C.ink); dot(-1.2, 1.5, 0.7, C.ink); dot(1.2, -1.6, 0.6, C.ink); dot(1.2, 1.6, 0.6, C.ink); } g.restore();
  }
  // ---------- birds: hop, peck, look about; now and then they leave and another arrives
  const leave = (b) => { b.mode = "out"; b.k = 0; b.sx = b.x; b.d = b.x < W / 2 !== Math.random() > 0.3 ? 1 : -1; };
  function bird(b, dt) {
    if (calm.matches) { if (isDark()) return; if (/away|in|out/.test(b.mode)) { b.mode = "idle"; b.x = clamp(b.x, x0 + 40, x1 - 40); } } let lift = 0, flap = 0, tilt = 0; b.wait -= dt;
    const near = Math.abs(b.x - px) < 60 && py > base - 80 && py < base + 20;
    if ((b.mode === "idle" || b.mode === "peck" || b.mode === "hop") && near && !calm.matches) leave(b);
    if (isDark() && /idle|hop|peck/.test(b.mode) && !calm.matches && b.wait <= 0) leave(b);
    if (b.mode === "idle" && b.wait <= 0) { const q = Math.random(); if (q < 0.3) { b.mode = "peck"; b.k = 0; b.times = 1 + ((Math.random() * 3) | 0); } else if (q < 0.93 || b.hops < 5) { if (Math.random() < 0.2) b.d *= -1; if (b.x < x0 + 40) b.d = 1; if (b.x > x1 - 40) b.d = -1; b.mode = "hop"; b.k = 0; b.left = 1 + ((Math.random() * 4) | 0); b.sx = b.x; } else leave(b); }
    if (b.mode === "hop") { b.k += dt / 0.27; const k = Math.min(1, b.k); b.x = b.sx + b.d * 12 * k; lift = Math.sin(k * Math.PI) * 6; tilt = -0.14 * Math.cos(k * Math.PI); if (b.k >= 1.25) { b.k = 0; b.sx = b.x; b.hops++; if (--b.left <= 0) { b.mode = "idle"; b.wait = rnd(0.6, 2.4); } } }
    if (b.mode === "peck") { b.k += dt / 0.42; tilt = 0.75 * Math.max(0, Math.sin(b.k * Math.PI)) ** 0.7; if (b.k >= 1) { b.k = 0; if (--b.times <= 0) { b.mode = "idle"; b.wait = rnd(0.5, 1.8); } } }
    if (b.mode === "out") { b.k += dt; b.x += b.d * (60 + b.k * 55) * dt; lift = Math.min(H - tall * 0.4 - 26, 120 * (1 - Math.exp(-b.k * 0.75))) + Math.sin(b.k * 5) * 3; flap = 1; tilt = -0.3 * Math.exp(-b.k); if (b.x < -40 || b.x > W + 40) { b.mode = "away"; b.wait = rnd(5, 14); } }
    if (b.mode === "away") { if (b.wait <= 0 && !isDark()) { b.d = pick([-1, 1]); b.x = b.d > 0 ? -30 : W + 30; b.to = x0 + (x1 - x0) * rnd(0.12, 0.88); b.from = b.x; b.mode = "in"; b.hops = 0; } else return; }
    if (b.mode === "in") { const all = Math.abs(b.to - b.from), gone = Math.abs(b.x - b.from) / all; b.x += b.d * (130 - 85 * gone ** 3) * dt; lift = Math.max(0, Math.min(H - 60, 110) * (1 - gone ** 2.2)) + Math.sin(T * 5) * 2 * (1 - gone); flap = 1; tilt = -0.35 * gone ** 4; if (gone >= 0.995) { b.mode = "idle"; b.wait = 1; lift = 0; flap = 0; } }
    const [body, wing, belly] = C[b.kind]; g.save(); g.translate(b.x, base - 1 - lift); g.scale(b.d * b.s, b.s);
    if (!flap) { g.strokeStyle = C.beak; g.lineWidth = 1; g.beginPath(); g.moveTo(-1, 0); g.lineTo(-0.5, -5); g.moveTo(2.5, 0); g.lineTo(2, -5); g.stroke(); }
    g.translate(0, -8); g.rotate(tilt); g.translate(0, 8); const breathe = calm.matches ? 0 : Math.sin(T * 3 + b.s * 9) * 0.15;
    g.fillStyle = wing; g.beginPath(); g.moveTo(-6, -10); g.lineTo(-17, -11 - tilt * 6); g.lineTo(-16, -7.5); g.lineTo(-5, -6); g.fill();
    oval(0, -9, 8.6, 5.7 + breathe, -0.28, body); oval(2.6, -7.8, 5.6, 4 + breathe, -0.5, belly); dot(6.8, -14.3, 4.5, body); oval(8, -12.6, 2.8, 2, 0.3, belly);
    g.fillStyle = C.beak; g.beginPath(); g.moveTo(10.6, -15.6); g.lineTo(15, -13.8); g.lineTo(10.6, -12.7); g.fill(); dot(8.2, -15, 0.95, C.ink);
    if (flap) { const f = Math.sin(T * 19 + b.s * 5); g.fillStyle = wing; g.beginPath(); g.moveTo(3, -11); g.quadraticCurveTo(-3, -13 - f * 15, -12, -12 - f * 17); g.quadraticCurveTo(-8, -8 - f * 4, -5, -8); g.fill(); } else oval(-2.4, -9.6, 6.4, 3.3, 0.22, wing);
    g.restore();
  }

  // ---------- night: fireflies, and an owl on the milestone
  function firefly(f, dt) { f.x += Math.cos(T * 0.35 * f.s + f.p * 3) * 9 * dt; f.y += Math.sin(T * 0.5 * f.s + f.p) * 6 * dt; const a = Math.max(0, Math.sin(T * 1.1 * f.s + f.p * 2)) ** 2 * (1 - awake) * (isDark() && !cold() ? 1 : 0), x = f.x, y = base - 8 - f.y; if (a < 0.02) return; g.globalAlpha = a; const q = g.createRadialGradient(x, y, 0, x, y, 9); q.addColorStop(0, "rgba(232,245,130,.9)"); q.addColorStop(0.25, "rgba(222,240,110,.35)"); q.addColorStop(1, "rgba(222,240,110,0)"); g.fillStyle = q; g.fillRect(x - 9, y - 9, 18, 18); g.globalAlpha = 1; }
  function stone() { const y = base - tall * 0.92, w = 17, c = isDark() ? "#8d94a8" : "#efeadd"; g.fillStyle = c; g.beginPath(); g.moveTo(post - w / 2, base); g.lineTo(post - w / 2, y + 7); g.quadraticCurveTo(post, y - 5, post + w / 2, y + 7); g.lineTo(post + w / 2, base); g.fill(); g.save(); g.beginPath(); g.rect(post - w / 2, y - 6, w, 17); g.clip(); g.fillStyle = isDark() ? "#a07a2c" : "#e9b23a"; g.beginPath(); g.moveTo(post - w / 2, y + 12); g.lineTo(post - w / 2, y + 7); g.quadraticCurveTo(post, y - 5, post + w / 2, y + 7); g.lineTo(post + w / 2, y + 12); g.fill(); g.restore(); return y; }
  function hoot(o, dt, seat) {
    if (calm.matches) o.mode = isDark() ? "sit" : "away";
    if (o.mode === "away") { if (!isDark()) return; o.wait -= dt; if (o.wait > (calm.matches ? 99 : 6)) o.wait = rnd(2, 5); if (o.wait <= 0) { o.d = pick([-1, 1]); o.x = o.d > 0 ? -40 : W + 40; o.fx = o.x; o.mode = "in"; } return; }
    let y = seat, flap = 0; if (o.mode === "sit") { o.x = post; o.wait -= dt; o.turn -= dt; if (o.turn <= 0) { o.look = pick([-1, 0, 0, 1]); o.turn = rnd(1.6, 4.5); } if ((o.wait <= 0 || !isDark()) && !calm.matches) { o.mode = "out"; o.k = 0; o.d = pick([-1, 1]); } }
    if (o.mode === "out") { o.k += dt; o.x += o.d * (30 + Math.min(o.k, 2) * 42) * dt; y = seat - Math.min(H - tall - 40, 70 * (1 - Math.exp(-o.k))) + Math.sin(o.k * 2.4) * 6; flap = 1; if (o.x < -50 || o.x > W + 50) { o.mode = "away"; o.wait = rnd(3, 6); } }
    if (o.mode === "in") { const k = Math.abs(o.x - o.fx) / Math.abs(post - o.fx); o.x += o.d * (125 - 80 * k ** 3) * dt; y = seat - Math.min(H - tall - 40, 62) * (1 - k ** 2.4); flap = 1; if (k > 0.99) { o.mode = "sit"; o.wait = rnd(14, 26); } }
    const f = Math.sin(T * 7), body = "#9a7d5e", dark = "#6f573f", face = "#eadbc2"; g.save(); g.translate(o.x, y); if (flap) { g.scale(o.d, 1); g.translate(0, -9); for (const w of [-1, 1]) { g.fillStyle = w < 0 ? dark : body; g.beginPath(); g.moveTo(5, -2); g.quadraticCurveTo(-1, -6 - f * 20, -13, -3 - f * 23 + w); g.quadraticCurveTo(-9, 2 - f * 6, -4, 4); g.fill(); } oval(0, 0, 11, 6, -0.05, body); oval(9, -2, 6, 5.6, 0, body); oval(11, -1.6, 3.8, 4, 0, face); dot(12.4, -2.6, 1.3, "#ffc53d"); dot(12.7, -2.6, 0.65, C.ink); g.restore(); return; }
    oval(0, -10, 7.6, 10.4, 0, body); oval(0, -8, 5, 7.4, 0, "#cdb594"); g.fillStyle = dark; for (let i = 0; i < 6; i++) g.fillRect(-3 + (i % 3) * 2.7, -10 + ((i / 3) | 0) * 4, 1.1, 2); oval(-6.4, -10, 2.7, 8, 0.12, dark); oval(6.4, -10, 2.7, 8, -0.12, dark);
    const h = o.look * 2.1, wink = Math.sin(T * 1.3) > 0.985 ? 0.15 : 1; oval(0, -22, 8, 6.9, 0, body); g.fillStyle = dark; g.beginPath(); g.moveTo(-7.6, -24); g.lineTo(-6.6, -31); g.lineTo(-2, -27.4); g.moveTo(7.6, -24); g.lineTo(6.6, -31); g.lineTo(2, -27.4); g.fill(); oval(-3 + h, -22, 3.7, 4, 0, face); oval(3 + h, -22, 3.7, 4, 0, face); for (const e of [-3, 3]) { oval(e + h, -22.4, 2.3, 2.3 * wink, 0, "#ffc53d"); oval(e + h * 1.3, -22.4, 1.15, 1.15 * wink, 0, C.ink); } g.fillStyle = "#4e3d2b"; g.beginPath(); g.moveTo(h - 1.2, -20.6); g.lineTo(h + 1.2, -20.6); g.lineTo(h, -17.8); g.fill(); g.restore();
  }
  const dew = () => { const D = window.Day, a = clamp(1 - Math.abs(D.t - D.sunrise - 0.7) / 1.1, 0, 1); if (!a || isDark()) return; front.forEach((b, i) => { if (i % 5) return; const e = along(b, 0.93), s = Math.abs(Math.sin(T * 1.2 + i)); g.globalAlpha = a * (0.35 + 0.65 * s); dot(e.x, e.y, 1.1 + s * 0.6, "#ffffff"); }); g.globalAlpha = 1; };
  function draw(dt) { C = now(); awake = clamp(awake + (isDark() || sheltering() ? -1 : 1) * (dt || (calm.matches ? 9 : 0)) * 0.6, 0, 1); g.clearRect(0, 0, W, H); place(dt); grass(back, C.back); if (window.Day.season.key !== "snow") flowers.forEach(flower); if (awake) ladies.forEach((l) => lady(l, dt)); grass(front, C.front); const seat = stone(); dew(); birds.forEach((b) => bird(b, dt)); if (awake) bees.forEach((b) => bee(b, dt)); if (awake < 1) flies.forEach((f) => firefly(f, dt)); hoot(owl, dt, seat); falling(g, W, H, T, (x, y) => Math.min(1, y / (H * 0.4))); }
  function tick(now) { raf = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; T += dt; qx += (px - qx) * 0.12; draw(dt); wake(); }
  function wake() { if (!raf && seen && W && !document.hidden && !calm.matches) raf = requestAnimationFrame(tick); }
  const paint = () => { if (W && (calm.matches || !raf)) { bees.forEach((b) => { if (calm.matches) { const e = along(b.f, 1); b.x = e.x; b.y = e.y - 5; b.wait = 9; } }); draw(0); } };

  let lastW = 0; const size = new ResizeObserver(() => { const w = cv.clientWidth; if (w && Math.abs(w - lastW) > 1) { lastW = w; if (sow()) { paint(); wake(); } } if (!w) lastW = 0; }); size.observe(cv);
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = performance.now(); wake(); }); eye.observe(cv);
  on(document, "daychange", paint); on(calm, "change", () => { paint(); wake(); }); on(document, "visibilitychange", () => { last = performance.now(); wake(); });
  on(window, "pointermove", (e) => { if (!seen || e.pointerType === "touch") return; const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; if (qx < -500) qx = px; });
  return () => { stop.abort(); cancelAnimationFrame(raf); size.disconnect(); eye.disconnect(); cv.remove(); };
}

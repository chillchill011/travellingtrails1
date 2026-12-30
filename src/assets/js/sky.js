// The sky behind every page's heading. It stays in place while pages change. On the home page it opens into a landscape:
// the motorcycle crosses it from sunrise to sunset, then stops at the camp for the night. Season, weather, stars and the few
// birds and insects all come from window.Day (day.js).
import { calm } from "./core.js";
import { bee, bike, bird, butterfly, camp, clamp, clouds, falling, firefly, fit, flock, fog, hills, outline, owl, sky, tree, waterfall, windmill } from "./scenery.js";
export function heavensAbove(host) {
  const cv = document.createElement("canvas"), g = cv.getContext("2d"); if (!g) return; cv.setAttribute("aria-hidden", "true"); host.append(cv);
  let raf = 0, seen = true, T = 40, last = 0, shownAt = null, lastDraw = 0, words = null, night = null, asked = false;
  // The real stars are a separate file, fetched the first time it gets dark.
  const needStars = () => { if (!asked && !window.Day.light) { asked = true; import("./stars.js").then((m) => { night = m.stars; draw(); }).catch(() => {}); } };
  /** The box the heading's words fill. Everything small keeps away from it or fades behind it. */
  function measure() { const box = document.querySelector(".hero .wrap, .page > header"), top = cv.getBoundingClientRect(); words = null; if (!box) return; const r = document.createRange(); let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (const el of box.querySelectorAll("h1, p, a, button, li")) { r.selectNodeContents(el); for (const b of r.getClientRects()) if (b.width) { x0 = Math.min(x0, b.left); x1 = Math.max(x1, b.right); y0 = Math.min(y0, b.top); y1 = Math.max(y1, b.bottom); } } if (x1) words = { x0: x0 - 20 - top.left, x1: x1 + 24, y0: y0 - 14 - top.top, y1: y1 + 14 - top.top }; }
  const quiet = (x, y) => (words && x > words.x0 && x < words.x1 && y > words.y0 && y < words.y1 ? 0.22 : 1), open = (x, y, m = 30) => (words ? clamp(Math.max(words.x0 - x, x - words.x1, words.y0 - y, y - words.y1) / m) : 1);

  /** A bird now and then, two kites circling at midday, an owl gliding over at night. */
  function air(W, H, home, small) {
    const D = window.Day, s = D.season, c = D.c.ink, calmAir = 1 - Math.max(s.rain, s.snow);
    if (D.light) {
      if (calmAir > 0.4) for (let i = 0; i < 2; i++) { const every = 23 + i * 11, q = (T + i * 9) % every, k = q / 12; if (k < 1) { const dir = Math.floor(T / every + i) % 2 ? 1 : -1, x = dir > 0 ? -20 + k * (W + 40) : W + 20 - k * (W + 40), y = (home ? H * (0.2 + i * 0.2) : 104 + i * 70) + Math.sin(T * 1.3 + i) * 12; g.globalAlpha = 0.62 * open(x, y); if (g.globalAlpha) for (let j = 0; j < 2 + i; j++) bird(g, x - dir * j * 24, y + (j % 2) * 13, small ? 6 : 8, T * 11 + j, dir, c); } }
      if (!s.cold && calmAir > 0.6 && D.t > D.sunrise + 2 && D.t < D.sunset - 1.5) for (let i = 0; i < (small || !home ? 1 : 2); i++) { const a = T * 0.16 + i * 2.6, x = W * (small ? 0.66 : 0.8) + Math.cos(a) * W * 0.09 + i * 40, y = (home ? H * 0.3 : 150) + Math.sin(a) * 24 + i * 20; g.globalAlpha = 0.6 * open(x, y); if (g.globalAlpha) bird(g, x, y, small ? 9 : 13, -0.6 + Math.sin(T * 0.4) * 0.12, Math.sign(-Math.sin(a)) || 1, c); }
    } else if (calmAir > 0.5 && !home) { const q = (T % 41) / 15; if (q < 1) { const dir = Math.floor(T / 41) % 2 ? 1 : -1, x = dir > 0 ? -40 + q * (W + 80) : W + 40 - q * (W + 80), y = (home ? H * 0.4 : 118) + Math.sin(q * 9) * 16; g.globalAlpha = open(x, y); if (g.globalAlpha) owl(g, x, y, small ? 0.8 : 1, Math.sin(T * 0.5) > 0.2 ? 0.3 : T * 6, dir, T); } }
    g.globalAlpha = 1;
  }
  /** One or two insects. at(i) is the middle of the area each one wanders in. */
  function small_lives(n, at, reach) {
    const D = window.Day, s = D.season; if (s.cold || s.rain > 0.35) return;
    for (let i = 0; i < n; i++) { const [cx, cy] = at(i), a = T * (0.19 + i * 0.05) + i * 2.2, x = cx + Math.sin(a) * reach + Math.sin(a * 3.7) * reach * 0.18, y = cy + Math.sin(a * 2.3) * reach * 0.2 + Math.sin(T * 3 + i) * 5, k = open(x, y); if (!k) continue; g.globalAlpha = k; if (D.light) i % 3 === 2 ? bee(g, x, y, 1, T, Math.cos(a) > 0 ? 1 : -1) : butterfly(g, x, y, 7.5, T + i, ["#e58a35", "#f3cf5b", "#7fa9d6"][i % 3]); g.globalAlpha = 1; }
    if (!D.light && D.phase !== "first light") for (let i = 0; i < n * 3; i++) { const [cx, cy] = at(i % n), a = T * 0.13 + i * 1.9, x = cx + Math.sin(a) * reach * 1.4 + (i - n) * 14, y = cy + Math.cos(a * 1.7) * reach * 0.24; firefly(g, x, y, Math.max(0, Math.sin(T * 0.9 + i * 2.4)) ** 2 * open(x, y)); }
  }

  function draw() {
    const [W, H] = fit(cv, g); if (!W) return; needStars(); const home = !!document.querySelector(".page--home, .page--scene"), D = window.Day, s = D.season, small = W < 700, high = { x: W * 0.62, w: W * 0.28, y: 92, h: 24, r: 15 }, real = (h, fade) => night && ((dark) => night(g, W, h, T, dark, words, fade)); g.clearRect(0, 0, W, H);
    if (!home) {
      sky(g, W, H, T, D.c.bg, small && !D.light ? high : { x: W * (small ? 0.62 : 0.69), w: W * (small ? 0.28 : 0.25), y: small ? 112 : 130, h: H * 0.42, r: small ? 17 : 30 }, real(H, true)); clouds(g, W, small ? 100 : 130, T, small ? 2 : 4, small ? 0.6 : 1); flock(g, W, small ? 112 : 190, T);
      air(W, H, false, small); small_lives(small ? 1 : 2, (i) => [W * (small ? 0.72 : 0.8 + i * 0.06), small ? 118 : 250 + i * 70], small ? 40 : 90);
      fog(g, W, 120, H * 0.4, T, s.fog * 0.7); if (s.rain > 0.04 || s.snow > 0.04) { falling(g, W, H, T, (x, y) => quiet(x, y) * clamp(1.15 - y / (H * 0.85))); } return;
    }
    const ground = H - 1, up = small ? 0.8 : 1; sky(g, W, H, T, null, small && !D.light ? high : { x: W * (small ? 0.5 : 0.53), w: W * (small ? 0.4 : 0.41), y: small ? 104 : 128, h: H * 0.62, r: small ? 20 : 38 }, real(H, false)); clouds(g, W, H * 0.2, T, small ? 3 : 5, up); flock(g, W, H * 0.3, T);
    const back = hills(g, W, ground, H * 0.42, 2.1, 0, 0, 330 * up), blow = T * (0.55 + s.rain * 0.7); (small ? [0.56, 0.67, 0.8] : [0.585, 0.625, 0.672, 0.71]).forEach((k, i) => windmill(g, W * k, back(W * k) + 3, (small ? 34 : 50) - (i % 2) * 6, blow + i * 1.1));
    const mid = hills(g, W, ground, H * 0.31, 5.7, 0.35, 0, 270 * up), near = outline(ground, H * 0.2, 9.2, 0, 230 * up); let fx = 0, best = 0; for (let x = W * (small ? 0.12 : 0.4); x < W * (small ? 0.6 : 0.74); x += 8) { const d = near(x) - mid(x); if (d > best) { best = d; fx = x; } }
    waterfall(g, fx, mid(fx) + 2, near(fx) + 8, s.fall, T, clamp(best / 105, 0.55, 1.15)); fog(g, W, H * 0.6, H * 0.16, T, s.fog);
    hills(g, W, ground, H * 0.2, 9.2, 0.7, 0, 230 * up);
    for (let i = 0; i < (small ? 9 : 22); i++) { const x = W * ((i * 0.6180339 + 0.05) % 1), y = near(x) + 5 + ((i * 31) % 17), v = (small ? 11 : 15) + ((i * 13) % 9); if (Math.abs(x - fx) > 40) tree(g, x, y, v, i % 3, T, 0.75); } for (const [o, v, kd] of [[-34, 26, 0], [-20, 17, 2], [27, 21, 1], [41, 28, 0]]) tree(g, fx + o * up, near(fx + o * up) + 7, v * up, kd, T, 0.7);
    const road = (x) => ground - H * 0.075 - Math.sin(x / (W * 0.21) + 0.6) * H * 0.022, c = D.c; g.fillStyle = c.ground; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, road(x)); g.lineTo(W + 8, H); g.fill();
    const big = small ? [[0.07, 50, 0], [0.42, 40, 2], [0.56, 56, 1]] : [[0.035, 92, 1], [0.105, 62, 2], [0.36, 66, 0], [0.595, 98, 1], [0.665, 58, 2], [0.965, 74, 0]]; for (const [k, h, kd] of big) tree(g, W * k, road(W * k) + 1, h, kd, T, 0.15);
    if (!D.light) { const [k, h] = big[small ? 2 : 3]; owl(g, W * k + h * 0.12, road(W * k) - h * 0.86, small ? 0.62 : 0.8, null, 1, T); }
    g.strokeStyle = D.mix(c.hill, D.light ? "#ffffff" : c.mid, 0.4); g.lineWidth = small ? 5 : 8; g.beginPath(); for (let x = 0; x <= W + 8; x += 8) g[x ? "lineTo" : "moveTo"](x, road(x) + 3); g.stroke();
    const tent = W * (small ? 0.8 : 0.86), z = small ? 0.62 : 0.95; camp(g, tent, road(tent) + 2, z, T);
    const day = (D.t - D.sunrise) / (D.sunset + 0.3 - D.sunrise), to = tent - (small ? 62 : 105) * z, x = day < 0 || day > 1 ? to : W * 0.06 + (to - W * 0.06) * day, parked = day < 0 || day > 1; if (shownAt == null || calm.matches) shownAt = x; shownAt += (x - shownAt) * 0.09;
    bike(g, shownAt, road(shownAt) + 1 - (parked || calm.matches ? 0 : Math.abs(Math.sin(T * 6)) * 0.5), z, parked ? 0 : T * 7, Math.atan2(road(shownAt + 14) - road(shownAt - 14), 28), !parked || Math.abs(shownAt - x) > 4, !parked);
    air(W, H, true, small); small_lives(small ? 2 : 3, (i) => { const k = big[Math.min(big.length - 1, small ? i + 1 : [2, 4, 3][i])]; return [W * k[0] + 34, road(W * k[0]) - k[1] * 0.45]; }, small ? 26 : 46); falling(g, W, H, T, quiet);
  }
  const tick = (now) => { raf = 0; const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; T += dt; if (now - lastDraw > 30) { lastDraw = now; draw(); } wake(); }, wake = () => { if (!raf && seen && !document.hidden && !calm.matches) raf = requestAnimationFrame(tick); };
  const again = () => { measure(); draw(); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(host); new ResizeObserver(again).observe(cv); document.fonts && document.fonts.ready.then(again);
  document.addEventListener("visibilitychange", wake); document.addEventListener("daychange", () => { if (calm.matches || !raf) draw(); }); document.addEventListener("page", () => { shownAt = null; again(); }); calm.addEventListener("change", () => { draw(); wake(); });
  again(); wake();
}

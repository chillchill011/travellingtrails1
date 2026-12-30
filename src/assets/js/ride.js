// The ride: scroll, and the motorcycle passes a roadside board for every story while a whole day goes by.
import { bike, camp, clamp, clouds, fit, flock, hills, sky } from "./scenery.js";
export function mount(el, c) {
  const D = window.Day, pin = el.querySelector(".view"), cv = el.querySelector("canvas"), g = cv.getContext("2d"), stops = [...el.querySelectorAll(".stop")], dots = [...el.querySelectorAll(".route a")], drive = el.querySelector(".drive"), n = stops.length, was = D.held; if (!g || !n) return;
  el.classList.add("live"); let at = 0, speed = 0, spin = 0, T = 40, last = 0, auto = false, gap = 700, hand = 0;
  const from = () => D.sunrise - 0.1, span = () => D.sunset - D.sunrise + 3.2, max = () => el.offsetHeight - innerHeight, want = () => clamp(-el.getBoundingClientRect().top / Math.max(1, max()));
  const drv = (v) => { auto = v; drive.setAttribute("aria-pressed", v); drive.textContent = v ? "Stop here" : "Ride for me"; };
  c.on(drive, "click", () => { if (!auto && want() > 0.985) scrollTo({ top: el.offsetTop }); drv(!auto); }); for (const e of ["wheel", "touchstart", "keydown"]) c.on(window, e, (v) => { if (auto && !(v.target.closest && v.target.closest(".drive"))) drv(false); }, { passive: true });
  const go = (i) => scrollTo({ top: el.offsetTop + ((i + 0.7) / (n + 0.9)) * max(), behavior: "smooth" });
  dots.forEach((a, i) => c.on(a, "click", (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); e.stopPropagation(); drv(false); go(i); }));
  stops.forEach((s, i) => c.on(s, "focusin", () => { if (Math.abs(at * (n + 0.9) - i - 0.7) > 0.5) go(i); }));
  c.frame((now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; T += dt; if (auto) { scrollBy({ top: 150 * dt * (innerHeight / 800) + (hand = (hand % 1)), behavior: "instant" }); hand += (150 * dt) % 1; if (want() >= 1) drv(false); }
    const old = at; at += (want() - at) * Math.min(1, dt * 5); const [W, H] = fit(cv, g), small = W < 700; gap = small ? W * 1.02 : clamp(W * 0.55, 560, 860, 0); const trip = (n + 0.9) * gap, d = at * trip; speed = (at - old) * trip; spin += speed / 24;
    D.hold(from() + at * span(), { passing: true });
    const me = W * (small ? 0.28 : 0.24), ground = H - (small ? 126 : 138), s = small ? 1.15 : 1.75; g.clearRect(0, 0, W, H);
    sky(g, W, ground, T, null, { x: W * 0.06, w: W * 0.88, y: small ? 120 : 130, h: ground * 0.72, r: small ? 24 : 40, always: true }); clouds(g, W, H * 0.17, T + d * 0.004, small ? 3 : 5, small ? 0.7 : 1); flock(g, W, H * 0.26, T);
    hills(g, W, ground, H * 0.4, 2.1, 0, d * 0.05, 330); hills(g, W, ground, H * 0.29, 5.7, 0.35, d * 0.12, 270); hills(g, W, ground, H * 0.17, 9.2, 0.7, d * 0.26, 210);
    const col = D.c; g.fillStyle = D.mix(col.hill, col.grass, 0.55); g.fillRect(0, ground - 16, W, H); g.fillStyle = D.mix("#5a5c61", col.hill, D.light ? 0.25 : 0.6); g.fillRect(0, ground + 6, W, 46); g.fillStyle = D.light ? "#f6f2e6" : "#aab2c8"; for (let x = -((d * 1) % 78); x < W; x += 78) g.fillRect(x, ground + 28, 40, 3); g.fillStyle = col.bg; g.fillRect(0, ground + 62, W, H);
    // grass on both edges, moving with the road
    for (const [y, k, hgt, seed] of [[ground - 14, 1, 17, 3], [ground + 64, 1.12, 26, 8]]) { g.fillStyle = D.mix(col.grass, y > ground ? col.bg : col.hill, 0.16); g.beginPath(); const step = 9, off = d * k, first = Math.floor(off / step); for (let i = first; i < first + W / step + 3; i++) { const r = ((Math.sin(i * 12.9898 + seed) * 43758.5) % 1 + 1) % 1, x = i * step - off + r * 6, hh = hgt * (0.45 + r * 0.75), o = (Math.sin(T * 1.1 - i * 0.15) * 0.16 + r * 0.3 - 0.15) * hh - clamp(speed * 0.05, -4, 4); g.moveTo(x - 2, y); g.quadraticCurveTo(x - 1 + o * 0.3, y - hh * 0.6, x + o, y - hh); g.quadraticCurveTo(x + 2 + o * 0.3, y - hh * 0.6, x + 2.4, y); } g.fill(); }
    stops.forEach((b, i) => { const x = me + (i + 0.7) * gap - d + (small ? 20 : 90), on = x > -500 && x < W + 60; b.style.visibility = on ? "visible" : "hidden"; if (on) { b.style.transform = `translate(${x.toFixed(1)}px,0)`; const w = b.offsetWidth; g.fillStyle = D.light ? "#8a6a48" : "#5d4a3a"; for (const k of [0.19, 0.79]) g.fillRect(x + w * k, ground - (small ? 100 : 145), 8, small ? 92 : 137); } });
    const home = me + (n + 0.9) * gap - d + (small ? 40 : 90); if (home < W + 120) camp(g, home + (small ? 50 : 80), ground - 4, small ? 1.2 : 1.9, T);
    bike(g, me, ground + 24 - Math.abs(Math.sin(T * 8)) * clamp(Math.abs(speed) * 0.1, 0, 1), s, spin, clamp(speed * -0.002, -0.05, 0.05));
    const near = Math.round(at * (n + 0.9) - 0.7); dots.forEach((a, i) => (i === near ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    el.classList.toggle("begun", at > 0.012); el.classList.toggle("ended", at > 0.965); const clock = el.querySelector(".ride-clock"); if (clock) clock.textContent = D.clock();
  }, el);
  c.end(() => { el.classList.remove("live"); D.hold(was, { passing: true }); });
}

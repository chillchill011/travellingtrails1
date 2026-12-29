// Everything that moves. Loaded after the page is readable, and never when the visitor prefers reduced motion.
// Each feature fails alone: without WebGL the plain photo underneath stays visible.
import { $, $$, clamp, soft, pointer, through } from "./core.js";
import { Living } from "./living.js";
const OUT = "cubic-bezier(.2,.8,.2,1)";
const living = (canvas, c, o) => { try { const l = new Living(canvas, o); c.end(() => l.end()); return l; } catch { return null; } };

const shrink = { select: ".hero, .cover:not(.cover--plain)", mount(el, c) { c.frame(() => el.style.setProperty("--in", clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight)).toFixed(4)), el); } };

const scenes = { select: "[data-hero], [data-cover]", mount(el, c) {
  const box = $(".scene", el), imgs = $$(".scene img", el); if (!box || !imgs.length) return; const L = living($("canvas", box), c); if (!L) return; let live = false, want = 0, busy = false, shown = 0;
  const first = imgs.findIndex((m) => m.classList.contains("on")); shown = want = Math.max(0, first);
  L.show(imgs[shown]).then(() => { live = true; L.draw(performance.now()); box.classList.add("is-live"); imgs.forEach((m) => m !== imgs[shown] && L.load(m).catch(() => {})); follow(); }).catch(() => {});
  const follow = () => { if (!live || busy || shown === want) return; busy = true; const to = want; L.go(imgs[to]).then(() => { shown = to; busy = false; follow(); }).catch(() => box.classList.remove("is-live")); };
  c.on(el, "slide", (e) => { want = e.detail; follow(); });
  c.frame((now) => { if (!live) return; L.tx = pointer.nx; L.ty = pointer.ny; L.z = clamp(-el.getBoundingClientRect().top / innerHeight) * 0.9; L.draw(now); }, el);
} };
const alive = { select: "[data-alive]", mount(el, c) { const cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); const L = living(cv, c); if (!L) return; let ok = false; c.end(() => cv.remove()); c.frame((now) => { if (!ok) { if (ok === false) { ok = null; L.show($("img", el)).then(() => { el.append(cv); L.draw(now); ok = true; cv.classList.add("on"); }).catch(() => {}); } return; } const r = el.getBoundingClientRect(); L.tx = pointer.nx; L.ty = pointer.ny; L.z = clamp(1 - r.bottom / (innerHeight + r.height)) * 0.4; L.draw(now); }, el); } };

const film = { select: "[data-film]", mount(el, c) {
  const box = $(".scene", el), imgs = $$(".scene img", el), says = $$(".say", el), L = living($("canvas", el), c), n = imgs.length; let ready = [], asked = false, f = 0;
  c.frame((now) => {
    if (L && !asked) { asked = true; Promise.all(imgs.map((m) => L.load(m))).then((r) => { ready = r; box.classList.add("is-live"); }).catch(() => {}); }
    f += (through(el) * (n - 1 + 0.36) - f) * 0.12; const part = Math.floor(f), k = f - part;
    says.forEach((s, i) => { const d = f - i, o = i === 0 ? 1 - soft(0.28, 0.6, d) : i === n - 1 ? soft(-0.2, 0.04, d) : soft(-0.2, 0.02, d) * (1 - soft(0.3, 0.6, d)); s.style.opacity = o; s.style.visibility = o > 0.01 ? "visible" : "hidden"; s.style.transform = `scale(${1 + clamp(d, -0.4, 1) * 0.34})`; });
    if (!ready.length) return imgs.forEach((m, i) => m.classList.toggle("on", i <= Math.round(f)));
    L.tx = pointer.nx; L.ty = pointer.ny; L.seek(ready, Math.min(n - 1, part + clamp((k - 0.36) / 0.64))); L.z = clamp(k / 0.5) * 0.18; L.draw(now);
  }, el);
} };

// One shared canvas follows the pointer from photo to photo. Touch screens skip it.
const touch = { select: "#page", mount(page, c) {
  if (!matchMedia("(hover:hover)").matches) return; let L = null, cv, on = null, wait = 0; const leave = () => { clearTimeout(wait); cv && cv.classList.remove("on"); on = null; };
  $$(".ph[data-depth]:not([data-alive])", page).forEach((ph) => { const area = ph.closest(".card") || ph; c.on(area, "pointerenter", () => { clearTimeout(wait); wait = setTimeout(() => { if (!cv) { cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); L = living(cv, c, { max: 1.5 }); } if (!L) return; const img = $("img", ph); L.load(img).then((s) => { if (!area.matches(":hover")) return; cv.classList.remove("on"); ph.append(cv); L.from = s; L.to = null; L.p = 0; L.mx = L.my = 0; on = area; L.draw(performance.now()); cv.classList.add("on"); }).catch(() => {}); }, 90); }); c.on(area, "pointerleave", leave); });
  c.frame((now) => { if (!on) return; const r = on.getBoundingClientRect(); L.tx = ((pointer.x - r.left) / r.width - 0.5) * 1.5; L.ty = ((pointer.y - r.top) / r.height - 0.5) * 1.5; L.z += (0.16 - L.z) * 0.05; L.draw(now); }, page); c.end(() => { clearTimeout(wait); cv && cv.remove(); });
} };

const kinds = { select: "[data-kinds]", mount(el, c) { if (!matchMedia("(hover:hover)").matches) return; const peek = $(".peek"), img = $("img", peek); let x = 0, y = 0; $$("a", el).forEach((a) => { c.on(a, "pointerenter", () => { if (!a.dataset.img) return peek.classList.remove("on"); img.src = a.dataset.img; peek.classList.add("on"); }); c.on(a, "pointerleave", () => peek.classList.remove("on")); }); c.frame(() => { const dx = pointer.x - x; x += dx * 0.12; y += (pointer.y - y) * 0.12; peek.style.transform = `translate(${Math.min(Math.max(x + 40, innerWidth * 0.5), innerWidth - peek.offsetWidth - 130)}px,${y - peek.offsetHeight / 2}px) rotate(${clamp(dx * 0.05, -9, 9)}deg)`; }, el); } };
const pan = { select: ".pan", mount(el, c) { const im = $("img", el); c.frame(() => (im.style.transform = `translateX(${-through(el) * Math.max(0, im.offsetWidth - innerWidth)}px)`), el); } };
const next = { select: "[data-next]", mount(el, c) { el.style.setProperty("--go", 0); c.frame(() => { const r = el.getBoundingClientRect(); el.style.setProperty("--go", soft(0, 1, clamp((innerHeight * 0.35 - r.top) / (innerHeight * 0.9))).toFixed(4)); }, el); } };

const reveal = { select: "#page", mount(page, c) {
  $$("[data-words]", page).forEach((el) => { if ($(".w", el)) return; const w = el.textContent.trim().split(/\s+/), s = document.createElement("span"); s.className = "sr"; s.textContent = w.join(" "); el.replaceChildren(s); w.forEach((t, i) => { const o = document.createElement("span"), n = document.createElement("span"); o.className = "w"; o.setAttribute("aria-hidden", "true"); n.textContent = t; o.append(n); el.append(o, i < w.length - 1 ? " " : ""); }); });
  const io = new IntersectionObserver((es) => { let k = 0; es.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); const t = e.target; if (t.matches("[data-words]")) $$(".w>span", t).forEach((s, i) => s.animate([{ transform: "translateY(118%) rotate(5deg)" }, { transform: "none" }], { duration: 1100, delay: 60 + i * 70, easing: OUT, fill: "backwards" })); else if (e.boundingClientRect.top > innerHeight * 0.35) t.animate([{ opacity: 0, transform: "translateY(46px)" }, { opacity: 1, transform: "none" }], { duration: 900, delay: k++ * 80, easing: OUT, fill: "backwards" }); }); }, { threshold: 0.08 });
  $$("[data-words],[data-rise]", page).forEach((t) => io.observe(t)); c.end(() => io.disconnect());
} };

// The optional 3D page. Three.js is fetched here and nowhere else.
const world = { select: "[data-world]", mount(el, c) { let gone = false, end = null; c.end(() => { gone = true; end && end(); }); el.classList.add("wait"); const header = () => dispatchEvent(new Event("scroll")); header(); import(new URL(el.dataset.module, document.baseURI).href).then((m) => m.mount(el, { open: (u) => document.dispatchEvent(new CustomEvent("open", { detail: u })) })).then((f) => { end = f; el.classList.remove("wait"); header(); if (gone && f) f(); }).catch(() => { el.classList.remove("wait"); header(); }); } };

export const features = [shrink, scenes, alive, film, touch, kinds, pan, next, reveal, world];

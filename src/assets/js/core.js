// Small shared toolkit. A feature is { select, mount(element, ctx) }: ctx.signal removes its listeners,
// ctx.frame(fn, el) runs fn on every animation frame while el is on screen, ctx.end(fn) runs on leaving the page.
export const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const soft = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const calm = matchMedia("(prefers-reduced-motion: reduce)");
export const root = document.documentElement;
/** How far a tall section has been scrolled through, 0 to 1. */
export const through = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
/** The address of the page being shown. In the preview build the browser's address bar does not change, so features read this. */
export const here = { url: new URL(location.href) };

const jobs = new Map(); let raf = 0;
function tick(now) { raf = 0; for (const [, j] of jobs) if (j.on) j.fn(now); wake(); }
function wake() { if (!raf && !document.hidden && [...jobs.values()].some((j) => j.on)) raf = requestAnimationFrame(tick); }
document.addEventListener("visibilitychange", wake);
const watcher = new IntersectionObserver((es) => { es.forEach((e) => jobs.forEach((j) => { if (j.el === e.target) j.on = e.isIntersecting; })); wake(); }, { rootMargin: "80px" });

const features = [];
export const add = (...f) => features.push(...f);
let page = null;
export function context() {
  const stop = new AbortController(), ends = [];
  return {
    signal: stop.signal,
    on: (el, type, fn, o) => el && el.addEventListener(type, fn, { ...o, signal: stop.signal }),
    end: (fn) => ends.push(fn),
    frame(fn, el) { const id = Symbol(); jobs.set(id, { fn, el, on: !el }); if (el) watcher.observe(el); ends.push(() => { jobs.delete(id); if (el) watcher.unobserve(el); }); wake(); },
    dispose() { stop.abort(); ends.splice(0).forEach((f) => { try { f(); } catch (e) { console.error(e); } }); },
  };
}
const run = (f, el) => { try { f.mount(el, page); } catch (e) { console.error(e); } };
/** Start every feature on the current page. */
export function mount() { page = context(); features.forEach((f) => $$(f.select).forEach((el) => run(f, el))); }
/** Stop them all before the page is replaced. */
export function unmount() { if (page) page.dispose(); page = null; }

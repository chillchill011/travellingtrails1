// Moves between pages without a reload. Any failure falls back to an ordinary page load.
import { $, $$, calm, here, mount, root, unmount } from "./core.js";
import { shell, site } from "./ui.js";
const cache = new Map(), bare = (u) => u.split(/[?#]/)[0], PATHS = ["href", "src", "action", "data-img", "data-depth", "data-photo", "data-module"];
const load = (u) => { u = bare(u); if (!cache.has(u)) { if (cache.size >= 12) cache.delete(cache.keys().next().value); cache.set(u, fetch(u).then((r) => { if (!r.ok) throw r; return r.text(); })); } return cache.get(u); };
const styles = (doc, url) => Promise.all($$('#page link[rel="stylesheet"]', doc).map((l) => { const href = new URL(l.getAttribute("href"), url).href; return new Promise((ok) => { const p = document.createElement("link"); p.rel = "stylesheet"; p.href = href; p.onload = p.onerror = ok; if ([...document.styleSheets].some((s) => s.href === href)) return ok(); document.head.append(p); }).then(() => l.remove()); }));
let turn = 0;

export async function navigate(url, { from = null, back = false, quick = false } = {}) {
  const id = ++turn; let doc; try { doc = new DOMParser().parseFromString(await load(url), "text/html"); } catch { cache.delete(bare(url)); if (!site.preview) location.href = url; return; }
  const next = $("#page", doc); if (!next) { location.href = url; return; } if (id !== turn) return;
  await styles(doc, url);
  $$(PATHS.map((k) => `[${k}]`).join(","), next).forEach((el) => PATHS.forEach((k) => { const v = el.getAttribute(k); if (v && !/^(#|mailto:|tel:|https?:)/.test(v)) el.setAttribute(k, new URL(v, url).href); }));
  const area = from && (from.closest(".card, .place, .next") || from), photo = area && (area.matches(".ph") ? area : $(".ph", area)), cover = $(".cover .scene", next);
  const swap = () => {
    unmount(); if (photo) photo.style.viewTransitionName = ""; $("#page").replaceWith(document.adoptNode(next)); document.title = doc.title;
    const sel = 'meta[name="description"],meta[name="robots"],meta[property^="og:"],meta[property^="article:"],meta[name^="twitter:"],link[rel="canonical"]';
    $$(sel, document.head).forEach(el => el.remove()); $$(sel, doc.head).forEach(el => document.head.append(document.importNode(el,true)));
    here.url = new URL(url);
    if (!back && !site.preview) history.pushState(0, "", url);
    $$("#menu a").forEach((a) => { const on = next.dataset.section && new URL(a.href).pathname.replace(/index\.html$/, "").endsWith(next.dataset.section); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
    scrollTo({ top: 0, behavior: "instant" }); if (cover && photo) cover.style.viewTransitionName = "photo"; mount(); shell.refresh(); next.focus({ preventScroll: true });
    if (here.url.hash) { const t = document.getElementById(decodeURIComponent(here.url.hash.slice(1))); t && t.scrollIntoView(); }
    document.dispatchEvent(new CustomEvent("page", { detail: url })); // for analytics
  };
  if (!document.startViewTransition || calm.matches) return swap();
  if (quick) root.classList.add("morph");
  if (photo && cover) { photo.style.viewTransitionName = "photo"; root.classList.add("morph"); try { const im = new Image(); im.src = $("img", cover).src; await im.decode(); } catch {} }
  document.startViewTransition(swap).finished.catch(() => {}).finally(() => { root.classList.remove("morph"); if (cover) cover.style.viewTransitionName = ""; });
}
const ours = (a) => a instanceof HTMLAnchorElement && a.href && !a.target && !a.hasAttribute("download") && new URL(a.href).origin === location.origin && !new URL(a.href).pathname.startsWith("/admin") && a.href.startsWith(site.base) && !/\.(jpe?g|png|webp|svg|xml|json|pdf)$/i.test(bare(a.href));
export function router() {
  document.addEventListener("click", (e) => { const a = e.target.closest("a[href]"); if (!ours(a) || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; const same = bare(a.href) === bare(here.url.href); if (same && new URL(a.href).hash) return; e.preventDefault(); $$("dialog[open]").forEach((d) => d.close()); root.style.setProperty("--cx", (e.clientX || innerWidth / 2) + "px"); root.style.setProperty("--cy", (e.clientY || innerHeight / 2) + "px"); if (same && a.href === here.url.href) return scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" }); navigate(a.href, { from: a }); });
  document.addEventListener("pointerover", (e) => { const a = e.target.closest && e.target.closest("a[href]"); if (ours(a) && bare(a.href) !== bare(here.url.href)) load(a.href).catch(() => cache.delete(bare(a.href))); });
  document.addEventListener("open", (e) => navigate(e.detail, { quick: true }));
  if (!site.preview) addEventListener("popstate", () => { if (location.href !== here.url.href) navigate(location.href, { back: true }); });
}

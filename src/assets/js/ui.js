// Everything needed to navigate and read. No libraries.
import { $, $$, calm, clamp, here, root } from "./core.js";
const bar = $("[data-bar]");

// ---------- once per visit
const base = new URL(document.body.dataset.root || "/", location.href).href.replace(/index\.html$/, "");
export const address = (path) => base + path.replace(/^\//, "") + ("preview" in document.body.dataset && /\/$|^$/.test(path) ? "index.html" : "");
export const site = { base, preview: "preview" in document.body.dataset };

export function shell(navigate) {
  const burger = $(".burger"), menu = (open) => { bar.classList.toggle("is-open", open); burger.setAttribute("aria-expanded", open); };
  burger.addEventListener("click", () => menu(!bar.classList.contains("is-open")));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && bar.classList.contains("is-open")) { menu(false); burger.focus(); } });
  document.addEventListener("click", (e) => { if (!e.target.closest("[data-bar]") || e.target.closest("#menu a")) menu(false); });

  dial(); sounds();
  const type = $("[data-type-toggle]"); type && type.addEventListener("click", () => { const lato = root.dataset.type !== "lato"; root.dataset.type = lato ? "lato" : "outfit"; type.textContent = lato ? "Back to Outfit" : "Try Lato and Open Sans"; });

  // The sky and the meadow stay in place while pages change. Each is started once; the meadow waits until the footer is near.
  import("./sky.js").then((m) => m.heavensAbove($("[data-sky]"))).catch(() => {});
  const plot = $("[data-meadow]"), near = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; near.disconnect(); import("./meadow.js").then((m) => m.meadow(plot)).catch(() => {}); }, { rootMargin: "600px" }); near.observe($(".foot"));
  const top = $("[data-top]"); top.addEventListener("click", () => { scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" }); $("#page").focus({ preventScroll: true }); });
  let last = scrollY, due = 0;
  const onScroll = () => { due = 0; const y = scrollY; bar.classList.toggle("is-clear", y < 40 || !!$(".world.live"));
    if (Math.abs(y - last) > 6) { bar.classList.toggle("is-up", y > last && y > innerHeight * 0.6 && !$(".world") && !bar.classList.contains("is-open")); last = y; }
    top.hidden = y < innerHeight * 1.5 || !!$(".world"); const s = $("[data-story]"); bar.style.setProperty("--read", s ? clamp((innerHeight * 0.6 - s.getBoundingClientRect().top) / s.offsetHeight) : 0); };
  const ask = () => { due = due || requestAnimationFrame(onScroll); }; addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); onScroll(); shell.refresh = () => { last = scrollY; bar.classList.remove("is-up"); onScroll(); };

  $$("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }));
  search(navigate); viewer();
  document.addEventListener("error", (e) => { if (e.target.tagName === "IMG" && e.target.src) e.target.classList.add("is-missing"); }, true);
}

// ---------- the time dial: nobody has to touch it, but it shows the rest of the day
function dial() {
  const D = window.Day, box = $("#dial"), open = $("[data-dial]"), range = $("input", box), say = (s, v) => $$(s).forEach((e) => { if (e.textContent !== v) e.textContent = v; }), show = (v) => { box.hidden = !v; open.setAttribute("aria-expanded", v); if (v) { tell(); range.focus(); } };
  const read = () => { const t = D.clock(); say("[data-dial-time], [data-now]", t); say("[data-dial-phase], [data-now-phase]", D.phase); range.setAttribute("aria-valuetext", `${t}, ${D.phase}`); if (document.activeElement !== range || D.held == null) range.value = Math.round((((D.t % 24) + 24) % 24) * 60); };
  const month = $("[data-dial-month]", box), place = $("[data-dial-place]", box), sky = $("[data-dial-sky]", box), spot = $("[data-dial-locate]", box), said = $("[data-dial-said]", box); let over = null;
  /** One plain sentence: the season, where, the weather being drawn, and what is overhead at night. */
  const tell = () => { const s = D.season, wet = s.rain > 0.15 ? ", with rain" : s.snow > 0.15 ? ", with snow" : s.fog > 0.4 ? ", with morning fog" : "", up = !D.light && over ? over(D.place.lat, D.stars) : [], text = `${s.name} ${D.place.exact ? "where you are" : "in " + D.place.name}${wet}.${up.length ? ` High in the sky: ${up.join(" and ")}.` : ""}`; if (sky.textContent !== text) sky.textContent = text; month.value = D.other.month == null ? "" : D.other.month; place.value = D.other.zone || ""; spot.textContent = D.place.exact ? "Forget my location" : "Use my exact location"; spot.hidden = !!D.other.zone; $("[data-dial-now]", box).disabled = D.held == null && D.other.month == null && !D.other.zone; if (!D.light && !over) import("./stars.js").then((m) => { over = m.overhead; tell(); }).catch(() => {}); };
  const all = () => { read(); if (!box.hidden) tell(); }; document.addEventListener("daychange", all); document.addEventListener("page", all); read();
  for (const e of [month, place]) e.addEventListener("change", () => D.look({ month: month.value === "" ? null : month.value, zone: place.value }));
  spot.addEventListener("click", () => { if (D.place.exact) { D.forget(); said.textContent = "Your location is forgotten."; return; } said.textContent = "Asking your browser…"; D.locate((ok) => { said.textContent = ok ? "The sky now matches where you are. This stays in your browser." : "Your location isn’t available, so the sky keeps using your time zone."; }); });
  // Buttons anywhere on the site that show a moment: data-see='{"t":6.9,"month":6,"zone":"Asia/Kolkata"}'
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-see]"); if (!b) return; const v = JSON.parse(b.dataset.see); D.look(v); D.hold(v.t == null ? null : v.t); scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" }); });
  open.addEventListener("click", () => show(box.hidden)); range.addEventListener("input", () => D.hold(range.value / 60)); $("[data-dial-now]", box).addEventListener("click", () => { D.look({}); D.hold(null); });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-dial-open]")) return show(true); if (!box.hidden && !e.target.closest("#dial, [data-dial]")) show(false); }); addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) { show(false); open.focus(); } });
}

// ---------- nature sounds: off until asked for, and off again on the next visit
function sounds() {
  let stop = null; const show = () => $$("[data-sound]").forEach((b) => { b.setAttribute("aria-pressed", !!stop); if ("soundText" in b.dataset) b.textContent = stop ? "Turn off sounds" : "Turn on sounds"; });
  document.addEventListener("click", async (e) => { if (!e.target.closest("[data-sound]")) return; if (stop) { stop(); stop = null; } else { const m = await import("./sound.js").catch(() => null); stop = m && m.listen(() => !!$(".page--home, .page--scene")); } show(); });
}

// ---------- search overlay
function search(navigate) {
  const box = $(".find"), input = $("input", box), hits = $(".hits", box); let stories = null, at = -1;
  const load = async () => { if (!stories) stories = await fetch(address("search-index.json")).then((r) => r.json()).catch(() => []); };
  const draw = () => {
    if (!stories) return; const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean), found = stories.filter((s) => words.every((w) => `${s.t} ${s.c} ${s.d} ${s.x}`.toLowerCase().includes(w))); hits.innerHTML = ""; at = -1;
    found.slice(0, 5).forEach((s) => { const a = document.createElement("a"), t = document.createElement("span"), c = document.createElement("small"); a.href = address(s.u); if (s.i) { const im = new Image(); im.src = base + s.i.slice(1); im.alt = ""; a.append(im); } c.textContent = s.c + (s.d ? ", " + s.d.trim() : ""); t.append(c, s.t); a.append(t); hits.append(a); });
    if (found.length) { const a = document.createElement("a"); a.className = "all"; a.href = address("search/") + (words.length ? "?q=" + encodeURIComponent(input.value.trim()) : ""); a.textContent = words.length ? `See all ${found.length} matching stories, with filters` : "See every story, with filters"; hits.append(a); } else hits.innerHTML = "<p>Nothing yet. Try a place, like Pune or Raigad.</p>";
  };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-search]"); if (!b || e.metaKey || e.ctrlKey) return; e.preventDefault(); e.stopImmediatePropagation(); input.value = ""; box.showModal(); input.focus(); load().then(draw); }, true);
  input.addEventListener("input", draw);
  input.addEventListener("keydown", (e) => { const l = $$("a", hits); if (!/^Arrow(Up|Down)$|^Enter$/.test(e.key) || !l.length) return; if (e.key === "Enter") { if (at < 0) return; e.preventDefault(); return l[at].click(); } e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length; l.forEach((a, i) => a.classList.toggle("on", i === at)); l[at].scrollIntoView({ block: "nearest" }); });
  $("form", box).addEventListener("submit", (e) => { e.preventDefault(); box.close(); navigate(address("search/") + "?q=" + encodeURIComponent(input.value.trim())); });
  addEventListener("keydown", (e) => { if ((e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) && !e.target.closest("input, textarea, select, dialog[open]")) { e.preventDefault(); $("[data-search]").click(); } });
}

// ---------- full-screen photos: buttons, arrow keys, swipe
function viewer() {
  const box = $(".light"), img = $("img", box), cap = $("figcaption b", box), info = $("figcaption span", box), count = $(".light__count", box), steps = $$("[data-step]", box); let set = [], i = 0, from = null;
  const show = (dir = 0) => { const a = set[i], d = a.dataset; img.src = a.href; img.alt = ($("img", a) || {}).alt || ""; cap.textContent = d.caption || ""; info.textContent = [d.location, d.credit && "Photo: " + d.credit].filter(Boolean).join(". "); count.textContent = set.length > 1 ? `${i + 1} of ${set.length}` : ""; steps.forEach((b) => (b.hidden = set.length < 2)); if (dir && !calm.matches) img.animate([{ transform: `translateX(${dir * 60}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }); [1, -1].forEach((k) => { if (set.length > 1) new Image().src = set[(i + k + set.length) % set.length].href; }); };
  const go = (d) => { if (set.length < 2) return; i = (i + d + set.length) % set.length; show(d); };
  document.addEventListener("click", (e) => { const a = e.target.closest("a[data-lightbox]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); e.stopImmediatePropagation(); from = a; set = $$(`a[data-lightbox="${a.dataset.lightbox}"]`); i = set.indexOf(a); show(); box.showModal(); }, true);
  box.addEventListener("close", () => { img.removeAttribute("src"); if (from && from.isConnected) { const t = set[i] || from; t.focus({ preventScroll: true }); t.scrollIntoView({ block: "nearest" }); } });
  steps.forEach((b) => b.addEventListener("click", () => go(+b.dataset.step)));
  box.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
  let x = 0, y = 0, held = false, dx = 0;
  img.addEventListener("dragstart", (e) => e.preventDefault());
  box.addEventListener("pointerdown", (e) => { if (e.target.closest("button") || !e.isPrimary) return; held = true; x = e.clientX; y = e.clientY; dx = 0; });
  box.addEventListener("pointermove", (e) => { if (!held || !e.isPrimary || (visualViewport && visualViewport.scale > 1.05)) return; dx = e.clientX - x; if (Math.abs(dx) > Math.abs(e.clientY - y)) img.style.transform = `translateX(${dx}px)`; });
  const drop = () => { if (!held) return; held = false; img.style.transform = ""; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); }; box.addEventListener("pointerup", drop); box.addEventListener("pointercancel", drop);
}

// ---------- per page
const slides = { select: "[data-featured]", mount(el, c) {
  const photos = $$(".featured__photos a", el), feat = $$(".feat a", el), num = $(".step b", el), step = $(".step", el), pause = $("[data-pause]", el), HOLD = 7000; let i = 0, held = false, stopped = calm.matches, seen = false; if (photos.length < 2) { step.remove(); return; }
  const go = (d) => { i = (i + d + photos.length) % photos.length; [photos, feat].forEach((l) => l.forEach((m, k) => m.classList.toggle("on", k === i))); photos.forEach((p, k) => (p.tabIndex = k === i ? 0 : -1)); num.textContent = i + 1; };
  let timer = setInterval(() => { if (!stopped && !held && seen && !document.hidden) go(1); }, HOLD); c.end(() => clearInterval(timer)); const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.4 }); io.observe(el); c.end(() => io.disconnect());
  $$("[data-step]", el).forEach((b) => c.on(b, "click", () => go(+b.dataset.step))); pause.hidden = calm.matches; c.on(pause, "click", () => { stopped = !stopped; pause.setAttribute("aria-pressed", stopped); pause.setAttribute("aria-label", stopped ? "Play the slideshow" : "Pause the slideshow"); });
  c.on(el, "pointerenter", (e) => (held = e.pointerType === "mouse")); c.on(el, "pointerleave", () => (held = false)); c.on(el, "focusin", () => (held = true)); c.on(el, "focusout", () => (held = false));
  let x = 0, y = 0; c.on(el, "touchstart", (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true }); c.on(el, "touchend", (e) => { const dx = e.changedTouches[0].clientX - x; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(e.changedTouches[0].clientY - y)) go(dx < 0 ? 1 : -1); });
} };
// The illustrated ride. With reduced motion, or if it fails, its stories stay a plain list.
const ride = { select: "[data-world]", mount(el, c) { if (calm.matches) return; let gone = false; c.end(() => (gone = true)); import("./ride.js").then((m) => { if (!gone) m.mount(el, c); }).catch(() => {}); } };

const contents = { select: "[data-toc]", mount(el, c) {
  const story = $("[data-story]"), sheet = $(".sheet"), open = $("[data-toc-open]"), box = $("details", el), wide = matchMedia("(min-width:1180px)"); if (!story) return;
  const copy = $("[data-toc-copy]", sheet); copy.replaceChildren($("ol", el).cloneNode(true)); const fit = () => (box.open = wide.matches); fit(); c.on(wide, "change", fit);
  const links = $$("a", el), twins = $$("a", copy), heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))), big = $$(".prose>.shot, .prose>figure, .prose>.shots, .prose>blockquote, .prose>table", story);
  [...links, ...twins].forEach((a) => c.on(a, "click", (e) => { e.preventDefault(); e.stopPropagation(); if (sheet.open) sheet.close(); const h = document.getElementById(decodeURIComponent(a.hash.slice(1))); h.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" }); h.tabIndex = -1; h.focus({ preventScroll: true }); }));
  c.on(open, "click", () => { sheet.showModal(); const on = $("a.on", copy); on && on.scrollIntoView({ block: "center" }); });
  let was = -2; const mark = () => { const s = story.getBoundingClientRect(); open.hidden = !(s.top < innerHeight * 0.3 && s.bottom > innerHeight * 0.6); let k = -1; heads.forEach((h, n) => { if (h && h.getBoundingClientRect().top < innerHeight * 0.32) k = n; });
    if (k !== was) { was = k; [links, twins].forEach((l) => l.forEach((a, n) => { a.classList.toggle("on", n === k); n === k ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); })); $$("li", el).forEach((l) => l.classList.remove("is-here")); for (let l = links[k] && links[k].closest("li"); l && el.contains(l); l = l.parentElement.closest("li")) l.classList.add("is-here"); if (links[k] && wide.matches) { const a = links[k].offsetTop; if (a < el.scrollTop || a > el.scrollTop + el.clientHeight - 60) el.scrollTop = a - 80; } }
    if (wide.matches) { const r = el.getBoundingClientRect(); el.classList.toggle("is-hidden", big.some((b) => { const q = b.getBoundingClientRect(); return q.left < r.right + 8 && q.top < r.bottom && q.bottom > r.top; })); } };
  c.on(window, "scroll", mark, { passive: true }); c.on(window, "resize", mark); mark(); c.end(() => { if (sheet.open) sheet.close(); copy.replaceChildren(); });
} };

const wrapImages = { select: "[data-story]", mount(el) { $$("p>img, figure>img, figure picture>img", el).forEach((im) => { if (im.closest("a")) return; const a = document.createElement("a"); a.href = im.currentSrc || im.src; a.dataset.lightbox = "story"; a.dataset.caption = im.title || im.alt || ""; im.replaceWith(a); a.append(im); }); } };

let visible = null; // slugs that pass the filters on this page
const filter = { select: "[data-filter]", mount(form, c) {
  c.end(() => (visible = null));
  const items = $$("[data-results] [data-item]"), out = $("output", form), none = $(".none"), pins = $$("[data-pin]"), q = form.elements, day = 864e5;
  const apply = (e) => { const words = (q.q.value || "").toLowerCase().split(/\s+/).filter(Boolean), since = q.date && q.date.value ? Date.now() - q.date.value * day : 0, v = (n) => (q[n] ? q[n].value : ""); let n = 0; const shown = new Set();
    items.forEach((i) => { const d = i.dataset, ok = words.every((w) => d.text.toLowerCase().includes(w)) && (!v("category") || d.category === v("category")) && (!v("destination") || d.destination === v("destination")) && (!v("activity") || d.activities.split("|").includes(v("activity"))) && (!since || Date.parse(d.date) >= since); i.hidden = !ok; if (ok) { n++; shown.add(d.destination); } });
    out.textContent = `${n} ${n === 1 ? form.dataset.one : form.dataset.many}`; if (none) none.hidden = n > 0; pins.forEach((p) => p.classList.toggle("is-off", !shown.has(p.dataset.pin))); visible = shown; document.dispatchEvent(new CustomEvent("places", { detail: shown }));
    if (e && !site.preview) { const p = new URLSearchParams([...new FormData(form)].filter(([, x]) => x)); history.replaceState(history.state, "", location.pathname + (p.size ? "?" + p : "")); } };
  for (const [k, x] of here.url.searchParams) if (q[k]) q[k].value = x;
  c.on(form, "input", apply); c.on(form, "submit", (e) => { e.preventDefault(); apply(e); $("[data-results]").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" }); }); c.on(form, "reset", () => setTimeout(() => apply({}))); apply();
} };
const chips = { select: "[data-chips]", mount(el, c) { const cards = $$("[data-results] [data-item]"); c.on(el, "click", (e) => { const a = e.target.closest("a"); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); e.stopPropagation(); const set = () => { $$("a", el).forEach((b) => (b === a ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"))); cards.forEach((k) => (k.hidden = !!a.dataset.value && k.dataset.category !== a.dataset.value)); }; set(); }); } };
const journal = { select: "[data-journal]", mount(el,c) {
 const cards=$$("[data-results] [data-item]",el),cat=$("[data-journal-category]",el),writer=$("[data-journal-writer]",el),empty=$("[data-journal-empty]",el),status=$("[data-journal-status]",el);
 let category="",author="";
 function apply(){let n=0;for(const card of cards){const d=card.dataset;card.hidden=!!((category&&d.category!==category)||(author&&!(d.writers||"").split("|").includes(author)));if(!card.hidden)n++;}empty.hidden=n>0;status.textContent=n+" matching "+(n===1?"story":"stories");}
 function bind(nav,assign){if(!nav)return;c.on(nav,"click",e=>{const a=e.target.closest("a[data-value]");if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();e.stopPropagation();$$("a",nav).forEach(x=>x===a?x.setAttribute("aria-current","true"):x.removeAttribute("aria-current"));assign(a.dataset.value);apply();});}
 bind(cat,x=>category=x);bind(writer,x=>author=x);apply();
} };
const chart = { select: "[data-chart]", mount(el, c) { const all = $$("[data-pin]", el), on = (e) => { const p = e.target.closest("[data-pin]"); all.forEach((x) => x.classList.toggle("is-on", !!p && x.dataset.pin === p.dataset.pin)); }; c.on(el, "pointerover", on); c.on(el, "focusin", on); c.on(el, "pointerleave", () => all.forEach((x) => x.classList.remove("is-on"))); } };
// Maps start when they come near the screen. Until then, and if anything fails, their places stay a list of links.
const maps = { select: "[data-map]", mount(el, c) { const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); import("./map.js").then((m) => m.mount(el, c, () => visible)).catch(() => el.classList.remove("is-live")); }, { rootMargin: "400px" }); near.observe(el); c.end(() => near.disconnect()); } };
const year = { select: "[data-year]", mount(el, c) { const say = $("[data-say]", el), rest = () => (say.textContent = say.dataset.rest), on = (e) => { const a = e.target.closest("a"); a ? (say.textContent = `${a.dataset.title}, ${a.dataset.when}`) : rest(); }; rest(); c.on(el, "pointerover", on); c.on(el, "focusin", on); c.on(el, "pointerleave", rest); } };
const share = { select: ".share", mount(el, c) { const say = $("[role=status]", el), copy = $("[data-copy]", el), native = $("[data-share]", el); copy.hidden = false;
  c.on(copy, "click", async () => { try { await navigator.clipboard.writeText(copy.dataset.copy); } catch { const t = document.createElement("textarea"); t.value = copy.dataset.copy; el.append(t); t.select(); document.execCommand("copy"); t.remove(); } copy.textContent = say.textContent = "Link copied"; setTimeout(() => (copy.textContent = "Copy link"), 2200); });
  if (navigator.share) { native.hidden = false; c.on(native, "click", () => navigator.share({ title: native.dataset.title, url: native.dataset.url }).catch(() => {})); } } };
// The real endpoints are connected during integration. Until then the preview only shows the thank-you state.
const forms = { select: "[data-form]", mount(f, c) { c.on(f, "submit", (e) => { if (!site.preview) return; e.preventDefault(); $("[role=status]", f).textContent = f.dataset.form + " (Preview only: nothing was sent.)"; f.reset(); }); } };

export const features = [slides, contents, wrapImages, filter, chips, journal, chart, maps, year, ride, share, forms];

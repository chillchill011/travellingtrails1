// The street map. Leaflet is loaded only when a map comes near the screen. Pins come from the links inside the element.
// If OpenStreetMap tiles cannot load, it falls back to a simple coastline map (coast.js), so the pins still make sense.
import { $, $$, calm } from "./core.js";
import { address, site } from "./ui.js";
let library = null;
const leaflet = () => (library = library || new Promise((ok, no) => { const at = (f) => site.base + "assets/vendor/leaflet/" + f, css = document.createElement("link"), js = document.createElement("script"); css.rel = "stylesheet"; css.href = at("leaflet.css"); js.src = at("leaflet.js"); js.onload = () => ok(window.L); js.onerror = no; document.head.append(css, js); }));
const make = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export async function mount(el, c, shown) {
  const L = await leaflet(), places = $$("[data-place]", el).map((a) => ({ a, slug: a.dataset.place, name: a.textContent, at: [+a.dataset.lat, +a.dataset.lon], km: +a.dataset.km, image: a.dataset.image, stories: +a.dataset.stories })), home = JSON.parse(el.dataset.home), here = el.dataset.here, touch = matchMedia("(pointer:coarse)").matches;
  if (c.signal.aborted) return; const box = make("div", { className: "map__view" }); el.prepend(box); el.classList.add("is-live");
  const map = L.map(box, { scrollWheelZoom: false, dragging: !touch, zoomAnimation: !calm.matches, fadeAnimation: !calm.matches, markerZoomAnimation: !calm.matches, attributionControl: true }); map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>'); c.end(() => map.remove());
  // The page must still scroll past the map: the wheel zooms after a click, and on phones a tap lets one finger move the map.
  const hint = touch ? make("button", { type: "button", className: "pill map__hint", textContent: "Tap to move the map" }) : null; if (hint) { el.append(hint); c.on(hint, "click", () => { map.dragging.enable(); hint.remove(); }); }
  map.on("click", () => map.scrollWheelZoom.enable()); c.on(el, "pointerleave", (e) => { if (e.pointerType !== "touch") map.scrollWheelZoom.disable(); });

  const marks = new Map(places.map((p) => { const icon = L.divIcon({ className: "mappin" + (p.slug === here ? " mappin--here" : ""), html: '<svg viewBox="0 0 30 40" aria-hidden="true"><path d="M15 39C7 27 2 21.500 2 14.500a13 13 0 0 1 26 0C28 21.500 23 27 15 39Z"/><circle cx="15" cy="14.500" r="5"/></svg>', iconSize: [30, 40], iconAnchor: [15, 39], popupAnchor: [0, -36] }), m = L.marker(p.at, { icon, title: p.name, alt: p.name, riseOnHover: true, zIndexOffset: p.slug === here ? 500 : 0 });
    const text = make("span", {}, make("b", { textContent: p.name }), make("small", { textContent: `${p.km} km from ${home.name}, ${p.stories} ${p.stories === 1 ? "story" : "stories"}` })), card = make("a", { className: "map__card", href: p.a.href }); if (p.image) card.append(make("img", { src: p.image, alt: "" })); card.append(text); m.bindPopup(card, { closeButton: true, minWidth: 210, maxWidth: 250 }); return [p.slug, m]; }));
  const all = L.featureGroup([...marks.values()]).addTo(map); L.circleMarker([home.latitude, home.longitude], { radius: 6, className: "map__home", interactive: false }).addTo(map).bindTooltip(home.name, { permanent: true, direction: "bottom", className: "map__name", offset: [0, 4] });
  const frame = () => { const one = here && marks.get(here); if (one) map.setView(one.getLatLng(), 10); else map.fitBounds(all.getBounds().extend([home.latitude, home.longitude]), { padding: [46, 46], maxZoom: 11 }); }; frame();

  let good = false, simple = false; const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors' });
  const plain = async () => { if (good || simple) return; simple = true; tiles.remove(); const { land, cities } = await import("./coast.js"); if (c.signal.aborted) return; el.classList.add("is-simple"); L.polygon(land.map((r) => [r]), { className: "map__land", interactive: false, smoothFactor: 0.6 }).addTo(map).bringToBack(); for (const [n, la, lo] of cities) if (n !== home.name) L.circleMarker([la, lo], { radius: 2.5, className: "map__city", interactive: false }).addTo(map).bindTooltip(n, { permanent: true, direction: "right", className: "map__name", offset: [4, 0] }); map.setMaxZoom(12); if (here && marks.has(here)) map.setView(marks.get(here).getLatLng(), 8); el.append(make("p", { className: "map__note", textContent: site.preview ? "Simple map for this preview. The street map loads on the live site." : "The street map couldn’t load, so this is a simple map." })); };
  tiles.on("tileload", () => (good = true)); tiles.on("tileerror", plain); tiles.addTo(map); setTimeout(plain, 9000);

  // Filters on the page hide pins too.
  const sift = (set) => { if (!set) return; marks.forEach((m, k) => (set.has(k) ? m.addTo(map) : m.remove())); }; if (!here) { sift(shown()); c.on(document, "places", (e) => sift(e.detail)); }
}

// Groupings built from the front matter of posts. Nothing here changes the content schema.
const { slug, destinationSlug, label, list, topics } = require("./text.js");
const { exists } = require("./images.js");

const newest = (posts) => [...posts].sort((a, b) => b.date - a.date);
function group(posts, values, toSlug, base) {
  const m = new Map();
  for (const p of newest(posts)) for (const v of values(p.data)) {
    const key = toSlug(v); if (!key) continue;
    const g = m.get(key) || { name: label(String(v).trim()), slug: key, url: `/${base}/${key}/`, posts: [], image: "", alt: "" };
    g.posts.push(p);
    if (!g.image && exists(p.data.featuredImage)) { g.image = p.data.featuredImage; g.alt = p.data.imageAlt || ""; }
    m.set(key, g);
  }
  return [...m.values()];
}
const popular = (l) => l.sort((a, b) => b.posts.length - a.posts.length || a.name.localeCompare(b.name));

const GROUPS = {
  destinations: (posts) => group(posts, (d) => list(d.destination), destinationSlug, "destinations").map((g) => { const p = g.posts.find((p) => p.data.coordinates && p.data.coordinates.latitude); return { ...g, at: p ? p.data.coordinates : null }; }),
  categoryList: (posts) => popular(group(posts, (d) => list(d.categories), slug, "categories")),
  activityList: (posts) => popular(group(posts, (d) => list(d.activities), slug, "activities")),
  travelTypeList: (posts) => popular(group(posts, (d) => list(d.travelType), slug, "travel-types")),
  tagList: (posts) => popular(group(posts, (d) => topics(d.tags), slug, "tags")),
};


const uniq = (posts, key) => [...new Set((posts || []).flatMap((p) => list(p.data[key])))];
/** Same call as the existing site: page | getRelatedPosts(collections.post, categories) */
function getRelatedPosts(page, posts, categories, max = 3) {
  const me = (posts || []).find((p) => p.url === page.url), mine = me ? me.data : { categories };
  const score = (p) => (slug(p.data.categories) === slug(categories) ? 4 : 0) + (mine.destination && p.data.destination === mine.destination ? 3 : 0) + list(p.data.activities).filter((a) => list(mine.activities).includes(a)).length;
  return (posts || []).filter((p) => p.url !== page.url).map((p) => ({ p, s: score(p) })).filter((x) => x.s > 1).sort((a, b) => b.s - a.s || b.p.date - a.p.date).slice(0, max).map((x) => x.p);
}
function nextPost(posts, url) { const l = newest(posts || []), i = l.findIndex((p) => p.url === url); for (let k = 1; k < l.length; k++) { const p = l[(i + k) % l.length]; if (exists(p.data.featuredImage)) return p; } return null; }

// ---- distance chart: every destination at its true bearing from home, on a square-root distance scale
const rad = (d) => (d * Math.PI) / 180;
function distance(a, b) { const dLa = rad(b.latitude - a.latitude), dLo = rad(b.longitude - a.longitude), h = Math.sin(dLa / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLo / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(h))); }
/** Places with coordinates, with their distance from home. */
const onMap = (places, home) => (places || []).filter((p) => p.at && p.at.latitude).map((p) => ({ ...p, km: distance(home, p.at) }));
/** Twelve months, each with the stories published in it, oldest first. */
const byMonth = (posts) => ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((name, m) => ({ name, posts: [...(posts || [])].filter((p) => p.date.getUTCMonth() === m).sort((a, b) => a.date - b.date) }));
/** Only the places these stories visited: used for an author's own map. */
const visitedBy = (places, posts) => (places || []).map((g) => ({ ...g, posts: g.posts.filter((p) => (posts || []).includes(p)) })).filter((g) => g.posts.length);
function chart(places, home, R = 460) {
  const far = Math.max(50, ...places.filter((p) => p.at).map((p) => distance(home, p.at))) * 1.12, r = (km) => R * Math.sqrt(km / far);
  const pins = places.filter((p) => p.at).map((p) => { const km = distance(home, p.at), dx = (p.at.longitude - home.longitude) * Math.cos(rad(home.latitude)), dy = home.latitude - p.at.latitude, a = Math.atan2(dy, dx); return { ...p, km, x: Math.cos(a) * r(km), y: Math.sin(a) * r(km), ox: Math.cos(a) * r(km), oy: Math.sin(a) * r(km) }; });
  for (let n = 0; n < 120; n++) for (const a of pins) { for (const b of pins) { if (a === b) continue; const dx = a.x - b.x || 0.1, dy = a.y - b.y || 0.1, d = Math.hypot(dx, dy); if (d < 52) { a.x += (dx / d) * 1.2; a.y += (dy / d) * 1.2; } } const d = Math.hypot(a.x, a.y); if (d < 50 && a.km) { a.x *= 1.05; a.y *= 1.05; } }
  return { pins: pins.map((p) => ({ ...p, x: Math.round(p.x), y: Math.round(p.y), ox: Math.round(p.ox), oy: Math.round(p.oy) })), rings: [25, 50, 100, 200, 400, 800].filter((k) => k < far).map((km) => ({ km, r: Math.round(r(km)) })) };
}

module.exports = {GROUPS, uniq, getRelatedPosts, nextPost, distance, onMap, byMonth, visitedBy, chart, newest};

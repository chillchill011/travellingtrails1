// Filters for text, dates and trip data. All plain functions: no Eleventy imports.
const fmt = (o) => new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...o });
const postDate = (d) => (d ? fmt({ day: "numeric", month: "short", year: "numeric" }).format(new Date(d)) : "");
const isoDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");
const readingTime = (t) => `${Math.max(1, Math.round((t || "").replace(/<[^>]+>/g, " ").trim().split(/\s+/).length / 200))} min read`;
/** Categories, activities, types and tags: same rule as the existing site. */
const slug = (s) => String(s || "").toLowerCase().replace(/ /g, "-");
/** Destinations: the existing site drops punctuation but keeps the gaps ("Caves & Fort" becomes "caves--fort"). */
const destinationSlug = (s) => String(s || "").toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]+/g, "");
/** "road-trip" reads as "Road trip"; "Group Bike Ride" is left alone. */
const label = (s) => { const t = String(s || ""); return /[A-Z]/.test(t) ? t : (t.charAt(0).toUpperCase() + t.slice(1)).replace(/-/g, " "); };
const list = (v) => (v == null || v === "" ? [] : Array.isArray(v) ? v : [v]);
const topics = (tags) => list(tags).filter((t) => !["post", "posts", "all"].includes(t));
const stops = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);

/** Adds ids to H2 to H6 and lists them for the table of contents. */
function extractHeadings(html) {
  const headings = [], used = new Map();
  const content = (html || "").replace(/<h([2-6])([^>]*)>([\s\S]*?)<\/h\1>/g, (all, level, attrs, inner) => {
    const text = require("cheerio").load(inner).text().trim();
    let id = (attrs.match(/id="([^"]+)"/) || [])[1];
    if (!id) { id = require("cheerio").load(inner).text().toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-") || "section"; const n = used.get(id) || 0; used.set(id, n + 1); if (n) id += `-${n + 1}`; attrs += ` id="${id}"`; }
    headings.push({ id, text, level: +level });
    return `<h${level}${attrs}>${inner}</h${level}>`;
  });
  return { content, headings };
}
/** Flat headings to a tree, H2 to H4. Works when an article starts at H3. */
function nest(headings) {
  const root = { level: 0, items: [] }, stack = [root];
  for (const h of (headings || []).filter((h) => h.level <= 6)) {
    const node = { ...h, items: [] };
    while (stack.at(-1).level >= h.level) stack.pop();
    stack.at(-1).items.push(node); stack.push(node);
  }
  return root.items;
}

/** "Day 1 - 6:45 AM" entries grouped by day. Entries without a day stay in one unnamed group. */
function byDay(items) {
  const days = [];
  for (const it of items || []) {
    const m = String(it.time || "").match(/^(day\s*\d+)\s*[-–:,]?\s*(.*)$/i), day = m ? m[1] : "", time = m ? m[2] : it.time;
    if (!days.length || days.at(-1).day !== day) days.push({ day, items: [] });
    days.at(-1).items.push({ ...it, time });
  }
  return days;
}
const COSTS = [["transportation", "Transport"], ["accommodation", "Stay"], ["food", "Food and drinks"], ["activities", "Activities and entry"], ["misc", "Everything else"]];
const money = (s) => { const m = String(s || "").match(/^\s*(?:₹|rs\.?|inr)\s*([\d,]+)\s*(.*)$/i); return m ? { amount: +m[1].replace(/,/g, ""), rest: m[2] } : { amount: 0, rest: String(s || "") }; };
/** Free-text costs ("₹2500 for fuel") split into an amount, a note and a share of the largest amount. */
function costRows(costs) {
  const rows = COSTS.filter(([k]) => costs && costs[k]).map(([k, name]) => ({ name, ...money(costs[k]) }));
  const top = Math.max(0, ...rows.map((r) => r.amount));
  return rows.map((r) => ({ ...r, shown: r.amount ? "₹" + r.amount.toLocaleString("en-IN") : "", share: top ? Math.max(1, Math.round((r.amount / top) * 100)) : 0 }));
}
const total = (s) => { const m = money(s); return { shown: m.amount ? "₹" + m.amount.toLocaleString("en-IN") : "", rest: m.rest }; };
const SEASONS = { spring: [3, 4, 5], summer: [3, 4, 5], monsoon: [6, 7, 8, 9], "post-monsoon": [10, 11], winter: [12, 1, 2] }; // as labelled in the CMS
const months = (seasons) => { const on = new Set(list(seasons).flatMap((s) => SEASONS[s] || [])); return ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((name, i) => ({ name, on: on.has(i + 1) })); };
/** Phone numbers in free text become links; everything else is escaped. */
const phones = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/(^|[\s:(])((?:\+?\d[\d -]{7,}\d)|1\d{2})(?=$|[\s,.;)])/g, (m, a, n) => `${a}<a href="tel:${n.replace(/[^\d+]/g, "")}">${n}</a>`);

module.exports = {postDate, isoDate, readingTime, slug, destinationSlug, label, list, topics, stops, extractHeadings, nest, byDay, costRows, total, months, phones};

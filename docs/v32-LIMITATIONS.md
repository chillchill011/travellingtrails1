# Known limitations

**Content to replace**
- Most photos come from screen recordings of the live site, so they are medium quality. Use the originals under the same names.
- Route maps and gear pictures are drawings. Prices, "where to buy" links and some external links are placeholders (`example.com`).
- The Ellora article is close to the live text but slightly shortened. The Savlya Ghat camping and Tamhini to Lavasa articles are partial. The other articles hold placeholder text.
- Dates, trip details and coordinates of the placeholder articles are approximate samples. Do not publish them as facts.
- The logo mark is redrawn as vector shapes so the sun and moon can move. It leaves out the small lettering under the original.
- The privacy page shows layout only, apart from draft wording for the time and location feature.

**Not connected, by design**
- Newsletter and contact forms, analytics, structured data, XML sitemap, CMS, cookie notice.
- Search uses a small JSON file built with the site. Swap it in `ui.js` (`search`) and `src/pages/search-index.njk`.

**Behaviour**
- Without the exact location, the sky is drawn for the main city of the time zone. In large zones it can be off by an hour or so. All of India uses Pune.
- Weather is what is usual for the month and region, by simple rules. It is not a forecast and will sometimes differ from the window.
- Near the poles the site keeps at least a one-hour day and a one-hour night, so its colours still change.
- The moon has the right phase and is shown only when it is up, but follows a simple arc instead of its true path among the stars. Planets are not drawn. Andromeda is drawn larger than it looks.
- The sounds are synthesised. They suggest the birds, not record them.
- The street map was tested with stand-in tiles, not with OpenStreetMap itself, because the build environment cannot reach it.
- Pins sit where `coordinates` in each post says. Several sample posts have approximate coordinates.
- The chart "A year of stories" uses the publishing date, since posts have no separate ride date.
- Instagram has no web address for sharing a link. Phones offer it through the "Share…" button instead.
- Listings are not paginated. That suits dozens of articles, not hundreds.
- Images are not resized or converted, so quality is untouched. That is left for the optimization stage.

**Testing**
- Checked in Chromium at 360, 390, 768, 1024, 1440 and 1920 px, at several hours, with reduced motion.
- Not checked in Safari, in Firefox or on physical phones.

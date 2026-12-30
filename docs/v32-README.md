# Travelling Trails: frontend V3.2, a site that follows the day, the season and the sky

Eleventy 3, Nunjucks, plain CSS and plain JavaScript modules. No framework, no bundler, no CSS preprocessor.

    npm ci
    npm start               # local server with live reload
    npm run build           # writes _site/ with root-relative links, for the real site
    npm run build:preview   # same pages with relative links, to open from any folder

Node 20.10 or newer. `sharp` is optional: without it the site still builds, but images have no size attributes.

## The day

The whole site follows the visitor's clock. Nobody has to switch or update anything.

- `src/assets/js/day.js` reads the time and time zone, works out sunrise, sunset, moon and season for that part of the world, and sets every colour. It loads in the page head, so there is no flash. The colours of each moment are in the table `K` at the top.
- The place comes from the device's time zone, with no permission prompt. India uses `home` in `src/_data/site.json` (Pune), and so does any device whose time zone cannot be read.
- "Use my exact location" in the time panel is the only thing that asks for permission. The spot is rounded to 0.1 degree and kept in `localStorage` (`travelling-trails-place`). Nothing is sent anywhere.
- The moon shows its real phase, and only appears when it is above the horizon.
- Page colours are always clearly light or clearly dark, never in between, so text keeps at least 4.5 to 1 contrast at every minute.
- The sun or moon button in the header opens a slider to look at other times. It can also show another month or city. It lasts for that visit only. "Back to now" returns to the clock.
- `document` gets a `daychange` event, and `window.Day` holds the time, phase and colours, if other parts need them.

Photographs dim a little at night through one variable, `--dim`. The full-screen viewer shows them undimmed.

## Seasons

Typical weather for the month and place, never a forecast and never a request to a weather service. The seasons are the table `S` in `day.js` and the rules for places are `kind()` just below it. In western and central India: monsoon June to September, after the rains in October and November, foggy winter mornings December to February, summer March to May. Cold countries get snow, others autumn, spring, grey or dry seasons. Rain and snow come in spells of a few hours.

Seasons change only the scenery (hills, trees, grass, waterfall, sky). Page and text colours stay the same, so contrast is the same all year.

## Night sky and sounds

- `stars.js` holds 1,136 real stars and the twelve zodiac constellations, and draws them for the visitor's place, date and hour, with a faint Milky Way and the Andromeda galaxy. Credit is in `THIRD-PARTY.md`: keep that file and the credit line on the idea page.
- `sound.js` makes every sound in the browser. There are no audio files. Off until the speaker button is pressed, and off again on the next visit.

## New in V3.1: tell whoever integrates this

1. **Add the new page** `src/pages/the-idea.njk`, at `/the-idea/`. It is linked from the footer ("The idea behind this site"), the sitemap page, the time panel and the small i on the home page. Add it to the XML sitemap and to your CMS page list if you keep one.
2. **Privacy policy:** `src/pages/privacy.njk` has draft wording under "Time, place and season on this site". Check it against the real policy and move it there.
3. `day.js` now takes `data-home`, `data-zone`, `data-latitude` and `data-longitude`. `data-noon` and `site.home.noon` are gone; `site.home.zone` is new.
4. New files: `stars.js`, `sound.js`, `THIRD-PARTY.md`. Both scripts load only when needed.
5. If the site sends a `Permissions-Policy` header, allow `geolocation=(self)`, or the exact location button will say it is not available.
6. Any button can show a moment: `<button data-see='{"t":7.6,"month":0,"zone":"Asia/Kolkata"}'>`. `t` is the hour, `month` counts from 0, and every part is optional.

## New in V3.2: tell whoever integrates this

1. **Street map.** `components/place-map.njk` and `assets/js/map.js` replace the Leaflet map on Destinations with the same behaviour: OpenStreetMap tiles, zoom, a pin per destination, popups, and pins that follow the search and filters. If the live site's own map must stay exactly as it is, keep it and put it where `placeMap(list, site.home)` is called in `src/pages/destinations.njk`. Do not load both.
   - Leaflet 1.9.4 is in `src/assets/vendor/leaflet/`. If the site already ships Leaflet, point `map.js` at that copy.
   - Allow `https://tile.openstreetmap.org` in `img-src` if there is a Content-Security-Policy, and do not send `Referrer-Policy: no-referrer`: OpenStreetMap needs the referrer. Keep the attribution visible. Its free tiles suit a small site; a busy one needs a tile provider.
   - Tiles come from OpenStreetMap's servers, so mention that in the privacy policy, as today.
   - If tiles cannot load, a simple coastline map appears instead (`coast.js`). The hosted preview always shows that one.
2. The same map is on every destination page (centred on it, with a directions link) and on author pages (only that author's places).
3. **Charts** in `components/graphs.njk`: `yearChart(posts)` on the journal and `barList(groups)` on Experiences. Built from posts, nothing to maintain.
4. **Sharing pictures:** `/assets/images/share-wide.jpg` (1200 x 630) is the default `og:image` and Twitter image for pages without a photo. Articles should keep using their `featuredImage`. `/assets/images/share-square.jpg` is for social posts.
5. **Footer:** the scenery continues the home page. Its ground colour is `--ground`, set by `day.js`.

## Everything grows from the posts

Destinations, categories, activities, travel types, tags and authors have no lists to maintain. Use a new value in a post and its page, its card, its filter entry, its place on the distance chart and its search entry appear at the next build. Values that no post uses disappear.

## Where things are

| Path | What it is |
|---|---|
| `src/_includes/article.njk`, `base.njk` | Layouts, with the same names as the existing site |
| `src/_includes/components/` | Reusable macros. See `COMPONENTS.md` |
| `src/_includes/slots/` | Empty files for your head tags, analytics and structured data |
| `src/pages/` | Home, listings and one template per group (destination, activity, travel type, category, tag) |
| `src/blog/`, `src/_data/authors/`, `src/_data/gear/` | Sample content in the existing CMS schema |
| `src/_data/site.json` | Names, links, home town for the distance chart, typeface |
| `src/assets/css/tokens.css` | Every colour, font, space, radius, shadow and timing |
| `src/assets/js/` | See `ANIMATION.md` |
| `lib/` | Filters and collections, free of Eleventy imports so they can be copied |

## Typeface

Set `"typeface"` in `src/_data/site.json` to `"outfit"` (Outfit and Plus Jakarta Sans) or `"lato"` (Lato and Open Sans). Only the chosen pair is loaded. The preview build loads both and has a switch in the footer.

## Sample articles

- **Everything:** `2025-02-21-ancient-wonders-…md` uses every optional field and every kind of Markdown content.
- **Minimum:** `2025-03-29-night-rides-…md` has a title, description, author, category and photo only.

## Connecting to the existing site

1. Load `day.js` in `<head>` as in `base.njk`, with its four data attributes.
1. Copy `src/_includes`, `src/pages`, `src/assets/css`, `src/assets/js` and `lib` across. Component macros keep their existing names and arguments (`tripDetails(tripDetails)`, `enhancedGallery(items, title, type)`, `affiliateGallery(items, title)`, `shareButtons(title, url, description, hashtags)`), so old calls still work. `shareButtons` takes the site address as an extra last argument. `tableOfContents` takes the headings from `extractHeadings`.
2. Add the filters and collections from `eleventy.config.js`. `collections.post`, `authors` and `gear` are used as they are today. Filters that share a name with yours (`postDate`, `isoDate`, `readingTime`, `extractHeadings`, `getRelatedPosts`) return the same kind of value; keep one of each.
3. Put the JSON-LD from the old `article.njk` in `slots/structured-data.njk`, analytics in `slots/analytics.njk` and head tags in `slots/head.njk`. Pages change without a reload, so count page views on the `page` event: `document.addEventListener("page", (e) => …)`. Structured data in the slot is part of each page's own HTML.
4. Check the listing addresses. This build uses `/blog/`, `/destinations/`, `/categories/`, `/authors/`, `/search/`, `/gear-guide/`, `/sitemap/` and `/privacy-policy/`. New ones are `/the-idea/`, `/activities/`, `/travel-types/`, `/tags/` and `/ride/`. Articles stay at the root and destination slugs follow the existing rule.
5. Connect the two forms (`newsletter`, `contact`). They have names and field names but no endpoint.

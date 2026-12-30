# Component inventory

Every component draws nothing at all when its data is missing. File paths are under `src/_includes/`.

## Article

| Component | File and call | Fields it reads |
|---|---|---|
| Heading and lead photo | `article.njk` | `title`, `description`, `featuredImage`, `imageAlt`, `imageCredit`, `imageCreditLink`, `author`, `date`, `lastModified`, reading time |
| Breadcrumbs | `components/breadcrumbs.njk` `breadcrumbs(items)` | list of `{ label, url }` |
| Trip overview | `components/trip-overview.njk` `tripOverview(data)` | `destination`, `duration`, `categories`, `travelType`, `rideMode`, `activities` |
| Table of contents | `components/table-of-contents.njk` `tableOfContents(headings)` | H2 to H4, nested. Follows `showTableOfContents` and `tocMinHeadings` |
| Reading progress | `partials/header.njk` | none |
| Itinerary | `components/trip-details.njk` | `tripDetails.itinerary[]`: `time`, `location`, `activity`, `duration`, `notes`. "Day 1 - 6:45 AM" is grouped by day |
| Expenses | same | `tripDetails.costs`: `transportation`, `accommodation`, `food`, `activities`, `misc`, `total`, `notes`. A leading ₹ amount becomes a bar; other text is shown as written |
| When to go | same | `tripDetails.seasonal`: `bestSeason[]`, `notes` |
| Difficulty | same | `tripDetails.difficulty`: `overall`, `physical`, `technical`, `notes` |
| Local help | same | `tripDetails.localResources`: `emergency`, `mechanics`, `accommodation`, `food`, `fuel`, `medical`. Phone numbers become links |
| Other ways to get there | same | `tripDetails.altTransportation`: `public`, `private`, `tours`, `notes` |
| Photo gallery | `components/enhanced-gallery.njk` `enhancedGallery(gallery, title, "photo")` | `src`, `alt`, `caption`, `credit`, `creditLink`, `location` |
| Journey routes | same, `"route"` | `src`, `title`, `alt`, `locations`, `distance`, `duration`, `mapSource`, `mapUrl` |
| Gear | `components/affiliate-gallery.njk` `affiliateGallery(items, title)` | `src`, `alt`, `title`, `description`, `ownershipStatus`, `price`, `rating`, `buyUrl` |
| Share | `components/share-buttons.njk` `shareButtons(…)` | title and address |
| Author | `components/author-bio.njk` `authorBio(author, slug)` | `name`, `role`, `bio`, `avatar`, `social`. An initial stands in for a missing photo |
| Related, next article | `article.njk` | `getRelatedPosts`, `nextPost` |

## Photographs in Markdown

| Write | Get |
|---|---|
| `![Alt text](/assets/images/file.jpg)` or `<figure>` | A photo that opens full screen |
| `{% photo "file.jpg", "Caption", "Credit" %}` | One wide photo |
| `{% photos %}` … several `photo` lines … `{% endphotos %}` | Rows sized by each photo's own shape |
| `{% panorama "file.jpg", "Caption" %}` | A wide photo to swipe or scroll sideways |

## Listings and shared parts

| Component | File |
|---|---|
| Story card (`""`, `"lead"`, `"side"`; works without a photo) | `components/story-card.njk` |
| Place card | `components/place-card.njk` |
| Filter bar (filters any `[data-item]` inside `[data-results]`) | `components/filter-bar.njk` |
| Distance chart | `components/journey-map.njk` |
| Street map with pins | `components/place-map.njk` `placeMap(places, home, slug)` |
| Stories by month, bar list | `components/graphs.njk` `yearChart(posts)`, `barList(groups, max)` |
| Product card (gear guide and articles) | `components/affiliate-gallery.njk` |
| Sky and time dial | `base.njk`, `partials/header.njk`, `assets/js/day.js`, `sky.js`, `scenery.js` |
| Icons and animated logo mark | `components/icons.njk`, `assets/css/logo.css` |
| Footer meadow | `partials/footer.njk`, `assets/js/meadow.js`, `assets/css/meadow.css` |
| Header, footer, newsletter, dialogs, page heads, group pages | `partials/` |

## Pages

Home, journal, article, destinations, destination, experiences (categories), category, activities, activity, travel types, travel type, tags, tag, team, author, search, about, contact, gear guide, the idea, sitemap, plain text page (privacy), 404, ride.

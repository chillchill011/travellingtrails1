# Animation: what loads, and what happens without it

No libraries. Our own scripts together are about 140 KB (plus Leaflet, 147 KB, only on pages with a map, and `coast.js`, 41 KB, only as a fallback) before compression, of which 15 KB (`stars.js`) loads only after dark and 9 KB (`sound.js`) only on request.

| File | Loaded | Job |
|---|---|---|
| `day.js` | In the head, every page | Time, place, sun, moon, season, colours |
| `app.js`, `core.js`, `ui.js`, `router.js` | Every page | Menu, dial, search, contents, photo viewer, filters, featured slides, sharing, page changes |
| `sky.js`, `scenery.js` | After the page is readable | The sky behind headings; the landscape on the home and idea pages; weather, trees, windmills, waterfall, birds and insects |
| `stars.js` | The first time it is dark | Real stars, zodiac, Milky Way, Andromeda |
| `sound.js` | When the speaker is pressed | Nature sounds |
| `meadow.js` | When the footer comes near | The end of the road: hills, trees, motorcycle, camp and weather, with grass, flowers, birds, bees, ladybirds, owl and fireflies |
| `map.js`, Leaflet, `coast.js` | When a map comes near; the last only if street tiles fail | Street map with pins |
| `ride.js` | Only on `/ride/` | The illustrated ride |

| Effect | Without JavaScript | With reduced motion |
|---|---|---|
| Colours by the hour | Midday colours | Follow the clock |
| Sky and landscape | A plain tint behind the heading | A still picture for the current time |
| Footer scenery | Hidden | A still picture |
| Street map | A list of links | The map, without zoom animation |
| Charts | Complete, with links | Complete |
| Logo | Sun at the top right | Shows the time, without twinkling |
| Featured slides | First journey, as a link | Buttons only, no autoplay |
| Ride | The stories as a grid | The stories as a grid |
| Page changes | Ordinary links | Ordinary swap, no fade |

The sky, meadow and ride only draw while they are on screen, and stop in a hidden tab. `sky.js` and `meadow.js` stay in place while pages change; everything inside a page is removed through `core.js` when the visitor leaves it.

**The ride:** scrolling carries the visitor from sunrise to night, so the whole page changes with it. Leaving the page returns to the real time.

# Frontend V2 integration

This isolated branch is based on main at f107303. It adopts the Claude V2 presentation layer without replacing the existing Markdown, images, Decap CMS, publishing URLs or Netlify configuration. Eleventy remains at 2.0.1.

## Preview build

```sh
npm ci --include=dev
CONTEXT=branch-deploy BRANCH=frontend-v2-integration ELEVENTY_ENV=production NODE_ENV=production npm run build
```

Output remains `public/`. The branch preview is noindex, excludes drafts, disables GA4 and disables submission of contact/newsletter forms. On the existing Staging branch, drafts are rendered for review and remain noindex. The production build excludes draft pages as well as collections. No sample blog posts or photographs from the design ZIP were imported.

Frontend components: `src/_includes/`, `src/pages/`, `src/assets/css/`, `src/assets/js/`, `lib/frontend/`. Design tokens and font choice are in `tokens.css` and `src/_data/frontend.json`; the preview footer switches typefaces. Depth maps are generated at build time with Sharp without re-encoding originals. Leaflet loads only on the user's request. The 3D ride remains optional.

Validated locally: clean Eleventy build; all 45 existing HTML routes preserved; 100 HTML pages total; original 12 article files unchanged; JSON-LD, feed, sitemap and search JSON parse; no missing internal resource paths in the generated site. Chromium test covered home, search, archive pagination, article metadata and all six trip sections, lightbox, typography, map, navigation and reduced motion, six widths from 360 to 1920px, no-JS article and archive and 3D page fallback. Production and Staging draft behavior tested using a temporary fixture that was removed. Netlify and field performance must be verified before production approval.

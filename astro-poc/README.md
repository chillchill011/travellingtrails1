# Travelling Trails Astro proof of concept
Run from this directory with Node 22: npm install; npm run build; npm run preview. The build copies original image files from the existing repository without modification. All published Markdown posts are read from ../src/blog. Prototype routes deliberately use /story/ and noindex; not production-ready. Netlify branch-specific build configured at root. No analytics or CMS writes. Production migration must preserve old URLs, metadata, structured data, redirects, all custom Markdown rendering, and validate responsive performance.

Branch deployment enabled in Netlify development site on 2026-12-06. Preview validation is required before any migration.

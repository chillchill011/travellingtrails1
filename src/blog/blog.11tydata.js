const slugify = require('@11ty/eleventy/src/Filters/Slugify');
const { hideDrafts } = require('../../lib/frontend/environment');
module.exports = { eleventyComputed: { permalink: data => hideDrafts && data.draft === true ? false : '/' + slugify(data.title) + '/', eleventyExcludeFromCollections: data => hideDrafts && data.draft === true } };

// One HTML file per page of the single-page app, so a search engine or a link
// preview reads that page's own title and description without running the
// script. Until 2026-12-29 all eight pages shared the title "jungho.dev" and
// had no description. blog-backend/src/app.ts serves these files.
const HtmlWebpackPlugin = require('html-webpack-plugin');
const pages = require('./src/pages.json');

const SITE = 'https://jungho.dev';
// 1200x630 card for link previews, shared with the blog (blog-site Shell.astro).
const CARD = `${SITE}/blog-static/public/site-card.png`;

const home = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'jungho.dev',
      url: `${SITE}/`,
    },
    {
      '@type': 'Person',
      name: 'Kyle Park',
      alternateName: 'Jungho Park',
      url: `${SITE}/`,
      sameAs: [
        'https://www.linkedin.com/in/kyle-park-io',
        'https://github.com/kyle-park-io',
        'https://x.com/bcd_kyle',
      ],
    },
  ],
};

const notFound = {
  path: '/404',
  title: 'Page Not Found | jungho.dev',
  description: 'This address is not a page of jungho.dev.',
  noindex: true,
};

/** Path of the built file for a page, relative to the static folder. */
function fileOf(page) {
  if (page.path === '/') return 'index.html';
  if (page.noindex) return '404.html';
  return `pages${page.path}.html`;
}

/** HtmlWebpackPlugin instances for every page; options are merged into each. */
function htmlPlugins(options) {
  return [...pages, notFound].map(
    (page) =>
      new HtmlWebpackPlugin({
        ...options,
        filename: fileOf(page),
        template: 'index(webpack).html',
        page: {
          ...page,
          url: SITE + page.path,
          card: CARD,
          jsonLd: page.path === '/' ? JSON.stringify(home) : null,
        },
        pages,
      }),
  );
}

module.exports = { htmlPlugins };

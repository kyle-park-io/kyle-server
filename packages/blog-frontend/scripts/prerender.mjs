// Writes what each page of the single-page app renders into its built HTML, so
// a crawler that does not run the script still reads the page. Until
// 2027-01-02 the HTML of every page held about 300 characters: the title, the
// description and a list of links.
//
// webpack-build-prod runs this after webpack:
//   node scripts/prerender.mjs static
import { createServer } from 'node:http';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const ROOT = '<div id="root"></div>';
const ASSETS = '/blog-static/';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
};

/** Path of a route's built file (spa-pages.js fileOf writes the same). */
const fileOf = (route) => (route === '/' ? 'index.html' : `pages${route}.html`);

/** The system Chrome, as scripts/build-cv.sh finds it. */
function chromePath() {
  const found = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
  ].find((file) => file && existsSync(file));
  if (!found) {
    throw new Error(
      'No Chrome found. Set PUPPETEER_EXECUTABLE_PATH to a Chrome or Chromium binary.',
    );
  }
  return found;
}

/** Serves the static folder at the addresses blog-backend/src/app.ts uses. */
function serve(staticDir, routes) {
  const server = createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://127.0.0.1');
    const name = routes.includes(pathname)
      ? fileOf(pathname)
      : pathname.startsWith(ASSETS)
        ? path.normalize(pathname.slice(ASSETS.length))
        : '';
    const file = path.join(staticDir, name);
    if (!name || name.startsWith('..') || !existsSync(file)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream',
    });
    res.end(readFileSync(file));
  });
  return new Promise((done) => {
    server.listen(0, '127.0.0.1', () => done(server));
  });
}

async function render(browser, origin, route) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(origin + route, { waitUntil: 'load' });
    const { html, text } = await page.evaluate(() => {
      const root = document.getElementById('root');
      // The date and the number of people online are right only while visiting.
      for (const el of root.querySelectorAll('[data-prerender="empty"]')) {
        el.textContent = '';
      }
      return { html: root.innerHTML, text: root.textContent.trim() };
    });
    if (errors.length) throw new Error(`${route}: ${errors.join('; ')}`);
    if (!text) throw new Error(`${route}: the page rendered no text`);
    return { html, length: text.length };
  } finally {
    await page.close();
  }
}

/**
 * Renders every route and writes the files only after all of them rendered, so
 * a failure never leaves some pages filled and others empty.
 */
export async function prerender(staticDir, routes) {
  const server = await serve(staticDir, routes);
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: chromePath(),
      args: [
        // Nothing but the folder above answers. The bundle opens the presence
        // socket of jungho.dev, which would count the build as visitors.
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
      ],
    });
    const pages = [];
    for (const route of routes) {
      const file = path.join(staticDir, fileOf(route));
      const shell = readFileSync(file, 'utf8');
      if (!shell.includes(ROOT)) throw new Error(`${file} has no ${ROOT}`);
      const { html, length } = await render(browser, origin, route);
      // A function, because "$&" in a page's text is a pattern in a string.
      const filled = shell
        .replace(/<noscript>.*?<\/noscript>/s, '')
        .replace(ROOT, () => `<div id="root">${html}</div>`);
      pages.push({ route, file, filled, length });
    }
    for (const { file, filled } of pages) writeFileSync(file, filled);
    return pages.map(({ route, length }) => ({ route, length }));
  } finally {
    await browser?.close();
    server.close();
    server.closeAllConnections();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const pages = JSON.parse(
    readFileSync(path.join(here, '../src/pages.json'), 'utf8'),
  );
  const written = await prerender(
    path.resolve(process.argv[2] ?? 'static'),
    pages.map((page) => page.path),
  );
  for (const { route, length } of written) {
    console.log(`prerendered ${route}: ${length} characters`);
  }
}

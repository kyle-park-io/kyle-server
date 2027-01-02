import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { prerender } from '../scripts/prerender.mjs';

const shell =
  '<!doctype html><html><head><title>t</title></head><body>' +
  '<div id="root"></div><noscript><h1>t</h1><ul></ul></noscript>' +
  '<script defer src="/blog-static/app.js"></script>' +
  '</body></html>';
const routes = ['/', '/about'];

// Anything a page reaches outside the static folder is counted here.
let outside: Server;
let outsideHits = 0;
let dir: string;

/** A static folder shaped like the webpack output, with `app` as its script. */
function site(app: string): string {
  const root = mkdtempSync(path.join(dir, 'static-'));
  mkdirSync(path.join(root, 'pages'));
  writeFileSync(path.join(root, 'index.html'), shell);
  writeFileSync(path.join(root, 'pages/about.html'), shell);
  writeFileSync(path.join(root, 'app.js'), app);
  return root;
}

before(async () => {
  dir = mkdtempSync(path.join(tmpdir(), 'prerender-'));
  outside = createServer((_req, res) => {
    outsideHits += 1;
    res.end();
  });
  outside.on('upgrade', (_req, socket) => {
    outsideHits += 1;
    socket.destroy();
  });
  await new Promise<void>((done) => outside.listen(0, '127.0.0.1', done));
});

after(() => {
  outside.close();
  rmSync(dir, { recursive: true, force: true });
});

test('each page keeps the text its script renders', async () => {
  const root = site(
    `document.getElementById('root').innerHTML = '<p>costs $& at ' + location.pathname + '</p>';`,
  );
  await prerender(root, routes);
  assert.match(
    readFileSync(path.join(root, 'index.html'), 'utf8'),
    /<div id="root"><p>costs \$&amp; at \/<\/p><\/div><script defer/,
  );
  assert.match(
    readFileSync(path.join(root, 'pages/about.html'), 'utf8'),
    /<div id="root"><p>costs \$&amp; at \/about<\/p><\/div>/,
  );
});

// The list stands in for a missing body; below a real one it is a second title.
test('the noscript list goes away once the body is there', async () => {
  const root = site(
    `document.getElementById('root').innerHTML = '<p>body</p>';`,
  );
  await prerender(root, routes);
  assert.doesNotMatch(
    readFileSync(path.join(root, 'index.html'), 'utf8'),
    /noscript/,
  );
});

test('values that are only right while visiting are left empty', async () => {
  const root = site(
    `document.getElementById('root').innerHTML = '<i data-prerender="empty">Friday</i><p>body</p>';`,
  );
  await prerender(root, routes);
  assert.match(
    readFileSync(path.join(root, 'index.html'), 'utf8'),
    /<i data-prerender="empty"><\/i><p>body<\/p>/,
  );
});

// The real bundle opens the presence socket of jungho.dev, so a build that let
// it through would count itself as visitors.
test('a page reaches nothing outside the static folder', async () => {
  const { port } = outside.address() as AddressInfo;
  const root = site(`
    fetch('http://outside.localhost:${port}/').catch(() => {});
    new WebSocket('ws://outside.localhost:${port}/ws');
    document.getElementById('root').innerHTML = '<p>body</p>';
  `);
  await prerender(root, routes);
  assert.equal(outsideHits, 0);
});

test('a page whose script fails stops the build and names the page', async () => {
  const root = site(`
    if (location.pathname === '/about') throw new Error('boom');
    document.getElementById('root').innerHTML = '<p>body</p>';
  `);
  await assert.rejects(prerender(root, routes), /\/about.*boom/s);
});

test('a page that renders no text stops the build and names the page', async () => {
  const root = site(
    `document.getElementById('root').innerHTML = location.pathname === '/' ? '<p>body</p>' : '<div></div>';`,
  );
  await assert.rejects(prerender(root, routes), /\/about.*no text/s);
});

// Solid appends to what it finds in the element, so without this every visitor
// would see the page twice.
test('the app clears the prerendered body before it renders', () => {
  const source = readFileSync('src/index.tsx', 'utf8');
  const clear = source.indexOf('root.replaceChildren()');
  assert.ok(clear > 0, 'src/index.tsx must call root.replaceChildren()');
  assert.ok(clear < source.indexOf('render(\n'), 'and do it before render()');
});

test('the date and the number of people online are not stored', () => {
  const source = readFileSync('src/layout/Header.tsx', 'utf8');
  for (const value of ['{getCurrentDate()}', '{count()} online']) {
    const before = source.slice(0, source.indexOf(value));
    const tag = before.slice(before.lastIndexOf('<'));
    assert.match(tag, /data-prerender="empty"/, value);
  }
});

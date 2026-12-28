import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

interface Page {
  path: string;
  title: string;
  description: string;
}
const pages: Page[] = JSON.parse(readFileSync('src/pages.json', 'utf8'));

test('every route has a title and description, and nothing else does', () => {
  const source = readFileSync('src/index.tsx', 'utf8');
  const routes = [...source.matchAll(/<Route path="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((path) => path !== '*' && path !== '/404');
  assert.deepEqual(pages.map((p) => p.path).sort(), routes.sort());
});

test('the sitemap lists exactly these pages', () => {
  const xml = readFileSync(
    '../ingress-reverse-proxy/public/root/sitemap.xml',
    'utf8',
  );
  const locs = [...xml.matchAll(/<loc>https:\/\/jungho\.dev(\/[^<]*)<\/loc>/g)];
  assert.deepEqual(
    locs.map((m) => m[1]).sort(),
    pages.map((p) => p.path).sort(),
  );
});

// Naver asks for a title within 40 characters and a description within 80
// (searchadvisor.naver.com/guide/diagnose-site, read 2026-12-29).
test('titles and descriptions are unique and fit in the search result', () => {
  for (const key of ['title', 'description'] as const) {
    const values = pages.map((p) => p[key]);
    assert.equal(new Set(values).size, values.length, `${key} repeats`);
    for (const v of values) {
      assert.ok(v.length > 0 && v.length <= (key === 'title' ? 40 : 80), v);
    }
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  KEY,
  changedBetween,
  changedSince,
  readSitemap,
  submit,
} from '../scripts/indexnow.mjs';

const xml = `<urlset>
  <url><loc>https://jungho.dev/a</loc><lastmod>2026-12-28T00:00:00.000Z</lastmod></url>
  <url>
    <loc>https://jungho.dev/b?x=1&amp;y=2</loc>
    <lastmod>2026-11-03</lastmod>
  </url>
  <url><loc>https://jungho.dev/c</loc></url>
</urlset>`;

test('readSitemap keeps each address with its own date', () => {
  assert.deepEqual(readSitemap(xml), [
    { url: 'https://jungho.dev/a', lastmod: '2026-12-28' },
    { url: 'https://jungho.dev/b?x=1&y=2', lastmod: '2026-11-03' },
    { url: 'https://jungho.dev/c', lastmod: null },
  ]);
});

test('changedSince leaves out older and undated addresses', () => {
  const pages = readSitemap(xml);
  assert.deepEqual(changedSince(pages, '2026-12-28'), ['https://jungho.dev/a']);
  assert.equal(changedSince(pages, null).length, 3);
});

const reply = (status) => async () => new Response('', { status });

test('submit sends the key, its address and the list', async () => {
  let sent;
  const status = await submit(
    'k1',
    ['https://jungho.dev/a'],
    async (url, init) => {
      sent = { url, body: JSON.parse(init.body) };
      return new Response('', { status: 200 });
    },
  );
  assert.equal(status, 200);
  assert.equal(sent.url, 'https://searchadvisor.naver.com/indexnow');
  assert.deepEqual(sent.body, {
    host: 'jungho.dev',
    key: 'k1',
    keyLocation: 'https://jungho.dev/k1.txt',
    urlList: ['https://jungho.dev/a'],
  });
});

test('submit accepts 202 and names the reason of a refusal', async () => {
  assert.equal(await submit('k1', ['https://jungho.dev/a'], reply(202)), 202);
  await assert.rejects(
    submit('k1', ['https://jungho.dev/a'], reply(403)),
    /403.*key/,
  );
  await assert.rejects(
    submit('k1', ['https://jungho.dev/a'], reply(500)),
    /500/,
  );
});

test('the proxy serves the key this script sends', () => {
  const file = `../ingress-reverse-proxy/public/root/${KEY}.txt`;
  assert.equal(readFileSync(file, 'utf8'), KEY);
});

test('changedBetween names new and redated addresses only', () => {
  const page = (url, lastmod) => ({ url, lastmod });
  assert.deepEqual(
    changedBetween(
      [page('/same', '2026-12-01'), page('/list', null), page('/gone', null)],
      [
        page('/same', '2026-12-01'),
        page('/list', null),
        page('/new', '2026-12-29'),
      ],
    ),
    ['/new'],
  );
  assert.deepEqual(
    changedBetween([page('/a', '2026-12-01')], [page('/a', '2026-12-29')]),
    ['/a'],
  );
});

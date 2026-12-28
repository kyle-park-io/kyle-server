#!/usr/bin/env node
// Tells search engines which addresses of jungho.dev are new or changed.
//
//   node indexnow.mjs                      # changed today or yesterday
//   node indexnow.mjs --since 2026-12-01   # changed since a day
//   node indexnow.mjs --all                # every address
//   node indexnow.mjs --all --dry-run      # only print the list
//   node indexnow.mjs --between old.xml new.xml   # differences of two sitemaps
//
// build-blog.sh runs the last form after each rebuild that changed the blog
// sitemap, and scripts/deploy.sh runs the first after a release. The other
// forms read the live sitemaps. IndexNow passes a list sent to one engine on
// to the others that take part (Naver, Bing and more); Google does not take
// part and reads the sitemap instead.
// Protocol: https://searchadvisor.naver.com/guide/indexnow-request
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SITE = 'https://jungho.dev';
const ENDPOINT = 'https://searchadvisor.naver.com/indexnow';
const SITEMAPS = [`${SITE}/sitemap.xml`, `${SITE}/blog/sitemap-0.xml`];
// Public by design: the proxy serves it at /<key>.txt to prove that whoever
// sends the list also runs the site (ingress-reverse-proxy/public/root).
export const KEY = '231631ec7ef199a4178c5cd2fd5cbc90';
const REASONS = {
  400: 'the request is malformed',
  403: 'the key file does not match the key',
  422: 'an address is outside the host of the key',
  429: 'too many requests; wait and send again',
};

/** Addresses of a sitemap, each with its last change as YYYY-MM-DD. */
export function readSitemap(xml) {
  return [...xml.matchAll(/<url>(.*?)<\/url>/gs)].map(([, entry]) => ({
    url: entry.match(/<loc>([^<]+)<\/loc>/)[1].replaceAll('&amp;', '&'),
    lastmod: entry.match(/<lastmod>(\d{4}-\d{2}-\d{2})/)?.[1] ?? null,
  }));
}

/** Addresses changed on or after a day; every address when it is null. */
export function changedSince(pages, since) {
  return pages
    .filter((page) => since === null || (page.lastmod ?? '') >= since)
    .map((page) => page.url);
}

/** Addresses that are new in the second list or carry another date there. */
export function changedBetween(before, after) {
  const dates = new Map(before.map((page) => [page.url, page.lastmod]));
  return after
    .filter((page) => dates.get(page.url) !== page.lastmod)
    .map((page) => page.url);
}

/** Send the list. Resolves to 200 or 202 (key not checked yet). */
export async function submit(key, urlList, send = fetch) {
  const res = await send(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(SITE).host,
      key,
      keyLocation: `${SITE}/${key}.txt`,
      urlList,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (res.status !== 200 && res.status !== 202) {
    const reason = REASONS[res.status] ?? 'the search engine failed';
    throw new Error(`IndexNow answered ${res.status}: ${reason}`);
  }
  return res.status;
}

async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.text();
}

/** Addresses the arguments ask for. */
async function choose(args) {
  const between = args.indexOf('--between');
  if (between >= 0) {
    const [before, after] = args
      .slice(between + 1, between + 3)
      .map((file) => readSitemap(readFileSync(file, 'utf8')));
    return changedBetween(before, after);
  }
  const at = args.indexOf('--since');
  const yesterday = new Date(Date.now() - 86_400_000).toISOString();
  const since = args.includes('--all')
    ? null
    : at >= 0
      ? args[at + 1]
      : yesterday.slice(0, 10);
  if (since !== null && !/^\d{4}-\d{2}-\d{2}$/.test(since ?? '')) {
    throw new Error('--since needs a day such as 2026-12-01');
  }
  const pages = (await Promise.all(SITEMAPS.map(get))).flatMap(readSitemap);
  return changedSince(pages, since);
}

async function main(args) {
  const urls = await choose(args);
  if (urls.length > 0) console.log(urls.map((url) => `  ${url}`).join('\n'));
  if (urls.length === 0 || args.includes('--dry-run')) {
    console.log(`${urls.length} addresses, nothing sent`);
    return;
  }
  // The engine reads this file; a wrong one fails there without a reason here.
  if ((await get(`${SITE}/${KEY}.txt`)).trim() !== KEY) {
    throw new Error('the live key file differs; release the proxy first');
  }
  const status = await submit(KEY, urls);
  console.log(`sent ${urls.length} addresses, IndexNow answered ${status}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}

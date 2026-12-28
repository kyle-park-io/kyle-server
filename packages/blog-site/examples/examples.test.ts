/**
 * Builds the example blog (build.ts) with and without posts and fails when a
 * state the list or post pages can be in no longer shows up
 * (docs/decisions/0002). When a page gains a state, add it here and to
 * posts.ts. Run with `yarn workspace blog-site test:examples`; it is not in
 * `yarn test` because it builds the blog twice more.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildExamples, writePosts } from './build.ts';
import { WIDER_THAN_ROOM, examplePosts } from './posts.ts';

const WORK = resolve(
  import.meta.dirname,
  '..',
  '..',
  '..',
  '.work',
  'examples-test',
);
const full = buildExamples(join(WORK, 'full'));
const empty = buildExamples(join(WORK, 'empty'), { empty: true });

const page = (dist: string, path: string): string => {
  const file = join(dist, path);
  assert.ok(existsSync(file), `${path} was not built`);
  return readFileSync(file, 'utf8');
};
const rows = (html: string): number =>
  html.split('class="post-list__item"').length - 1;

test('the Korean list has covers, categories, a second page and no empty notice', () => {
  const html = page(full.dist, 'index.html');
  assert.match(html, /class="post-row__cover"/, 'no row has a cover');
  assert.match(html, /post-row--plain/, 'no row goes without a cover');
  assert.match(html, /href="\/blog\?category=/, 'no category to choose');
  assert.match(html, /href="\/blog\?page=2"/, 'no second page');
  assert.ok(rows(html) >= 12, `only ${rows(html)} rows`);
  assert.doesNotMatch(html, /post-list__empty/);
});

test('the English list shows a post without a cover or a category', () => {
  const html = page(full.dist, 'en.html');
  assert.doesNotMatch(html, /post-row__cover|post-row__category/);
  assert.ok(rows(html) >= 1);
});

test('a post page shows the cover, updated date, contents, code and table boxes', () => {
  const html = page(full.dist, 'example-featured-post.html');
  for (const [marker, what] of [
    ['post__cover', 'cover'],
    ['수정:', 'updated date'],
    ['class="toc"', 'table of contents'],
    ['code-scroll', 'code scroll box'],
    ['table-scroll', 'table scroll box'],
  ]) {
    assert.ok(html.includes(marker), `no ${what} (${marker})`);
  }
});

test('a post with fewer than three headings has no contents', () => {
  assert.doesNotMatch(
    page(full.dist, 'example-short-post.html'),
    /class="toc"/,
  );
});

test('a long title and many tags are on the list', () => {
  const long = full.posts.find((p) => p.data.tags.length >= 6);
  assert.ok(long, 'no post has six or more tags');
  assert.ok(
    long.data.title.length > 60,
    'its title should be longer than a phone line',
  );
  assert.ok(page(full.dist, 'index.html').includes(long.data.title));
});

test('drafts are not built', () => {
  assert.ok(
    full.posts.some((p) => p.data.draft),
    'no example draft',
  );
  assert.ok(!existsSync(join(full.dist, 'example-draft-post.html')));
});

test('archived posts carry their notice, with and without a new post', () => {
  const withNext = page(full.dist, 'archive/example-archived-post.html');
  assert.match(withNext, /post__archived/);
  assert.match(withNext, /href="\/blog\/example-featured-post"/);
  const notice = (html: string): string =>
    /<aside class="post__archived"[\s\S]*?<\/aside>/.exec(html)?.[0] ?? '';
  assert.match(
    notice(withNext),
    /<a href=/,
    'the notice should link the new post',
  );
  const alone = page(
    full.dist,
    'archive/example-archived-without-successor.html',
  );
  assert.ok(notice(alone) !== '', 'no archived notice');
  assert.doesNotMatch(
    notice(alone),
    /<a /,
    'a post with no successor should link none',
  );
  // The old address only forwards.
  assert.match(
    page(full.dist, 'example-archived-post.html'),
    /\/blog\/archive\/example-archived-post/,
  );
});

test('tag pages exist for both lists, and an English-only tag has no Korean page', () => {
  assert.ok(existsSync(join(full.dist, 'tags', 'example-blockchain.html')));
  assert.ok(
    existsSync(join(full.dist, 'en', 'tags', 'example-english-only.html')),
  );
  // express forwards /blog/tags/<tag> to the English page when this is absent.
  assert.ok(!existsSync(join(full.dist, 'tags', 'example-english-only.html')));
});

test('the read counts cover zero, one, wider than the label and ordinary', () => {
  const counts = Object.values(full.views);
  assert.ok(counts.includes(0), 'no post read 0 times');
  assert.ok(counts.includes(1), 'no post read once (the singular label)');
  assert.ok(
    counts.some((n) => n >= WIDER_THAN_ROOM),
    'no count wider than five digits',
  );
  assert.ok(
    counts.some((n) => n > 1 && n < 100_000),
    'no ordinary count',
  );
  const listed = new Set(
    (JSON.parse(page(full.dist, 'index.json')) as Array<{ slug: string }>).map(
      (p) => p.slug,
    ),
  );
  for (const slug of Object.keys(full.views)) {
    assert.ok(
      listed.has(slug),
      `${slug} has a count but the blog does not list it`,
    );
  }
  assert.deepEqual(
    JSON.parse(readFileSync(join(WORK, 'full', 'views.json'), 'utf8')),
    full.views,
  );
});

test('the example build asks giscus and AdSense for nothing', () => {
  for (const file of ['index.html', 'example-featured-post.html']) {
    const html = page(full.dist, file);
    assert.doesNotMatch(html, /giscus\.app|adsbygoogle/, file);
  }
  assert.match(page(full.dist, 'example-featured-post.html'), /comments__off/);
});

test('with no posts both lists say so', () => {
  for (const file of ['index.html', 'en.html']) {
    const html = page(empty.dist, file);
    assert.match(html, /post-list__empty/, `${file} has no empty notice`);
    assert.equal(rows(html), 0);
  }
  assert.deepEqual(empty.views, {});
});

test('the 404 page points at recent posts only when there are some', () => {
  assert.match(page(full.dist, '404.html'), /<ul class="nf__recent-list"/);
  assert.match(page(full.dist, '404.html'), /아래 최근 글에서/);
  const html = page(empty.dist, '404.html');
  assert.doesNotMatch(html, /<ul class="nf__recent-list"/);
  assert.doesNotMatch(html, /최근 글에서|recent posts below/);
});

test('posts are dated from the moment they are written', () => {
  const now = new Date('2030-01-15T12:00:00Z');
  const newest = examplePosts(now)
    .filter((p) => !p.data.draft)
    .map((p) => p.data.updated ?? p.data.date)
    .sort((a, b) => b.getTime() - a.getTime())[0];
  assert.equal(newest.toISOString().slice(0, 10), '2030-01-15');
});

test('examples never go into a folder that already has posts', () => {
  const posts = join(WORK, 'full', 'content', 'posts');
  assert.ok(readdirSync(posts).length > 0);
  assert.throws(() => writePosts(posts, []), /already has posts/);
  assert.throws(() => buildExamples('/tmp/example-blog'), /not inside/);
});

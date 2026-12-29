import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const SERVE_ROOT = existsSync(join('dist', 'blog'))
  ? join('dist', 'blog')
  : 'dist';
const html = () => readFileSync(join(SERVE_ROOT, 'index.html'), 'utf8');

test('lists both fixture posts, newest first', () => {
  const page = html();
  const first = page.indexOf('첫 번째 글');
  const second = page.indexOf('두 번째 글');
  assert.ok(first > -1 && second > -1, 'both titles must appear');
  assert.ok(first < second, '2024 post must precede the 2023 post');
});

test('each row links to the extension-less post URL', () => {
  assert.match(html(), /href="\/blog\/hello-world"/);
});

test('rows carry category, summary and date', () => {
  const page = html();
  assert.match(page, /스키마와 목차 렌더링을 확인하기 위한 픽스처 글입니다/);
  assert.match(page, /2024/);
  assert.match(
    page,
    /class="post-row__category" data-category="dev"[^>]*>개발</,
  );
});

// Until 2026-12-29 only the newest post could show its cover, so a list whose
// newest post had none showed no picture at all.
test('every post with a cover shows it, whatever its place in the list', () => {
  const rowOf = (slug: string) =>
    html()
      .split('<li class="post-list__item"')
      .find((r) => r.includes(`href="/blog/${slug}"`)) ?? '';
  assert.match(rowOf('second-post'), /class="post-row__cover"[\s\S]*?<img/);
  assert.doesNotMatch(rowOf('hello-world'), /post-row__cover/);
});

test('search is on the page and works as a plain form', () => {
  assert.match(html(), /<form[^>]*role="search"[^>]*action="\/blog"/);
  assert.match(enHtml(), /<form[^>]*role="search"[^>]*action="\/blog\/en"/);
  assert.match(html(), /<input[^>]*type="search"[^>]*name="q"/);
  assert.match(html(), /aria-label="글 검색"/);
});

test('categories replace the row of every tag', () => {
  const page = html();
  assert.ok(!page.includes('tag-bar'), 'the tag bar is back');
  assert.match(page, /href="\/blog\?category=dev"[^>]*>\s*개발/);
  assert.match(page, /aria-current="true"[^>]*>\s*전체/);
});

// Until 2026-12-29 each category was a bordered box holding two pieces of
// text, the name and a count.
test('a category is one word, not a box with a count in it', () => {
  for (const page of [html(), enHtml()]) {
    const row = page.match(/class="list-filter"[\s\S]*?<\/(?:nav|div)>/)?.[0];
    assert.ok(row, 'no category row');
    assert.doesNotMatch(row, /<span/);
    assert.doesNotMatch(row, /\d+(편| posts?)/);
  }
  const css = readFileSync(join('src', 'styles', 'list.css'), 'utf8');
  const rule = css.match(/\n\.list-filter a \{[^}]*\}/)?.[0] ?? '';
  assert.ok(rule, 'no rule for a category');
  assert.doesNotMatch(rule, /border|background/);
});

test('the RSS link is exposed on the list page', () => {
  assert.match(html(), /href="\/blog\/rss\.xml"/);
});

test('page numbers show even when one page holds every post', () => {
  const page = html();
  assert.match(page, /<nav class="pagination"[^>]*aria-label="페이지"/);
  assert.match(page, /aria-current="page"[^>]*>1</);
  assert.match(page, /data-list-range[^>]*>\s*전체 \d+편\s*<\/p>/);
});

test('without scripts every post is still on the page', () => {
  // Rows past the first page are hidden for the script to page through.
  assert.match(html(), /<noscript>[\s\S]*?post-list__item\[hidden\]/);
});

const enHtml = () => readFileSync(join(SERVE_ROOT, 'en.html'), 'utf8');

test('the korean list holds only korean posts', () => {
  const page = html();
  assert.match(page, /첫 번째 글/);
  assert.ok(!page.includes('English Fixture'));
  assert.match(page, /<html lang="ko"/);
});

test('the english list holds only english posts', () => {
  const page = enHtml();
  assert.match(page, /English Fixture/);
  assert.ok(!page.includes('첫 번째 글'));
  assert.match(page, /<html lang="en"/);
  assert.match(page, /<title>Blog \(English\) \| jungho\.dev<\/title>/);
  assert.match(
    page,
    /<link rel="canonical" href="https:\/\/jungho\.dev\/blog\/en"/,
  );
  assert.match(page, /href="\/blog\/english-post"/);
  assert.match(page, /January 2, 2025/);
});

test('the korean list carries its own description', () => {
  assert.match(
    html(),
    /<meta name="description" content="AI, 블록체인, 퀀트, 개발을 다룬 기술 글입니다\.">/,
  );
});

test('both lists carry the toggle, pointing at the other language', () => {
  const ko = html();
  const en = enHtml();
  assert.match(ko, /class="lang-toggle"/);
  assert.match(en, /class="lang-toggle"/);
  // "true", not "page": the toggle marks the current language, and on a tag
  // page the current page is the tag page, not the list.
  assert.match(ko, /aria-current="true"[^>]*>한국어</);
  assert.match(ko, /href="\/blog\?lang=en"[^>]*>English</);
  assert.match(en, /aria-current="true"[^>]*>English</);
  assert.match(en, /href="\/blog\?lang=ko"[^>]*>한국어</);
});

test('both lists carry hreflang alternates', () => {
  for (const page of [html(), enHtml()]) {
    assert.match(
      page,
      /<link rel="alternate" hreflang="ko" href="https:\/\/jungho\.dev\/blog">/,
    );
    assert.match(
      page,
      /<link rel="alternate" hreflang="en" href="https:\/\/jungho\.dev\/blog\/en">/,
    );
    assert.match(
      page,
      /<link rel="alternate" hreflang="x-default" href="https:\/\/jungho\.dev\/blog">/,
    );
  }
});

test('each list links the feed of its own language', () => {
  assert.match(
    html(),
    /type="application\/rss\+xml"[^>]*href="\/blog\/rss\.xml"/,
  );
  assert.match(
    enHtml(),
    /type="application\/rss\+xml"[^>]*href="\/blog\/en\/rss\.xml"/,
  );
  assert.match(
    enHtml(),
    /class="list-header__rss" href="\/blog\/en\/rss\.xml"/,
  );
});

test('rows carry no EN badge', () => {
  assert.ok(!enHtml().includes('post-row__lang'));
  assert.ok(!html().includes('post-row__lang'));
});

test('a tag page links back to the list of its language', () => {
  const read = (file: string) => readFileSync(join(SERVE_ROOT, file), 'utf8');
  assert.match(
    read('tags/astro.html'),
    /class="list-header__back" href="\/blog\?lang=ko"/,
  );
  assert.match(
    read('en/tags/astro.html'),
    /class="list-header__back" href="\/blog\/en"/,
  );
  assert.ok(!read('tags/astro.html').includes('tag-bar'));
});

test('a tag page searches and pages its own posts, not the whole list', () => {
  const page = readFileSync(join(SERVE_ROOT, 'tags', 'astro.html'), 'utf8');
  assert.match(
    page,
    /<form[^>]*role="search"[^>]*action="\/blog\/tags\/astro"/,
  );
  assert.match(page, /class="pagination"/);
  assert.match(page, /href="\/blog\/tags\/astro\?category=/);
});

test('list rows carry a pending view count that does not record', () => {
  assert.match(
    html(),
    /data-views="second-post" data-views-lang="ko" data-views-pending>/,
  );
  assert.match(
    enHtml(),
    /data-views="english-post" data-views-lang="en" data-views-pending>/,
  );
  const recording = /<span class="views"[^>]*data-views-record/;
  assert.ok(!recording.test(html()));
  assert.ok(!recording.test(enHtml()));
});

test('a tag page carries the same counts', () => {
  assert.match(
    readFileSync(join(SERVE_ROOT, 'tags', 'astro.html'), 'utf8'),
    /data-views="[a-z0-9-]+" data-views-lang="ko" data-views-pending>/,
  );
});

test('the view script ships with the page', () => {
  // Astro inlines a script this small; if it grows past the inline limit it
  // moves to _astro/, and either place counts.
  const dir = join(SERVE_ROOT, '_astro');
  const scripts = readdirSync(dir).filter((f) => f.endsWith('.js'));
  assert.ok(
    html().includes('/api-views') ||
      scripts.some((f) =>
        readFileSync(join(dir, f), 'utf8').includes('/api-views'),
      ),
    'neither the page nor a bundled script mentions /api-views',
  );
});

test('the inlined view script carries no copy table', () => {
  // It once imported i18n.ts, which put every Korean label into the HTML of
  // English pages.
  assert.ok(!/목차|글 목록|읽기 진행률/.test(enHtml()));
});

// Google and Naver both report pages that share a title. The Korean and the
// English page of one tag did until 2026-12-29.
test('the two language pages of one tag have different titles', () => {
  const title = (file: string) =>
    readFileSync(join(SERVE_ROOT, file), 'utf8').match(/<title>([^<]*)/)?.[1];
  const ko = title('tags/astro.html');
  const en = title('en/tags/astro.html');
  assert.ok(ko && en);
  assert.notEqual(ko, en);
});

test('a found tag stands next to the date, before the view count', () => {
  // The count keeps room for five digits before it loads, so a tag after it
  // stood 60px away from the date.
  const row = html()
    .split('<li class="post-list__item"')
    .find((r) => r.includes('data-views="second-post"'));
  assert.ok(row);
  assert.ok(row.indexOf('post-row__tags') < row.indexOf('data-views='));
});

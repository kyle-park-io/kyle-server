import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readingMinutes } from '../src/lib/reading-time.ts';

test('500 characters is one minute', () => {
  assert.equal(readingMinutes('가'.repeat(500)), 1);
});

test('rounds up to the next minute', () => {
  assert.equal(readingMinutes('가'.repeat(501)), 2);
});

test('never returns zero for a short post', () => {
  assert.equal(readingMinutes('짧다'), 1);
});

test('fenced code blocks do not count', () => {
  const md = '가'.repeat(100) + '\n\n```js\n' + 'x'.repeat(5000) + '\n```\n';
  assert.equal(readingMinutes(md), 1);
});

test('whitespace does not count', () => {
  assert.equal(readingMinutes('가 '.repeat(500)), 1);
});

test('english counts words at 238 per minute', () => {
  assert.equal(readingMinutes('word '.repeat(238), 'en'), 1);
  assert.equal(readingMinutes('word '.repeat(239), 'en'), 2);
});

test('english code fences do not count', () => {
  const md = '```\n' + 'x '.repeat(5000) + '\n```\nhi';
  assert.equal(readingMinutes(md, 'en'), 1);
});

test('korean stays the default', () => {
  assert.equal(readingMinutes('가'.repeat(501), 'ko'), 2);
});

test('link addresses, image syntax and html tags do not count', () => {
  const url = 'https://example.com/' + 'a'.repeat(2000);
  const md = `${'가'.repeat(400)} [${'나'.repeat(100)}](${url}) ![${'다'.repeat(900)}](${url}) <strong></strong>`;
  assert.equal(readingMinutes(md), 1);
  assert.equal(readingMinutes('가'.repeat(499) + `[나다](${url})`), 2);
});

test('bare urls do not count', () => {
  assert.equal(
    readingMinutes(
      '가'.repeat(500) + ' https://example.com/' + 'a'.repeat(600),
    ),
    1,
  );
});

test('markup a reader never sees is not counted', () => {
  // 500 characters without the hashes, pipes, dashes, stars, backticks and
  // backslash. Any of them counted would make it two minutes.
  const h = '가'.repeat(100);
  const md = [
    `## ${h}`,
    `| ${h} | **${h}** |`,
    '| --- | ---: |',
    `| \`${h}\` | *${'가'.repeat(97)}* |`,
    '',
    '- 1\\~2',
  ].join('\n');
  assert.equal(readingMinutes(md), 1);
});

test('hyphens and symbols inside the text are counted', () => {
  assert.equal(readingMinutes(`${'가'.repeat(499)}-a`), 2);
});

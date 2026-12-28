import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PAGE_SIZE,
  listSearch,
  matches,
  matchedTags,
  pageCount,
  pageItems,
  pageSlice,
  rangeText,
  readState,
} from '../src/lib/list-view.ts';
import { CATEGORIES, categoryCounts } from '../src/lib/categories.ts';

const KNOWN = ['ai', 'blockchain'];

test('the address carries the search, the category and the page', () => {
  assert.deepEqual(readState('?category=ai&q=rfq&page=2', KNOWN), {
    category: 'ai',
    q: 'rfq',
    page: 2,
  });
  assert.equal(
    listSearch({ category: 'ai', q: 'a b', page: 2 }),
    '?category=ai&q=a+b&page=2',
  );
  assert.equal(listSearch({ category: '', q: '', page: 1 }), '');
});

test('a bad address falls back to the whole list', () => {
  const whole = { category: '', q: '', page: 1 };
  for (const search of [
    '',
    '?category=nope',
    '?page=0',
    '?page=-3',
    '?page=1.5',
    '?page=x',
    '?q=%20%20',
  ]) {
    assert.deepEqual(readState(search, KNOWN), whole, search);
  }
});

test('search ignores case, needs every word, and reads Korean without spaces', () => {
  const post =
    '번역 품질 평가, LLM에 맡길 수 있는 일과 없는 일 machine-translation';
  assert.ok(matches(post, 'llm'));
  assert.ok(matches(post, '평가 번역'));
  assert.ok(matches(post, '번역품질'));
  assert.ok(matches(post, ''));
  assert.ok(!matches(post, '번역 RFQ'));
});

test('a syllable still being typed does not empty the list', () => {
  // An input event fires for every keystroke of a Hangul syllable, so typing
  // 「번역」 passes through 「번ㅇ」.
  assert.ok(matches('번역 품질 평가', '번ㅇ'));
  assert.ok(matches('번역 품질 평가', 'ㅂ'));
});

test('a result found by its tag says which tag', () => {
  const tags = ['machine-translation', 'mantle'];
  assert.deepEqual(matchedTags(tags, 'Mantle'), ['mantle']);
  assert.deepEqual(matchedTags(tags, '#mantle'), ['mantle']);
  assert.deepEqual(matchedTags(tags, ''), []);
  assert.ok(matches('글 mantle', '#mantle'));
});

test('pages hold ten posts and there is always a first page', () => {
  assert.equal(PAGE_SIZE, 10);
  assert.equal(pageCount(0), 1);
  assert.equal(pageCount(10), 1);
  assert.equal(pageCount(11), 2);
  const items = Array.from({ length: 23 }, (_, i) => i + 1);
  assert.deepEqual(pageSlice(items, 3), [21, 22, 23]);
  assert.deepEqual(pageSlice(items, 99), [21, 22, 23], 'past the end is last');
});

test('page numbers keep the ends and close gaps of one', () => {
  assert.deepEqual(pageItems(1, 1), [1]);
  assert.deepEqual(pageItems(2, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageItems(1, 12), [1, 2, 'gap', 12]);
  assert.deepEqual(pageItems(6, 12), [1, 'gap', 5, 6, 7, 'gap', 12]);
  assert.deepEqual(pageItems(4, 12), [1, 2, 3, 4, 5, 'gap', 12]);
  // The guide's limit for a narrow screen is seven, gaps included.
  for (let p = 1; p <= 40; p += 1) assert.ok(pageItems(p, 40).length <= 7);
});

test('the range line says how many posts and which are shown', () => {
  const all = {
    one: '찾은 글 {total}편',
    many: '전체 {total}편 중 {from}~{to}',
  };
  assert.equal(rangeText(all, 5, 1), '찾은 글 5편');
  assert.equal(rangeText(all, 23, 3), '전체 23편 중 21~23');
});

test('categories are few, and one with no post is not offered', () => {
  assert.ok(CATEGORIES.length <= 6);
  const post = (category?: (typeof CATEGORIES)[number]) => ({
    data: { category },
  });
  assert.deepEqual(
    categoryCounts([
      post('blockchain'),
      post('ai'),
      post('blockchain'),
      post(),
    ]),
    [
      { category: 'ai', count: 1 },
      { category: 'blockchain', count: 2 },
    ],
  );
});

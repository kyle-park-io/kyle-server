import { test } from 'node:test';
import assert from 'node:assert/strict';
import { otherKeyboard, readQuery } from '../src/lib/hangul-search.ts';

const JUDGE = {
  name: '번역 품질 평가, LLM에 맡길 수 있는 일과 없는 일 AI',
  text: '판정을 세 번 실행해 큰 차이를 가렸습니다. machine-translation',
};
const SETUP = {
  name: '프로젝트 초기 개발 환경 설정 권장 사례 v2 개발',
  text: '코드 스타일과 커밋 규칙을 지키게 만드는 방법',
};
const ROWS = [JUDGE, SETUP];
const found = (q: string, rows = ROWS) => {
  const { finds } = readQuery(q, rows);
  return rows.filter(finds);
};

test('initial consonants find the words of a title', () => {
  for (const q of ['ㅂㅇ', 'ㅂㅇ ㅍㅈ', 'ㅂㅇㅍㅈ', 'ㅍㅈ ㅂㅇ', 'ㅂㅇ 품질'])
    assert.deepEqual(found(q), [JUDGE], q);
  assert.deepEqual(found('ㅊㄱ ㄱㅂ'), [SETUP]);
  assert.deepEqual(found('ㅍㄱllm'), [JUDGE], 'over a comma');
  assert.deepEqual(found('ㅋㅌㅍ'), []);
});

test('initials start at a word of the title, so chance runs are left out', () => {
  assert.deepEqual(found('ㅇㅍ'), [], 'the middle of 번역 품질');
  assert.deepEqual(found('ㅋㄷ'), [], '코드 is in the summary only');
  assert.deepEqual(found('코드'), [SETUP]);
});

test('two consonants the keyboard joined are read as two initials', () => {
  // ㄱ then ㅅ on a two-set keyboard shows ㄳ until the next key.
  const row = { name: '검색 순위 읽기', text: '' };
  assert.equal(found('ㄳ', [row]).length, 1);
  assert.equal(found('ㄳㅅㅇ', [{ name: '검색 상위', text: '' }]).length, 1);
});

test('every state on the way to a word keeps its post', () => {
  const typed: Record<string, string[]> = {
    번역: ['ㅂ', '버', '번', '번ㅇ', '번여', '번역'],
    권장: ['ㄱ', '구', '궈', '권', '권ㅈ', '권자', '권장'],
    맡길: ['ㅁ', '마', '맡', '맡ㄱ', '맡기', '맡길'],
    // The final consonant moves over to the next syllable.
    사례: ['ㅅ', '사', '살', '사례'],
  };
  const rows: Record<string, (typeof ROWS)[number]> = {
    번역: JUDGE,
    권장: SETUP,
    맡길: JUDGE,
    사례: SETUP,
  };
  for (const [word, states] of Object.entries(typed))
    for (const q of states)
      assert.ok(found(q).includes(rows[word]), `${word}: ${q}`);
});

test('only the last syllable is open', () => {
  assert.deepEqual(found('버역'), []);
  assert.deepEqual(found('번역 평과'), []);
});

test('spaces, case and order do not matter, but every word does', () => {
  assert.deepEqual(found('평가 번역'), [JUDGE]);
  assert.deepEqual(found('번역품질'), [JUDGE]);
  assert.deepEqual(found('llm'), [JUDGE]);
  assert.deepEqual(found('#machine-translation'), [JUDGE]);
  assert.deepEqual(found('번역 RFQ'), []);
  assert.deepEqual(found(''), ROWS);
  assert.deepEqual(found('  '), ROWS);
});

test('a result found by its tag says which tag', () => {
  const tags = ['machine-translation', 'mantle'];
  const shown = (q: string) => tags.filter(readQuery(q, ROWS).touches);
  assert.deepEqual(shown('Mantle'), ['mantle']);
  assert.deepEqual(shown('#mantle'), ['mantle']);
  assert.deepEqual(shown(''), []);
  assert.deepEqual(shown('ㅂㅇ'), []);
});

test('text a Mac splits into jamo is the same text', () => {
  assert.deepEqual(found('번역'.normalize('NFD')), [JUDGE]);
});

test('characters with a meaning in a pattern are plain text', () => {
  assert.deepEqual(found('.*'), []);
  assert.deepEqual(found('('), []);
  assert.deepEqual(found('c++', [{ name: 'C++ 입문', text: '' }]).length, 1);
});

test('keys typed on the other keyboard are read again', () => {
  assert.equal(otherKeyboard('qjsdur'), '번역');
  assert.equal(otherKeyboard('vnawlf vudrk'), '품질 평가');
  assert.equal(otherKeyboard('rnjswkd'), '권장');
  assert.equal(otherKeyboard('dlfrdj'), '읽어');
  assert.equal(otherKeyboard('ㅣㅣㅡ'), 'llm');
  assert.equal(otherKeyboard('초무ㅜ디'), 'channel');
});

test('the other keyboard is tried only when the words as typed find nothing', () => {
  const korean = readQuery('qjsdur', ROWS);
  assert.equal(korean.as, '번역');
  assert.deepEqual(ROWS.filter(korean.finds), [JUDGE]);

  const english = readQuery('ㅣㅣㅡ', ROWS);
  assert.equal(english.as, 'llm');
  assert.deepEqual(ROWS.filter(english.finds), [JUDGE]);

  assert.equal(readQuery('llm', ROWS).as, '', 'found as typed');
  assert.equal(readQuery('ㅂㅇ', ROWS).as, '');
  assert.equal(readQuery('kubernetes', ROWS).as, '', 'found by neither');
  assert.equal(readQuery('', ROWS).as, '');
});

test('a long query over a long text answers at once', () => {
  const row = { name: `${'ㅂ '.repeat(3000)}끝`, text: '가 '.repeat(20000) };
  const at = performance.now();
  found('ㅂㅂㅂㅂㅂㅂㅂㅂㅂㅂㅂㅂㅍ', [row]);
  found('가가가가가가가가가가나', [row]);
  assert.ok(performance.now() - at < 500);
});

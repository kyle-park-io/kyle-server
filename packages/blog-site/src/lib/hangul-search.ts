/**
 * How the post list reads a search typed on a Korean keyboard: initial
 * consonants (ㅂㅇ ㅍㅈ for 번역 품질), a syllable still being typed, and keys
 * pressed while the keyboard was set to the other language (qjsdur).
 *
 * All of it follows from the order of the Hangul block: a syllable is
 * U+AC00 + lead * 588 + vowel * 28 + tail (Unicode core spec, 3.12), so the
 * syllables that share a lead, or a lead and a vowel, are one range.
 */

const BASE = 0xac00;
const LEADS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const VOWELS = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
/** Index 0 is no tail. */
const TAILS = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';

/** Letters that take two keys on a two-set keyboard. */
const PAIRS: Record<string, string> = {
  ㅘ: 'ㅗㅏ',
  ㅙ: 'ㅗㅐ',
  ㅚ: 'ㅗㅣ',
  ㅝ: 'ㅜㅓ',
  ㅞ: 'ㅜㅔ',
  ㅟ: 'ㅜㅣ',
  ㅢ: 'ㅡㅣ',
  ㄳ: 'ㄱㅅ',
  ㄵ: 'ㄴㅈ',
  ㄶ: 'ㄴㅎ',
  ㄺ: 'ㄹㄱ',
  ㄻ: 'ㄹㅁ',
  ㄼ: 'ㄹㅂ',
  ㄽ: 'ㄹㅅ',
  ㄾ: 'ㄹㅌ',
  ㄿ: 'ㄹㅍ',
  ㅀ: 'ㄹㅎ',
  ㅄ: 'ㅂㅅ',
};
const JOINED = new Map(Object.entries(PAIRS).map(([one, two]) => [two, one]));

const KEYS = 'qwertyuiopasdfghjklzxcvbnmQWERTOP';
const JAMO =
  'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡㅃㅉㄸㄲㅆㅒㅖ';

const syllable = (lead: number, vowel: number, tail: number): string =>
  String.fromCharCode(BASE + lead * 588 + vowel * 28 + tail);

/** [lead, vowel, tail] of a finished syllable, or null. */
function parts(char: string): [number, number, number] | null {
  const at = char.charCodeAt(0) - BASE;
  if (at < 0 || at > 11171) return null;
  return [Math.floor(at / 588), Math.floor((at % 588) / 28), at % 28];
}

/** NFKC would turn a typed ㅂ (U+3142) into another ㅂ (U+1107), so not those. */
const fold = (text: string): string =>
  text
    .replace(/[^\u3131-\u318e]+/g, (run) => run.normalize('NFKC'))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const plain = (char: string): string =>
  char.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&');

const OTHER = '[^\\p{L}\\p{N}]';

/** Every syllable that starts with this consonant, and the consonant itself. */
function initial(jamo: string): string | null {
  const lead = LEADS.indexOf(jamo);
  if (lead < 0) return null;
  return `[${syllable(lead, 0, 0)}-${syllable(lead, 20, 27)}${jamo}]`;
}

/**
 * The last syllable while it is still being typed: 버 is on the way to 번,
 * 구 to 권, 일 to 읽, and the ㄹ of 살 to the next syllable of 사례. Without
 * this the list would empty and fill again in the middle of a word.
 */
function open(char: string): string {
  const [lead, vowel, tail] = parts(char)!;
  if (tail === 0) {
    const vowels = [...VOWELS].flatMap((v, i) =>
      i === vowel || PAIRS[v]?.[0] === VOWELS[vowel] ? [i] : [],
    );
    return `[${vowels
      .map((v) => `${syllable(lead, v, 0)}-${syllable(lead, v, 27)}`)
      .join('')}]`;
  }
  const last = TAILS[tail];
  const grown = [...TAILS].flatMap((t, i) =>
    i === tail || PAIRS[t]?.[0] === last ? [syllable(lead, vowel, i)] : [],
  );
  const [stays, moves] = PAIRS[last] ?? [' ', last];
  const next = initial(moves);
  const here = `[${grown.join('')}]`;
  return next
    ? `(?:${here}|${syllable(lead, vowel, TAILS.indexOf(stays))} ?${next})`
    : here;
}

interface Word {
  pattern: RegExp;
  /** Two initials or more: looked for in names only. */
  initials: boolean;
}

/**
 * A run of initials says little (ㅅㅈ is 설정, 수정, 실제 …), so it has to
 * start at a word of the title. Searching the titles of the eight Korean posts
 * for the initials of their own words found no other post that way; with the
 * summaries it found 25 in 30 searches (2026-12-29).
 */
function readWord(word: string): Word {
  const chars = [...word].flatMap((char) =>
    char in PAIRS && !VOWELS.includes(char) ? [...PAIRS[char]] : [char],
  );
  const initials =
    chars.length > 1 && chars.slice(0, 2).every((c) => LEADS.includes(c));
  const body = chars
    .map((char, i) => {
      const jamo = initial(char);
      const last = i === chars.length - 1;
      if (last) return jamo ?? (parts(char) ? open(char) : plain(char));
      return jamo ? `${jamo}${OTHER}*` : `${plain(char)} ?`;
    })
    .join('');
  return {
    initials,
    pattern: new RegExp(initials ? `(?:^|${OTHER})${body}` : body, 'u'),
  };
}

const readWords = (q: string): Word[] =>
  fold(q)
    .split(' ')
    .map((word) => word.replace(/^#/, ''))
    .filter(Boolean)
    .map(readWord);

/** Letters typed one key at a time, joined the way a two-set keyboard does. */
function compose(letters: string[]): string {
  let done = '';
  let [lead, vowel, tail] = ['', '', ''];
  const flush = () => {
    done += vowel
      ? syllable(
          LEADS.indexOf(lead),
          VOWELS.indexOf(vowel),
          tail ? TAILS.indexOf(tail) : 0,
        )
      : lead;
    [lead, vowel, tail] = ['', '', ''];
  };
  for (const letter of letters) {
    if (VOWELS.includes(letter)) {
      const wider = JOINED.get(vowel + letter);
      if (tail) {
        // The tail, or its second half, was the lead of this syllable.
        const [stays, moves] = PAIRS[tail] ?? ['', tail];
        tail = stays;
        flush();
        [lead, vowel] = [moves, letter];
      } else if (vowel && wider) vowel = wider;
      else if (lead && !vowel) vowel = letter;
      else {
        flush();
        done += letter;
      }
    } else if (LEADS.includes(letter)) {
      const wider = JOINED.get(tail + letter);
      if (vowel && !tail && TAILS.includes(letter)) tail = letter;
      else if (tail && wider) tail = wider;
      else {
        flush();
        lead = letter;
      }
    } else {
      flush();
      done += letter;
    }
  }
  flush();
  return done;
}

/**
 * The same keys on the other keyboard: qjsdur is 번역, ㅣㅣㅡ is llm. '' when
 * that is not a word somebody would type: English read as Korean mostly leaves
 * loose letters (chain is 촘ㅑㅜ), and a query with both was typed on purpose.
 */
export function otherKeyboard(q: string): string {
  const text = q.normalize('NFC').trim();
  const korean = /[\u3131-\u318e가-힣]/.test(text);
  if (korean === /[a-z]/i.test(text)) return '';
  if (korean)
    return [...text]
      .flatMap((char) => {
        const at = parts(char);
        if (!at) return [char];
        return [LEADS[at[0]], VOWELS[at[1]], TAILS[at[2]].trim()];
      })
      .flatMap((jamo) => [...(PAIRS[jamo] ?? jamo)])
      .map((jamo) => KEYS[JAMO.indexOf(jamo)] ?? jamo)
      .join('')
      .toLowerCase();
  const typed = compose(
    [...text].map((key) => {
      const at = KEYS.indexOf(key);
      return JAMO[at < 0 ? KEYS.indexOf(key.toLowerCase()) : at] ?? key;
    }),
  );
  const word = /^[^\u3131-\u318e]*[가-힣][ㄱ-ㅎ]?$/;
  return typed.split(/\s+/).every((part) => word.test(part)) ? typed : '';
}

export interface Row {
  /** The title and what stands beside it; initials are looked for here. */
  name: string;
  /** Everything else that can be found by a word. */
  text: string;
}

export interface Reading {
  /** What was searched instead of the query, '' when it was the query. */
  as: string;
  finds: (row: Row) => boolean;
  /** Whether any word of the query is in this one text, such as a tag. */
  touches: (text: string) => boolean;
}

/** Every word of the query is somewhere in the row, in any order. */
export function readQuery(q: string, rows: readonly Row[]): Reading {
  const read = (query: string, as: string): Reading => {
    const words = readWords(query);
    return {
      as,
      finds: ({ name, text }) => {
        const title = fold(name);
        const all = `${title} ${fold(text)}`;
        return words.every(({ pattern, initials }) =>
          pattern.test(initials ? title : all),
        );
      },
      touches: (text) =>
        words.some(
          ({ pattern, initials }) => !initials && pattern.test(fold(text)),
        ),
    };
  };
  const typed = read(q, '');
  if (rows.some(typed.finds)) return typed;
  const other = otherKeyboard(q);
  if (!other) return typed;
  const swapped = read(other, other);
  return rows.some(swapped.finds) ? swapped : typed;
}

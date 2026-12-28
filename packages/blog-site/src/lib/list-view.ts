/**
 * What the post list shows for a search, a category and a page number, and
 * how that is written in the address. Shared by the page's markup and its
 * script, so it imports nothing (i18n.ts would put every label of both
 * languages into the page).
 *
 * The whole list is in the HTML at one address: the canonical URL is the bare
 * list, every post's link is there for a crawler, and `?page=2` is a view of
 * it rather than a page with content of its own.
 */

/** The median of 13 Korean blogs with numbered pages (2026-12-29). */
export const PAGE_SIZE = 10;

export interface ListState {
  /** '' is every category. */
  category: string;
  q: string;
  /** 1-based. */
  page: number;
}

export function readState(search: string, known: readonly string[]): ListState {
  const params = new URLSearchParams(search);
  const category = params.get('category') ?? '';
  const page = params.get('page') ?? '';
  return {
    category: known.includes(category) ? category : '',
    q: (params.get('q') ?? '').trim(),
    page: /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  };
}

/** The query string for a state, '' for the whole list. */
export function listSearch({ category, q, page }: ListState): string {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (q.trim()) params.set('q', q.trim());
  if (page > 1) params.set('page', String(page));
  const text = params.toString();
  return text && `?${text}`;
}

const fold = (text: string): string =>
  text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * The words of a query. A trailing lone jamo is a syllable still being typed
 * (「번ㅇ」 on the way to 「번역」), so it is left out until it is finished.
 * NFKC turns the keyboard's compatibility jamo (U+3131) into U+1100 ones.
 */
const words = (q: string): string[] =>
  fold(q)
    .replace(/[\u1100-\u11ff\u3131-\u318e]+$/, '')
    .split(' ')
    .map((word) => word.replace(/^#/, ''))
    .filter(Boolean);

/** Every word is somewhere in the text; spacing inside the text is ignored. */
export function matches(text: string, q: string): boolean {
  const hay = fold(text);
  const tight = hay.replace(/ /g, '');
  return words(q).every((word) => hay.includes(word) || tight.includes(word));
}

export function matchedTags(tags: string[], q: string): string[] {
  const wanted = words(q);
  return tags.filter((tag) => wanted.some((word) => tag.includes(word)));
}

export function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}

export function pageSlice<T>(items: T[], page: number): T[] {
  const at = Math.min(page, pageCount(items.length));
  return items.slice((at - 1) * PAGE_SIZE, at * PAGE_SIZE);
}

/** Numbers to show: the ends, the current page and its neighbours. */
export function pageItems(page: number, pages: number): Array<number | 'gap'> {
  const near = [1, page - 1, page, page + 1, pages];
  const shown = [...new Set(near)]
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);
  const items: Array<number | 'gap'> = [];
  let last = 0;
  for (const n of shown) {
    // A gap that hides one number takes as much room as the number.
    if (n - last === 2) items.push(n - 1);
    else if (n - last > 2) items.push('gap');
    items.push(n);
    last = n;
  }
  return items;
}

export interface RangeCopy {
  /** Everything is on one page: `{total}`. */
  one: string;
  /** `{total}`, `{from}`, `{to}`. */
  many: string;
}

export function rangeText(
  copy: RangeCopy,
  total: number,
  page: number,
): string {
  const at = Math.min(page, pageCount(total));
  const from = (at - 1) * PAGE_SIZE + 1;
  const values: Record<string, number> = {
    total,
    from,
    to: Math.min(total, from + PAGE_SIZE - 1),
  };
  const template = pageCount(total) === 1 ? copy.one : copy.many;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key]),
  );
}

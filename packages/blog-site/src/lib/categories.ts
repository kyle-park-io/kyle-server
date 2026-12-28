import type { Lang } from './i18n.ts';

/**
 * The few subjects the blog is about, one per post (`category` in
 * frontmatter). The list page filters by these. Tags stay on the post and in
 * search: on 2026-12-29 the Korean list showed 24 tags for five posts, 22 of
 * them used once, so the row of tags was longer than the list it filtered.
 *
 * The same four keys are checked in the blog repo's validate-frontmatter.ts.
 */
export const CATEGORIES = ['ai', 'blockchain', 'quant', 'dev'] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABEL: Record<Lang, Record<Category, string>> = {
  ko: { ai: 'AI', blockchain: '블록체인', quant: '퀀트', dev: '개발' },
  en: {
    ai: 'AI',
    blockchain: 'Blockchain',
    quant: 'Quant',
    dev: 'Development',
  },
};

/** Posts per category in the fixed order, without the empty ones. */
export function categoryCounts(
  posts: Array<{ data: { category?: Category } }>,
): Array<{ category: Category; count: number }> {
  return CATEGORIES.map((category) => ({
    category,
    count: posts.filter((p) => p.data.category === category).length,
  })).filter(({ count }) => count > 0);
}

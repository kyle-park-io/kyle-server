import type { Lang } from './i18n.ts';

const CHARS_PER_MINUTE = 500;

/**
 * Brysbaert (2019), "How many words do we read per minute? A review and
 * meta-analysis of reading rate", Journal of Memory and Language 109, 104047,
 * https://doi.org/10.1016/j.jml.2019.104047. Abstract: "the average silent
 * reading rate for adults in English is 238 words per minute (wpm) for
 * non-fiction and 260 wpm for fiction." These posts are non-fiction.
 */
const EN_WORDS_PER_MINUTE = 238;

/**
 * The text a reader sees: no code fences, image syntax, link addresses, bare
 * URLs, HTML tags or Markdown marks. A post with many sources otherwise reads as minutes
 * longer than it is.
 */
function visibleText(markdown: string): string {
  return (
    markdown
      .replace(/```[\s\S]*?```/g, '')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/<\/?[a-z][^>]*>/gi, '')
      // Table rules, then the marks that open a line, then inline marks.
      .replace(/^\s*\|?[\s:|-]*-{3,}[\s:|-]*$/gm, '')
      .replace(/^\s*(?:#{1,6}|[-*+]|>)\s+/gm, '')
      .replace(/[|*`\\]/g, '')
  );
}

/**
 * Approximate reading time in minutes of the text a reader sees.
 *
 * Korean counts non-whitespace characters, at the 500 a minute Medium uses for
 * Chinese, Japanese and Korean (help.medium.com, article 214991667). English
 * counts whitespace-separated words, since 500 characters a minute would
 * roughly double an English post's estimate.
 */
export function readingMinutes(markdown: string, lang: Lang = 'ko'): number {
  const prose = visibleText(markdown);
  if (lang === 'en') {
    const words = prose.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / EN_WORDS_PER_MINUTE));
  }
  const chars = prose.replace(/\s+/g, '').length;
  return Math.max(1, Math.ceil(chars / CHARS_PER_MINUTE));
}

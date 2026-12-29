/**
 * Every piece of blog chrome that differs by language, and every path that
 * depends on it. A post is written in one language (`lang` in frontmatter),
 * and that language decides which list it appears in (/blog for Korean,
 * /blog/en for English) and which copy its page carries.
 *
 * This module is imported by node's test runner as well as by Astro, so it
 * stays free of `astro:*` imports.
 */

import type { RangeCopy } from './list-view.ts';
import { viewsLabel } from './views.ts';
import { BASE, SITE_NAME } from '../config/site.ts';

export type Lang = 'ko' | 'en';

export const LANGS: readonly Lang[] = ['ko', 'en'];

export function isLang(value: unknown): value is Lang {
  return value === 'ko' || value === 'en';
}

export function listPath(lang: Lang): string {
  return lang === 'en' ? `${BASE}/en` : BASE;
}

export function tagPath(lang: Lang, tag: string): string {
  return `${listPath(lang)}/tags/${tag}`;
}

export function rssPath(lang: Lang): string {
  return `${listPath(lang)}/rss.xml`;
}

/**
 * The language toggle's target. It goes through /blog on purpose: express
 * stores the choice in a cookie there and then redirects to the list, so a
 * reader whose browser is set to another language is not switched back the
 * next time they open /blog.
 */
export function togglePath(lang: Lang): string {
  return `${BASE}?lang=${lang}`;
}

/**
 * Where a link that names a list in its own words points: the back link
 * under a post and over a tag page, the 404 page's list button. The English
 * list has an address that is never switched. The Korean list is /blog,
 * which sends a browser that asks only for English to /blog/en, so a
 * Korean reader with an English browser who clicks 「← 글 목록」 would land
 * on the English list. A link written in Korean is the reader choosing
 * Korean, so it goes through the toggle and is stored like one.
 */
export function listLinkPath(lang: Lang): string {
  return lang === 'ko' ? togglePath('ko') : listPath('en');
}

const DATE_OPTIONS = {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'Asia/Seoul',
} as const;

export function formatDate(date: Date, lang: Lang): string {
  return date.toLocaleDateString(
    lang === 'en' ? 'en-US' : 'ko-KR',
    DATE_OPTIONS,
  );
}

export interface Copy {
  updated(date: string): string;
  contents: string;
  comments: string;
  /** Shown in place of giscus in the example build (script/setup). */
  commentsOff: string;
  download: string;
  back: string;
  progress: string;
  empty: string;
  postCount(n: number): string;
  views(n: number): string;
  listTitle: string;
  listDescription: string;
  giscusLang: Lang;
  langNav: string;
  archivedSuffix: string;
  archivedNotice(date: string): string;
  newPost: string;
  /** A picture in a post, pressed to see it larger. */
  picture: {
    enlarge: string;
    enlarged: string;
    newTab: string;
    close: string;
  };
  list: {
    all: string;
    categories: string;
    search: string;
    clear: string;
    range: RangeCopy;
    /** The same line while a search or a category narrows the list. */
    found: RangeCopy;
    /** Said when the keys were read on the other keyboard; `{query}`. */
    readAs: string;
    none: string;
    showAll: string;
    pages: string;
    previous: string;
    next: string;
    /** `{page}` is the number. */
    thisPage: string;
    goToPage: string;
  };
}

export const COPY: Record<Lang, Copy> = {
  ko: {
    updated: (d) => `수정: ${d}`,
    contents: '목차',
    comments: '댓글',
    commentsOff:
      '예제로 실행한 블로그라 댓글을 불러오지 않습니다. jungho.dev에 올린 글에서는 GitHub 계정으로 댓글을 씁니다.',
    download: '원문 마크다운 내려받기',
    back: '← 글 목록',
    progress: '읽기 진행률',
    empty: '아직 발행한 글이 없습니다.',
    postCount: (n) => `${n}편`,
    views: (n) => viewsLabel(n, 'ko') as string,
    listTitle: `Blog | ${SITE_NAME}`,
    listDescription: 'AI, 블록체인, 퀀트, 개발을 다룬 기술 글입니다.',
    giscusLang: 'ko',
    langNav: '언어',
    archivedSuffix: '(보관)',
    archivedNotice: (d) =>
      `보관한 글입니다. ${d}에 쓴 내용을 고치지 않고 그대로 두었고, 블로그 글 목록과 검색 엔진 결과에는 나오지 않습니다.`,
    newPost: '새로 쓴 글:',
    picture: {
      enlarge: '그림 크게 보기',
      enlarged: '크게 본 그림',
      newTab: '새 탭에서 열기',
      close: '닫기',
    },
    list: {
      all: '전체',
      categories: '분류',
      search: '글 검색',
      clear: '검색어 지우기',
      range: { one: '전체 {total}편', many: '전체 {total}편 중 {from}~{to}' },
      found: {
        one: '찾은 글 {total}편',
        many: '찾은 글 {total}편 중 {from}~{to}',
      },
      readAs: '한/영을 바꿔 찾았습니다: {query}.',
      none: '맞는 글이 없습니다. 검색어를 줄이거나 다른 분류를 골라 보세요.',
      showAll: '전체 글 보기',
      pages: '페이지',
      previous: '이전',
      next: '다음',
      thisPage: '{page} 번째 페이지',
      goToPage: '{page} 번째 페이지로 이동',
    },
  },
  en: {
    updated: (d) => `Updated ${d}`,
    contents: 'Contents',
    comments: 'Comments',
    commentsOff:
      'This is the blog run with example posts, so comments are not loaded. On jungho.dev, comments are written with a GitHub account.',
    download: 'Download the Markdown source',
    back: '← All posts',
    progress: 'Reading progress',
    empty: 'No posts yet.',
    postCount: (n) => `${n} ${n === 1 ? 'post' : 'posts'}`,
    views: (n) => viewsLabel(n, 'en') as string,
    listTitle: `Blog (English) | ${SITE_NAME}`,
    listDescription: 'Technical writing on blockchain and quant systems.',
    giscusLang: 'en',
    langNav: 'Language',
    archivedSuffix: '(archived)',
    archivedNotice: (d) =>
      `Archived post. Kept as written on ${d}; it is not in the blog list or in search results.`,
    newPost: 'New post:',
    picture: {
      enlarge: 'Enlarge the picture',
      enlarged: 'Enlarged picture',
      newTab: 'Open in a new tab',
      close: 'Close',
    },
    list: {
      all: 'All',
      categories: 'Categories',
      search: 'Search posts',
      clear: 'Clear search',
      range: {
        one: 'Posts: {total}',
        many: 'Posts {from} to {to} of {total}',
      },
      found: {
        one: 'Matching posts: {total}',
        many: 'Matching posts {from} to {to} of {total}',
      },
      readAs: 'Read on the other keyboard: {query}.',
      none: 'No matching posts. Try fewer words or another category.',
      showAll: 'Show all posts',
      pages: 'Pages',
      previous: 'Previous',
      next: 'Next',
      thisPage: 'Page {page}',
      goToPage: 'Go to page {page}',
    },
  },
};

/**
 * The example blog: made-up posts that make every list and post page show
 * each state it can be in, plus the read count the example counter server
 * reports for each (docs/decisions/0002). build.ts writes them as content
 * the way the blog repo holds it, and the real publishing script
 * (blog-backend/scripts/build-blog.sh) builds them with this package's own
 * Astro config and schema, so a post this file gets wrong fails that build.
 *
 * Dates count back from the moment the posts are written, so the newest is
 * always today's, and nothing is random: the same day gives the same files.
 */

import type { PostLike } from '../src/lib/posts.ts';
import { CATEGORIES, type Category } from '../src/lib/categories.ts';

/** The frontmatter src/content.config.ts accepts. */
export type Frontmatter = PostLike['data'] & {
  summary: string;
  updated?: Date;
  category?: Category;
  /** Relative to the post's folder; build.ts copies EXAMPLE_COVER there. */
  cover?: string;
  supersededBy?: string;
};

export interface ExamplePost {
  slug: string;
  data: Frontmatter;
  body: string;
  /** Read count the example counter server starts from. Absent: not counted. */
  views?: number;
  /** Which screen state this post is here to produce. */
  shows: string;
}

/** The cover file name inside a post folder. */
export const EXAMPLE_COVER = 'cover.jpg';

/**
 * The widest read count the view-count label leaves room for is five digits
 * (ViewCount.astro); this one is wider.
 */
export const WIDER_THAN_ROOM = 1_234_567;

const DAY = 86_400_000;

const tocBody = (lang: 'ko' | 'en'): string =>
  lang === 'ko'
    ? `예제 글의 첫 단락입니다. 목차, 코드 블록, 표가 어떻게 보이는지 확인하려고 만든 글이고, 실제로 쓴 글이 아닙니다.

## 첫 번째 절

본문 단락입니다. 줄이 길어지면 화면 너비에 맞춰 줄바꿈되어야 합니다.

## 코드 블록

\`\`\`sh
yarn workspace blog-site build --example-flag-that-is-long-enough-to-scroll-sideways-on-a-phone-screen --and-another-one
\`\`\`

### 하위 절

> 인용 안의 코드도 가로로 넘치지 않고 스크롤되어야 합니다.
>
> \`\`\`go
> fmt.Println("example-quote-code-block-that-is-wider-than-the-phone-screen-on-purpose")
> \`\`\`

## 표

| 이름 | 값 | 설명 | 출처 | 날짜 | 비고 |
| --- | --- | --- | --- | --- | --- |
| example-a | 1 | 예제 표의 첫 줄입니다 | example | 오늘 | 가로로 넓은 표 |
| example-b | 2 | 예제 표의 둘째 줄입니다 | example | 어제 | 휴대폰에서 스크롤 |

## 마지막 절

마지막 단락입니다.
`
    : `The first paragraph of an example post. It exists to show the table of contents, a code block and a table; nobody wrote it.

## First section

A paragraph of body text.

## Code

\`\`\`sh
yarn workspace blog-site build --example-flag-that-is-long-enough-to-scroll-sideways-on-a-phone-screen
\`\`\`

### A subsection

Some more text.

## Last section

The last paragraph.
`;

const TAGS = ['example-blockchain', 'example-quant', 'example-devrel'] as const;

/** The example posts, dated from `now`. */
export function examplePosts(now: Date): ExamplePost[] {
  const ago = (days: number): Date =>
    new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) -
        days * DAY,
    );

  const posts: ExamplePost[] = [
    {
      slug: 'example-featured-post',
      shows:
        'Korean list: a row with a cover; post page: cover, updated date, table of contents, code and table scroll boxes',
      data: {
        title: '예제 글: 표지가 있는 최신 글',
        date: ago(1),
        updated: ago(0),
        summary:
          '목록의 표지, 목차, 코드 블록과 표를 보이려고 만든 예제 글입니다.',
        category: 'blockchain',
        tags: [TAGS[0], TAGS[2]],
        cover: `./${EXAMPLE_COVER}`,
        draft: false,
        lang: 'ko',
      },
      body: tocBody('ko'),
      views: 4_821,
    },
    {
      slug: 'example-a-post-title-long-enough-to-run-past-the-edge-of-the-presence-card',
      shows:
        'long title, long summary, many tags and a long unbroken address; read count wider than the label room',
      data: {
        title:
          '예제 글: 제목이 아주 길어서 휴대폰 화면에서는 여러 줄로 나뉘어야 하는 글, 그리고 그 뒤에도 조금 더 이어지는 제목',
        date: ago(2),
        summary:
          '요약도 길게 썼습니다. 목록의 카드가 긴 요약을 어떻게 자르거나 줄바꿈하는지, 태그가 여러 개일 때 메타 줄이 어떻게 접히는지 보려는 예제 글입니다.',
        tags: [
          TAGS[0],
          TAGS[1],
          TAGS[2],
          'example-long-tag-name',
          'example-tag-five',
          'example-tag-six',
        ],
        draft: false,
        lang: 'ko',
      },
      body: `띄어쓰기 없는 긴 주소입니다: https://example.com/a/very/long/path/that/has/no/spaces/so/it/must/wrap/or/scroll/on/a/narrow/screen/example

## 하나뿐인 절

목차는 절이 셋 이상일 때만 나옵니다.
`,
      views: WIDER_THAN_ROOM,
    },
    {
      slug: 'example-short-post',
      shows:
        'post page without a table of contents (fewer than three headings); read count 0',
      data: {
        title: '예제 글: 짧은 글',
        date: ago(3),
        summary: '절이 하나뿐이라 목차가 없는 예제 글입니다.',
        tags: [TAGS[1]],
        draft: false,
        lang: 'ko',
      },
      body: '한 단락만 있는 예제 글입니다.\n',
      views: 0,
    },
  ];

  // Enough plain posts for a second page and for categories of several posts.
  for (let i = 1; i <= 12; i += 1) {
    const n = String(i).padStart(2, '0');
    posts.push({
      slug: `example-post-${n}`,
      shows: 'second page of the Korean list, categories and tag pages',
      data: {
        title: `예제 글 ${n}`,
        date: ago(3 + i * 9),
        summary: `목록을 채우려고 만든 ${i}번째 예제 글입니다.`,
        category: CATEGORIES[i % CATEGORIES.length],
        tags: [TAGS[i % TAGS.length]],
        draft: false,
        lang: 'ko',
      },
      body: `예제 글 ${n}의 본문입니다.\n`,
      views: ((i * 137) % 900) + 10,
    });
  }

  posts.push(
    {
      slug: 'example-draft-post',
      shows: 'draft: left out of the built site',
      data: {
        title: '예제 글: 초안',
        date: ago(0),
        summary: '초안이라 빌드한 사이트에는 나오지 않아야 합니다.',
        tags: [TAGS[0]],
        draft: true,
        lang: 'ko',
      },
      body: '초안 본문입니다.\n',
    },
    {
      slug: 'example-archived-post',
      shows:
        'archived post with a successor: /blog/archive/<slug> notice and new-post link; old address forwards there',
      data: {
        title: '예제 글: 보관한 글',
        date: ago(700),
        summary: '보관한 글의 안내와 새 글 링크를 보이려는 예제 글입니다.',
        tags: [TAGS[1]],
        draft: false,
        lang: 'ko',
        archived: true,
        supersededBy: 'example-featured-post',
      },
      body: '보관한 예제 글의 본문입니다.\n',
    },
    {
      slug: 'example-archived-without-successor',
      shows: 'archived post without a successor: notice only',
      data: {
        title: '예제 글: 새 글 없이 보관한 글',
        date: ago(900),
        summary: '새로 쓴 글 링크가 없는 보관 안내를 보이려는 예제 글입니다.',
        tags: [TAGS[2]],
        draft: false,
        lang: 'ko',
        archived: true,
      },
      body: '보관한 예제 글의 본문입니다.\n',
    },
    {
      slug: 'example-english-post',
      shows:
        'English list: a row without a cover or a category; read count 1 (singular)',
      data: {
        title: 'Example post: the newest English one',
        date: ago(2),
        summary:
          'An example post in English, with a table of contents and no cover.',
        tags: ['example-english-only', TAGS[2]],
        draft: false,
        lang: 'en',
      },
      body: tocBody('en'),
      views: 1,
    },
    {
      slug: 'example-english-second-post',
      shows:
        'English tag used by no Korean post: /blog/tags/<tag> forwards to /blog/en/tags/<tag>',
      data: {
        title: 'Example post: a second English one',
        date: ago(20),
        summary: 'Another example post in English.',
        tags: ['example-english-only'],
        draft: false,
        lang: 'en',
      },
      body: 'The body of a second example post.\n',
      views: 87,
    },
  );

  return posts;
}

const day = (d: Date): string => d.toISOString().slice(0, 10);
const quote = (s: string): string => JSON.stringify(s);

/** The post's index.md, frontmatter and body. */
export function toMarkdown(post: ExamplePost): string {
  const d = post.data;
  const lines = [
    '---',
    `title: ${quote(d.title)}`,
    `date: ${day(d.date)}`,
    ...(d.updated !== undefined ? [`updated: ${day(d.updated)}`] : []),
    `summary: ${quote(d.summary)}`,
    ...(d.category !== undefined ? [`category: ${d.category}`] : []),
    `tags: [${d.tags.join(', ')}]`,
    ...(d.cover !== undefined ? [`cover: ${d.cover}`] : []),
    ...(d.draft ? ['draft: true'] : []),
    `lang: ${d.lang}`,
    ...(d.archived === true ? ['archived: true'] : []),
    ...(d.supersededBy !== undefined
      ? [`supersededBy: ${d.supersededBy}`]
      : []),
    '---',
    '',
  ];
  return lines.join('\n') + post.body;
}

/** Read counts by slug, for the posts the blog lists and counts. */
export function exampleViews(posts: ExamplePost[]): Record<string, number> {
  const views: Record<string, number> = {};
  for (const post of posts) {
    if (post.views !== undefined) views[post.slug] = post.views;
  }
  return views;
}

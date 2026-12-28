// Build output observed 2026-09-04 with astro 7.3.1: pages land at
// dist/index.html (base is applied to URLs, not to the output tree), so
// express mounts `dist` itself at /blog. build-blog.sh re-checks this.
//
// package.json also pins a direct `cookie` dependency - do not remove it as
// "redundant with astro's own cookie@^2.0.1". Astro's generated
// dist/.prerender/*.mjs chunk does a bare `import 'cookie'` that resolves
// upward from this package's own root, so `cookie` must sit on this
// package's resolution path. In the yarn workspace, express's exact
// cookie@0.7.1 otherwise wins the hoisted repo-root slot, and the build
// fails with "Named export 'parseCookie' not found". A global yarn
// `resolutions` override is not an alternative: cookie@2.x dropped
// `serialize`, which express calls directly. The pin is inert in the Docker
// image, where the standalone `npm install` hoists astro's own copy anyway.
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { rehypeFigures } from './src/lib/figures.ts';

/**
 * What the sitemap needs from each post's frontmatter. Read from disk because
 * the sitemap integration runs outside the content layer.
 *
 * - archived: the old address only forwards to /blog/archive/<slug>, and that
 *   copy is noindex, so neither belongs in the sitemap.
 * - changed: `updated`, or `date` when the post was never revised.
 */
function readPosts() {
  const dir = fileURLToPath(new URL('./src/data/posts', import.meta.url));
  const archived = new Set<string>();
  const changed = new Map<string, string>();
  if (!existsSync(dir)) return { archived, changed };
  for (const slug of readdirSync(dir)) {
    const file = join(dir, slug, 'index.md');
    if (!existsSync(file)) continue;
    const head = readFileSync(file, 'utf8').split('\n---', 2)[0];
    if (/^archived:\s*true\s*$/m.test(head)) archived.add(slug);
    const day = (key: string) =>
      head.match(
        new RegExp(`^${key}:\\s*['"]?(\\d{4}-\\d{2}-\\d{2})`, 'm'),
      )?.[1];
    const last = day('updated') ?? day('date');
    if (last) changed.set(slug, last);
  }
  return { archived, changed };
}
const { archived: ARCHIVED, changed: CHANGED } = readPosts();

/** The slice of hast this wrapper touches; the full types live in @types/hast. */
interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}
type HastParent = HastNode & { children: HastNode[] };

export default defineConfig({
  site: 'https://jungho.dev',
  base: '/blog',
  trailingSlash: 'never',
  output: 'static',
  build: {
    // `file` emits /blog/<slug>.html, which express serves with
    // `extensions: ['html']` - so URLs keep no trailing slash and no
    // directory redirect hop. `directory` would 301 /blog/x to /blog/x/.
    format: 'file',
  },
  integrations: [
    sitemap({
      filter(page) {
        const path = new URL(page).pathname.replace(/\/+$/, '');
        if (path.startsWith('/blog/archive/')) return false;
        return !ARCHIVED.has(path.slice('/blog/'.length));
      },
      // Every canonical URL on this site is trailing-slash-free
      // (trailingSlash: 'never' above), including the blog index itself
      // (`/blog`). @astrojs/sitemap otherwise derives `/blog/` for that
      // route from the route pattern, disagreeing with its own canonical
      // link. Strip a trailing slash from every entry so the sitemap
      // always matches the canonical form.
      serialize(item) {
        const url = item.url.replace(/\/+$/, '');
        const slug = new URL(url).pathname.slice('/blog/'.length);
        const lastmod = CHANGED.get(slug);
        return { ...item, url, ...(lastmod && { lastmod }) };
      },
    }),
  ],
  markdown: {
    // Astro enables remark-smartypants by default, which rewrites runs of
    // hyphens as dashes and straightens quotes into curly ones. In prose
    // about software that is not a typographic nicety, it is corruption: the
    // line `yarn prettier . --write` shipped to production with its `--`
    // replaced by an em dash, leaving a command no reader could copy. Off.
    smartypants: false,
    // Shiki ships with Astro; `github-light` matches the site's light theme.
    shikiConfig: {
      theme: 'github-light',
      wrap: false,
      transformers: [
        {
          // Shiki writes `background-color:#fff` into the <pre>'s style
          // attribute, and an inline style beats any stylesheet rule short of
          // !important. That left every code block flat white inside a grey
          // hairline while the rest of the page had moved to cards on a grey
          // surface. Drop just the background declaration and keep shiki's
          // token colours; post.css owns the container.
          pre(node: { properties: Record<string, unknown> }) {
            const style = node.properties.style;
            if (typeof style !== 'string') return;
            node.properties.style = style
              .replace(/background-color\s*:[^;]*;?/gi, '')
              .trim();
          },
        },
      ],
    },
    rehypePlugins: [
      rehypeFigures,
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'append',
          properties: {
            class: 'heading-anchor',
            ariaHidden: 'true',
            tabIndex: -1,
          },
        },
      ],
      () => (tree: HastParent) => {
        // Walks every depth, not just the root's direct children, so a
        // <pre> or <table> nested inside a <blockquote> or <li> is still
        // wrapped. In-place replacement (no splice) keeps each array's
        // length stable and every index visited exactly once.
        const wrap = (parent: HastParent): void => {
          if (!parent || !Array.isArray(parent.children)) return;
          for (let i = 0; i < parent.children.length; i += 1) {
            const node = parent.children[i];
            if (node.type !== 'element') continue;
            // Recurse first, while `node` still holds its original
            // children, so anything nested inside it (including another
            // table inside a table cell) is found before `node` itself is
            // wrapped and moved under a new div.
            if (Array.isArray(node.children)) wrap(node as HastParent);
            if (node.tagName !== 'pre' && node.tagName !== 'table') continue;
            parent.children[i] = {
              type: 'element',
              tagName: 'div',
              properties: {
                className: [
                  node.tagName === 'pre' ? 'code-scroll' : 'table-scroll',
                ],
              },
              children: [node],
            };
          }
        };
        wrap(tree);
      },
    ],
  },
});

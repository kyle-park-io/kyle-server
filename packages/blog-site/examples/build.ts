/**
 * Builds the example blog (docs/decisions/0002). script/setup runs it; so
 * does examples.test.ts, into its own folder.
 *
 *   node packages/blog-site/examples/build.ts <out> [--empty]
 *
 * <out> must be inside the repository's .work/ folder. Into it go:
 *   content/posts/   the example posts, laid out as the blog repo lays them out
 *   blog-site/       a copy of this package's sources to build them with
 *   blog-dist/       what express serves at /blog
 *   views.json       read counts by slug, for the example counter server
 *
 * The build is blog-backend/scripts/build-blog.sh, the script that publishes
 * the real blog, pointed at these folders. The package is copied rather than
 * built in place because build-blog.sh replaces src/data/posts, which holds
 * whatever content a developer is working on (and the tests' fixtures).
 * PUBLIC_SITE_EXAMPLES=1 tells the pages they are served by the example
 * proxy on 127.0.0.1 and leaves giscus and AdSense out.
 */

import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  EXAMPLE_COVER,
  examplePosts,
  exampleViews,
  toMarkdown,
  type ExamplePost,
} from './posts.ts';

const PACKAGE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = resolve(PACKAGE, '..', '..');
const WORK = join(REPO, '.work');
/** A picture already in the repo, so the examples carry no new image. */
const COVER_SOURCE = join(
  REPO,
  'packages',
  'blog-frontend',
  'public',
  'blog-bg.jpg',
);

export interface Built {
  posts: ExamplePost[];
  views: Record<string, number>;
  dist: string;
}

/**
 * Writes the posts into `postsDir`, which must not exist or be empty: it is
 * never a folder that already holds posts.
 */
export function writePosts(postsDir: string, posts: ExamplePost[]): void {
  if (existsSync(postsDir) && readdirSync(postsDir).length > 0) {
    throw new Error(
      `${postsDir} already has posts; examples are only written into an empty folder`,
    );
  }
  mkdirSync(postsDir, { recursive: true });
  for (const post of posts) {
    const dir = join(postsDir, post.slug);
    mkdirSync(dir);
    writeFileSync(join(dir, 'index.md'), toMarkdown(post));
    if (post.data.cover !== undefined)
      copyFileSync(COVER_SOURCE, join(dir, EXAMPLE_COVER));
  }
}

export function buildExamples(
  out: string,
  options: { empty?: boolean; now?: Date } = {},
): Built {
  const target = resolve(out);
  if (!(target + sep).startsWith(WORK + sep) || target === WORK) {
    throw new Error(
      `${out} is not inside ${relative(process.cwd(), WORK) !== '' ? relative(process.cwd(), WORK) : WORK}/; the example blog is built only there`,
    );
  }
  const content = join(target, 'content');
  const site = join(target, 'blog-site');
  const dist = join(target, 'blog-dist');
  rmSync(content, { recursive: true, force: true });
  rmSync(site, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });

  const posts =
    options.empty === true ? [] : examplePosts(options.now ?? new Date());
  writePosts(join(content, 'posts'), posts);
  const views = exampleViews(posts);
  writeFileSync(
    join(target, 'views.json'),
    JSON.stringify(views, null, 2) + '\n',
  );

  mkdirSync(site);
  for (const name of ['package.json', 'astro.config.ts', 'tsconfig.json']) {
    copyFileSync(join(PACKAGE, name), join(site, name));
  }
  cpSync(join(PACKAGE, 'src'), join(site, 'src'), {
    recursive: true,
    filter: (path) => !path.startsWith(join(PACKAGE, 'src', 'data')),
  });

  execFileSync(
    join(REPO, 'packages', 'blog-backend', 'scripts', 'build-blog.sh'),
    {
      stdio: ['ignore', 'pipe', 'inherit'],
      env: {
        ...process.env,
        CONTENT_SRC: content,
        SITE_DIR: site,
        BLOG_DIST: dist,
        LOCK_FILE: join(target, 'build-blog.lock'),
        LAST_BUILT_FILE: join(target, 'blog-dist.last-built'),
        PUBLIC_SITE_EXAMPLES: '1',
      },
    },
  );
  return { posts, views, dist };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const out = args.find((a) => !a.startsWith('--'));
  if (
    out === undefined ||
    args.some((a) => a.startsWith('--') && a !== '--empty')
  ) {
    console.error(
      'usage: node packages/blog-site/examples/build.ts <out> [--empty]',
    );
    process.exit(2);
  }
  const built = buildExamples(out, { empty: args.includes('--empty') });
  console.log(
    `example blog: ${built.posts.length} posts in ${relative(process.cwd(), built.dist)}`,
  );
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const SERVE_ROOT = existsSync(join('dist', 'blog'))
  ? join('dist', 'blog')
  : 'dist';
const page = (name: string) => readFileSync(join(SERVE_ROOT, name), 'utf8');

test('a post carries the window its pictures open in, in its language', () => {
  const ko = page('hello-world.html');
  assert.match(ko, /<dialog[^>]*data-viewer[^>]*aria-label="크게 본 그림"/);
  assert.match(ko, /data-enlarge="그림 크게 보기"/);
  assert.match(ko, /data-viewer-close[^>]*>[\s\S]*?닫기\s*<\/button>/);
  assert.match(ko, /data-viewer-file[^>]*>[\s\S]*?새 탭에서 열기\s*<\/a>/);
  assert.match(page('english-post.html'), /aria-label="Enlarged picture"/);
});

test('a picture that opens has the zoom cursor and the list does not', () => {
  const css = readFileSync(join('src', 'styles', 'post.css'), 'utf8');
  assert.match(css, /\.enlarge \{[^}]*cursor: zoom-in/);
  assert.match(css, /\.viewer \{[^}]*cursor: zoom-out/);
  assert.doesNotMatch(page('index.html'), /data-viewer/);
});

// Corners were 4, 6, 8, 12 and 20px with no rule for which goes where.
test('every corner takes its radius from a role token', () => {
  const files = ['src/styles', 'src/components', 'src/pages'].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .filter((name) => /\.(css|astro)$/.test(name))
      .map((name) => join(dir, name)),
  );
  assert.ok(files.length > 5, 'found too few files to check');
  for (const file of files) {
    for (const [, value] of readFileSync(file, 'utf8').matchAll(
      /border-radius:\s*([^;]+);/g,
    )) {
      assert.match(
        value!,
        /^(var\(--rounded-(sheet|control|field)\)|50%|0)$/,
        file,
      );
    }
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rehypeFigures, type HastNode } from '../src/lib/figures.ts';

const text = (value: string): HastNode => ({ type: 'text', value });
const el = (tagName: string, ...children: HastNode[]): HastNode => ({
  type: 'element',
  tagName,
  properties: {},
  children,
});
const image = (src: string): HastNode => ({
  type: 'element',
  tagName: 'img',
  properties: { src },
  children: [],
});
const root = (...children: HastNode[]) => ({ type: 'root', children });

test('an image and the emphasised paragraph under it become one figure', () => {
  const tree = root(
    el('p', image('./a.png')),
    text('\n'),
    el('p', el('em', text('그림 1. 통과율'))),
    el('p', text('본문')),
  );
  rehypeFigures()(tree, {});
  assert.deepEqual(
    tree.children.map((n) => n.tagName),
    ['figure', 'p'],
  );
  const figure = tree.children[0];
  assert.deepEqual(
    figure.children?.map((n) => n.tagName),
    ['img', 'figcaption'],
  );
  assert.equal(figure.children?.[1].children?.[0].value, '그림 1. 통과율');
});

test('an image followed by ordinary text keeps its paragraph', () => {
  const tree = root(
    el('p', image('./a.png')),
    el('p', el('em', text('강조')), text('로 시작하는 본문')),
  );
  rehypeFigures()(tree, {});
  assert.deepEqual(
    tree.children.map((n) => n.tagName),
    ['p', 'p'],
  );
});

test('a figure from an @2x file is shown at half its pixel width', () => {
  const dir = mkdtempSync(join(tmpdir(), 'figures-'));
  const png = Buffer.alloc(24);
  png.write('\x89PNG\r\n\x1a\n', 0, 'latin1');
  png.writeUInt32BE(880, 16);
  png.writeUInt32BE(600, 20);
  writeFileSync(join(dir, 'a@2x.png'), png);
  const tree = root(
    el('p', image('./a@2x.png')),
    el('p', el('em', text('그림 1. 통과율'))),
  );
  rehypeFigures()(tree, { path: join(dir, 'index.md') });
  assert.equal(tree.children[0].properties?.style, 'max-width:440px');
});

test('an @2x file that cannot be read still becomes a figure', () => {
  const tree = root(
    el('p', image('./missing@2x.png')),
    el('p', el('em', text('그림 1. 통과율'))),
  );
  rehypeFigures()(tree, { path: '/no/such/index.md' });
  assert.equal(tree.children[0].tagName, 'figure');
  assert.equal(tree.children[0].properties?.style, undefined);
});

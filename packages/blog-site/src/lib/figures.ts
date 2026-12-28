import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** The slice of hast this plugin touches; the full types live in @types/hast. */
export interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const isBlank = (node: HastNode) =>
  node.type === 'text' && !(node.value ?? '').trim();

/** The only child of `<p>`, when that child is the given tag. */
function onlyChild(node: HastNode | undefined, tag: string) {
  if (node?.tagName !== 'p') return undefined;
  const kids = (node.children ?? []).filter((child) => !isBlank(child));
  return kids.length === 1 && kids[0].tagName === tag ? kids[0] : undefined;
}

/**
 * Half the pixel width of a `name@2x.png`, or undefined for any other image.
 * Without it a chart drawn for a phone is stretched to the full column on a
 * desktop, and its labels end up larger than the body text.
 */
function retinaWidth(src: unknown, postPath?: string): number | undefined {
  if (typeof src !== 'string' || !/@2x\.png$/i.test(src) || !postPath) return;
  try {
    const file = join(dirname(postPath), decodeURIComponent(src));
    return Math.round(readFileSync(file).readUInt32BE(16) / 2);
  } catch {
    return undefined;
  }
}

/**
 * Markdown has no caption syntax. An image on its own line, followed by a
 * paragraph that is only emphasis (`*그림 1. …*`), becomes
 * `<figure><img><figcaption>`, so a caption no longer looks like body text
 * and a screen reader announces it with its image.
 */
export function rehypeFigures() {
  return (tree: { children: HastNode[] }, file: { path?: string }): void => {
    const out: HastNode[] = [];
    for (let i = 0; i < tree.children.length; i += 1) {
      const node = tree.children[i];
      const img = onlyChild(node, 'img');
      let next = i + 1;
      while (tree.children[next] && isBlank(tree.children[next])) next += 1;
      const caption = img && onlyChild(tree.children[next], 'em');
      if (!img || !caption) {
        out.push(node);
        continue;
      }
      const width = retinaWidth(img.properties?.src, file.path);
      out.push({
        type: 'element',
        tagName: 'figure',
        properties: width ? { style: `max-width:${width}px` } : {},
        children: [
          img,
          {
            type: 'element',
            tagName: 'figcaption',
            properties: {},
            children: caption.children,
          },
        ],
      });
      i = next;
    }
    tree.children = out;
  };
}

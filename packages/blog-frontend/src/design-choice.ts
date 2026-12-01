/**
 * Which design the site draws (docs/decisions/0003).
 *
 * The current design is the default and needs nothing. Cobalt Trace is an
 * opt-in design kept for comparison: `?design=cobalt-trace` turns it on and
 * remembers it in this browser, `?design=default` turns it off and forgets it.
 * Every selector of src/css/cobalt-trace.css starts with
 * html[data-design='cobalt-trace'], so without the attribute none of it applies.
 */
export const DESIGN_KEY = 'jungho.dev.design';
export const DESIGNS: readonly string[] = ['cobalt-trace'];

/** The design to draw from the address's `design` value and the remembered one. */
export function pickDesign(
  asked: string | null,
  stored: string | null,
): string | null {
  if (asked === 'default') return null;
  if (asked && DESIGNS.includes(asked)) return asked;
  return stored && DESIGNS.includes(stored) ? stored : null;
}

/** Sets data-design on <html> before the first render, so the default never flashes first. */
export function applyDesignChoice(): void {
  const asked = new URLSearchParams(location.search).get('design');
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(DESIGN_KEY);
  } catch {
    // Storage blocked: the address alone decides, for this page load only.
  }
  const design = pickDesign(asked, stored);
  try {
    if (asked !== null) {
      if (design) localStorage.setItem(DESIGN_KEY, design);
      else localStorage.removeItem(DESIGN_KEY);
    }
  } catch {
    // Same as above: nothing is remembered.
  }
  if (design) document.documentElement.dataset.design = design;
  else delete document.documentElement.dataset.design;
}

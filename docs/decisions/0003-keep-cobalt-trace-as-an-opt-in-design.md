# 0003. Keep the current design as the default and Cobalt Trace as an opt-in design to compare

> Status: accepted
> Date: 2026-12-02
> Decision makers: Kyle Park
> Related: [`packages/blog-frontend/src/css/cobalt-trace.css`](../../packages/blog-frontend/src/css/cobalt-trace.css), [`packages/blog-frontend/src/design-choice.ts`](../../packages/blog-frontend/src/design-choice.ts), [`packages/blog-frontend/examples/compare-designs.html`](../../packages/blog-frontend/examples/compare-designs.html), [`packages/blog-frontend/__tests__/design-opt-in.test.mts`](../../packages/blog-frontend/__tests__/design-opt-in.test.mts), kyle-design-systems `systems/cobalt-trace/DESIGN.md` and its decision 0007 (the system) and 0008 (type and radius tokens)

## Context

- Each page of the single-page site (`packages/blog-frontend`) keeps its own palette and type: a centred serif masthead, navy, teal and green cards with gradients and shadows, a coloured bar per employer (Mantle blue, Kronon red), and 12px uppercase section labels.
- Cobalt Trace is the first system of kyle-design-systems, picked on 2026-12-02 (its decision 0007). Its rules: pure white and black faces, one cobalt accent (#1f4dff) kept to small marks, 1px rules, square cards, pill buttons and tags, hover inverts, Pretendard only, sentence-case labels, no shadows or gradients.
- On 2026-12-02 the owner asked to see where the site would change before anything was applied ("2번은 바로 적용 말고 어디가 바뀔지를 내가 좀 보고싶네 유의미한 좋은 결과가 나오는지"). A trial stylesheet was captured on eight routes, but it was then merged as the site's design (PR #129) before the owner had compared it. That was a misreading of a later "다 해보자".
- Seen side by side, the layer replaces the whole look rather than adjusting it ("아예 달라지는건데"). The owner chose not to revert it but to keep it as one design and refine it later by comparison ("되돌리지는 말고 하나의 디자인으로 둬. 나중에 비교하면서 고도화 전달해야겠다"), with the current design staying the default.

## Decision

| What                         | Chosen                                                                                                                                                                                                                                                                                             |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Default design               | The current design. A visitor who does nothing sees the site as it was before PR #129                                                                                                                                                                                                              |
| Turning Cobalt Trace on      | `?design=cobalt-trace` on any address. `src/design-choice.ts` sets `data-design="cobalt-trace"` on `<html>` before the first render and remembers it in the browser's `localStorage` (`jungho.dev.design`). `?design=default` turns it off and forgets it. Unknown values are ignored              |
| Where the design lives       | One stylesheet, `src/css/cobalt-trace.css`. Every selector starts with `html[data-design='cobalt-trace']`, so without the attribute none of it applies. It points each page's font and colour variables at Cobalt Trace values and overrides hard-coded colours. Markup and copy do not change     |
| Comparing                    | `script/server` copies `examples/compare-designs.html` into the example bundle. `http://127.0.0.1:4341/blog-static/compare-designs.html` shows the same page twice, default on the left and Cobalt Trace on the right, at 1440px or 390px, with clicks and scrolling kept in step                  |
| What the opt-in design draws | White pages with black ink; the dark cards of Quant, Personal Quant, DevRel and the home featured card become black bands; square cards that invert on hover; pill buttons and tags; section heads of a 1px rule, a cobalt dot and a sentence-case title; Pretendard only; a left-aligned masthead |

## Considered options

- Revert PR #129. The owner chose to keep the work as a design to refine instead.
- Keep Cobalt Trace as the default. The next deploy would then change the whole site before the owner has refined and approved it.
- Rewrite each page's CSS to the system's tokens. That touches eleven stylesheets that other work edits; the opt-in layer keeps the default code untouched.

## Consequences

- Good: deploying the site does not change what visitors see. Both designs can be opened from the same build and compared page by page.
- Bad: the layer relies on `!important` and attribute selectors such as `[class*="card"]`, so a new page class with "card", "item" or "section" in its name picks up Cobalt Trace's square corners when the design is on. Changes to the default pages can also change how the opt-in design looks, so compare both after editing a page.
- Open:
  - Refining Cobalt Trace for the site is the owner's next step, after comparing the two designs. What to keep from the current design (for example the per-employer colours) is not decided.
  - `src/css/global.css` imports Cormorant Garamond, Playfair Display and Source Sans 3 from Google Fonts. The default design uses them; only the opt-in design replaces them.
- Deployment is unchanged: the images are built and pushed from the desktop with `scripts/push.sh`.

## Checked

- 2026-12-02, laptop: `yarn test` in `packages/blog-frontend` passed (17 tests). `__tests__/design-opt-in.test.mts` fails on the unscoped stylesheet of PR #129 and passes on the scoped one.
- In Edge on the example site: `/` drew the default design; `/?design=cobalt-trace` drew Cobalt Trace; `/profile` loaded afterwards without the parameter stayed on Cobalt Trace; after `/?design=default`, `/profile` drew the default design. `compare-designs.html` drew the default on the left and Cobalt Trace on the right.

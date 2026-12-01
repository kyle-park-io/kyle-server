# 0003. Style jungho.dev with the Cobalt Trace design system through one stylesheet loaded last

> Status: accepted
> Date: 2026-12-02
> Decision makers: Kyle Park
> Related: [`packages/blog-frontend/src/css/cobalt-trace.css`](../../packages/blog-frontend/src/css/cobalt-trace.css), [`packages/blog-frontend/src/index.tsx`](../../packages/blog-frontend/src/index.tsx), kyle-design-systems `systems/cobalt-trace/DESIGN.md` and its decision 0007 (the system) and 0008 (type and radius tokens)

## Context

- Each page of the single-page site (`packages/blog-frontend`) keeps its own palette and type: a centred serif masthead, navy, teal and green cards with gradients and shadows, a coloured bar per employer (Mantle blue, Kronon red), and 12px uppercase section labels.
- Cobalt Trace is the first system of kyle-design-systems, picked on 2026-12-02 (its decision 0007). Its rules: pure white and black faces, one cobalt accent (#1f4dff) kept to small marks, 1px rules, square cards, pill buttons and tags, hover inverts, Pretendard only, sentence-case labels, no shadows or gradients.
- On 2026-12-02 the owner asked to see where the site would change before anything was applied ("2번은 바로 적용 말고 어디가 바뀔지를 내가 좀 보고싶네 유의미한 좋은 결과가 나오는지"). Eight routes were captured at 1440px and 390px before and after a trial stylesheet, on the example data of decision 0002, and shown side by side. After that comparison the owner said to apply it ("다 해보자").

## Decision

| What                      | Chosen                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| How the system is applied | One stylesheet, `src/css/cobalt-trace.css`, imported last in `src/index.tsx`. It points every page's own font and colour variables (`--nyt-*`, `--home-*`, `--about-*`, `--profile-*`, `--devrel-*`, `--quant-*`, `--chat-*`, `--notfound-*`, `--nav-*`) at Cobalt Trace values and overrides the rules that hard-code colours. Markup and copy do not change |
| Faces and accent          | Pages are white with black ink. The dark cards of Quant, Personal Quant and DevRel and the featured card on the home page become pure black bands. Cobalt stays on section-head dots, the DOOR hackathon card's dot, primary buttons and focus outlines                                                                                                       |
| Shape                     | Cards, panels, photos and inputs are square. Buttons, tags and period labels are pills (999px). Shadows, gradients and hover lifts are removed; card hover inverts to black                                                                                                                                                                                   |
| Type                      | Pretendard for all text, already loaded from jsdelivr in `src/css/global.css`. Section heads are a 1px rule, a 9px accent dot and a sentence-case title up to 37px. The home featured title is up to 124px. No uppercase anywhere                                                                                                                             |
| Header                    | The masthead is left-aligned within 1240px. The coloured DevRel, Quant and P.Quant menu links become black                                                                                                                                                                                                                                                    |

## Considered options

- Rewrite each page's CSS to the system's tokens. The result would carry no `!important` and no remapping layer, but it touches eleven stylesheets that other work edits, and the owner wanted to judge the look first.
- Keep the current design. It keeps the per-employer colours that tell the Mantle and Kronon pages apart, which Cobalt Trace gives up.

## Consequences

- Good: one file holds the whole look, so removing the import restores the old design, and the comparison that was shown is what ships.
- Bad: the layer relies on `!important` and attribute selectors such as `[class*="card"]`, so a new page class with "card", "item" or "section" in its name picks up square corners and no shadow without asking. The Mantle and Kronon colour bars are gone.
- Open: `src/css/global.css` still imports Cormorant Garamond, Playfair Display and Source Sans 3 from Google Fonts, which the layer replaces on every element it styles. Removing that import is a separate change that needs a check that no screen still draws those faces.
- Deployment is unchanged: the images are built and pushed from the desktop with `scripts/push.sh`.

## Checked

- 2026-12-02, laptop: `yarn test` in `packages/blog-frontend` (14 tests) passed; `webpack-build-prod` built; Prettier passed on both changed files.
- All eight routes (home, about, profile, devrel, quant, personal-quant, chat, 404) were opened after the change at 1440px and 390px in Edge. Fixed during that pass: the section head inside black bands was black on black, the phone featured band was centred, uppercase labels remained on About cards and the Chat and 404 buttons, and two tag kinds were drawn square.

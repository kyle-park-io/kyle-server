**English** | [한국어](README.ko.md)

# kyle-server

The jungho.dev site (`packages/blog-frontend`, `packages/blog-backend`) and the reverse proxy in front of it (`packages/ingress-reverse-proxy`).

- Steps to edit and deploy the CV (in Korean): [`docs/cv-release.md`](docs/cv-release.md)
- Token setup for purging the CV cache (in Korean): [`docs/setup/cloudflare-cache-purge.md`](docs/setup/cloudflare-cache-purge.md)
- Search registration at Google and Naver, and the yearly Naver renewal (in Korean): [`docs/setup/search-registration.md`](docs/setup/search-registration.md)

## Run it locally with example data

`script/server`, then open http://127.0.0.1:4341 (the blog is at http://127.0.0.1:4341/blog). Needs Node 22 or newer with Yarn 1 (`corepack enable`) and Go; nothing else, and no connection to jungho.dev, the cluster, the blog content repository, the counter server or the chat relay.

- It runs `script/setup` first, which installs packages and rebuilds everything into `.work/examples/` (git-ignored): made-up `example-...` posts dated back from now, the home page bundle, the read counts, and the proxy.
- Four programs listen on 127.0.0.1: the proxy on 4341 (`SITE_ADDR` changes it), blog-backend on 4351, and the example counter server and chat relay on 4352 and 4353. Ctrl+C stops all four.
- `script/server --empty`: no posts and nobody online but you. `script/server --disconnected`: the counter server and chat relay are not running, as when they are down (no read counts, "0 online", the chat page's failure message).
- Comments (giscus) and ads (AdSense) are left out of the example blog. Why and how: [`docs/decisions/0002`](docs/decisions/0002-run-the-site-with-example-data-and-no-connections.md). Tests of the examples: `yarn workspace blog-site test:examples` and, in `packages/ingress-reverse-proxy`, `go test ./examples/ .`.

## Layout

Every folder down to three levels and the non-standard root files. Paths are counted from the repo root.

| Path | Description |
|---|---|
| [`.github/`](.github/) | GitHub settings |
| &nbsp;&nbsp;&nbsp;&nbsp;[`workflows/`](.github/workflows/) | image-build.yml builds both Docker images on every pull request and pushes nothing; site-examples.yml runs script/setup and the example tests on every pull request and push to main |
| [`.husky/`](.husky/) | Git hook scripts: commit-msg runs commitlint, pre-commit runs prettier-format, the rest are empty |
| [`LICENSES/`](LICENSES/) | Full text of CC-BY-4.0, the licence of the picture listed in `REUSE.toml` |
| [`docs/`](docs/) | Procedures and design records |
| &nbsp;&nbsp;&nbsp;&nbsp;[`decisions/`](docs/decisions/) | Decision records (MADR), one file per decision, named `NNNN-<title>.md` |
| &nbsp;&nbsp;&nbsp;&nbsp;[`setup/`](docs/setup/) | One-time account and token setup (Cloudflare cache purge, search registration) |
| &nbsp;&nbsp;&nbsp;&nbsp;[`superpowers/`](docs/superpowers/) | Plans and design specs written before each larger change |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`plans/`](docs/superpowers/plans/) | Implementation plans, one file per change, named `YYYY-MM-DD-<topic>.md` |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`specs/`](docs/superpowers/specs/) | Design specs behind those plans, named `YYYY-MM-DD-<topic>-design.md` |
| [`packages/`](packages/) | Yarn workspaces, one folder per deployable or shared package |
| &nbsp;&nbsp;&nbsp;&nbsp;[`blog-backend/`](packages/blog-backend/) | Express server in the site image: serves the built blog at /blog, the SPA bundle and /api; holds the Dockerfile and push scripts |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`__tests__/`](packages/blog-backend/__tests__/) | Tests for blog routes, language handling, legacy slugs and the blog build |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`config/`](packages/blog-backend/config/) | dev.yaml and prod.yaml server settings (port) |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`docker-image/`](packages/blog-backend/docker-image/) | package.json and tsconfig.json the Dockerfile uses to compile src/ |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`scripts/`](packages/blog-backend/scripts/) | Container scripts: start-server.sh, build-blog.sh (cron rebuilds the blog every 10 minutes), init-script.sh (clones the blog content), indexnow.mjs (tells search engines which addresses changed) |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`src/`](packages/blog-backend/src/) | TypeScript source of the server (app.ts, blog/, config/, routes/) |
| &nbsp;&nbsp;&nbsp;&nbsp;[`blog-frontend/`](packages/blog-frontend/) | React single-page app for jungho.dev (Vite and webpack builds) |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`__tests__/`](packages/blog-frontend/__tests__/) | Tests of the single-page app |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`scripts/`](packages/blog-frontend/scripts/) | prerender.mjs writes the body of each page into its built HTML with the system Chrome; webpack-build-prod runs it |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`examples/`](packages/blog-frontend/examples/) | compare-designs.html: shows the current jungho.dev and the Cobalt Trace design side by side |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`public/`](packages/blog-frontend/public/) | Static files: background images, cv/ (CV PDFs), devrel/ (campus images), kyle/ (profile images) |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`src/`](packages/blog-frontend/src/) | App source, one folder per page section (about, ai, chat, devrel, hero, profile, quant and others) |
| &nbsp;&nbsp;&nbsp;&nbsp;[`blog-site/`](packages/blog-site/) | Astro static blog served at jungho.dev/blog |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`__tests__/`](packages/blog-site/__tests__/) | Tests for feeds, i18n, list and post pages, view counts and build output; fixtures/ holds sample posts |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`examples/`](packages/blog-site/examples/) | Example blog for script/setup: posts.ts (made-up posts and read counts), build.ts (builds them with build-blog.sh) and its test |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`src/`](packages/blog-site/src/) | Astro source: components, config, layouts, lib, pages, styles |
| &nbsp;&nbsp;&nbsp;&nbsp;[`ingress-reverse-proxy/`](packages/ingress-reverse-proxy/) | Go reverse proxy in front of the site: TLS, routing, rate limits, visitor presence and view counts |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`assets/`](packages/ingress-reverse-proxy/assets/) | Serves the static files and caches them (separate file tables for dev and prod) |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`config/`](packages/ingress-reverse-proxy/config/) | common.yaml, the dev and prod link lists (route to upstream URL) and examples-links.yaml (the 127.0.0.1-only routes of script/server) |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`constants/`](packages/ingress-reverse-proxy/constants/) | Fixed values: link file paths, ports, SSL paths |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`cors/`](packages/ingress-reverse-proxy/cors/) | CORS handling |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`cron/`](packages/ingress-reverse-proxy/cron/) | Cron table for certificate renewal (certbot-renew) and the scripts that install it |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`examples/`](packages/ingress-reverse-proxy/examples/) | Example counter server and chat relay for script/server (outside-services/ runs them) and their test |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`handlers/`](packages/ingress-reverse-proxy/handlers/) | HTTP and HTTPS request handlers and proxying |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`internal/`](packages/ingress-reverse-proxy/internal/) | Packages only this module imports (config/ reads env and viper settings) |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`logger/`](packages/ingress-reverse-proxy/logger/) | zap logger setup |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`middleware/`](packages/ingress-reverse-proxy/middleware/) | HTTP middleware |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`public/`](packages/ingress-reverse-proxy/public/) | Static files the proxy serves: images, cv/ (CV PDFs), devrel/, kyle/, root/ (favicon.ico, robots.txt, sitemap.xml, ads.txt, the Google and Naver site verification files) |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`redirect/`](packages/ingress-reverse-proxy/redirect/) | Redirects, client IP lookup, rate limiting and tokens |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`redis/`](packages/ingress-reverse-proxy/redis/) | Talks to the counter server: visitor identity, presence and view counts |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`scheduler/`](packages/ingress-reverse-proxy/scheduler/) | Background job that keeps the presence snapshot fresh |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`scripts/`](packages/ingress-reverse-proxy/scripts/) | Container start script and the SSL certificate issue, renew and copy scripts |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`tls/`](packages/ingress-reverse-proxy/tls/) | Certificate loading and reload on renewal |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`types/`](packages/ingress-reverse-proxy/types/) | Shared Go types |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`utils/`](packages/ingress-reverse-proxy/utils/) | File, OS, URL, YAML and volume copy helpers |
| &nbsp;&nbsp;&nbsp;&nbsp;[`site-shell/`](packages/site-shell/) | Navigation data, presence card and design tokens shared by the SPA and the Astro blog |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`__tests__/`](packages/site-shell/__tests__/) | Navigation and presence tests |
| &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[`src/`](packages/site-shell/src/) | Source (nav.ts, presence.ts, presence-card.ts) and styles/ (tokens.css, presence.css) |
| [`script/`](script/) | setup and server: build and run the site on this computer with example data (Scripts to Rule Them All names) |
| [`scripts/`](scripts/) | Release scripts: build.sh, build-cv.sh (CV PDFs), purge-cv.sh (Cloudflare cache), push.sh (image push), deploy.sh (rollout, then tells search engines), integration.sh (build then push) |
| [`.commitlintrc`](.commitlintrc) | commitlint rules (conventional commits) |
| [`.eslintignore`](.eslintignore) | Paths ESLint skips |
| [`.puppeteerrc.cjs`](.puppeteerrc.cjs) | Skips the Puppeteer Chrome download so yarn install works; the CV build uses the system Chrome |
| [`.screen‑breakpoints`](.screen-breakpoints) | Bootstrap 5 screen widths this repository uses instead of the kyle-design-systems set |
| [`REUSE.toml`](REUSE.toml) | Other people's files in this repository and the licence of each |
| [`git.sh`](git.sh) | Sets up this clone: local git identity |
| [`init.sh`](init.sh) | First-time yarn and husky setup commands |
| [`lerna.json`](lerna.json) | Lerna workspace settings |

## License

This repository is public for reading. All rights reserved by Kyle Park, except the files listed in [REUSE.toml](REUSE.toml), which keep their own licences (the Pepper&Carrot panel on the AI page is CC-BY-4.0, by David Revoy).

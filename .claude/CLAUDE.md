# arodoo website: agent instructions

The public marketing website for arodoo, an Arabic-first cloud ERP. It is a static Astro build deployed to Cloudflare Pages. There is no backend, no database and no server code in this repository.

## Layout
- The site lives at the repository root, which is also the Cloudflare Pages root directory. Astro 7, npm, Node 24 (`.nvmrc`), TypeScript, React 18 for islands only, Tailwind 3 through PostCSS. The structure follows the Astro boilerplate. Config files (`package.json`, `astro.config.mjs`, `vitest.config.ts`, `tailwind.config.mjs`, `tsconfig.json`) sit at the root.
  - `src/pages/`: routes. `[...lang]/` builds each page in Arabic (`/`) and English (`/en/`): the home page, `register`, `pricing`, `e-invoicing`, `search`, `[page]` (terms, privacy, partners), `articles/` (listing, `page/[page]`, `[slug]`, `rss.xml.ts`), and a listing and entry route for `glossary`, `docs`, `industries`, `products`, `tools` and `vs`. Also `404.astro` and `robots.txt.ts`. Only routes belong here (tests live in `src/test/`).
  - `src/templates/`: `Base.astro` (the document and its head), `SiteLayout.astro` and `ContentLayout.astro` (an entry page).
  - `src/partials/`: page sections, `Navbar`, `Footer`, article cards and listing, `RegisterForm.tsx` and `WaveChecker.tsx` (the React islands), and `home/` for the home sections.
  - `ar/<section>/` and `en/<section>/` at the root: the content, one Markdown file per entry, for the sections articles, glossary, industries, products, docs, tools, vs and pages. An entry may exist in one language only; the `translation` frontmatter names its counterpart, which must point back. `src/content.config.ts` holds the schemas; `src/utils/content.ts` derives language, slug and URL, pairs the languages and validates them. `scripts/import-old-content.mjs` imported them from the old site.
  - `src/scripts/`: progressive-enhancement scripts (motion, filters, table of contents), bundled by Astro.
  - `src/components/ui/`: design-system primitives (`.astro` for static pieces, React for the form controls). `components/layout/`: the language switch and theme toggle.
  - `src/i18n/`: English (`en.ts`, which defines the shape) and Arabic (`ar.ts`, which must match), plus `translator()` and the language/URL helpers (`localizedPath`).
  - `src/utils/AppConfig.ts`: the only file that reads `import.meta.env`. `registration.ts` holds the form validation and the `mailto:` builder.
  - `src/styles/global.css` and `tailwind.config.mjs`: design tokens.
  - `public/`: static files. `_redirects` moves the old `/blog` and old arodoo.com (`/ar/…`, `*.html`) addresses; there is no SPA fallback. `scripts/check-links.mjs` checks the built site's internal links.
- `.github/workflows/ci.yml`: typecheck, tests and build on every pull request and push to `main`. Cloudflare Pages deploys through its Git integration; the workflow does not deploy.
- `public/_headers`: cache and security headers for Cloudflare Pages.
- `.claude/`: these instructions, the agents, skills, hooks and tools.

## Commands (run from the repository root)
`npm install` · `npm run dev` · `npm run typecheck` · `npm run test` · `npm run build` · `npm run preview` · `npm run preview:pages` · `npm run deploy` · `npm run deploy:preview`

## Rules
- Static only. No `fetch` or XHR, no API calls, no backend URL, no Astro adapter or on-demand rendering, and no server or edge function unless the user documents that requirement first.
- Pages are `.astro`, and their content renders to static HTML that works without JavaScript. Small progressive-enhancement scripts are allowed: put them in `src/scripts/`, load them as Astro `<script>` modules, keep them dependency-free, and make them do nothing under `prefers-reduced-motion: reduce` when they animate. Use a React island (`client:load`) only for forms and tools: the registration form and the ZATCA wave checker.
- Public configuration comes only from `VITE_` variables (see `.env.example`), read in `src/utils/AppConfig.ts` and `astro.config.mjs` at build time. `VITE_SITE_URL` drives the sitemap, feeds, canonical and `hreflang` links; never hardcode a domain. Never commit secrets. `.env*` files are git-ignored. Do not copy variables from the old backend.
- Arabic is the default language (no URL prefix) and English is under `/en/`. Every fixed page exists in both; a content entry publishes in whichever language it exists, and its language switch falls back to the other language's section listing. Build links with `localizedPath()`. Every string is in both `en.ts` and `ar.ts`; `npm run test` enforces parity.
- Design follows `.claude/skills/dga-design/SKILL.md`. Use the shared primitives and tokens, and never write a hex colour in a component.
- Registration is a request, not an account. It opens a `mailto:` link to `VITE_CONTACT_EMAIL`, and when that variable is unset the form says it cannot send. Never show a success message the code has not earned.
- Tests assert visible behaviour (roles, labels, text, navigation), not implementation details. Each behaviour change ships with a test.
- Dependency changes need Opus review.

## Model workflow (Opus and Haiku)
- The main session runs on Opus (`"model": "opus"` in `.claude/settings.json`). Opus plans, makes architectural and destructive changes, handles complex debugging, and does the final review.
- Subagents default to Haiku (`CLAUDE_CODE_SUBAGENT_MODEL` is `haiku`). Haiku does bounded frontend work through the `frontend` agent, which is pinned to Haiku: simple components, styling tweaks, copy and translation changes, and straightforward tests.
- Opus reviews Haiku's changes with the `reviewer` agent, which is pinned to Opus, before any commit or PR. Review covers correctness, accessibility, consistency, security and scope.
- Complex architecture, dependency changes, build and deployment configuration (including `astro.config.mjs`, `.github/workflows/`, `public/_headers`, `public/_redirects` and the pinned wrangler version in `package.json` and `scripts/pages-deploy.sh`), and destructive operations need Opus review before they are considered done.
- These are the configuration keys the repository sets. The routing is a convention these instructions and the review step enforce. It is not a runtime guarantee.

## Git and pull requests
- Never commit to `main`. Work on `feat/<slug>` or `chore/<slug>`, commit, then open a PR into `main` (the `gh-pr` skill). Put the test results in the PR body.
- Always open the PR once the typecheck, tests and build pass and the `reviewer` agent has passed the diff; do not wait to be asked. A failing check or an unresolved review finding blocks the PR.

## Definition of done
- `npm run typecheck`, `npm run test` and `npm run build` pass.
- No Go, backend or API reference remains. `grep -rn` for `/api`, `fetch(` and `localhost` in `src`, `ar` and `en` finds nothing that calls a server.
- Any new or changed file in `.claude/` still passes the syntax check in `.claude/tools/test-changed.sh`.

## Not configured
- Browser end-to-end tests (Playwright): not set up. Every page is rendered through Astro's container API in `src/test/pages.test.ts`; the form island is tested in jsdom.
- Linting: no ESLint configuration exists. The typecheck is the static gate.
- "Astra": no tool, skill, MCP server or configuration by that name exists in this repository, so nothing is configured for it.

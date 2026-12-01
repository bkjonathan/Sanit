# Scale Notes

A bilingual (**English / Myanmar**) interactive system-design course. Each lesson is a
step-by-step story told with an animated isometric diagram (users, servers, caches,
databases…), live metric tiles, an explanation card and a stepper.

All text, names, branding and code are our own. The build plan lives in [`PROMPT.md`](PROMPT.md);
a single-file prototype of the Caching lesson is in [`reference/`](reference/caching-prototype.html)
as a behavioural and visual reference (not code to reuse).

## Stack

- Next.js 16 (App Router, Cache Components, React Compiler), React 19, TypeScript `strict`
- Tailwind CSS 4, with every colour coming from CSS variables in `src/styles/`
- Biome for linting and formatting
- npm, Node 24 (see `.nvmrc`)
- No database: lessons are TypeScript data files, statically generated at build time

## Scripts

| Command             | What it does                                            |
| ------------------- | ------------------------------------------------------- |
| `npm run dev`       | Dev server on <http://localhost:3000>                   |
| `npm run build`     | Production build (prerenders every locale and page)     |
| `npm start`         | Serve the production build                              |
| `npm run lint`      | Biome lint + format check                               |
| `npm run format`    | Biome format, writing changes                           |
| `npm run typecheck` | Generate Next route types, then `tsc --noEmit`          |
| `npm test`          | Vitest unit tests (`src/**/*.test.ts`)                  |
| `npm run test:e2e`  | Playwright smoke test against the production build      |
| `npm run lighthouse` | Lighthouse budget on the lesson page (production build) |

`lint`, `typecheck`, `test` and `build` must all pass before every commit.

## Tests and CI

- **Unit tests** (Vitest, `src/**/*.test.ts`): content schema and loader
  (`lib/content/load.test.ts`), digits, scene flows and simulation, theme-token completeness and
  contrast (`styles/themes.test.ts`), plus dictionaries, search, progress, SEO and share images.
- **Smoke test** (Playwright, `e2e/`): opens `/en` and `/my`, goes to Caching from the home page,
  steps through every step with the keyboard, switches theme and language halfway, and checks
  refresh keeps the step. Runs on a desktop and a mobile viewport. It needs a production build:
  `npm run build && npm run test:e2e` (the server starts on port 3100). First time only:
  `npx playwright install chromium`.
- **Lighthouse budget** (`lighthouserc.json`, `@lhci/cli`): Performance ≥ 90 and
  Accessibility ≥ 95 on `/en/lessons/caching/1` and `/my/lessons/caching/1`, mobile emulation,
  median of 3 runs. Also needs a production build (`npm run build && npm run lighthouse`, port
  3200); reports land in `.lighthouseci/reports/`.
- **CI** (`.github/workflows/checks.yml`): on every pull request, install → lint → typecheck →
  test → build → smoke test → Lighthouse. Playwright traces (on failure) and Lighthouse reports are
  attached to the run as artifacts. Vercel still does all deploys.

## Deployment

Production: **<https://sanit.vercel.app>** (`/en`, `/my`)

Hosted on Vercel, connected to the GitHub repo through Vercel's Git integration:

- Push or merge to `main` → **production** deploy to `sanit.vercel.app`.
- Push any other branch, or open a pull request → **preview** deploy with its own URL,
  posted on the commit / PR as the "Vercel" status check.
- Framework preset Next.js; build command and output are Vercel's defaults. Node comes from
  `engines.node` in `package.json` (`24.x`, matching `.nvmrc`).
- No environment variables are needed. Absolute URLs (metadata, sitemap, robots) use
  `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel sets automatically; set `NEXT_PUBLIC_SITE_URL`
  only when a custom domain is added.
- Vercel Web Analytics and Speed Insights are mounted in `src/app/[locale]/layout.tsx`. They
  collect data only once enabled in the Vercel project dashboard.

## Themes

Five themes plus `system` (follows the OS: `paper` in light mode, `night` in dark):
`paper` (default light), `night` (default dark), `blueprint`, `terminal`, `contrast`.

- `src/styles/tokens.css` is the token contract. It maps every theme token to a Tailwind
  utility (`bg-card`, `text-mute`, `fill-node-app-top`…) and removes Tailwind's default palette,
  so colour literals can't sneak into components. Scene SVG uses `var(--token)` directly.
- `src/styles/themes/<id>.css` defines every token for one theme. `src/styles/themes.test.ts`
  fails if a theme misses a token (or adds one outside the contract), and checks WCAG contrast
  for text (4.5:1) and outlines/focus rings (3:1) in every theme.
- An inline script in `<head>` (`src/lib/theme/config.ts`) sets `data-theme` on `<html>` before
  first paint, so there is no flash. The choice is stored in `localStorage`
  (`scale-notes:theme`) and synced across tabs.
- To add a token: add it to `tokens.css`, then to every theme file — the test lists what's missing.
- `/en/dev/themes` (dev server only) shows every token, node and packet colour in the active theme.

## Languages (EN / MY)

Every page exists at `/en/...` and `/my/...`; both are prerendered (`localeParams()` in the
locale layout).

- **Dictionaries:** `src/lib/i18n/dictionaries/en.ts` is the source type; `my.ts` is typed as
  `Dictionary`, so a missing key is a type error. `src/lib/i18n/dictionaries.test.ts` also fails on
  empty strings and on `{placeholders}` that differ between the two languages.
- **Templates:** `interpolate(dict.lesson.stepOf, { n, total }, locale)` fills `{name}`
  placeholders; number values get the locale's digits.
- **Digits** (`src/lib/i18n/digits.ts`): in `my`, counters, step numbers, durations and metric
  values use Myanmar numerals (`၄၅၀ ms`); units stay Latin. Use `formatNumber` / `formatMetric`
  rather than printing numbers directly.
- **Switching:** the header `LocaleSwitcher` links to the same path in the other language, so the
  lesson and step are kept. The pick is stored in the `scale-notes-locale` cookie.
- **Fonts:** JetBrains Mono for UI/code, Noto Sans Myanmar (Myanmar + Latin subsets) for Burmese.
  Any `lang="my"` element uses Noto first with a 1.9 line height (`leading-prose` gives prose the
  locale's line height). Noto also sits behind JetBrains Mono in the mono stack, so Burmese never
  renders in a monospace font.
- **SEO:** `<html lang>` is `en` or `my`. Each page sets its own canonical and hreflang alternates
  (plus `x-default` → English) through `pageMetadata()`; see [SEO and sharing](#seo-and-sharing).

## SEO and sharing

- **Metadata:** every page builds its title, description, canonical, hreflang, Open Graph and
  Twitter card with `pageMetadata()` (`src/lib/i18n/metadata.ts`). Step 1 of a lesson is described
  by the lesson summary; later steps by their first paragraph (cut to 160 characters at a word
  break). The locale layout only sets fallbacks, because nested fields (`openGraph`, `twitter`,
  `alternates`) are replaced whole by any page that sets them.
- **Share images** (`next/og`, 1200×630, `paper` theme): one per lesson and language
  (`app/[locale]/lessons/[slug]/opengraph-image.tsx`, used by all its steps) and one for the course
  home (`app/[locale]/opengraph-image.tsx`). All are prerendered at build. Pages list their image
  explicitly with `ogImage()`, since an image inherited from a parent segment is dropped as soon
  as the page sets `openGraph`. Image routes are route handlers, not under the layout, so each
  lists its own `{ locale, … }` params.
- **Burmese in share images:** Satori (inside `next/og`) doesn't apply a font's shaping rules,
  which Myanmar script needs (ေ is stored after its consonant but drawn before it, ြ wraps it).
  `src/lib/og/text.ts` shapes text with HarfBuzz (`harfbuzzjs`, WASM, used only by the image
  routes) and hands Satori finished glyph outlines as SVG paths. Fonts are in `assets/fonts/`
  (OFL): JetBrains Mono, and Noto Sans Myanmar (the variable Google Fonts build, which includes
  Latin; HarfBuzz sets the weight). `harfbuzzjs` is in `serverExternalPackages` so its `.wasm`
  loads from `node_modules`.
- **Colours** come from `src/styles/themes/paper.css`, parsed at build (`src/lib/theme/tokens.ts`),
  so share images follow theme edits.
- **Sitemap** (`app/sitemap.ts`): every locale × (home + every lesson step), with hreflang
  alternates. **Robots** (`app/robots.ts`): everything allowed except the dev playgrounds.

## Lesson content

Lessons are TypeScript data files, validated with zod and prerendered at build time.

- `src/content/course.ts` is the course map: 9 sections, 40 lessons in order. Section titles live
  in the dictionaries (`course.sections`); a lesson's title lives here until it has a file.
- `src/content/lessons/<section>/<slug>.ts` holds one lesson: `export default { … } satisfies
  LessonInput`. Register it in `src/content/lessons/index.ts` (a test fails if you forget). Lessons
  without a file show as "coming soon".
- `src/lib/content/schema.ts` is the schema; the types are inferred from it. Beyond field types it
  checks references: visible nodes and tag anchors must be in `scene.nodes`, `learn` items must
  unlock at a real step, the slug and section must match the file path and the course map.
- Bad content fails the build. Type mistakes fail `tsc` with a file and line; everything else fails
  prerendering with the file, step and field, e.g.
  `src/content/lessons/scaling/caching.ts • step 1 › sceneState.visible[3]: "queue" is not in scene.nodes`.
- Body text marks highlights with `**word**` (`parseHighlights`); content is never rendered as HTML.
- `practice` holds the lesson's "check yourself" questions: a prompt, 2–4 choices, the index of the
  right one and why. They appear under the stepper on the last step; each answer locks and explains
  itself, and the best score per lesson is kept with the reading progress. Every lesson has at
  least three (a test checks).

## Cheatsheets

`/[locale]/cheatsheets` lists one sheet per section; `/[locale]/cheatsheets/<section>` shows every
lesson's recap points on one page (`src/lib/content/cheatsheet.ts` builds them from the recap
step's paragraphs and bullet lists, so editing a recap updates its sheet). Sheets are prerendered,
linked from each section on the home page, and print cleanly: `src/styles/print.css` swaps any
theme for dark ink on white, and the header and buttons are `print:hidden`.

## Design Lab

`/[locale]/lab` is a free canvas: pick parts (CDN, load balancer, 1–3 app servers, cache, read
replica, queue + worker), drag them anywhere (or focus one and use the arrow keys), and set the
traffic.

- `src/lib/lab/model.ts` is the load model, a pure function with tests: capacities per part,
  waits that grow as 1 ÷ (1 − busy), the excess failing past 100%, and a p95 read off the mix of
  request types. Its round numbers are listed on the page under "How the model works".
- The stage runs the `lab` flow mode (`src/lib/scene/programs/lab.ts`), which routes each request
  through the parts that are placed. Flow programs can read `ctx.visible` and `ctx.metric(id)`
  for this; lesson modes ignore them.
- The verdict names the busiest part and suggests what to add next.

## App shell and course home

- **Header** (`src/components/shell/Header.tsx`): course menu, logo, search (⌘K / Ctrl+K), language
  and theme.
- **Course menu** (`CourseDrawer` + `Sidebar`): a modal `<dialog>` drawer, so focus is trapped and
  Escape closes it; it also closes on navigation and on a click outside. Sections are collapsible
  `<details>` with `done/total`; the current lesson is highlighted; lessons without content are
  listed but muted; overall progress (`n / 40`) sits at the bottom.
- **Home** (`/[locale]`): intro, a "continue where you left off" link (or "start here" before any
  reading), and every section as a grid of lesson cards with minutes, level, steps and progress.
- **Progress** (`src/lib/progress/`): completed lessons, the last step opened and the best practice
  score per lesson, in localStorage.
  Components read it with `useProgress()`, which follows changes from this tab and other tabs and
  is empty during server rendering, so hydration always matches.

## Search

⌘K / Ctrl+K (or the header button) opens a search palette over lesson titles, summaries, step
titles and callouts, in the page's language.

- **Index** (`src/lib/search/build.ts`): built from lesson content and prerendered per language as
  static JSON at `/[locale]/search-index.json`. The palette fetches it the first time it opens, so
  pages don't carry it (a few KB per lesson).
- **Matching** (`src/lib/search/search.ts`), no dependency: every query word must appear, in the
  entry or its lesson and step title. Lesson and step titles rank above summaries and callouts;
  matches at a word start and early in the text rank higher. One result per destination.
- **Palette** (`src/components/shell/SearchPalette.tsx`): an ARIA combobox. ↑ ↓ move, Enter opens
  the result at its step, Escape closes; the result count is announced. Before typing it lists the
  lessons.

## Lesson player

`/[locale]/lessons/[slug]/[step]`. Every step has its own prerendered URL, and the URL is the
source of truth: refreshing keeps the step.

- The player (`src/components/lesson/LessonPlayer.tsx`) is rendered by the lesson **layout**,
  not the step page. A layout stays mounted while its child segment changes, so moving between
  steps keeps the stage running. The player reads the step with `useParams()`; the step page only
  rejects unknown steps.
- Back/Next, the stepper and ← → call `router.push(…, { scroll: false })`. The shown step changes
  at once and follows the URL on browser back/forward; quick repeated presses don't bounce back
  as earlier URLs arrive. Neighbouring steps are prefetched.
- Keys: ← → step, `R` replay, `Space` pause. Ignored while typing in a field or with a modifier;
  Space keeps its native meaning on a focused button or link.
- Server-side, `localizeLesson()` (`src/lib/content/localize.ts`) sends the client only the
  current language. `nextLesson()` gives the next lesson in course order, or "coming soon".
- Reaching the last step marks the lesson complete in localStorage (`src/lib/progress/storage.ts`).
- Layout: two columns from 961px, one below; below 600px the diagram's tags and panel move
  under the stage.
- Unknown steps and lessons show the not-found page with `noindex`. With Cache Components and
  Partial Prefetching the HTTP status of an unlisted path is 200, because it is served from the
  route's prerendered shell; real paths are all prerendered.

## Scene engine

The animated isometric stage that every lesson drives through its steps' `sceneState`.

- **Geometry** (`src/lib/scene/geometry.ts`): each node's position on the 640×420 stage, its
  ports (where packets leave toward a neighbour), and where tags, captions and badges attach, all
  as offsets from the node. A lesson moves nodes with `scene.layout` (and, where its arrangement
  needs it, a node's `tag` and `badge` offsets); the rest follows. `scene.names` renames nodes for
  one lesson ("Primary", "Orders"), so one generic node serves many lessons.
- **Flows** (`src/lib/scene/flows.ts`): packet flows as data. A flow is a list of legs
  (from → to, packet type, duration) with optional fork, ring, hold and fade. Each mode is a small
  program of emitters: "every N ms, launch these flows". Caching uses `nocache`, `cache`, `stale`,
  `invalidate`, `evict`, `stampede`, `coalesce`, `crawl` and `bloom`; database legs slow down as the
  animated database CPU rises. How a Request Travels uses `journey`, `dns`, `tcp`, `tls`, `http`,
  `assets`, `reuse`, `edge` and `production`, where slower legs stand for longer distances.
  Latency & Throughput uses `steady`, `queueing`, `overload`, `shed`, `cheaper`, `fanout` and
  `batch`: a request that has to wait joins the queue tray as far back as its wait is long
  (`queueSlot`) and creeps forward. Napkin Math uses `browse`, `crowd`, `upload`, `views` and
  `photoapp`: API calls along the top (users → app → database), photos along the bottom
  (users → CDN → object storage). Later sections keep their programs in
  `src/lib/scene/programs/<section>.ts` (`scaling.ts`, `data.ts`, `communication.ts`,
  `reliability.ts`, `architecture.ts`, `security.ts`, …), built from the helpers in `flow-kit.ts` (`trip` for a
  request out along a path and back, `failLegs`, `pick`, `up`); each file lists its modes at the
  top, grouped by lesson, and each mode has a preset on the dev route.
  A step's `down` nodes are drawn greyed with a red cross; flows route around them (or fail on
  them), and so do the links and reduced-motion arrows. Its `big` nodes are drawn larger, and its
  `cut` links (a network partition) get a red break.
- **Links and legend:** a dashed link is drawn only while both ends are visible and the step's mode
  sends packets over it (`linksUsed`); the candidate pairs are `defaultEdges` in `geometry.ts`. The
  legend lists the packet types the lesson's steps use (`packetsUsed`), so it stays put between
  steps.
- **Engine** (`src/lib/scene/engine.ts` + the DOM-free `simulation.ts`): a requestAnimationFrame
  loop outside React. Packets are drawn into an SVG group from a pool of reused elements, at most
  160 at a time. Metrics ease from the previous step's values to the current targets and are
  written straight into the tiles, so nothing re-renders per frame. The loop stops when paused,
  when the tab is hidden, and under reduced motion.
- **React side** (`src/components/scene/`): `useScene(step)` owns the engine; pass its handle to
  `<Stage>` and `<MetricTiles>`. Tags, captions and the panel are an HTML overlay, so Burmese
  wraps and shapes properly. Below 600px the step tags move into a list under the stage.
- **Reduced motion:** no moving packets. Every leg the mode can send (every flow of a burst
  included) is drawn once as a static arrow in its packet colour, and metrics show their final
  values.
- **Nodes** (`src/components/scene/nodes/`): `users`, `app`, `cache`, `db`, `crawler`, `client`
  (a laptop), `queue` (a tray of slots), `blob` (object storage), and the network gear `dns`,
  `cdn` and `lb` (the `--node-net-*` tokens), `app2`/`app3` (more app servers, for a fleet),
  `worker` (takes jobs from a queue), `svc`/`svc2`/`svc3` (backend services, named per lesson), `monitor` (where telemetry lands), and
  labelled cylinders for data: `store` (another kind of database), `replica`/`replica2` and
  `shard`/`shard2`/`shard3`, and `ring`, a hash ring on the ground that keys walk around
  (`ringOffset` gives a point on it; `extras.vnodes` marks virtual nodes). A step's `extras.servers` above 1 draws the app server as a stack with "× n" on it.
- **Load badges** (`LoadBadge.tsx`): a node listed in `loadMetrics` (`metrics.ts`) gets a live
  meter whenever the step has one of its metrics: database CPU on `db`, server busy on `app`, and
  on `app`/`app2`/`app3` their own `busy1`/`busy2`/`busy3`, else the shared `busy`. Above 70 %
  the bar turns red and the node gets `data-hot`. To add one: draw it there (theme tokens only), give it a
  placement in `geometry.ts`, and add its name to `scene.nodes` in both dictionaries.
- `/en/dev/scene` (dev server only) runs every mode on its lesson's stage, with the hit rate and
  reduced motion overridable. Switch theme and language in the header to check colours and Burmese tags.

## Routing

- `/` redirects to the language picked in the switcher (cookie), else `/my` when the browser
  prefers Myanmar, else `/en` (`src/proxy.ts`). Any other path without a locale prefix is
  redirected the same way.
- `/[locale]` is the course home; `/[locale]/lessons/[slug]/[step]` is the lesson player (see
  [Lesson player](#lesson-player)).
- Unknown pages under a locale use `app/[locale]/not-found.tsx`; URLs that match no route at all
  use `app/global-not-found.tsx` (bilingual), because the root layout sits under `[locale]`.

## Folder map

```text
src/
  app/
    [locale]/
      layout.tsx                      html/body per locale, fonts, header
      page.tsx                        course home
      opengraph-image.tsx             share image for the course home
      not-found.tsx                   localised 404
      lessons/[slug]/layout.tsx       lesson player (stays mounted between steps)
      lessons/[slug]/opengraph-image.tsx  share image per lesson
      lessons/[slug]/[step]/page.tsx  one URL per step
      search-index.json/route.ts      static search index per language
    global-not-found.tsx              404 for unmatched URLs
    sitemap.ts  robots.ts
  components/
    shell/    Header, CourseDrawer, Sidebar, SearchTrigger, SearchPalette, ThemeSwitcher,
              LocaleSwitcher
    course/   home page progress (continue card, lesson and section progress)
    lesson/   LessonPlayer, StepCard, Stepper, MetricTiles, LearnList
    scene/    Stage, nodes/, PacketLayer, StaticFlows, Legend, Tag, Panel, useScene
    ui/       Button, Chip, Callout, Kbd
  content/
    course.ts                         sections and lesson order
    lessons/<section>/<slug>.ts       one file per lesson
  lib/
    content/   schema, load, localize, highlight
    i18n/      config, dictionaries (en is the source type, my must match), digits, format,
               paths, metadata, negotiate
    scene/     engine, simulation, flows, geometry, metrics
    progress/  localStorage progress + useProgress()
    og/        share images: card layout, HarfBuzz text shaping, line breaking
    search/    search index (build) and matching
    theme/     theme ids, init script, browser store, theme CSS parsing
    fonts.ts  site.ts
  styles/
    globals.css  tokens.css (token contract)  themes/<id>.css  themes.test.ts
  proxy.ts
assets/fonts/                         TTF fonts for share images (OFL)
e2e/                                  Playwright smoke test
reference/caching-prototype.html
.github/workflows/checks.yml          pull request checks
.githooks/commit-msg
```

## Conventions

- **All UI strings come from the dictionaries** in `src/lib/i18n/dictionaries/`. Never hard-code
  English or Burmese in a component. Burmese is natural spoken-tech Burmese; technical terms
  such as *cache*, *database* and *request* stay in English.
- **All colours come from CSS variables** (`src/styles/tokens.css`, `themes/`). No hex values
  in components or scene code; derived shades use `color-mix()` on tokens.
- Accessibility: keyboard reachable, visible focus, `prefers-reduced-motion` respected, 44px
  touch targets.
- **No fixed `id`s in pages or layouts.** With Cache Components, Next keeps up to 3 recently
  visited routes in the DOM, hidden (React `<Activity>`), including the other language's whole
  tree after a language switch. Use `useId()` in client components, or put the locale in the id
  on the server (`main-en`). The smoke test fails on duplicate ids.

## Commits

- [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `chore:`, `docs:`,
  `refactor:`, `test:`, `style:`, `ci:`. A summary line plus a short body, nothing else.
- **No AI attribution in commit messages or PR descriptions.** No `Co-Authored-By:` lines and no
  "Generated with …" lines. The `commit-msg` hook in `.githooks/` rejects them. `npm install`
  enables it through the `prepare` script (`git config core.hooksPath .githooks`).
- Never force-push to `main` and never rewrite pushed history.

# Scale Notes — Build Prompt for the Coding Agent

> Put this file in the repo root as `PROMPT.md`. Start each session with:
> "Read PROMPT.md, then do **Task N** only. Stop when its acceptance criteria pass and report back."
> Work on one task per session. Never start the next task without being told to.

---

## 0. Project context

We are building **Scale Notes**, a bilingual (**English / Myanmar**) interactive system-design course.
Each lesson is a step-by-step story with an **animated isometric diagram** (users, servers, caches, databases…),
live metric tiles, an explanation card, and a stepper. The style is inspired by designed-to-scale.vercel.app,
but **all text, names, branding and code are our own**. Do not copy text or assets from that site.

A working single-file prototype of one lesson (Caching, 13 steps) is at
`reference/caching-prototype.html`. Use it as the behavioural and visual reference for the lesson player,
the scene engine and the step data shape. It is a reference, not code to paste: rebuild it properly in React/TypeScript.

The owner is a senior backend engineer (Node.js / TypeScript / NestJS). He also teaches in Burmese on YouTube,
so the Myanmar translation must be natural spoken-tech Burmese (technical terms like *cache*, *database*,
*request* stay in English inside Burmese sentences).

---

## 1. Hard rules (apply to every task)

### Git
1. **Never add `Co-Authored-By:` lines, "Generated with …" lines, or any AI attribution to commit messages or PR descriptions. No exceptions.**
2. Use Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `style:`, `ci:`.
3. Commit at the end of each task (several small commits inside a task are fine). Message = summary line + short body. Nothing else.
4. In Task 1, enforce rule 1 mechanically:
   - Add a `commit-msg` git hook in `.githooks/` that rejects any message containing `Co-Authored-By` (case-insensitive) or `Generated with`. Point git to it with `core.hooksPath`, and add a `prepare` script so it is set again after every install.
   - If the repo has a `.claude/settings.json`, turn off Claude Code's commit and PR attribution there. Check the current Claude Code docs for the exact key (the newer `attribution` setting or the older `includeCoAuthoredBy: false`).
5. Never force-push to `main`. Never rewrite pushed history.

### Code
- Latest stable **Next.js 16.x**, App Router, React Server Components by default, TypeScript `strict: true`.
- Before using any Next.js API, check the docs for the version in `package.json` (Next 16 ships versioned docs for agents). Do not rely on memory for APIs that changed in 15 and 16 (async `params`, caching, `proxy`/middleware naming, etc.).
- Keep the package manager the project already uses (check the lockfile). Do not switch.
- No database. Content lives in files and is statically generated at build time (see Task 5).
- Only add a dependency when it does real work. Pin exact versions.
- All UI strings come from dictionaries. Never hard-code English or Burmese text in components.
- All colours come from theme CSS variables. Never hard-code a colour in a component (scene drawing included).
- Accessibility: keyboard reachable, visible focus, `prefers-reduced-motion` respected, 44px touch targets.
- Before every commit, `lint`, `typecheck` and `build` must pass.

### Reporting
At the end of each task reply with: what was done, files touched, how to verify, anything blocked or needing the owner (logins, tokens, decisions).
If a step needs the owner (e.g. `vercel login`, GitHub auth), **stop and ask**. Don't work around it.

---

## 2. Course map (40 lessons, 9 sections)

| # | Section (EN) | Section (MY) | Lessons (slug — EN title) |
|---|---|---|---|
| 01 | Foundations | အခြေခံ | `request-journey` How a Request Travels · `latency-throughput` Latency & Throughput · `napkin-math` Napkin Math |
| 02 | Scaling | Scale လုပ်ခြင်း | `vertical-horizontal` Vertical vs Horizontal · `load-balancing` Load Balancing · `stateless-services` Stateless Services · `caching` Caching · `content-delivery` Content Delivery |
| 03 | Data & Storage | Data နှင့် Storage | `sql-nosql` SQL vs NoSQL · `indexes` Indexes · `storage-engines` Storage Engines · `replication` Replication · `sharding` Sharding · `consistent-hashing` Consistent Hashing · `unique-ids` Unique IDs at Scale · `cap-consistency` CAP & Consistency · `consensus-leaders` Consensus & Leaders · `transactions-isolation` Transactions & Isolation · `files-media` Files & Media |
| 04 | Communication | ဆက်သွယ်ခြင်း | `rest-rpc-graphql` REST, RPC & GraphQL · `message-queues` Message Queues · `pub-sub-events` Pub/Sub & Events · `real-time` Real-time Updates |
| 05 | Reliability | ယုံကြည်စိတ်ချရမှု | `redundancy-failover` Redundancy & Failover · `rate-limiting` Rate Limiting · `timeouts-retries` Timeouts & Retries · `observability` Observability |
| 06 | Architecture | Architecture | `monolith-microservices` Monolith vs Microservices · `service-discovery` Service Discovery · `sagas` Sagas & Distributed Tx · `batch-stream` Batch & Stream Processing |
| 07 | Security | လုံခြုံရေး | `authentication` Authentication · `authorization` Authorization · `encryption-secrets` Encryption & Secrets |
| 08 | Shipping | Ship လုပ်ခြင်း | `testing` Testing · `ci-cd` CI/CD & Deployments |
| 09 | Whole Systems | System အပြည့်အစုံ | `hld-lld` HLD & LLD · `url-shortener` Design a URL Shortener · `news-feed` Design a News Feed · `chat-system` Design a Chat System |

Burmese section titles are drafts. Keep them in the dictionary so the owner can edit them.

---

## 3. Tasks

### Task 1 — Base structure
**Goal:** a clean, buildable skeleton with the final folder layout, quality tooling and the git guard.

Steps:
1. Read `package.json` and the lockfile. Confirm the Next.js version, package manager and whether Tailwind is installed. Report them.
2. Create the folder layout (empty modules with typed stubs are fine):
   ```
   app/
     [locale]/
       layout.tsx            # html/body per locale, fonts, providers
       page.tsx              # home / course overview (placeholder)
       lessons/[slug]/[step]/page.tsx   # lesson player (placeholder)
     not-found.tsx
     sitemap.ts  robots.ts
   components/
     shell/   (Header, Sidebar, ThemeSwitcher, LocaleSwitcher)
     lesson/  (LessonPlayer, StepCard, Stepper, MetricTiles, LearnList)
     scene/   (Stage, nodes/, Packet layer, Tag, Panel)
     ui/      (Button, Chip, Callout, Kbd …)
   content/
     course.ts               # sections + lesson order
     lessons/<section>/<slug>.ts
   lib/
     i18n/  (config.ts, dictionaries/en.ts, dictionaries/my.ts, digits.ts)
     content/ (schema.ts, load.ts, index.ts)
     scene/  (engine.ts, flows.ts, geometry.ts)
     progress/ (storage.ts)
   styles/ (tokens.css, themes/*.css)
   reference/caching-prototype.html
   .githooks/commit-msg
   ```
3. Tooling: ESLint (keep Next's config), Prettier, `typecheck` script (`tsc --noEmit`), `.editorconfig`, `.nvmrc` (match Node required by Next 16), `.gitignore` check.
4. Root redirect: `/` → `/en` (or the visitor's preferred language if it is Myanmar).
5. Minimal CSS-variable tokens in `styles/tokens.css` (background, ink, card, line, accent) used by the placeholder pages, so that Task 3 only *adds* themes.
6. The git guard from Hard rule 4.
7. `README.md`: what the project is, scripts, folder map, and the "no AI attribution in commits" rule.

**Acceptance:** `dev`, `lint`, `typecheck` and `build` all pass. `/en` and `/my` render a placeholder. A test commit with `Co-Authored-By` is rejected by the hook.
**Commit:** `chore: base project structure, tooling and commit guard`

---

### Task 2 — Deploy to Vercel first
**Goal:** the skeleton is live on Vercel with automatic deploys before any feature work.

Steps:
1. Make sure the repo is on GitHub (`origin` set, `main` pushed). If there is no remote or auth fails, stop and ask the owner.
2. Link the project to Vercel. The owner may prefer the dashboard (Import Git Repository). If you use the CLI (`vercel link`), stop and let the owner log in.
3. Framework preset: Next.js. Build command, output and Node version are default / from `.nvmrc`. No environment variables are needed yet.
4. Confirm: push to `main` → production deploy. Push to any other branch or PR → preview deploy.
5. Add `@vercel/analytics` and `@vercel/speed-insights` only if the owner agrees (ask).
6. Write the production URL and the deploy flow into `README.md`.

**Acceptance:** the production URL serves `/en` and `/my`. A pushed branch creates a preview URL. Build logs are clean (no warnings about Node version or config).
**Commit:** `chore: vercel deployment setup`

---

### Task 3 — Multi-theme system
**Goal:** five themes, switchable at runtime, no flash on load, and every component themed through tokens.

Themes (`data-theme` on `<html>`):
| id | Feel | Notes |
|---|---|---|
| `paper` | warm paper, ink outlines, offset shadows, soft green accent | default light, matches the prototype |
| `night` | same idea at night: deep warm charcoal, light ink | default dark |
| `blueprint` | engineering blueprint: deep blue ground, white/cyan line work | dark |
| `terminal` | phosphor green on near-black, monospace everywhere | dark |
| `contrast` | high-contrast black/white with strong focus rings | accessibility |

Plus a `system` option that follows `prefers-color-scheme` (`paper` ↔ `night`).

Steps:
1. Define a full token set in `styles/tokens.css`. UI tokens: `--bg --card --ink --mute --line --soft --grid --accent --accent-ink --shadow`. Status tokens: `--ok --warn --bad`. Callout tokens: `--note-watch --note-key --note-good --note-next`. Scene tokens: `--node-app-top/left/front/right`, `--node-cache-*`, `--node-db-*`, `--node-users-*`, `--pk-request --pk-response --pk-miss --pk-fill --pk-invalidate --pk-notfound`.
2. One file per theme in `styles/themes/`. Every theme defines every token (add a unit test that parses the CSS and fails if a token is missing).
3. Theme provider: use `next-themes` (it supports a custom list of themes and the `data-theme` attribute) or an equivalent tiny inline script. The theme must be applied before first paint, with no flash and no hydration warning.
4. `ThemeSwitcher` in the header: a menu with a colour swatch and name per theme, keyboard accessible, choice persisted.
5. The scene (SVG) reads node and packet colours from CSS variables. No hex values in scene code.
6. Theme names live in the dictionaries (EN + MY).

**Acceptance:** switching themes updates the whole app, the scene included, without a reload. A hard refresh keeps the theme with no flash. Lighthouse contrast passes on `paper`, `night` and `contrast`.
**Commit:** `feat: multi-theme system with five themes`

---

### Task 4 — Internationalisation (EN / MY)
**Goal:** every page exists in `/en/...` and `/my/...`.

Steps:
1. `lib/i18n/config.ts`: locales `['en','my']`, default `en`. Generate both locales in `generateStaticParams`.
2. Typed dictionaries (`en.ts` is the source type; `my.ts` must satisfy it, so a missing key is a type error).
3. `LocaleSwitcher` keeps the current lesson and step when switching language.
4. Fonts via `next/font/google`: **JetBrains Mono** (UI/code) and **Noto Sans Myanmar** (Burmese). In `my`, body and prose use Noto Sans Myanmar first, with line-height ~1.9 for prose. Never render Burmese in a monospace font.
5. `lib/i18n/digits.ts`: convert digits to Myanmar numerals (၀–၉) for counters, step numbers and durations in `my`. Metric values (ms, %) use Myanmar digits too, but units stay Latin.
6. `<html lang>` is `en` or `my`. Add hreflang alternates in metadata.

**Acceptance:** every visible string changes with the locale. There are no type errors and no missing keys. The digits helper has unit tests.
**Commit:** `feat: english and myanmar localisation`

---

### Task 5 — Content schema and loading
**Goal:** lessons are typed data files, validated at build, statically generated.

Lesson file shape (`content/lessons/<section>/<slug>.ts`), validated with **zod**:
```
Lesson {
  slug, section, order, minutes, level: 'beginner'|'intermediate'|'advanced',
  title: {en, my}, summary: {en, my},
  learn: [{ unlockAtStep, en, my }],              // "You'll learn" checklist
  scene: { nodes: NodeId[], layout?: overrides },  // which nodes exist in this lesson
  steps: Step[]
}
Step {
  kind: 'problem'|'insight'|'solution'|'technique'|'tradeoff'|'recap',
  short: {en, my},                                 // stepper label + "Next: …"
  metrics: [{ id, value, unit?, health? }],        // e.g. p95 450 ms, hit 0 %, cpu 92 %, data fresh
  sceneState: {
    visible: NodeId[], mode: FlowMode, hitRate?, crawler?, extras?
  },
  tags?:  [{ anchor: NodeId|'free', at?: [x,y], tone: 'good'|'bad'|'note', en, my }],
  panel?: { title: {en,my}, lines: [{ en, my?, highlight? }] },
  body:   { en: Block[], my: Block[] },           // paragraphs (with **highlight** marks) or bullet list
  callout:{ kind: 'watch'|'key'|'good'|'next', en, my },
  changes?: [{ sign: '+'|'-'|'~', en, my }]
}
```
Steps:
1. Implement the schema plus `loadLesson(slug)`, `listLessons()` and `courseTree()`. Run validation at build. Invalid content must fail the build with a clear message (file, step, field).
2. `content/course.ts` holds the 40-lesson map from section 2. Lessons without a file show as "coming soon" (EN/MY) in the UI.
3. `generateStaticParams` for every locale × lesson × step.
4. Highlight syntax in body text: `**word**` renders as the green highlight. Parse it safely; no raw HTML from content.

**Acceptance:** `build` prerenders all routes. Breaking a field in a lesson file fails the build with a readable error. There are unit tests for the schema and loader.
**Commit:** `feat: typed lesson content schema and static loading`

---

### Task 6 — Scene engine
**Goal:** a reusable animated isometric stage that any lesson drives through `sceneState`.

Steps:
1. `components/scene/Stage.tsx`: a client component. SVG viewBox 640×420 with an isometric grid background. HTML overlay for tags and the panel, so Burmese text wraps and shapes correctly.
2. A node catalogue (each node is an isometric shape with base, side faces and a light top, coloured by theme tokens):
   `users` (platform with people), `client` (browser/phone), `app` (hex prism), `cache` (hex prism + optional memory bar), `db` (cylinder with a CPU badge that turns hot above 70%), `lb` (load balancer), `cdn`, `queue`, `worker`, `replica`, `shard`, `crawler`, `admin`. Start with the ones Caching needs. Add the rest as later lessons need them.
3. `lib/scene/geometry.ts`: positions and anchor points per node. Each lesson may override positions.
4. `lib/scene/flows.ts`: packet flows as data (a list of legs: from, to, packet type, duration, plus fork, ring, wait and fade options). Port every mode from the prototype: `nocache, cache(hitRate), stale, invalidate, evict, stampede, coalesce, crawl, bloom`. Database leg duration grows with DB load.
5. `lib/scene/engine.ts`: a requestAnimationFrame loop outside React state (draw packets into an SVG group by ref, no re-render per frame). Supports pause, resume and replay. Cap the packet count. When the tab is hidden, pause.
6. Metrics animate from the previous step's values to the current step's targets.
7. `prefers-reduced-motion`: no moving packets. Show static flow arrows and the final metric values.
8. Legend: request, response, cache miss, cache fill / write, invalidate, not found.

**Acceptance:** a dev-only route `/[locale]/dev/scene` shows every mode switchable from a dropdown. Animation runs at 60fps on a mid laptop with no React re-render per frame (check with React Profiler). Colours follow the active theme.
**Commit:** `feat: isometric scene engine with packet flows`

---

### Task 7 — Lesson player
**Goal:** the full lesson page, matching the prototype's behaviour.

Steps:
1. Layout: left column = lesson header (breadcrumb, title, chips for minutes/level/steps, summary), metric tiles, stage, legend with replay/pause, and the stepper. Right column = step card and "You'll learn". Below 960px, one column. Below 600px, tags and the panel move under the stage as a list.
2. Step card: kind pill, title, body, callout with icon, "What changed" list, Back / "Next: <short>" buttons, keyboard hint.
3. URL is the source of truth: `/[locale]/lessons/[slug]/[step]`. Back/Next use `router.push` without a full reload, and the stage keeps running.
4. Keyboard: ← → change step, `R` replays, `Space` pauses. Ignore keys while typing in an input.
5. The stepper scrolls the current step into view horizontally on mobile.
6. The last step shows the recap, plus a link to the next lesson (or "coming soon").
7. Progress: mark a lesson complete when its last step is reached, stored in localStorage via `lib/progress/storage.ts` (wrapped in try/catch).

**Acceptance:** every step is reachable by URL, button, keyboard and stepper. Refresh keeps the step. It works on a 375px screen. Axe shows no violations.
**Commit:** `feat: lesson player`

---

### Task 8 — Port the Caching lesson (13 steps)
**Goal:** the first real lesson, matching `reference/caching-prototype.html`.

Steps:
1. Create `content/lessons/scaling/caching.ts` with all 13 steps, EN and MY text, metrics, scene states, tags, panels, callouts and changes, taken from the prototype's data.
2. Visual check against the prototype on each step, in both languages and in each theme.
3. Fix any engine gaps this reveals (in the engine, not in the lesson file).

**Acceptance:** side-by-side with the prototype, every step tells the same story. Burmese reads naturally (the owner reviews it).
**Commit:** `feat(content): caching lesson`

---

### Task 9 — App shell and course pages
**Goal:** navigation across the whole course.

Steps:
1. Header: logo, search trigger (⌘K / Ctrl+K), locale switcher, theme switcher.
2. Sidebar drawer: 9 sections, collapsible, `done/total` per section, the current lesson highlighted, "coming soon" lessons visible but muted. Overall progress `n / 40` at the bottom.
3. Home `/[locale]`: course intro, a section grid with lesson cards (minutes, level, progress), and "continue where you left off".
4. `not-found` pages in both languages.

**Acceptance:** you can reach every lesson from home and from the sidebar. Progress shows correctly after finishing Caching.
**Commit:** `feat: app shell, sidebar and course home`

---

### Task 10 — Search
Client-side search (⌘K dialog) over lesson titles, summaries, step titles and callouts, in the active locale. Build a small static index at build time. Prefer no dependency; if you need fuzzy matching, use one small library. Arrow keys plus Enter open the result at the matching step.
**Commit:** `feat: command palette search`

---

### Task 11 — SEO and sharing
Per-page metadata (title, description, hreflang). `sitemap.ts` covers every locale × lesson × step. Dynamic OG images per lesson with `next/og` (title + section, themed with `paper`; Burmese titles need the Myanmar font loaded in the OG route). Add `robots.ts`.
**Commit:** `feat: seo metadata, sitemap and og images`

---

### Task 12 — Quality gate and CI
1. Vitest: schema, loader, digits, flows, and theme-token completeness.
2. Playwright smoke test: open `/en` and `/my`, go to Caching, step through all 13 steps with the keyboard, switch theme and locale mid-lesson.
3. GitHub Actions on PRs: install → lint → typecheck → test → build. Vercel still does the deploys.
4. Lighthouse budget: Performance ≥ 90 and Accessibility ≥ 95 on the lesson page.
**Commit:** `ci: tests and pull request checks`

---

### Task 13 — Lesson authoring (repeat once per lesson)
For **one lesson at a time** from the course map:
1. Outline 8–14 steps as a story: a concrete problem → the insight → the fix → the next problem the fix creates → … → recap. Each step changes the scene visibly.
2. Write the English text in our own words, short and concrete, with realistic numbers. Write the Myanmar text as natural spoken-tech Burmese, not word-for-word.
3. Define metrics per step (2–4 tiles that matter for this lesson), scene states, tags and panels.
4. If the lesson needs a new node or flow mode, add it to the engine with a dev-route demo first, in its own commit.
5. Validate with build, check each step in both languages, and ask the owner to review the Burmese before merging.
**Commit:** `feat(content): <slug> lesson`

Suggested order: Foundations → the rest of Scaling → Data & Storage → Communication → Reliability → Architecture → Security → Shipping → Whole Systems.

---

### Task 14 — Later (do not start without approval)
- **Practice:** short quizzes per lesson (data in the lesson file, results in localStorage).
- **Cheatsheets:** one printable page per section, generated from lesson recaps.
- **Design Lab:** a free canvas where the visitor drags nodes and runs a simulated load.
- **Accounts and progress sync:** only then add a hosted database (Turso, SQLite-compatible, via the Vercel Marketplace) plus auth. Until then, there is no database.

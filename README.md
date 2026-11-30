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

`lint`, `typecheck` and `build` must all pass before every commit.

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

## Routing

- `/` redirects to `/my` when the browser prefers Myanmar, otherwise `/en` (`src/proxy.ts`).
  Any other path without a locale prefix is redirected the same way.
- `/[locale]` is the course home; `/[locale]/lessons/[slug]/[step]` is the lesson player.
- Unknown pages under a locale use `app/[locale]/not-found.tsx`; URLs that match no route at all
  use `app/global-not-found.tsx` (bilingual), because the root layout sits under `[locale]`.

## Folder map

```text
src/
  app/
    [locale]/
      layout.tsx                      html/body per locale, fonts, header
      page.tsx                        course home
      not-found.tsx                   localised 404
      lessons/[slug]/[step]/page.tsx  lesson player
    global-not-found.tsx              404 for unmatched URLs
    sitemap.ts  robots.ts
  components/
    shell/    Header, Sidebar, ThemeSwitcher, LocaleSwitcher
    lesson/   LessonPlayer, StepCard, Stepper, MetricTiles, LearnList
    scene/    Stage, nodes/, PacketLayer, Tag, Panel
    ui/       Button, Chip, Callout, Kbd
  content/
    course.ts                         sections and lesson order
    lessons/<section>/<slug>.ts       one file per lesson
  lib/
    i18n/      config, dictionaries (en is the source type, my must match), digits, negotiate
    content/   schema, load, index
    scene/     engine, flows, geometry
    progress/  localStorage progress
    fonts.ts  site.ts
  styles/
    globals.css  tokens.css  themes/
  proxy.ts
reference/caching-prototype.html
.githooks/commit-msg
```

## Conventions

- **All UI strings come from the dictionaries** in `src/lib/i18n/dictionaries/`. Never hard-code
  English or Burmese in a component. Burmese is natural spoken-tech Burmese; technical terms
  such as *cache*, *database* and *request* stay in English.
- **All colours come from CSS variables** (`src/styles/tokens.css`, later `themes/`). No hex values
  in components or scene code.
- Accessibility: keyboard reachable, visible focus, `prefers-reduced-motion` respected, 44px
  touch targets.

## Commits

- [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `chore:`, `docs:`,
  `refactor:`, `test:`, `style:`, `ci:`. A summary line plus a short body, nothing else.
- **No AI attribution in commit messages or PR descriptions.** No `Co-Authored-By:` lines and no
  "Generated with …" lines. The `commit-msg` hook in `.githooks/` rejects them. `npm install`
  enables it through the `prepare` script (`git config core.hooksPath .githooks`).
- Never force-push to `main` and never rewrite pushed history.

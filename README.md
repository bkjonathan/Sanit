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

`lint`, `typecheck`, `test` and `build` must all pass before every commit.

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
  (plus `x-default` → English) with `localeAlternates(locale, path)`. Don't set `alternates` in a
  layout: metadata merges shallowly, so every child page would inherit the layout's canonical.

## Routing

- `/` redirects to the language picked in the switcher (cookie), else `/my` when the browser
  prefers Myanmar, else `/en` (`src/proxy.ts`). Any other path without a locale prefix is
  redirected the same way.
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
    i18n/      config, dictionaries (en is the source type, my must match), digits, format,
               paths, metadata, negotiate
    content/   schema, load, index
    scene/     engine, flows, geometry
    progress/  localStorage progress
    theme/     theme ids, init script, browser store
    fonts.ts  site.ts
  styles/
    globals.css  tokens.css (token contract)  themes/<id>.css  themes.test.ts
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

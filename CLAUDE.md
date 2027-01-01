# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start local Next.js dev server (Fast Refresh) at http://localhost:3000
- `npm run build` — production build
- `npm run start` — run a production build locally

The site is also deployed to Vercel; the stable Git Branch URL pattern is `arsendsgn-git-<branch>-arsen2317s-projects.vercel.app`. GitHub Actions builds a static export for GitHub Pages (`output: 'export'`, basePath `/arsendsgn`) when `GITHUB_ACTIONS=true`; locally/Vercel it runs as a normal Next.js app with no basePath.

## Architecture

- Next.js 14 App Router. Single root layout (`app/layout.js`) + homepage (`app/page.js`) composed of section components from `components/` (Hero, Intro, Skills, Cases, Footer, etc.), plus case study pages under `app/<name>/page.js` (e.g. `app/sber`, `app/vibes`, `app/tj`), routed at `/<name>` (no `/cases` prefix).
- Styling: CSS Modules per component/page (`*.module.css`) plus shared global styles and CSS variables in `app/globals.css`. Root font-size is `10px`, so `1rem = 10px` — keep this in mind when reading/writing clamp() and rem values.
- Key global CSS variables: `--bg-primary`, `--bg-secondary`, `--bg-darker`, `--bg-button`, `--bg-dark`, `--text-primary`, `--text-light`, `--r-xs`, `--r-lg`, `--px`.
- Reusable global classes defined in `globals.css`: `.badge` / `.badge.primary` / `.badge.button` (e.g. footer contact chips, skill tags), `.tag.square` / `.tag.pill` (the site alternates square and pill border-radius as a visual theme — keep that alternation when adding tags).
- `components/SiteHeader.js` is the shared header used across the homepage and case pages (handles nav, mobile menu, CV download).
- Case pages (e.g. `app/sber/page.js`) follow a two-column pattern: a left description/info panel and a right interactive slide deck. Slide navigation is driven by wheel/keyboard/touch handlers with a lock ref to prevent overlapping transitions, and GSAP (`gsap.context()` + `gsap.from()`) for entrance animations. Be careful with `gsap.from(..., { opacity: 0 })` on elements also controlled by React state/CSS transitions — a context revert/remount race can leave them stuck at `opacity: 0`; prefer relying on CSS transitions for state-driven visibility instead.
- Audio "fx" sound effects are loaded via `new Audio()` with `process.env.NEXT_PUBLIC_BASE_PATH` prefix and unlocked on first pointerdown (autoplay policy workaround); reused via `playFx`/`cloneNode().play()` on hover.

## Session rules (context budget)

- **NEVER take screenshots via Playwright/chromium-cli.** They blow up the context window. Verify changes by reading the code/CSS, not by rendering and screenshotting the page.
- **NEVER start the local dev server (`npm run dev`) or run `npm install`** unless there is no other way to diagnose a problem — and even then, ask the user for explicit permission first. The user reviews changes themselves via the Vercel preview deploy; a local run is redundant in almost all cases.
- **Before running anything that could burn a large number of tokens** (large greps/diffs across many files, large MCP dumps, installs, builds, multi-step exploration of unfamiliar areas, etc.), warn the user first and get their go-ahead.

## Typography

- `lib/typograph.js` (installed site-wide by `components/Typograph.js` in `app/layout.js`) puts non-breaking spaces after 1–2-letter words and short prepositions/conjunctions (RU + EN), before dashes and particles, and between numbers and words, via a MutationObserver — so copy in `lib/i18n.js` and components is written with normal spaces. Inputs/code/contenteditable are skipped; `data-no-typograph` opts an element out. `FKRasterGrotesk` now has Cyrillic and a no-break space, added by `scripts/raster-cyrillic/` (see its README; the original file is kept there).

## Vacations case (`app/vacations`)

- `public/vacations-demo/` is a static copy of the public showcase build of the vacation-service prototype (repo arsen2317/vacations, `npm run build:showcase` → copy `dist-showcase/` here). The real prototype on its subdomain stays behind a password; this copy has no KPI part, no AI API and no real data. Open it as `/vacations-demo/index.html` (`?lang=en` for English) — Next does not serve `index.html` for a bare folder. Screens in `public/images/vacations-*.webp` were captured from that build.
- Case metrics in `lib/i18n.js` (`caseVacations.metrics`): time on task (32 → 18 min) and support requests (~159/month incl. emails, −42%) are the user's real figures; eNPS (−9 → +22) was approved by the user as written. Don't add metrics the user hasn't given or approved.

## CSS gotchas

- Shrink-to-fit techniques (`align-self: flex-start`, `width: fit-content`, `display: table`) cannot make a box narrower than its content's max-content width (the longest unwrapped line). If a text box must wrap to a narrower width than its longest line, insert an explicit `<br />` to change what max-content is computed from, combined with `width: max-content; max-width: 100%`.

# Accessibility and performance audit

Baseline and fixes for the site pages named in kaleidl/kaleidl.github.io#71:
`/`, `/guide`, `/labels`, `/labels/spec`, `/playground`, `/blog`.

## Method

- Lighthouse 13 (headless Chrome, `--headless=new`) run through `npx lighthouse`
  against `astro preview` of a production build.
- Categories: performance, accessibility (axe-core checks), best practices, SEO.
- Run 2026-12-21, viewport: mobile, simulated throttling (Lighthouse defaults).

## Baseline (before the fixes)

| Page | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| `/` | 100 | 95 | 100 | 92 |
| `/guide` | 100 | 93 | 100 | 92 |
| `/labels` | 100 | 95 | 100 | 92 |
| `/labels/spec` | 100 | 92 | 100 | 92 |
| `/playground` | 96 | 96 | 100 | 92 |
| `/blog` | 100 | 100 | 100 | 92 |

Findings:

- `link-in-text-block` — prose links were distinguished from surrounding
  text only by colour (underline appeared on hover only).
- `color-contrast` — low-opacity `text-chalk-soft/40…60` text (guide and spec
  lesson numbers; playground line-number gutter and sequence tags; the
  sequence-explorer notes at `/70`) did not meet 4.5:1.
- SEO `link-text` — the nav/footer anchor text "Start" was flagged as
  non-descriptive.
- `/playground` CLS 0.106 — web-font swap reflow (the body paragraph moved
  when Spline Sans landed).
- `/playground` TBT 226 ms — the Vue island hydrated eagerly on load.

## Fixes

- Prose links (`main p/li/dd/td a`, except button-styled anchors) now carry
  an underline at rest and on hover (global.css).
- The playground textareas already carry associated `<label for>` labels; the
  result count and errors are announced through `role="status" aria-live="polite"`
  and `role="alert"`.
- All `text-chalk-soft/40…80` opacities raised to the full `text-chalk-soft`.
- `:focus-visible` outline (`2px solid facet-cyan`, offset 2px) added globally.
- Nav and footer link text "Start" → "Quickstart".
- Body and display fonts (Spline Sans, Fraunces) are preloaded in `Layout.astro`.
- The playground Vue island hydrates with `client:idle` instead of
  `client:load`; the LML parser remains a dynamic import, loaded on first LML
  activation (`src/lib/lml.ts`).

## After the fixes

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 100 | 100 | 100 | 100 | 758 ms | 0.032 | 0 ms |
| `/guide` | 100 | 100 | 100 | 100 | 756 ms | 0.000 | 3 ms |
| `/labels` | 100 | 100 | 100 | 100 | 762 ms | 0.000 | 1 ms |
| `/labels/spec` | 98 | 100 | 100 | 100 | 918 ms | 0.000 | 173 ms |
| `/playground` | 100 | 100 | 100 | 100 | 766 ms | 0.000 | 49 ms |
| `/blog` | 100 | 100 | 100 | 100 | 763 ms | 0.000 | 0 ms |

The spec page's lower performance score comes from its long document
(the full normative grammar is rendered inline); its accessibility and layout
stability are clean. Re-run this table after major page changes with:

```sh
npm run build && npx astro preview --port 4321
CHROME_PATH="…/Google Chrome" npx --yes lighthouse@13 http://127.0.0.1:4321/playground \
  --only-categories=performance,accessibility,best-practices,seo
```

## Scope

This baseline covers the six pages named in #71. Pages added since —
`/reference`, `/releases`, `/conformance`, `/faq`, `/examples` (+ per-standard
pages), `/start`, `/about`, `/licensing`, `/privacy`, `/terms` and the
`/fr` `/ja` `/zh` landings — are not in the Lighthouse table above. They share
the same `Layout.astro` and the global fixes recorded here (link underlines at
rest, `:focus-visible` outlines, full `text-chalk-soft` contrast), and the site
checks they pass automatically are `astro check` (type + markup lint), the
`node --test` suite (including the news, RSS and conformance checks) and
`npm run check:conformance` (every href resolves). Extend the audit set by
re-running the Lighthouse command above against those URLs and appending the
rows to this table.

## Structural checks across every route (2026-12-27)

`Layout.astro` now carries a skip-to-content link (visible on focus,
targeting `<main id="main" tabindex="-1">`), and `tests/a11y.test.mjs`
checks the structural basics on **every** built page under `dist/` rather
than the six Lighthouse rows: `html[lang]`, a non-empty `<title>` and meta
description, exactly one `<h1>`, the `main` landmark and the skip link.
The Lighthouse numbers above remain the performance baseline for the six
routes they cover; re-run that table for a page when its layout changes.

# AGENTS.md

Repository guide for coding agents working in **kaleidl.github.io**, the
documentation site at www.kaleidl.org for Kaleidl and MN 112 (the published
document labeling specification, LADL). Read this file and `CONTRIBUTING.md`
first.

## What this repository is

- The site and the documentation: the guide, label references, blog,
  playground, flavors and conformance pages, plus the agent-readable surfaces
  (`/agents`, `/llms.txt`, `/llms-full.txt`, Markdown twins, `/openapi.json`,
  catalog endpoints). There is no second docs tree.
- A static **Astro 7 + Vue 3 + Tailwind 4** site deployed to GitHub Pages by
  `.github/workflows/deploy.yml`; merging to `main` deploys.
- It **vendors** the TypeScript engine core from
  [kaleidl-ts](https://github.com/kaleidl/kaleidl-ts). Labeling behavior
  changes in [kaleidl-rs](https://github.com/kaleidl/kaleidl-rs) first, flows
  to kaleidl-ts, and is re-vendored here — never patched in the copy. The
  shared profiles and vectors live in
  [kaleidl-testsuite](https://github.com/kaleidl/kaleidl-testsuite).
- Node 22 or newer.

## Layout

| Path | What lives there |
| --- | --- |
| `src/pages/` | Astro routes: `guide`, `playground`, `labels/` (`spec`, `lml`, `explained`), `reference`, `flavors`, `conformance`, `agents`, `releases`, `performance`, `docs`, `start`, `solutions/`, `integrations`, `blog/`, `catalog/` endpoints; locales `fr/`, `ja/`, `zh/`; endpoints `openapi.json.ts`, `search-index.json.ts` |
| `src/lib/` | Vendored engine modules (`kaleidl-engine.ts`, `lml.ts`, `lml-artifact.ts`, `lml-writer.ts`, `builtins-data.ts`, `lint.ts`, `wasm-core.ts`, `wasm/`), data (`conventions.json`, `flavors.json`, `flavor-trees.json`, `openapi.json`), `VENDORED.json`, `agent-surfaces.ts`, site helpers |
| `src/components/`, `src/islands/`, `src/layouts/` | `LanguageLinks`, `LanguageTabs`; `Playground.vue`; `Layout`, `BlogPostLayout` |
| `scripts/` | `check-vendored.mjs`, `emit-newsml.mjs`, `emit-agent-surfaces.mjs`, `generate-og.mjs`, `site-conformance-check.mjs` |
| `tests/` | `node --test tests/*.test.mjs` — reads the **built** `dist/`, so build first |
| `public/`, `docs/` | `favicon.svg`, `grammars/`, `og/`, `rhoella-cldr/`, `robots.txt`, `schemas/` (vendored from kaleidl-testsuite), `.well-known/security.txt`; `accessibility.md`, `agent-surfaces.md` |
| `src/content/blog-archive/` | Archived blog posts; live posts are `src/pages/blog/` |

## Build and test

```sh
npm install
npm run dev                # astro dev
npm run check              # astro check
npm run build              # astro build, emit NewsML feed + agent surfaces
npm test                   # node --test tests/*.test.mjs over dist/
npm run check:vendored     # byte-exact vendored copies vs kaleidl-ts pins
npm run check:conformance  # site-conformance-check.mjs over dist/
npm run preview            # serve the built site
```

- `npm run build` runs `astro build`, `scripts/emit-newsml.mjs` and
  `scripts/emit-agent-surfaces.mjs`; CI then asserts
  `dist/news-data/newsml.xml` exists and runs `npm run check:conformance`.
- `npm run check:vendored` compares against a kaleidl-ts checkout and a
  kaleidl-testsuite checkout — set `KALEIDL_TS_DIR` and
  `KALEIDL_TESTSUITE_DIR` (CI checks out both and sets them) or keep
  `../kaleidl-ts` and `../kaleidl-testsuite` siblings; it verifies copies at
  the commits pinned in `src/lib/VENDORED.json` and the sha256-pinned built
  artifacts.
- Optional analytics: build with `PUBLIC_CF_BEACON_TOKEN=<Cloudflare Web
  Analytics token>` to load the cookie-less beacon on `/guide` and `/playground`
  only; off by default.

## Conventions

### Vendored and generated files — never hand-edit

- Files vendored or generated from kaleidl-ts (see each file's provenance
  header): `src/lib/kaleidl-engine.ts` (`src/index.ts`), `lml.ts`,
  `lml-artifact.ts`, `lml-writer.ts`, `builtins-data.ts`, `lint.ts`,
  `wasm-core.ts`, `presets.ts`; `conventions-data.ts` / `flavors-data.ts` are
  site bindings exposing the pinned catalogues. Re-vendor from the source.
- Built artifacts pinned by sha256 under `built` in `src/lib/VENDORED.json`:
  `src/lib/wasm/*` (from the npm `kaleidl` tarball), `src/lib/conventions.json`,
  `src/lib/flavors.json`, `src/lib/flavor-trees.json` (from kaleidl-testsuite
  `data/` and `vectors/documents/flavors/`). Re-vendor from the released
  artifacts, never edit.
- `public/schemas/` (the nine `*.schema.json` files and `index.json`,
  `kaleidl-schemas/1`) is vendored byte-for-byte from kaleidl-testsuite
  `schemas/` at the commit pinned under `testsuite` in
  `src/lib/VENDORED.json` (repo, commit, per-file sha256), verified by
  `npm run check:vendored`; the site serves it at the schemas' canonical
  `$id` URLs (`https://www.kaleidl.org/schemas/<file>`). Re-vendor, never
  hand-edit.
- `src/lib/label-manifest-context.json` is the JSON-LD context document
  for the vocabulary namespace `https://www.kaleidl.org/ns#`, served at
  `/ns/label-manifest.context.jsonld` by an Astro endpoint; edit it only
  alongside `src/pages/ns.astro` and the term tests in
  `tests/trust-surfaces.test.mjs`.
- `src/lib/openapi.json` mirrors kaleidl-ts `worker/openapi.json`; its
  provenance and refresh steps are in `docs/agent-surfaces.md`.
- Playground content follows the same rule: the default specimen and preset
  labels are engine output, not prose — verify a changed specimen against the
  engine before committing.

### Agent surfaces

- `src/lib/agent-surfaces.ts` is the single source of truth: `DOC_PAGES`,
  `AGENT_SECTIONS`, `SITE_FACTS`, `MACHINE_SURFACES`, `markdownTwinFor()`.
  `scripts/emit-agent-surfaces.mjs` renders `dist/<route>.md`,
  `dist/llms.txt` and `dist/llms-full.txt` from it at build time (build
  output — not committed); `src/pages/agents.astro` renders
  `MACHINE_SURFACES`; `tests/agent-surfaces.test.mjs` asserts the built
  output against it. A new documented page needs its `DOC_PAGES` entry and
  search-index entry.

### Commits and pull requests

- Commit style: imperative subject with a type prefix (`feat:`, `fix:`,
  `docs:`, `chore:`, `release:`) and the issue reference, e.g.
  `fix: ... (kaleidl/kaleidl.github.io#NNN)`. Match `git log --oneline`.
- **No AI attribution.** Commits carry the human author only: no
  `Co-authored-by:` trailers for tools or agents, no "Generated with ..."
  footers, no invented bot identities.
- **Stage explicitly.** Always `git add <explicit paths>`; never `git add -A`,
  `git add .` or `git add -u`. Check `git diff --cached --name-only` before
  committing; no `.claude/` path, worktree or local note may be staged.
- **Pull requests only.** Never commit to `main` (it deploys), never push to
  `main`, never push tags, never merge a PR. Branch from `main`, push, open a
  PR; CI must be green (check:vendored, check, build, test, conformance).
- Never delete source files you did not create; flag them instead. Tests
  cover every behavior change (`tests/`); assert built output and content,
  not implementation details.
- **Where to change what** — pages: `src/pages/`; shared components/islands:
  `src/components/`, `src/islands/`; agent surface data:
  `src/lib/agent-surfaces.ts`; build scripts: `scripts/`; provenance and
  pins: `src/lib/VENDORED.json`; docs: `docs/`.

## References

- [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) ·
  [docs/agent-surfaces.md](docs/agent-surfaces.md) ·
  [docs/accessibility.md](docs/accessibility.md)
- https://www.kaleidl.org · https://www.kaleidl.org/agents ·
  https://www.kaleidl.org/labels/spec
- MN 112 (LADL), the published specification: https://metanorma.github.io/docs/documents/112/document.html

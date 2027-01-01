# Agent-readable site surfaces

Implementation notes for kaleidl/kaleidl.github.io#173: `/llms.txt`,
`/llms-full.txt`, the Markdown twins, `/openapi.json` and the two profile
catalogue endpoints.

## Single source of truth

`src/lib/agent-surfaces.ts` defines the mapped routes (`DOC_PAGES`),
their sections (`AGENT_SECTIONS`), the key facts (`SITE_FACTS`), the
machine-readable file list (`MACHINE_SURFACES`) and `markdownTwinFor()`
for the `<link rel="alternate" type="text/markdown">` head link. Page
descriptions come from `SEARCH_PAGES`, and the catalogue names and counts
come from the vendored JSON catalogues and `builtins-data.ts`.

## Build pipeline

`npm run build` runs `astro build`, `scripts/emit-newsml.mjs` and then
`scripts/emit-agent-surfaces.mjs`. The latter extracts the built `<main>`
of each mapped `dist/<route>/index.html`, converts it to clean Markdown
(headings, paragraphs, lists, code blocks, tables and links; site chrome,
scripts, buttons and SVG icons are dropped) and writes
`dist/<route>.md`, `dist/llms.txt` and `dist/llms-full.txt`. The page's
own `<h1>` is moved to the top of the twin so every twin begins with a
heading that matches the live page.

`/openapi.json`, `/catalog/conventions.json` and `/catalog/flavors.json`
are Astro endpoints (`src/pages/openapi.json.ts`,
`src/pages/catalog/conventions.json.ts`, `src/pages/catalog/flavors.json.ts`)
that serve the vendored files byte-for-byte.

`tests/agent-surfaces.test.mjs` asserts the built output against
`agent-surfaces.ts` and the page sources.

## Provenance of `src/lib/openapi.json`

- Upstream: `kaleidl/kaleidl-ts`, path `worker/openapi.json`
- Commit: `98d61fba12ece9ecbaae05635f53b32f46f633fd` (2027-01-01, the merge
  of kaleidl/kaleidl-ts#176, release 0.1.33 — the file is byte-identical to
  the 0.1.32 snapshot: the dual-era MCP endpoint, the modern `2026-07-28`
  revision alongside the legacy initialize-based revisions, structured tool
  output, resources and prompts, from kaleidl/kaleidl-ts#161 and #162)
- sha256: `87bbdf6278bc1b17c66effc9def1fecc304f75dfb3208444e8c22a72f8edbfad`
- Paths: `/health`, `/label`, `/lint`, `/lint-document`, `/label-report`,
  `/compile`, `/validate`, `/sarif`, `/conventions`, `/conventions/{id}`,
  `/flavors`, `/flavors/{id}`, `/mcp`, `/openapi.json`
- OpenAPI version: 3.1.0. The Worker is self-hostable, or deployable to
  `api.kaleidl.org` with the owner-gated `deploy-worker.yml` workflow; the
  `api.kaleidl.org` hostname is not deployed yet.

To refresh: copy `worker/openapi.json` from the desired `kaleidl-ts`
commit into `src/lib/openapi.json`, update the provenance comment in
`src/pages/openapi.json.ts` and this file, and run `npm test`.

The catalogue endpoints serve `src/lib/conventions.json` and
`src/lib/flavors.json`, which are pinned byte-identically to
kaleidl/kaleidl-testsuite `data/conventions.json` and `data/flavors.json`
at `v0.1.16` by `src/lib/VENDORED.json` and `npm run check:vendored`.

## Trust and standards surfaces (kaleidl/kaleidl.github.io#178)

- **Canonical JSON Schemas**: `public/schemas/*.schema.json` and
  `public/schemas/index.json` (`kaleidl-schemas/1`), vendored byte-for-byte
  from `kaleidl/kaleidl-testsuite` at commit
  `71079025d30ee3bfa28bdb2fc2e5e62a2aa3842c` (the `v0.1.16` snapshot tag —
  the SMART Information Model 2.1 crosswalk docs; the schema bytes are
  unchanged from `v0.1.15`, which added the canonical `$id` URLs on every
  schema, the `schemas/index.json` catalogue, and the
  `conformance`/`index` entries carrying the JSON-LD label manifest
  conformance-kit mode from kaleidl-testsuite#163). Pinned
  in `src/lib/VENDORED.json` under `testsuite`
  (repo, commit, per-file sha256); `scripts/check-vendored.mjs` checks each
  file's sha256 and byte equality against `git show <commit>:schemas/<file>`
  in the testsuite checkout (`KALEIDL_TESTSUITE_DIR`, default the
  `../kaleidl-testsuite` sibling; CI checks out the repository). The build
  copies `public/schemas/` to `dist/schemas/`, so every canonical `$id`
  (`https://www.kaleidl.org/schemas/<file>`) and `/schemas/index.json`
  resolve; `src/pages/schemas.astro` renders the catalogue at `/schemas`.
  To refresh: re-vendor the files from the new testsuite commit, update the
  `testsuite` pins in `VENDORED.json`, and run `npm run check:vendored`
  followed by `npm run build && npm test`.
- **Vocabulary / JSON-LD context**: `src/lib/label-manifest-context.json`
  is the hand-authored term context for the namespace
  `https://www.kaleidl.org/ns#` (the terms of kaleidl-testsuite
  `schemas/label-manifest-jsonld.schema.json` and `docs/jsonld.md`,
  including the `sequence` / `labeller` aliases). The Astro endpoint
  `src/pages/ns/label-manifest.context.jsonld.ts` serves it at
  `https://www.kaleidl.org/ns/label-manifest.context.jsonld` with
  `application/ld+json`, and `src/pages/ns.astro` renders the vocabulary at
  `/ns`. Runtime JSON-LD output keeps its inline `@context`; the context
  document is what its `@vocab` resolves to.
- **`public/.well-known/security.txt`** (RFC 9116): the `Contact` URLs are
  the GitHub private vulnerability reporting URLs named in the
  repositories' `SECURITY.md` files (no email address is published;
  kaleidl-ruby, kaleidl-testsuite and this site route through kaleidl-rs).
  The `Expires` field is at most one year out — refresh it before it lapses.

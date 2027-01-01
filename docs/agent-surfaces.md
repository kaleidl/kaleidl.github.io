# Agent-readable site surfaces

Implementation notes for kaleidl/kaleidl.github.io#173: `/llms.txt`,
`/llms-full.txt`, the Markdown twins, `/openapi.json` and the two profile
catalogue endpoints, plus the discovery documents of
kaleidl/kaleidl.github.io#193 (`/.well-known/api-catalog` and
`/.well-known/ai-catalog.json`).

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
- Commit: `10e6d81378945943a521dbf3b79d1237179f271f` (2027-01-01, the merge
  of kaleidl/kaleidl-ts#184, release 0.1.35 — OpenAPI 3.2.1, 56,396 bytes:
  the dual-era MCP endpoint (the modern `2026-07-28` revision alongside the
  legacy initialize-based revisions, structured tool output, resources and
  prompts, and the MCP Apps extension capability
  `capabilities.extensions["io.modelcontextprotocol/ui"]`; #161, #162,
  #177), the SEP-2127 Server Card route `GET /mcp/server-card` (#177; the
  `ServerCard` schema gains the `icons` property — the same list
  `server.json` declares) and the REST routes)
- sha256: `fedde3fc7060a89c47afb6a8c6bb1f6df401bcba7559d3042c32d9b39c5dda6b`
- Paths (15): `/health`, `/label`, `/lint`, `/lint-document`,
  `/label-report`, `/compile`, `/validate`, `/sarif`, `/conventions`,
  `/conventions/{id}`, `/flavors`, `/flavors/{id}`, `/mcp`,
  `/mcp/server-card`, `/openapi.json`
- OpenAPI version: 3.2.1. The Worker is self-hostable, or deployable to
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

## Discovery well-known documents (kaleidl/kaleidl.github.io#193)

Two static files under `public/.well-known/` extend the site's machine
surface to the two current discovery standards. Both are listed in
`MACHINE_SURFACES` (so `/agents` renders them in its Machine-readable
surfaces table and its Discovery note), linked from `/llms.txt` and
`/llms-full.txt`, and copied into `dist/.well-known/` by the build (the
deploy workflow sets `include-hidden-files: true` on the Pages artifact, so
dot paths deploy — the same mechanism as `security.txt`).

- **`public/.well-known/api-catalog`** (RFC 9727, IETF Standards Track):
  a Linkset JSON document (`application/linkset+json`) with one link target
  anchored at the API endpoint `https://api.kaleidl.org` — `service-desc`
  points at the site's live OpenAPI copy `https://www.kaleidl.org/openapi.json`
  (`application/json`) and `service-doc` at
  `https://www.kaleidl.org/integrations/` (`text/html`). GitHub Pages serves
  extensionless files with a generic content type, so `/.well-known/api-catalog`
  is served as `application/octet-stream`; the body is still valid
  Linkset JSON (RFC 9727 §4.2), and there is no header control on GitHub Pages.
- **`public/.well-known/ai-catalog.json`** (AI Catalog v0.9, a Release Candidate
  for v1.0): `{ "specVersion": "0.9", "entries": [ ... ] }` with
  one entry — `identifier` `urn:air:kaleidl.org:mcp:kaleidl`,
  `displayName` `Kaleidl`, `type` `application/mcp-server-card+json`,
  `version` `0.1.35` — whose `data` is the exact SEP-2127 MCP Server Card
  that kaleidl-ts 0.1.35 serves at `https://api.kaleidl.org/mcp/server-card`
  (`$schema` `https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json`,
  `name` `io.github.kaleidl/kaleidl`, `icons` with the site favicon
  `https://www.kaleidl.org/favicon.svg`, `remotes` with the `streamable-http`
  URL `https://api.kaleidl.org/mcp` and `supportedProtocolVersions`
  `["2026-07-28", "2025-11-25", "2025-06-18", "2025-03-26"]`). The entry
  `version` MUST equal the card's `version` (AI Catalog v0.9 multi-version
  rule).
- Tests: `tests/well-known.test.mjs` parses both files (and their
  `dist/.well-known/` copies) and asserts the Linkset anchor / `service-desc`
  and the AI Catalog `specVersion`, entry `type` / `version` and inline
  `data` against the Server Card.

To refresh the AI Catalog: when the Server Card version changes with a
kaleidl-ts release, update the entry `version` and both `version` fields
inside `data` (the card and the AI Catalog entry move together), and run
`npm run build && npm test`.

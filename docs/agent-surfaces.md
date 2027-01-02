# Agent-readable site surfaces

Implementation notes for kaleidl/kaleidl.github.io#173: `/llms.txt`,
`/llms-full.txt`, the Markdown twins, `/openapi.json` and the two profile
catalogue endpoints, plus the discovery documents of
kaleidl/kaleidl.github.io#193 (`/.well-known/api-catalog` and
`/.well-known/ai-catalog.json`), the ARD 1.0 document
(`/.well-known/ard.json`, #198), the Agent Skills well-known discovery
index (`/.well-known/agent-skills/`, #199) and the WebMCP browser tools on
the playground (#200).

## Single source of truth

`src/lib/agent-surfaces.ts` defines the mapped routes (`DOC_PAGES`),
their sections (`AGENT_SECTIONS`), the key facts (`SITE_FACTS`), the
machine-readable file list (`MACHINE_SURFACES`) and `markdownTwinFor()`
for the `<link rel="alternate" type="text/markdown">` head link. Page
descriptions come from `SEARCH_PAGES`, and the catalogue names and counts
come from the vendored JSON catalogues and `builtins-data.ts`.

It is also the single source of truth for the agent discovery documents:
`MCP_SERVER_CARD` (the exact SEP-2127 Server Card kaleidl-ts 0.1.37
serves), `MCP_TOOL_NAMES` (the twelve read-only MCP tools, in
`tools/list` order), `ARD_REPRESENTATIVE_QUERIES`,
`MCP_CATALOG_ENTRY`, `AI_CATALOG_DOCUMENT` (AI Catalog 0.9),
`ARD_DOCUMENT` (ARD 1.0), and the Agent Skills discovery constants
(`AGENT_SKILLS_SCHEMA`, `AGENT_SKILL_NAME`, `AGENT_SKILL_URL`,
`agentSkillsIndex(digest)`). `scripts/emit-agent-surfaces.mjs` writes the
documents from these constants into both `public/.well-known/` (the
checked-in source copy) and `dist/.well-known/` (the served copy) on
every `npm run build`; the Server Card is therefore inlined identically in
`ai-catalog.json` and `ard.json`, and its version equals both entry
`version` values.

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
- Unchanged at kaleidl-ts 0.1.36 (`9016d3479cdf0c34e2073743daae35b9e306135c`)
  and 0.1.37 (`9142a71ade9bddcba32ac8416fba3267aa276828`):
  `worker/openapi.json` is byte-identical to the 0.1.35 file, so the
  site keeps the 0.1.35 provenance commit and the same sha256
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
at `v0.1.18` by `src/lib/VENDORED.json` and `npm run check:vendored`.

## Trust and standards surfaces (kaleidl/kaleidl.github.io#178)

- **Canonical JSON Schemas**: `public/schemas/*.schema.json` and
  `public/schemas/index.json` (`kaleidl-schemas/1`), vendored byte-for-byte
  from `kaleidl/kaleidl-testsuite` at commit
  `7e07763d0b0400a862dc03daf66f40b43925b755` (the `v0.1.18` snapshot tag —
  the schemas are byte-identical to `v0.1.17`, which added the new
  `compiled-profile.schema.json`, the `kaleidl-profile-compiled/1`
  cache envelope with canonical `$id`
  `https://www.kaleidl.org/schemas/compiled-profile.schema.json` and the
  tenth schema in `schemas/index.json`; the earlier schemas are unchanged
  from `v0.1.16`, which carried the SMART Information Model 2.1 crosswalk
  docs and the canonical `$id` URLs, and the `schemas/index.json`
  catalogue with the JSON-LD label manifest conformance-kit mode from
  kaleidl-testsuite#163). Pinned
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
  `version` `0.1.37`, `representativeQueries` (the 2–5 discovery queries)
  and `capabilities` (the twelve MCP tool names) — whose `data` is the exact
  SEP-2127 MCP Server Card that kaleidl-ts 0.1.37 serves at
  `https://api.kaleidl.org/mcp/server-card` (`$schema`
  `https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json`,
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
kaleidl-ts release, update `MCP_SERVER_CARD` in `src/lib/agent-surfaces.ts`
(the entry `version` follows the card automatically), run `npm run build`
(which re-emits `ai-catalog.json` and `ard.json` into `public/` and
`dist/`) and `npm test`; keep the test's independent `EXPECTED_SERVER_CARD`
literal in step.

## ARD 1.0 discovery document (kaleidl/kaleidl.github.io#198)

ARD 1.0 (Agentic Resource Discovery, 2026-12-17) supersedes AI Catalog 0.9
for discovery: consumers MUST fetch both `/.well-known/ai-catalog.json`
and `/.well-known/ard.json` and honour `rel="ai-catalog"` and
`rel="ard"` (HTTP `Link` or HTML `<link>`), and `robots.txt` supports the
`Agentmap:` directive.

- **`public/.well-known/ard.json`** (emitted by
  `scripts/emit-agent-surfaces.mjs` from `ARD_DOCUMENT`): an
  `application/ai-catalog+json` document — the `ArdManifest` shape
  `spec/schemas/ard-entry.schema.json` defines: `entries` (the same
  single entry as `ai-catalog.json`), `specVersion` `1.0`, an optional
  `host` (`displayName` `Kaleidl`, `identifier` `https://www.kaleidl.org`,
  `documentationUrl` `https://www.kaleidl.org/agents`) and the ARD JSON-LD
  base context `"@context": "https://agenticresourcediscovery.org/context/v1"`
  (both top-level and on the entry). The entry is the AI Catalog entry plus
  that `@context`: `identifier` `urn:air:kaleidl.org:mcp:kaleidl`,
  `displayName` `Kaleidl`, `description`, `type`
  `application/mcp-server-card+json`, `version` `0.1.37`,
  `representativeQueries` (5 natural-language queries),
  `capabilities` (the 12 MCP tool names) and `data` (the exact Server
  Card, no `url` — exactly one of value-or-reference).
- **`public/.well-known/ai-catalog.json`** carries the same
  `representativeQueries` and `capabilities` on its entry (keeping
  `specVersion` `0.9` for AI Catalog).
- **Head links**: `src/layouts/Layout.astro` emits
  `<link rel="ai-catalog" href="/.well-known/ai-catalog.json">` and
  `<link rel="ard" href="/.well-known/ard.json">` on every page.
- **`public/robots.txt`** declares
  `Agentmap: https://www.kaleidl.org/.well-known/ard.json`.
- Both documents are listed in `MACHINE_SURFACES` (so `/agents` and its
  Markdown twin render them) and linked from `/llms.txt` and
  `/llms-full.txt`.
- Tests: `tests/well-known.test.mjs` asserts the ARD shape, the shared
  entry fields, the inline Server Card, the head links in the built pages,
  the `Agentmap` line and the generated files' byte identity between
  `public/` and `dist/`.

## Agent Skills well-known discovery (kaleidl/kaleidl.github.io#199)

The site serves the Agent Skills discovery index defined by the Cloudflare
`agent-skills-discovery-rfc` v0.2.0 (`/.well-known/agent-skills/`):

- **`public/.well-known/agent-skills/index.json`** — emitted by
  `scripts/emit-agent-surfaces.mjs` from `agentSkillsIndex(digest)`:
  `$schema` `https://schemas.agentskills.io/discovery/0.2.0/schema.json`,
  `skills` with one entry — `name` `kaleidl-labeling`, `type` `skill-md`,
  `description` (matching the SKILL.md frontmatter), `url`
  `/.well-known/agent-skills/kaleidl-labeling/SKILL.md` and `digest`
  `sha256:<hex>` computed from the exact served `SKILL.md` bytes on every
  build, so the index cannot drift from the artifact.
- **`public/.well-known/agent-skills/kaleidl-labeling/SKILL.md`** —
  byte-identical to kaleidl-ts `skills/kaleidl-labeling/SKILL.md` at the
  pinned commit `9142a71ade9bddcba32ac8416fba3267aa276828` (0.1.37; 12,654
  bytes, sha256
  `4c00352873292f030b1190dd0b986601d8be35b68b0e5e26aab0b8fd2cd063bf`;
  the index carries it as
  `sha256:4c00352873292f030b1190dd0b986601d8be35b68b0e5e26aab0b8fd2cd063bf`).
  Pinned in `src/lib/VENDORED.json` under `files` and
  checked byte-for-byte by `npm run check:vendored`; never hand-edit.
  The build copies the static file from `public/` to `dist/` (Astro), and
  `emit-agent-surfaces.mjs` writes the same bytes to
  `dist/.well-known/agent-skills/kaleidl-labeling/SKILL.md` so the served
  artifact always equals the index digest.
- Listed in `MACHINE_SURFACES`, `/agents`, `/llms.txt` and `/llms-full.txt`.
- Tests: `tests/well-known.test.mjs` (index schema, fields and digest) and
  `tests/agent-surfaces.test.mjs` (sha256 of the served `SKILL.md` equals
  the index digest; `public/` and `dist/` copies byte-identical; the
  frontmatter `name` and `description` match the index; the kaleidl-ts
  source copy matches when checked out).

## WebMCP browser tools on the playground (kaleidl/kaleidl.github.io#200)

`src/lib/webmcp.ts` is a pure module exporting the five read-only WebMCP
tool definitions (`createWebMcpTools()`, names in
`WEBMCP_TOOL_NAMES`: `label_document`, `lint_document`,
`validate_profile`, `explain_label`, `format_lml`) and
`registerWebMcpTools()`, which feature-detects the evolving WebMCP
surfaces in order and returns a handle to unregister:

1. `navigator.modelContext.registerTool` (flat `ModelContextTool` shape,
   `{ signal }` options);
2. `document.modelContext.registerTool` (the same shape);
3. `window.toolManager.registerTool` (the current WebMCP draft:
   `naturalLanguageProperties` carries `title`, `description`,
   `inputSchema`, `outputSchema` and `effectHint`/`outputTrustHint`/
   `audienceHint` annotations, and an `AbortSignal` unregisters the tool);
4. `provideContext({ tools })` on whichever model context exposes it.

Every detection and registration step runs inside try/catch: with no
WebMCP surface (or a rejected registration) the helper is a no-op and the
playground page behaves exactly as before. `unregister()` aborts the
signals, calls `unregisterTool(name)` when the API offers it, or clears
the provided context, and is idempotent.

The tools run on the same browser engine the playground uses
(`src/lib/wasm-engine.ts` — the kaleidl-rs core compiled to WebAssembly),
loaded lazily on the first tool call and shared with the playground's own
core; where WebAssembly is unavailable the vendored TypeScript port is the
fallback. YAML profiles parse in-process as in the playground; LML goes
through the core's grammar (or `loadLml` in the TypeScript fallback); the
CLDR plural tables are attached to the core from memory when fetched.

Tool inputs mirror the MCP server (`profile`, `format: "lml" | "yaml"`
defaulting to LML, `document` as a JSON tree or JSON string, optional
`labels` vocabulary); every tool declares JSON Schema 2020-12
`inputSchema`/`outputSchema` with `additionalProperties: false` and
`readOnlyHint`/`idempotentHint`/`openWorldHint` annotations and returns
structured JSON:

| Tool | Input | Result |
| --- | --- | --- |
| `label_document` | `{ profile, document, labels?, format? }` | `{ labels: { id: { assignment, reference } }, manifest: { id: ManifestEntry } }` |
| `lint_document` | `{ document }` | `{ findings: [{ code, severity, element, message }] }` |
| `validate_profile` | `{ profile, format? }` | `{ valid: true, instances, errors: [] }` or `{ valid: false, errors: [{ code, message }] }` |
| `explain_label` | `{ profile, document, element_id, labels?, format? }` | the element's manifest record |
| `format_lml` | `{ profile, format? }` | `{ lml }` |

`src/islands/Playground.vue` registers the tools on mount and unregisters
them on unmount. `tests/webmcp.test.mjs` mocks each WebMCP surface, checks
the tool names, schemas and annotations, asserts registration/unregistration
behaviour (including the no-API no-op), and calls each tool through the
engine to check the structured results. The tools are documented on
`/agents` (`#webmcp`), in `/llms.txt` and here; `/playground` itself stays
free of any required WebMCP output.

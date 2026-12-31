---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl in 2027: one profile, every label — for standards bodies, publishers, and AI agents"
date: 2026-12-31
image: /og/blog/2026-12-31-kaleidl-2027-labeling-for-standards-and-agents.png
description: "Document labeling is becoming machine-readable at both ends: standards are moving to standards-as-data, and documentation is read by agents through MCP, llms.txt and Agent Skills. Here is how Kaleidl fits the 2027 landscape — the JSON-LD manifest export, the hosted MCP endpoint, the Agent Skill, the new site IA and agent-readable surfaces, and the Directives Part 2 clause-prefixed variant."
keywords:
  - kaleidl
  - 2027
  - mn 112
  - ladl
  - labeling
  - standards as data
  - smart standards
  - mcp
  - llms.txt
  - json-ld
  - agent skill
authors:
  - Kaleidl Team
---

Two shifts are converging on the same artifact: the label — the "Clause 1", "Annex A", "Figure 1-1", "(A.1)" that a document hangs its cross-references on.

On one side, standards are moving toward **standards-as-data**: the ISO/IEC Directives single aligned edition (2026), online standards development (OSD) as the authoring platform, the SMART Information Model 2.0 (May 2026) and the SMART Content API. In that world a label cannot be only a rendered string in a PDF — it has to be structured, addressable data that a pipeline can export, link and re-check.

On the other, documentation is increasingly **written for agents as much as for people**: Model Context Protocol (MCP) servers that expose tools, `llms.txt` indexes and Markdown twins instead of HTML chrome, and Agent Skills that teach a coding assistant a workflow. An agent that cites a clause needs the same thing a standards pipeline needs — a deterministic label with a stable address, computed the same way every time.

Kaleidl is built for both. One declarative MN 112 (LADL) profile, authored once in LML or YAML, computes every label, cross-reference form, anchor and manifest record identically in Rust, Python, TypeScript and Ruby — and the published [MN 112 specification](/labels/spec) is the contract every runtime is measured against. This post is the 2027 picture: what Kaleidl is, what shipped this cycle, and how to adopt it.

Kaleidl is an independent open source project. It is not affiliated with, endorsed by, or approved by ISO or IEC; MN 112 is a published specification in the Metanorma documentation series, not an ISO or IEC standard. ISO, IEC, OSD and SMART are named only to describe the landscape the project is designed for.

## The USP: one profile, every label

A labeling scheme lives in exactly one place. Contexts say where a scheme applies, labellers say what gets a label and from which sequence, templates say what the label looks like, and conditions select between templates from the final sibling counts. The engine plans and counts first, then renders the assignment form and the reference form — "Clause 1" on first-level references, bare "1.1" below — and the same profile carries 34 built-in sequences, CLDR-pluralised label words through Fluent catalogs, and user-declared sequences and expansion rules.

What makes it usable as infrastructure:

- **Explainable.** Every label carries a manifest record — hierarchical path, sequence value, position, labeller id and anchor — so a citation can be audited and an export can address the element by a stable fragment.
- **Conformance-verified.** Every runtime is checked against the same corpus: 66 vector tree sets and 71 expected artifacts at kaleidl-testsuite v0.1.13, across six built-in runtimes (the Rust core, Python, TypeScript, native Ruby, the pure-Ruby reference and the WebAssembly build), with no skips — plus a seeded differential fuzzer that diffs every runtime row pairwise.
- **Catalogue-backed.** Seven convention profiles (`kaleidl-conventions/1`: IETF RFC, IEEE-SA, legal, patents, academic, book and Markdown documentation) and 36 Metanorma flavor profiles (`kaleidl-flavors/1`) ship with the runtimes and are live-labeled on the site's [conventions](/examples/conventions) and [flavors](/flavors) pages.
- **Embedded everywhere.** Native packages on npm, PyPI, crates.io and RubyGems, a WebAssembly build, a stable C ABI, a unified CLI, an LSP, a twelve-tool MCP server and a self-hostable Worker API.

See [Why Kaleidl](/why) for the full comparison with hand-maintained counters, and the [solutions pages](/solutions) for what this means per audience: [standards bodies](/solutions/standards-bodies), [enterprise documentation](/solutions/enterprise-documentation), [publishing and tooling](/solutions/publishing-tooling), and [AI and agents](/solutions/ai-agents).

## What shipped

### JSON-LD label manifest: the label as addressable data

The label manifest already recorded, for every labeled element, its assignment, reference, hierarchical path, sequence value, position, labeller id and anchor. The new export projects that same record into a JSON-LD envelope, schema **`kaleidl-label-manifest-jsonld/1`**, so standards pipelines and agents get a machine-readable addressing layer:

```json
{
  "@context": {
    "@vocab": "https://www.kaleidl.org/ns#",
    "labels": { "@container": "@list" }
  },
  "@type": "LabelManifest",
  "schema": "kaleidl-label-manifest-jsonld/1",
  "labels": [
    {
      "@type": "ElementLabel",
      "element": "scope",
      "assignment": "1",
      "reference": "Clause 1",
      "hierarchical": "1",
      "sequence_value": "1",
      "position": 1,
      "labeller_id": "clause_labeller",
      "anchor": null
    }
  ]
}
```

Each entry is a typed node in the kaleidl vocabulary, and `anchor` doubles as a stable fragment identifier — W3C Web Annotation / SMART Information Model 2.0 style targeting. The projection is **derived only**: it adds no labeling semantics and re-shapes the existing manifest deterministically. It is not yet a conformance-kit runner mode; instead it is pinned per runtime against the committed fixtures (`golden-tree-manifest-jsonld.json` and `anchors-tree-manifest-jsonld.json`) and the schema (`schemas/label-manifest-jsonld.schema.json`), both generated from the manifest maps by `tools/build_jsonld_manifest.py --check` in kaleidl-testsuite ([kaleidl/kaleidl-testsuite#152](https://github.com/kaleidl/kaleidl-testsuite/pull/152)).

It is merged on the main branch of all five runtimes, ahead of the next fleet release:

- Rust core: `result.manifest_jsonld()` / `manifest_jsonld_json()`, the wasm `manifest_jsonld` export, and `kaleidl label --format jsonld` ([kaleidl/kaleidl-rs#162](https://github.com/kaleidl/kaleidl-rs/pull/162))
- TypeScript: `result.manifestJsonLd()` / `manifestJsonLdJson()`, `WasmCore#manifestJsonLd`, and `--format jsonld` ([kaleidl/kaleidl-ts#158](https://github.com/kaleidl/kaleidl-ts/pull/158))
- Python: `manifest_jsonld()` / `manifest_jsonld_json()` and `--format jsonld` ([kaleidl/kaleidl-py#131](https://github.com/kaleidl/kaleidl-py/pull/131))
- Native Ruby runtime: `Result#manifest_jsonld` / `#manifest_jsonld_json`, `Engine#manifest_jsonld`, `Kaleidl::ManifestJsonld` and `--format jsonld` ([kaleidl/kaleidl-ruby#170](https://github.com/kaleidl/kaleidl-ruby/pull/170))
- Pure-Ruby reference: `Kaleidl::ManifestJsonld` and `--format jsonld` ([kaleidl/kaleidl#135](https://github.com/kaleidl/kaleidl/pull/135))

The schema, fixtures and documentation live in kaleidl-testsuite (`docs/jsonld.md`).

### The hosted MCP endpoint

`kaleidl mcp` has shipped a stdio Model Context Protocol server in the npm package: newline-delimited JSON-RPC 2.0, no SDK, no network, twelve read-only tools (`validate_profile`, `lint_profile`, `label_document`, `format_lml`, `list_sequences`, `explain_label`, `lint_document`, `label_report`, `list_conventions`, `get_convention`, `list_flavors`, `get_flavor`).

The Worker in kaleidl-ts now serves the same twelve tools over MCP Streamable HTTP at **`POST /mcp`** ([kaleidl/kaleidl-ts#157](https://github.com/kaleidl/kaleidl-ts/pull/157)): stateless JSON-RPC 2.0 on one endpoint, sharing the `kaleidl mcp` tool registry, negotiating the MCP protocol revisions 2025-11-25, 2025-06-18 and 2025-03-26, with no `Mcp-Session-Id` and no SSE stream. `GET` and `DELETE /mcp` answer 405 with `Allow: POST`.

To be precise about availability: the Worker source is self-hostable — `cd worker && npx wrangler dev` serves it at `http://localhost:8787/mcp`, and `npx wrangler deploy` puts it on your own account. The `api.kaleidl.org` hostname is **not deployed yet**. The same goes for the REST routes (`/label`, `/lint`, `/lint-document`, `/label-report`, `/compile`, `/validate`, `/sarif`, `/conventions`, `/flavors`), all described by the OpenAPI 3.1 document at `worker/openapi.json`.

### Agent distribution: Agent Skill, AGENTS.md, MCP Registry manifest

[kaleidl/kaleidl-ts#156](https://github.com/kaleidl/kaleidl-ts/pull/156) added the files an agent or coding assistant needs to discover and use Kaleidl:

- **Agent Skill** — [`skills/kaleidl-labeling/SKILL.md`](https://github.com/kaleidl/kaleidl-ts/blob/main/skills/kaleidl-labeling/SKILL.md) in the open SKILL.md format: when to use Kaleidl, installing and running the CLI, the twelve MCP tools, TypeScript library usage, pitfalls and a verification step. It is included in the npm package's published `files` (it lands with the next npm release) and can be installed straight from the repository with `npx skills add kaleidl/kaleidl-ts`.
- **AGENTS.md** — the repository guide for coding agents working on Kaleidl itself: layout, build and test commands, and conventions.
- **MCP Registry manifest** — [`server.json`](https://github.com/kaleidl/kaleidl-ts/blob/main/server.json) for the npm stdio server: name `io.github.kaleidl/kaleidl`, npm package `kaleidl`, `npx -y kaleidl mcp`. The manifest is published to the MCP Registry once the matching npm version is live.
- **docs/agents.md** — the index of every agent surface with install and reach instructions.

### The site: new IA and agent-readable surfaces

The site itself was rebuilt around reader goals ([kaleidl/kaleidl.github.io#172](https://github.com/kaleidl/kaleidl.github.io/issues/172)): a seven-item top navigation, a grouped footer, and new pages for [Why](/why), [Solutions](/solutions), [Docs](/docs) and [Agents](/agents), with breadcrumb, Organization, SoftwareApplication and FAQPage structured data and a search index covering every page.

This update ([kaleidl/kaleidl.github.io#173](https://github.com/kaleidl/kaleidl.github.io/issues/173)) makes the site readable by agents without scraping HTML chrome:

- [`/llms.txt`](/llms.txt) — the llmstxt.org index: summary, key facts and every page grouped by task.
- [`/llms-full.txt`](/llms-full.txt) — every documentation page's Markdown twin in one document, each preceded by its source URL.
- **Markdown twins** — every documented page served as Markdown at the same path with a `.md` suffix (for example [`/why.md`](/why.md), [`/agents.md`](/agents.md), [`/labels/spec.md`](/labels/spec.md)), generated deterministically from the built HTML so they never drift, with a `<link rel="alternate" type="text/markdown">` head link on each mapped page.
- [`/openapi.json`](/openapi.json) — the OpenAPI 3.1 description of the Worker API, vendored from kaleidl-ts `worker/openapi.json` (now including `POST /mcp`).
- [`/catalog/conventions.json`](/catalog/conventions.json) and [`/catalog/flavors.json`](/catalog/flavors.json) — the 7 convention profiles and 36 Metanorma flavor profiles as JSON.
- `robots.txt` now carries explicit `Allow: /` groups for the major AI crawlers alongside the sitemap.

The [Agents](/agents#machine-readable) page lists all of them.

### The Directives Part 2 clause-prefixed variant

The 2021 edition of the ISO/IEC Directives, Part 2 permits an alternative clause-prefixed numbering system for figures, tables and formulae (27.3, 28.3.1, 29.3): a clause-number prefix, a hyphen separator and the sequence within the clause — Figure 1-1, Table 1-1, Formula (1-1). kaleidl-testsuite main now carries the variant profile and its vectors ([kaleidl/kaleidl-testsuite#154](https://github.com/kaleidl/kaleidl-testsuite/pull/154)): `iso_iec_clause_prefixed_label_style` (LML and YAML) and the `clause-prefixed-tree` document with its expected labels, alongside the updated validation matrix in `docs/directives-part2-validation.md`.

The same document records the edition status: Amendment 1 to Part 2:2021 (2026), "Management system standards", replaces Clause 35 and does not change the numbering rules; Part 1:2026 is in force from 2026-10-05; and a new Part 2 edition is expected in 2027. On testsuite main the corpus is now 67 vector tree sets and 74 expected artifacts (the clause-prefixed labels plus the two JSON-LD fixtures) ahead of the next testsuite tag; the site's [conformance page](/conformance) is built against the tagged v0.1.13 snapshot (66 and 71).

## How to adopt

Start with the [quickstart](/start) or the [guide](/guide), or try the [playground](/playground) in the browser.

Install the runtime that fits your stack — the fleet moves in lockstep (currently `kaleidl-rs`, `kaleidl-py` and `kaleidl-ts` at 0.1.30, `kaleidl-ruby` at 0.1.41, the pure-Ruby reference at 0.1.32, and kaleidl-testsuite at v0.1.13):

```
gem install kaleidl        # Ruby — native magnus runtime, prebuilt gems
pip install kaleidl        # Python — PyO3 wheels, pure-Python fallback
cargo add kaleidl          # Rust  — the core engine crate
npm install kaleidl        # TypeScript — browser and Node
```

Pick a profile from the catalogues with `kaleidl profile list` (or `--flavors` for the 36 Metanorma flavors) and start one with `kaleidl init <convention>` or `kaleidl init --flavor <id>`. If you answer to a standards body, read the [standards bodies solution page](/solutions/standards-bodies) for the Directives Part 2 validation matrix; if you build authoring or publishing tools, see [publishing and tooling](/solutions/publishing-tooling).

For agents and agent builders:

```sh
npx -y kaleidl mcp                              # the stdio MCP server, twelve tools
claude mcp add kaleidl -- npx -y kaleidl mcp    # register it with Claude Code
npx skills add kaleidl/kaleidl-ts               # the Agent Skill
```

A remote client can point at the Worker's `/mcp` route once you self-host it (`npx wrangler dev` in `kaleidl-ts/worker`); an agent reading the site should fetch [`/llms.txt`](/llms.txt) and the Markdown twins first.

For standards-as-data pipelines, `kaleidl label --format jsonld PROFILE DOCUMENT` emits the JSON-LD manifest with one `ElementLabel` per labeled element, in document order, its `anchor` ready to serve as a fragment identifier. The schema and fixtures are in kaleidl-testsuite, and every runtime's export is pinned to them.

And if you are implementing a labeling engine yourself, the conformance kit — `tools/conformance.py` and `tools/badge.py` in kaleidl-testsuite — checks any runtime row against the same corpus and writes the deterministic `kaleidl-conformant.svg` badge. See [Conformance](/conformance) and [Integrations](/integrations).

## Looking at 2027

The 2027 question for standards bodies, publishers and agents is the same question: when a document says "see 4.2", where does "4.2" come from, and can a machine check it? Kaleidl's answer is to make that scheme a profile: authored once, computed identically by every runtime, explainable to a manifest record, exportable as JSON-LD, and reachable by an agent through MCP, a Markdown twin and `llms.txt`.

One profile, every label — for the committee editor, the publishing pipeline and the agent citing a clause.

Current versions, changelogs and the release timeline are on the [releases page](/releases); licensing is on the [licensing page](/licensing).

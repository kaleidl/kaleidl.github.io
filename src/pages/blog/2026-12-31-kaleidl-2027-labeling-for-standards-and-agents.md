---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl in 2027: one profile, every label — the 2026 review and the programme for the year"
date: 2026-12-31
image: /og/blog/2026-12-31-kaleidl-2027-labeling-for-standards-and-agents.png
description: "The Kaleidl team thanks the community and wishes a happy New Year. The year 2026 took LADL (MN 112) from a published specification to an engine that ships natively in Rust, Python, TypeScript and Ruby, with a shared conformance corpus, Fluent label catalogs through rhoella and CLDR plurals, a JSON-LD label manifest, a twelve-tool MCP server and an agent-readable site. The first day of 2027 added Wave 7: the MCP 2026-07-28 revision and structured output, the JSON-LD conformance-kit runner mode and the canonical schema $ids. The 2027 programme covers the hosted API at api.kaleidl.org, the MCP Registry entry, the OpenSSF badge and Zenodo DOI, and the ISO/IEC Directives Part 2 edition expected in 2027."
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

As 2026 closes and 2027 begins, the Kaleidl team thanks everyone who used the engines, tried the playground, read the specification, tested a release and reported a problem during the year, and wishes the community a happy New Year. The year 2026 took LADL, the Label Auto-assignment Definition Language published as MN 112, from a published specification to an engine that ships natively in Rust, Python, TypeScript and Ruby, with a shared conformance corpus, a sealed LML grammar, label catalogs in every language, a JSON-LD manifest export and an agent-readable site. The first day of 2027 added Wave 7: the MCP 2026-07-28 revision and structured output, the JSON-LD label manifest as a conformance-kit runner mode, the canonical schema `$id`s and the trust surfaces. This post reviews what shipped in 2026, states the programme for 2027, and records the boundaries that remain.

## The year 2026 has made the labeling scheme a profile

Kaleidl was introduced on 2026-12-09, when the [MN 112 specification](/labels/spec) and the engines were first published. The premise is one sentence: a labeling convention is data. A profile declares its labellers, templates and contexts — what gets a label, from which sequence, in which words, and what resets when — and every runtime computes the assignment form, the reference form, the anchor and the manifest record from that declaration. The same profile gives the same labels in Rust, Python, TypeScript, native Ruby, the pure-Ruby reference and the WebAssembly build.

Three catalogs ship with the engines. Thirty-four built-in sequences cover the numeric, alphabetic and national-tradition character sequences; seven convention profiles (IETF RFC, IEEE-SA, legal, patents, academic, book and Markdown documentation) and thirty-six Metanorma flavor profiles are catalogued as `kaleidl-conventions/1` and `kaleidl-flavors/1` and are live-labeled on the [conventions](/examples/conventions) and [flavors](/flavors) pages. Label words are not baked into a profile: a template writes `{clause} %n`, and the host supplies the catalog for its language. From 0.1.18 every runtime delegates that layer to [rhoella](https://github.com/rhoella/rhoella), the Fluent engine, and CLDR cardinal plural categories select the form per locale — the Russian catalog reads 1 пункт, 2 пункта, 5 пунктов, 21 пункт.

A broken profile refuses instead of guessing. An unknown catalog message, a cyclic chain, a chain nested past the bound or a malformed Fluent pattern raises a `ResolutionError`; the loaders enforce MN 112's validation rejection list for wrong schema keys, duplicate instance names, unresolved references and YAML aliases. Profiles can be stored in either realization — LML or YAML — and since 0.1.23 they round-trip: `Profile#to_lml` in Ruby and `profileToLml` in TypeScript write canonical LML that parses back to the same labels.

## The 0.1 release train has shipped one engine on every platform

The 0.1 release train ran from 2026-12-10 to 2026-12-31 and closed at `kaleidl-rs`, `kaleidl-py` and `kaleidl-ts` 0.1.31, `kaleidl-ruby` 0.1.42, the pure-Ruby reference 0.1.33 and kaleidl-testsuite v0.1.14. Wave 7, released on 2027-01-01, moves the fleet to `kaleidl-rs`, `kaleidl-py` and `kaleidl-ts` 0.1.32, `kaleidl-ruby` 0.1.43, the pure-Ruby reference 0.1.34 and kaleidl-testsuite v0.1.15; the [releases page](/releases) carries the timeline and the [0.1.11–0.1.27 digest](/blog/2026-12-28-kaleidl-0-1-11-to-0-1-27-digest) records the middle of the train.

The same engine installs from each package registry, with no Rust toolchain needed for the prebuilt packages:

```sh
gem install kaleidl        # Ruby — native magnus runtime, prebuilt platform gems
pip install kaleidl        # Python — PyO3 abi3 wheels, pure-Python fallback
cargo add kaleidl          # Rust — the core engine crate
npm install kaleidl        # TypeScript — browser and Node
```

The Ruby gem ships prebuilt platform gems over the Rust core for Linux (glibc and musl), macOS and Windows, and its Ruby 4.1 binaries are built against Ruby 4.1.0 final on every platform. The Python package ships fourteen wheels plus the sdist — `manylinux2014` on x86_64, i686, aarch64, armv7l, ppc64le and s390x; `musllinux_1_2` on x86_64, i686, aarch64 and armv7l; macOS `universal2`; Windows `win32`, `win_amd64` and `win_arm64` — with the manylinux floor at glibc 2.17. The TypeScript package builds ESM and CommonJS and carries the WebAssembly core inside the bare `kaleidl` package as the `kaleidl/wasm` export; the site's vendored wasm asset is 2,848,031 bytes raw and 1,081,950 bytes `gzip -9`. The Rust core also exposes a stable C ABI with Java, Go and .NET bindings and a `wasm32-wasip1` CLI build.

Feature by feature, the train added the sealed LML grammar artifact (grammar `Ladl` 1.0.0, edition 2, checksum `sha256:96883b51d784aafc914a7cc1cfe0e5635382946a8ad27c972eb4370e5cb1d479`, served at [/grammars/ladl.parg](/grammars/ladl.parg)); `Labeller.parent_separator` for hyphenated asset numbers (`1-1`, `1-1-1`) while clauses stay dotted; LML modules with `import` and `override`; `%target` cross-reference placeholders; labeller anchors made document-unique with `base-2`, `base-3` suffixes; the profile-free document lint with the `KALEIDL_*` diagnostic codes; the error-tolerant `label_report`; the Precono diagnostic and SARIF layer; the unified `kaleidl` command line; the LSP server, the VS Code extension source and the tree-sitter LML grammar; the `kaleidl/remark` Markdown numbering plugin, the composite GitHub Action and the `kaleidl-verify` pre-commit hook; and Ractor-safe Ruby runtimes with a typed `Kaleidl::Profile` / `Instance` / `Label` API.

## The conformance corpus has kept every runtime to the same contract

The claim behind Kaleidl is that the same profile gives the same labels everywhere, so the project measures it. At kaleidl-testsuite v0.1.15 the shared corpus is **68 vector tree sets and 75 expected artifacts** — 67 label maps (the 21 golden maps, the seven convention maps, the 36 Metanorma flavor maps, collection, modules and anchors), two label manifests, the two JSON-LD label manifests, the anchors map, the document-lint findings and the two label reports. All six built-in runtime rows (the Rust core, Python native and pure-Python, TypeScript, native Ruby, the pure-Ruby reference) check every expected artifact with no skips, and a WebAssembly row joins the seeded differential fuzzer.

Five mechanisms hold that in place, and the [conformance page](/conformance) documents each. Realization equivalence proves every LML/YAML profile pair derives identical instance data. The expected maps regenerate byte-identically from the Rust core's `gen_vectors` bin in the testsuite contract workflow. A seeded differential fuzzer writes a schema-valid random profile and tree per seed and diffs every runtime row pairwise, including the full manifest record, the error-tolerant report and the LML module mode. The conformance kit's `--manifest-jsonld` runner mode checks the two JSON-LD label manifests on all six built-in runtimes by exact JSON equality, key order included, and reports the results in the result JSON's additive `jsonld` section (kaleidl/kaleidl-testsuite#163). And a real-standards corpus checks the IEC 17301-1 rice sample (English and French, 62 published headings) and three ISO samples (15, 17 and 17 headings), with `kaleidl verify` run over each in CI.

The schemas are public artifacts. The nine JSON Schemas (draft 2020-12) validate every profile, document and expected map and are served at their canonical `$id` URLs (`https://www.kaleidl.org/schemas/<file>`) with the catalogue at [/schemas](/schemas) and [/schemas/index.json](/schemas/index.json). An external conformance kit — `tools/conformance.py` and `tools/badge.py` in kaleidl-testsuite — checks any independent runtime against the same vectors and writes the deterministic `kaleidl-conformant.svg` badge.

## The end of 2026 added the JSON-LD manifest, the agent surface and the clause-prefixed variant

Wave 6, released on 2026-12-31, closed the year, and Wave 7 on 2027-01-01 completed the conformance and MCP surfaces.

The **JSON-LD label manifest** projects the existing manifest record into a typed JSON-LD envelope, schema `kaleidl-label-manifest-jsonld/1`: a fixed `@context` over the kaleidl vocabulary, `@type: LabelManifest`, one `ElementLabel` per manifest record in document order, and an `anchor` that doubles as a stable fragment identifier. The projection is derived only — it adds no labeling semantics — and every runtime exports it in 0.1.31 (`Result::manifest_jsonld()` in Rust, `manifestJsonLd()` in TypeScript, `manifest_jsonld()` in Python, `Kaleidl::ManifestJsonld` in native Ruby, `Result#manifest_jsonld` in the pure-Ruby reference, and `--format jsonld` on the command lines). The fixtures are generated from the manifest maps by `tools/build_jsonld_manifest.py --check` in kaleidl-testsuite and validated against `schemas/label-manifest-jsonld.schema.json`. In kaleidl-testsuite v0.1.15 the projection became a conformance-kit runner mode: `--manifest-jsonld` checks the two committed fixtures (`golden-tree-manifest-jsonld.json` and `anchors-tree-manifest-jsonld.json`) by exact JSON equality, key order included, on all six built-in runtimes, and the result JSON gains an additive `jsonld` section.

The **agent surface** is a twelve-tool Model Context Protocol server that ships in the npm package (`npx -y kaleidl mcp`), over stdio and, in the Worker source, as stateless MCP Streamable HTTP at `POST /mcp`. Wave 6 shipped the MCP Registry manifest `server.json` for `io.github.kaleidl/kaleidl`, the open-format Agent Skill at `skills/kaleidl-labeling/SKILL.md` in the npm package's published `files`, `AGENTS.md`, and `docs/agents.md` as the index of every surface. Wave 7 moves the server to the stateless **2026-07-28** revision alongside the legacy initialize-based revisions (2025-11-25, 2025-06-18, 2025-03-26): modern requests carry their protocol version and client information in `_meta`, the server implements `server/discover`, every modern result carries `resultType: "complete"` and list results carry `ttlMs`/`cacheScope`, an unsupported version answers `UnsupportedProtocolVersionError` (-32022), and Streamable HTTP validates the `Mcp-Protocol-Version`, `Mcp-Method` and `Mcp-Name` headers. Every tool now declares a `title`, a JSON Schema 2020-12 `outputSchema` and read-only annotations, and `tools/call` returns `structuredContent`; the server adds `resources/list`, `resources/templates/list` and `resources/read` for `kaleidl://sequences`, `kaleidl://conventions[/{id}]` and `kaleidl://flavors[/{id}]`, and `prompts/list` / `prompts/get` with the `label-document`, `validate-profile` and `choose-profile` prompts. Agent distribution conformance adds `metadata.author` and `metadata.version` to `SKILL.md`, ships `server.json` in the npm tarball, and validates the skill with the Agent Skills reference validator and `server.json` against the pinned MCP Registry schema in CI; every repository in the fleet now carries `AGENTS.md`.

The **clause-prefixed variant** of the ISO/IEC Directives, Part 2:2021 numbering system is the profile `iso_iec_clause_prefixed_label_style` with its `clause-prefixed-tree` vector: a clause-number prefix, a hyphen separator and the sequence within the clause — Figure 1-1, Table 1-1, Formula (1-1), restart per clause, annexes unchanged. The validation matrix in `docs/directives-part2-validation.md` records the edition status: Amendment 1 to Part 2:2021 replaces Clause 35 without changing the numbering rules, Part 1:2026 is in force from 2026-10-05, and a new Part 2 edition is expected in 2027.

## The site is now readable by people and by agents

The site was rebuilt around reader goals in December: a seven-item top navigation, a grouped footer, and pages for [Why](/why), [Solutions](/solutions), [Docs](/docs) and [Agents](/agents), with breadcrumb, `Organization`, `SoftwareApplication` and `FAQPage` structured data and a search index covering every page. The guide is translated into French, Japanese and Chinese at [/fr/guide](/fr/guide), [/ja/guide](/ja/guide) and [/zh/guide](/zh/guide).

Agent-readable surfaces were added alongside. [`/llms.txt`](/llms.txt) is the llmstxt.org index; [`/llms-full.txt`](/llms-full.txt) is every documentation page's Markdown twin in one document; every documented page is served as Markdown at the same path with a `.md` suffix (for example [`/why.md`](/why.md) and [`/labels/spec.md`](/labels/spec.md)), generated deterministically from the built HTML; `/openapi.json` is the OpenAPI 3.1 description of the Worker API; and [/catalog/conventions.json](/catalog/conventions.json) and [/catalog/flavors.json](/catalog/flavors.json) serve the profile catalogues as JSON. The playground runs the vendored engine in the browser with 24 presets in both YAML and LML, starter templates, share links and Convert to LML.

The trust surfaces are live: the canonical JSON Schemas at their `$id` URLs with [/schemas](/schemas), the JSON-LD vocabulary at [/ns](/ns), and `/.well-known/security.txt`.

## The programme for 2027

The programme is the work the project's own records name as open. Each item below is tracked in the repository's issue tracker; a feature ships when its acceptance criteria pass in continuous integration and its documentation lands in the same change.

### Hosted API and MCP endpoint at api.kaleidl.org (kaleidl/kaleidl-ts#164)

The Worker source in `worker/` already serves the full route set — `/label`, `/lint`, `/lint-document`, `/label-report`, `/compile`, `/validate`, `/sarif`, `/conventions`, `/conventions/{id}`, `/flavors`, `/flavors/{id}`, `/mcp`, `/openapi.json` and `/health` — described by the vendored OpenAPI 3.1 document. The issue is owner-gated and covers the DNS record and the `wrangler deploy` to `api.kaleidl.org`. Acceptance: the deployed hostname answers each route as `/openapi.json` describes, and `POST /mcp` exposes the twelve read-only tools, structured output, resources and prompts over the 2026-07-28 and legacy revisions.

### MCP Registry entry and agent-skill discovery (kaleidl/kaleidl-ts#159)

`server.json` is in the repository and in the npm tarball, and CI validates it against the pinned MCP Registry schema; the registry entry is published once the matching npm version is live. The issue also covers the repository metadata that points an agent at the package. Acceptance: the MCP Registry entry for `io.github.kaleidl/kaleidl` resolves to the published npm package, and the Agent Skill installs from `npx skills add kaleidl/kaleidl-ts`.

### OpenSSF Best Practices badge and Zenodo DOI (kaleidl/kaleidl-rs#166)

Both are owner-gated registrations. Acceptance: the OpenSSF Best Practices badge is registered and shown on the repository, and a Zenodo DOI is minted so the specification and the testsuite can be cited.

### ISO/IEC Directives, Part 2: the edition expected in 2027

A new Part 2 edition is expected in 2027. The work is to track the published edition and update `docs/directives-part2-validation.md` and the clause-prefixed profile and vectors only if its numbering rules change. Acceptance: the validation matrix records the new edition, and any numbering change arrives with a vector that every runtime reproduces.

## Boundaries: what remains outside the current work

The project states the limits beside the claims.

- **`api.kaleidl.org` is not deployed yet.** The Worker is self-hostable: `cd worker && npx wrangler dev` serves it at `http://localhost:8787/mcp`, and `npx wrangler deploy` puts it on your own account. The REST routes and `POST /mcp` answer on your host, not on the project hostname, until kaleidl/kaleidl-ts#164 lands.
- **The JSON-LD manifest is a derived view.** It re-shapes the manifest record and adds no labeling semantics; its fixtures are generated from the manifest maps and checked by exact JSON equality, so a change to the projection is a testsuite change. The `--manifest-jsonld` runner mode is part of testsuite v0.1.15.
- **The MCP Registry entry is not published.** `server.json` lives in the repository and in the npm tarball, and the registry publication waits on the matching npm version; `npx -y kaleidl mcp` over stdio is the working path today.
- **The VS Code extension is a build artifact.** The workflow packages `editors/vscode` as a `.vsix` artifact and does not publish it to a marketplace.
- **The conformance page reports a tagged snapshot, not the main branch.** The site is built against testsuite v0.1.15; the testsuite's own contract and fuzz workflows publish the live status the page reads at build time.
- **Kaleidl is an independent open source project.** It is not affiliated with, endorsed by, or approved by ISO or IEC. MN 112 is a published specification in the Metanorma documentation series, not an ISO or IEC standard; ISO, IEC, OSD and SMART are named only to describe the landscape the project is designed for.

## The Kaleidl team thanks the community and wishes a happy New Year

Kaleidl is a young project, and a month of it belongs to many hands: everyone who read the specification, ran the playground, opened an issue, tested a release against their own documents and sent a pull request across the engines, the regression corpus and this site. The team wishes the community a happy New Year and a productive 2027. The work will continue with the same rule that has guided the first month: one profile, every label, computed identically by every runtime and checked against the same corpus.

## Where to start

```sh
gem install kaleidl        # Ruby
pip install kaleidl        # Python
cargo add kaleidl          # Rust
npm install kaleidl        # TypeScript
```

- Start with the [quickstart](/start) or the [guide](/guide), or try the [playground](/playground) in the browser.
- Pick a profile: `kaleidl profile list` lists the conventions, `kaleidl profile list --flavors` the 36 Metanorma flavors; `kaleidl init <convention>` or `kaleidl init --flavor <id>` writes one to a file.
- For agents: `npx -y kaleidl mcp` runs the stdio MCP server, `npx skills add kaleidl/kaleidl-ts` installs the Agent Skill, and an agent reading the site should fetch [`/llms.txt`](/llms.txt) and the Markdown twins first.
- For standards-as-data pipelines: `kaleidl label --format jsonld PROFILE DOCUMENT` emits the JSON-LD manifest with one `ElementLabel` per labeled element in document order.
- Read the contract: the [MN 112 specification](/labels/spec), the [conformance page](/conformance), the [conformance kit notes](https://github.com/kaleidl/kaleidl-testsuite/blob/main/docs/conformance-kit.md) and the [releases page](/releases).
- Source: [kaleidl-rs](https://github.com/kaleidl/kaleidl-rs), [kaleidl-py](https://github.com/kaleidl/kaleidl-py), [kaleidl-ts](https://github.com/kaleidl/kaleidl-ts), [kaleidl-ruby](https://github.com/kaleidl/kaleidl-ruby), the [pure-Ruby reference](https://github.com/kaleidl/kaleidl) and [kaleidl-testsuite](https://github.com/kaleidl/kaleidl-testsuite).

One profile, every label — for the committee editor, the publishing pipeline and the agent citing a clause.

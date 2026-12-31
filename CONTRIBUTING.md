# Contributing to kaleidl.github.io

This repository is [www.kaleidl.org](https://www.kaleidl.org) — the guide,
the label references, the blog and the playground. The site is the
documentation; there is no second docs tree.

## Development

Node 22 or newer:

```sh
npm install
npm run dev      # astro dev
npm run check    # astro check
npm test         # node --test tests/*.test.mjs
npm run build    # astro build, then emit the newsml feed
```

CI runs `check` and `test`; the suite runs the build itself and asserts the
emitted news feed. Merging to `main` deploys to GitHub Pages, which serves
the site — so a pull request is the only way anything reaches the public
site.

## Vendored files are never hand-edited

These files carry provenance headers and are copies from other
repositories. Change them at their source and re-vendor:

- `src/lib/kaleidl-engine.ts` — the engine core, from
  [kaleidl-ts](https://github.com/kaleidl/kaleidl-ts) `src/index.ts`.
- `src/lib/lml.ts` — the LML parse-tree mapper, from kaleidl-ts `src/lml.ts`.
- `src/lib/lml-artifact.ts` — the sealed parsanol `lml` grammar artifact,
  re-vendored from parsanol/grammars on a re-seal.
- `src/lib/lml-writer.ts` — the LML serializer (`profileToLml`,
  `writeInstance`), from kaleidl-ts `src/lml-writer.ts`.
- `src/lib/builtins-data.ts` — the built-in sequence data, generated from
  the shared `builtins.json` by kaleidl-ts `scripts/sync-builtins.mjs`.
- `src/lib/lint.ts` — the profile and document lint, from kaleidl-ts
  `src/lint.ts`.
- `src/lib/wasm-core.ts` — the `WasmCore` / `WasmSession` wrappers over
  the wasm package, from kaleidl-ts `src/wasm-core.ts`.
- `src/lib/presets.ts` — the playground presets, copied from the
  kaleidl-ts conformance vectors.
- `src/lib/conventions-data.ts` and `src/lib/flavors-data.ts` — site
  bindings that expose the pinned `conventions.json` / `flavors.json`
  catalogues as the `CONVENTIONS_DATA` / `FLAVORS_DATA` modules the
  vendored engine imports (the catalogue content equals kaleidl-ts
  `src/conventions-data.ts` / `src/flavors-data.ts`).

The wasm package (`src/lib/wasm/`, from the npm `kaleidl` tarball) and the
testsuite data (`src/lib/conventions.json`, `src/lib/flavors.json`,
`src/lib/flavor-trees.json`) are pinned by sha256 in `src/lib/VENDORED.json`
under `built`; re-vendor them from the released artifacts, never edit them.

The copies are verified byte-for-byte against kaleidl-ts at the commits
pinned in `src/lib/VENDORED.json` — `npm run check:vendored`, which CI
runs against a fresh kaleidl-ts checkout. A drifted copy fails CI; fix
the drift by re-vendoring, never by hand.

Playground content follows the same rule: the default specimen and preset
labels are engine output, not prose. Verify a changed specimen against the
engine before committing it.

## Where behavior changes start

The conformance reference is the Rust core,
[kaleidl-rs](https://github.com/kaleidl/kaleidl-rs): a change to labeling
behavior lands there first, with the vectors that pin it, and then flows
out to the runtimes. This repository vendors the TypeScript engine, so a
labeling fix is written there and re-vendored here — never patched in the
copy. The shared profiles and worked documents live in
[kaleidl-testsuite](https://github.com/kaleidl/kaleidl-testsuite); see its
[README](https://github.com/kaleidl/kaleidl-testsuite#sync) for the sync
flow.

## Pull requests

- Every change arrives as a pull request; nothing lands on `main` by
  direct commit, and `main` deploys.
- CI must be green before merge.
- Keep a pull request to one concern.
- Commits carry their human author only — no tool attribution trailers.

## Code of Conduct

Participation in this project is governed by the [Code of Conduct](CODE_OF_CONDUCT.md).
Report unacceptable behavior to open.source@ribose.com.

## Issues and discussions

Use the issue templates for bug reports, feature requests and
conformance-vector proposals. Questions and ideas are welcome in
[Discussions](https://github.com/kaleidl/kaleidl.github.io/discussions).

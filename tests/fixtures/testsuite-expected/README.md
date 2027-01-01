# Testsuite golden label maps (vendored)

The `*-labels*.json` files here — and the golden-tree label manifest
`golden-tree-manifest.json` — are byte-identical copies of
`kaleidl-testsuite/vectors/expected/` at tag `v0.1.16`
(commit `71079025d30ee3bfa28bdb2fc2e5e62a2aa3842c`), including the seven
convention label maps under `conventions/`. The bytes are unchanged
since `v0.1.13` (commit `a540e1b0dcbe24c8393dea319f2cc81214148dd2`).

The 36 Metanorma flavor expected maps under `flavors/` are
byte-identical copies of `kaleidl-testsuite/vectors/expected/flavors/`
at tag `v0.1.16` (commit
`71079025d30ee3bfa28bdb2fc2e5e62a2aa3842c`); their profiles come from
`src/lib/flavors.json` (the testsuite's `data/flavors.json`) and their
probe trees from `src/lib/flavor-trees.json` (the testsuite's
`vectors/documents/flavors/`).

`tests/playground-presets.test.mjs`, `tests/site-content.test.mjs` and
`tests/wasm-core.test.mjs` compare every vector-backed playground
preset's and showcase preview's engine output against the vector for its
tree, so a stale vendored engine cannot silently produce wrong labels.
Re-vendor from the testsuite when its vectors change — never hand-edit
these files.

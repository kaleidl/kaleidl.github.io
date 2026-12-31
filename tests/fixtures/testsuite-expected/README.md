# Testsuite golden label maps (vendored)

The `*-labels*.json` files here — and the golden-tree label manifest
`golden-tree-manifest.json` — are byte-identical copies of
`kaleidl-testsuite/vectors/expected/` at tag `v0.1.11`
(commit `9db0acb58b5965174e5a5ccfa99169ed806c0928`), including the seven
convention label maps under `conventions/`.

The 36 Metanorma flavor expected maps under `flavors/` are
byte-identical copies of `kaleidl-testsuite/vectors/expected/flavors/`
at tag `v0.1.12` (commit
`bbd2fdc33d78b0e9395ccaf3d578db4819bb88bc`); their profiles come from
`src/lib/flavors.json` (the testsuite's `data/flavors.json`) and their
probe trees from `src/lib/flavor-trees.json` (the testsuite's
`vectors/documents/flavors/`).

`tests/playground-presets.test.mjs`, `tests/site-content.test.mjs` and
`tests/wasm-core.test.mjs` compare every vector-backed playground
preset's and showcase preview's engine output against the vector for its
tree, so a stale vendored engine cannot silently produce wrong labels.
Re-vendor from the testsuite when its vectors change — never hand-edit
these files.

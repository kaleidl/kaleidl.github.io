# Testsuite golden label maps (vendored)

The `*-labels*.json` files here — and the golden-tree label manifest
`golden-tree-manifest.json` — are byte-identical copies of
`kaleidl-testsuite/vectors/expected/` at tag `v0.1.11`
(commit `9db0acb58b5965174e5a5ccfa99169ed806c0928`), including the seven
convention label maps under `conventions/`.

`tests/playground-presets.test.mjs` compares every vector-backed
playground preset's engine output against the vector for its tree, so a
stale vendored engine cannot silently produce wrong labels. Re-vendor
from the testsuite when its vectors change — never hand-edit these files.

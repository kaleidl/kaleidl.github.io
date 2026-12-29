# Testsuite golden label maps (vendored)

The `*-labels*.json` files here — and the golden-tree label manifest
`golden-tree-manifest.json` — are byte-identical copies of
`kaleidl-testsuite/vectors/expected/` at tag `v0.1.10`
(commit `83d68de4e8c3827d555f4a7f8b37c1539d4f5b02`).

`tests/playground-presets.test.mjs` compares every vector-backed
playground preset's engine output against the vector for its tree, so a
stale vendored engine cannot silently produce wrong labels. Re-vendor
from the testsuite when its vectors change — never hand-edit these files.

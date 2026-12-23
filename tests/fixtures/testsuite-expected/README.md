# Testsuite golden label maps (vendored)

The `*-labels*.json` files here are byte-identical copies of
`kaleidl-testsuite/vectors/expected/` at tag `v0.1.9`
(commit `8f02e94764fb2d7d738d6b357247136a3ef9c475`).

`tests/playground-presets.test.mjs` compares every vector-backed
playground preset's engine output against the vector for its tree, so a
stale vendored engine cannot silently produce wrong labels. Re-vendor
from the testsuite when its vectors change — never hand-edit these files.

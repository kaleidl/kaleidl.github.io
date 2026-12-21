---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl's LML conformance vector: the isa spelling is pinned"
date: 2026-12-19
image: /og/blog/2026-12-19-isa-spelling-conformance-vector.png
description: "The unified grammar's isa body-statement form now has its own conformance profile — the ISO/IEC style rewritten in isa bodies, proven equivalent and label-identical to the golden tree."
authors:
  - Kaleidl Team
---

The LML grammar unifies the MN 112 headers (`instance Name < Type`,
`Type "Name"`) and the lutaml-lml body statement
(`instance "Name" { isa Type; ... }`). Unit tests in every runtime load the
`isa` spelling — but the conformance vectors themselves were all written in
the MN 112 header form. Nothing in the shared suite pinned the `isa`
spelling as a whole profile.

Now something does. The testsuite adds
`vectors/profiles/isa_syntax_label_style.lml`: the ISO/IEC label style
rewritten across all 92 instances in the `isa` body-statement spelling,
with the YAML realization carrying the same instance data. The contract
workflow proves three things on every change:

- **Realization equivalence** — `check_realization` derives identical
  instance data from the `.lml` and `.yaml` realizations;
- **Coverage** — every labeller the profile declares is exercised by the
  vector documents;
- **Label identity** — `gen_vectors` over the golden tree from the `.lml`
  profile equals `expected/golden-tree-labels.json` byte-for-byte, so the
  `isa`-spelled style produces the same labels as the MN 112 header
  spelling.

## One more parser dialect closed

The differential between the pure-Ruby parser and the sealed parsanol
artifact also closed its last value-shape difference: bare `true`,
`false` and `null` are symbol references in the sealed grammar's value
space (the profile schema has no boolean or null literal), and the
pure-Ruby parser now treats them the same way, recording them in the
instance's references.

The full differential now covers 79 snippets with zero disagreements. The
normative grammar — source, checksum and commit — stays on the
[specification page](/labels/spec#grammar), and the two profile forms are
described on the [labels page](/labels#realizations).

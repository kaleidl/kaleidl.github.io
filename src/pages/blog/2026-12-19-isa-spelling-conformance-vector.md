---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl's LML conformance vector: the isa spelling is pinned"
date: 2026-12-19
image: /og/blog/2026-12-19-isa-spelling-conformance-vector.png
description: "The unified grammar's isa body-statement form now has its own conformance profile, proven equivalent and label-identical to the golden tree."
authors:
  - Kaleidl Team
---

The LML grammar unifies the MN 112 headers (`instance Name < Type`,
`Type "Name"`) and the lutaml-lml body statement
(`instance "Name" { isa Type; ... }`). Unit tests in every runtime load the
`isa` spelling — but the conformance vectors themselves were all written in
the MN 112 header form. Nothing in the shared suite pinned the `isa`
spelling as a whole profile — so if you wrote your profile in the `isa` form,
the shared vectors never proved every runtime read it whole.

We now pin it in the shared suite. The testsuite adds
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

## Why one spelling needs a vector

A conformance vector is not a sample. It is the contract every runtime is
replayed against: each implementation loads the profile, labels the tree,
and must reproduce the expected map exactly. The unit tests inside the
runtimes exercise the `isa` spelling — loading a profile written that way,
checking a parsed instance — but a test only one runtime runs pins nothing
across the fleet. If a grammar change silently dropped the `isa` body
statement, one runtime's suite would go red and the shared corpus would
not have noticed — and if you write `isa` bodies, nothing there would have
stopped your spelling from being dropped.

The vector closes that gap by making the spelling a whole-profile
obligation. `isa_syntax_label_style.lml` is the ISO/IEC label style — the
same style the golden tree is labelled with — written entirely in `isa`
bodies: `instance "Name" { isa Type; ... }` at every one of its 92
instances, with the YAML realization beside it carrying the same instance
data. The label style, the labellers, the contexts, the templates and the
sequences are the same instances; only the spelling of the inheritance
changed.

The spelling in full is the lutaml-lml form of the same statement: the
instance name is quoted, the type follows `isa` inside the body, and the
attributes follow as ordinary assignments. The vector's ClauseLabeller
reads:

```lml
instance "ClauseLabeller" { isa Labeller;
  id = "clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "clause"
  template = ref:(ClauseLabelTemplate)
  global_template = ref:(ClauseGlobalLabelTemplate)
  definition "Labeller for clauses in the main document"
}
```

The equivalent header-spelled profile is `iso_iec_label_style.lml` — the
same instances, the same labels.

## What the vector is not

The vector is not a new style. It declares the same 92 instances as
`iso_iec_label_style` — the two files differ in spelling, not in
semantics, which is exactly what `check_realization` proves and what the
golden-tree diff shows. A second style would have added labels to pin;
the point here was to pin the spelling a reader writes, against the labels
the corpus already holds.

It is also not a replacement for the header-spelled profile. The corpus
keeps both pairs: the header form is what MN 112 writes, the `isa` form is
what a LutaML document writes, and a conforming runtime reads either.

## What the golden tree pins

The vector's document is `vectors/documents/golden-tree.json`, the MN 112
worked golden document: clauses with subclauses, figures, tables, formulas,
list items, notes, examples and annexes, labelled under the ISO/IEC style
with the ISO reference rule — the term word on first-level references
only, so a clause cites as `Clause 1` while its subclause is bare `1.1`,
and an annex clause cites as `Clause A.1` while its subclause is bare
`A.1.1`. Its expected map is `vectors/expected/golden-tree-labels.json`,
keyed by element id with an `assignment` and a `reference` form per
element.

The golden tree also has a full record pinned: the label manifest in
`vectors/expected/golden-tree-manifest.json` carries, for every labeled
element, its `assignment`, `reference`, `hierarchical` path,
`sequence_value`, `position` and `labeller_id`, in document order. The
`isa` vector reproduces the same labels as the header-spelled profile, and
the manifest is what makes the provenance behind each label checkable.

## The three proofs, in the contract workflow

The contract workflow (`.github/workflows/contract.yml`) runs these checks
over the whole corpus on every change, against the reference core built
from the pinned `KALEIDL_RS_REF` revision:

1. **Realization equivalence.** `check_realization` loads the `.lml` and
   `.yaml` realizations of each profile pair and requires them to derive
   identical instance data — same names, types and properties. A pair that
   disagrees fails.
2. **Coverage.** `coverage` reports declared labellers that no vector
   document exercises; an unused labeller fails the job. A profile that
   declares a labeller the corpus never reaches is not a *worked* profile.
3. **Label identity.** `gen_vectors` regenerates every expected map from
   the LML source, and `diff -r` against `vectors/expected` must be clean.
   For the `isa` vector specifically, `gen_vectors` over
   `isa_syntax_label_style.lml` and the golden tree is diffed against
   `golden-tree-labels.json`; the two spellings agree byte for byte.

The same workflow lints every vector profile — a profile that carries an
error finding fails — and regenerates the label manifest, so the corpus
and its record stay in step.

## Run it yourself

From the testsuite checkout, with the reference core's bins built
(`cargo build --release --bins --features tools` in `kaleidl-rs`):

```sh
../kaleidl-rs/target/release/check_realization \
  vectors/profiles/isa_syntax_label_style.lml \
  vectors/profiles/isa_syntax_label_style.yaml

../kaleidl-rs/target/release/gen_vectors \
  vectors/profiles/isa_syntax_label_style.lml \
  vectors/documents/golden-tree.json /tmp/isa-golden-labels.json
diff /tmp/isa-golden-labels.json vectors/expected/golden-tree-labels.json
```

**Limits.** The vector pins the ISO/IEC style in the `isa` spelling only;
the other vector profiles stay in the MN 112 header form and are not
rewritten. The two spellings are equivalent by rule, not by a normalizer —
each runtime reads what you write.

## See both spellings

The playground carries the same profile as its **LML isa syntax** preset:
select it and the walk resolves 17 labels — the same labels as the ISO/IEC
golden document preset beside it. Want to compare them? Pick the ISO/IEC
golden document preset and the **LML isa syntax** preset in the
[playground](/playground) and check the labels side by side.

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

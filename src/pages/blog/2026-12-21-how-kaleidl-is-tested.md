---
layout: ../../layouts/BlogPostLayout.astro
title: "How Kaleidl is tested: 18 vector sets, 6 runtime rows, a seeded fuzzer"
date: 2026-12-21
image: /og/blog/2026-12-21-how-kaleidl-is-tested.png
description: "The claim behind Kaleidl is that the same profile gives the same labels in every runtime — here is how you can check it."
authors:
  - Kaleidl Team
---

Kaleidl exists to make one promise: **the same profile gives the same
labels in Ruby, Python, Rust and TypeScript**. A promise about a labeling
engine is only as good as the examples it is checked against, so the
examples are a first-class deliverable — the
[kaleidl-testsuite](https://github.com/kaleidl/kaleidl-testsuite) — and
the <a href="/conformance">conformance page</a> publishes what they pin. You
can run every check below yourself; this is how they fit together.

## The corpus: 18 tree sets, 20 expected maps

Every profile in the shared corpus is stored twice: as LML (the textual
LutaML instance syntax, the single source of truth) and as YAML (the
second realization). Fourteen profile pairs cover the range of MN 112:

- the **ISO/IEC Directives, Part 2** style and the MN 112-A worked style;
- **GB/T 1.1—2020** and **JIS Z 8301:2019**;
- the four **national character sequences** (katakana iroha, katakana,
  hangul, the Arabic abjad) and the **CLDR plural** categories;
- the **ledger-financial** Chinese numerals, the amended sequence
  families, profile-declared sequences and the sequence zoo;
- the vocabulary battery, the explicit-number case, the mixed ancestor
  join, and `Labeller.parent_separator`.

Against them run **eighteen vector tree sets** and **twenty expected
maps** — `vocab-tree` and `mn112a-tree` each carry an English and a French
run — keyed by element id with two forms per element: the **assignment**
(a label on the element) and the **reference** (how another element cites
it).

## Six runtime rows

The same vectors are run by six rows: the pure-Ruby reference
implementation, the Rust core, the Python native extension and its
pure-Python fallback, the TypeScript port, and the native Ruby runtime.
Every row resolves the same labels for all eighteen tree sets, so you get the
same expected map whichever runtime you embed.

The matrix is not asserted by hand. The Rust core's `gen_vectors`,
`check_realization` and `coverage` bins generate the expected maps and
verify the corpus on every change; each runtime repository runs the same
vectors in its own CI. The <a href="/conformance">conformance page</a>
lists the tree sets, the profiles and the pinned revisions.

## What is actually checked

Every change runs through these gates, and they apply to any vector you add:

- **Realization equivalence.** Each LML/YAML pair must derive identical
  instance data — same names, types and properties. This is the guarantee
  the corpus was built around: the two spellings of a profile are one
  profile.
- **Expected maps regenerate.** Every one of the twenty maps must
  regenerate byte-identically from the Rust core.
- **Labeller coverage.** Every declared labeller in every profile must be
  exercised by the vector documents; an unused labeller fails the gate.
- **Golden parity per runtime.** Each runtime runs the vectors and checks
  both label forms value for value.
- **Schema gate.** Every profile, document and expected map validates
  against the versioned JSON Schemas (draft 2020-12) in `schemas/`.
- **API parity.** Passing the same vectors is not enough if the public
  surface differs. The
  [api-parity audit](https://github.com/kaleidl/kaleidl-testsuite/blob/main/docs/api-parity.md)
  compares the Ruby reference's public API with the ports across fourteen
  areas — profile entry, LML loading and serialization, the `Profile`
  lookups, the typed core models, `ContentElement`, `Label`, sequences,
  the `Engine`, `Result` and `Resolver`, the renderer, errors, and the
  Precono diagnostics. The ports score 13 HAVE, 0 PARTIAL, 1 MISSING: the
  typed model classes are reference-only, and the ports model the same
  data as instance records. The whole matrix is published on the
  <a href="/reference">API reference page</a>.

## The seeded differential fuzzer

Hand-written vectors pin the rules we thought to write down. The fuzzer
looks for the ones we did not: `tools/fuzz.sh` generates one schema-valid
random profile and content tree per seed — random labellers, context
wiring, template shapes, sequence formats and tree structures — labels
each case in every runtime through `tools/runners/`, and diffs the
results pairwise across the four independent implementations. A failure
is a seed that can be replayed. The fuzzer is deliberately manual; the
corpus is the gate.

Two more passes reach past the label map. `--manifest` diffs the full
label record — the hierarchical path, the sequence value, the position and
the labeller id — in document order, so provenance is held to agreement
and not only the two rendered strings. You can replay any failing seed: the
fuzzer saves it with its reproducing case. `--relabel` replaces one subtree,
relabels it through each runtime's incremental relabel, and compares the
result with a full label of the edited tree: a runtime cannot pass by
relabelling everything.

## The real-standards corpus

Hand-written vectors pin the contract on documents the corpus authors
wrote. Five published documents pin it on documents standards bodies
published: the IEC 17301-1:2016 rice sample in English and French from
`metanorma/mn-samples-iec`, and the ISO guide, technical-specification and
technical-report samples from `metanorma/mn-samples-iso`. Each was imported
to a content tree, labeled with the ISO/IEC profile, and compared with the
numbering its published HTML carries.

The result is a check against reality, not against ourselves. The IEC rice
documents reproduce all 62 published numbered headings, in order — clauses
1–9, every subclause, annexes A–E and every annex clause — and both
tables; the ISO guide reproduces all 15 published headings and `Figure 1`;
the ISO technical specification and technical report all 17 headings and
`Figure 1` each. Two divergences are recorded rather than hidden: both
concern what the sample does (a titled example block rendered as a figure;
an appendix run-in heading) rather than a number. The corpus is not part
of the conformance matrix — the vectors are the exact map, the corpus is
the evidence — and CI runs `kaleidl verify` over every document.

## The profile lint

The corpus also refuses to carry a profile that declares a labeller no
vector document exercises — the coverage bin fails the job. The lint bin
goes the other way: it reads a profile and reports the things no path
reaches — an instance the style does not reference, a context no labeller
labels in, a labeller without a template, duplicate labeller ids, a
sequence that shadows a built-in. The contract workflow runs it over every
vector profile and fails on an error finding.

**Limits.** The fuzzer is deliberately manual and is not part of the merge
gate — the hand-written corpus is the gate. The real-standards corpus records
its two divergences rather than hiding them, and it is evidence, not a
conformance row.

## Run it yourself

Clone the six repositories and run the same parity runner the fleet runs —
it checks vector consistency and every runtime's golden suite, and the
command below is the one you need:

```sh
git clone https://github.com/kaleidl/kaleidl-testsuite
git clone https://github.com/kaleidl/kaleidl
git clone https://github.com/kaleidl/kaleidl-rs
git clone https://github.com/kaleidl/kaleidl-py
git clone https://github.com/kaleidl/kaleidl-ts
git clone https://github.com/kaleidl/kaleidl-ruby

# Mutual parity runner: vector consistency + every runtime's golden suite
kaleidl-testsuite/tools/parity.sh kaleidl kaleidl-py kaleidl-rs kaleidl-ts kaleidl-ruby

# The seeded differential fuzzer (25 cases by default)
kaleidl-testsuite/tools/fuzz.sh 25
```

## Provenance

The same care for reproducibility reaches the release pipeline. All four
runtimes publish through OIDC trusted publishing — no long-lived registry
tokens — and npm publishes carry provenance attestations. LML profiles
parse through a sealed parsanol grammar artifact compiled from the
parsanol/grammars `ladl` flavor, with checksum
`sha256:96883b51d784aafc914a7cc1cfe0e5635382946a8ad27c972eb4370e5cb1d479`
embedded identically in every runtime. The LML writer added this week
(`Profile#to_lml` in the Ruby reference and `profileToLml` in the
TypeScript port) round-trips all fourteen vector pairs: serializing a
profile and parsing it back yields the same instance data.

Want the current matrix? Details, links and the pinned versions are on the
<a href="/conformance">conformance page</a>.

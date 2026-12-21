---
layout: ../../layouts/BlogPostLayout.astro
title: "How Kaleidl is tested: 18 vector sets, 6 runtime rows, a seeded fuzzer"
date: 2026-12-21
image: /og/blog/2026-12-21-how-kaleidl-is-tested.png
description: "The claim behind Kaleidl is that the same profile gives the same labels in every runtime. Here is the machinery that makes the claim checkable: the shared vector corpus, realization equivalence, cross-runtime parity, differential fuzzing and the supply chain."
authors:
  - Kaleidl Team
---

Kaleidl exists to make one promise: **the same profile gives the same
labels in Ruby, Python, Rust and TypeScript**. A promise about a labeling
engine is only as good as the examples it is checked against, so the
examples are a first-class deliverable — the
[kaleidl-testsuite](https://github.com/kaleidl/kaleidl-testsuite) — and
the <a href="/conformance">conformance page</a> publishes what they pin.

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
Every row resolves the same labels for all eighteen tree sets.

The matrix is not asserted by hand. The Rust core's `gen_vectors`,
`check_realization` and `coverage` bins generate the expected maps and
verify the corpus on every change; each runtime repository runs the same
vectors in its own CI. The <a href="/conformance">conformance page</a>
lists the tree sets, the profiles and the pinned revisions.

## What is actually checked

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
  compares the Ruby reference's public API with the ports across twelve
  areas — loaders, `Profile` lookups, `ContentElement`, `Engine`, `Label`,
  `Result`, `Resolver`, renderer, sequences, errors. The ports score 11
  HAVE, 0 PARTIAL, 1 MISSING: the typed model classes are reference-only,
  and the ports model the same data as instance records. The whole matrix
  is published on the <a href="/reference">API reference page</a>.

## The seeded differential fuzzer

Hand-written vectors pin the rules we thought to write down. The fuzzer
looks for the ones we did not: `tools/fuzz.sh` generates one schema-valid
random profile and content tree per seed — random labellers, context
wiring, template shapes, sequence formats and tree structures — labels
each case in every runtime through `tools/runners/`, and diffs the
results pairwise across the four independent implementations. A failure
is a seed that can be replayed. The fuzzer is deliberately manual; the
corpus is the gate.

## Run it yourself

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

Details, links and the pinned versions are on the
<a href="/conformance">conformance page</a>.

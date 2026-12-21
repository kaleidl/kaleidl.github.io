---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl's shared builtins SSOT: one definition, every runtime"
date: 2026-12-18
image: /og/blog/2026-12-18-one-definition-every-runtime.png
description: "Thirty-four sequences, their format rules and the default English vocabulary live in one shared builtins.json — loaded by every runtime, tied to the schema, and verified across six runtime rows."
authors:
  - Kaleidl Team
---

The label sequence zoo — thirty-four built-ins from decimal and Roman to
circled CJK, Ethiopic, Armenian and the national-tradition katakana, hangul
and Arabic abjad sequences — used to be described once per language. Every
runtime carried its own copy of the tables. That is three independent
chances to drift.

Now there is one source of truth: `kaleidl-testsuite/data/builtins.json`,
schema `mn112-builtins/1`. One JSON file carries:

- the **34 sequence definitions** (type and properties);
- the **format rules** that render them — data-driven kinds `decimal`,
  `additive`, `bijective_alpha`, `positional`, `enclosed`, `cjk` and
  `ethiopic`, with their tables and markers;
- the **default English label vocabulary**;
- the profile schema's **instance types** and its format set.

Every runtime vendors that file byte-identically and loads it at startup: the
pure-Ruby gem, the Rust core, the Python port and the TypeScript port — and
the TypeScript build regenerates its module from the JSON and fails when the
two drift. No sequence table is hard-coded anywhere.

## The schema is tied to the same file

The profile schema's closed enums cannot drift either. `profile.schema.json`
now takes its instance `type` enum from the shared
`profile_instance_types` (all eight types), its numbering `format` enum from
the shared `formats` table, and its `schema` constant from
`profile_schema`. The schema gate (`tools/validate_schemas.rb`) checks those
links directly, so changing the shared data without updating the schema —
or the reverse — fails CI.

## Verified across six rows

The shared definitions make cross-runtime agreement testable end to end:

- the **mutual-parity runner** (`tools/parity.sh`) checks the Ruby reference,
  the Python, Rust and TypeScript ports, and — with the optional fifth
  checkout — the native Ruby runtime: vector copy consistency plus each
  suite's tests, in one matrix;
- the **seeded differential fuzzer** (`tools/fuzz.sh`) generates fresh
  profiles and content trees and diffs the label maps of all six runtime
  rows — the pure-Ruby reference, Python native and pure, the Rust core, the
  TypeScript port and the native Ruby runtime. A seed either agrees on the
  labels or is refused by every runtime alike; anything else is a
  divergence saved with its reproducing case.

Recent sweeps are clean: catalog-message rounds of 30 seeds, amended-sequence
and explicit-number rounds of 30 seeds each, a 50-seed combined sweep, and
zero divergences. The fuzzer has already earned its keep: a Russian plural
selector inside a referenced catalog message picked the wrong arm in
TypeScript because an older rhoella dropped the locale through message
references. Updating to rhoella 0.3.40 and locking rhoella-cldr fixed it,
with a regression test in the TypeScript suite.

## Try it

The [specification page](/labels/spec) documents the sequences and the
grammar; the [labels page](/labels#conformance) describes the conformance
contract; the [playground](/playground) runs the shared engine in the
browser.

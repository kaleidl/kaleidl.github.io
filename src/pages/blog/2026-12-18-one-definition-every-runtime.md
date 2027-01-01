---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl's shared builtins SSOT: one definition, every runtime"
date: 2026-12-18
image: /og/blog/2026-12-18-one-definition-every-runtime.png
description: "Thirty-four sequences, their format rules and the default English vocabulary live in one shared builtins.json, loaded by every runtime and checked across six rows."
authors:
  - Kaleidl Team
---

The label sequence zoo — thirty-four built-ins from decimal and Roman to
circled CJK, Ethiopic, Armenian and the national-tradition katakana, hangul
and Arabic abjad sequences — used to be described once per language. Every
runtime carried its own copy of the tables. That is three independent
chances to drift.

Now there is one source of truth you can point to:
`kaleidl-testsuite/data/builtins.json`, schema `mn112-builtins/1`. One JSON
file carries:

- the **34 sequence definitions** (type and properties);
- the **format rules** that render them — data-driven kinds `decimal`,
  `additive`, `bijective_alpha`, `positional`, `enclosed`, `cjk` and
  `ethiopic`, with their tables and markers;
- the **default English label vocabulary**;
- the profile schema's **instance types** and its format set.

Every runtime vendors that file byte-identically and loads it at startup: the
pure-Ruby gem, the Rust core, the Python port and the TypeScript port — and
the TypeScript build regenerates its module from the JSON and fails when the
two drift. No sequence table is hard-coded anywhere. If you add a sequence or
correct a table, you edit one file and re-vendor the copies; we keep the
schema links so the copies cannot drift silently.

## What the file actually contains

The counts are worth stating, because they are what the runtimes no longer
each carry by hand. The `sequences` table is the thirty-four built-ins, by
name: decimal; the Arabic numeric sequence; Arabic-Indic; Roman upper and
lower; alphabetic upper and lower; Chinese, Japanese and Korean; the
enclosed circled, parenthesized and circled-CJK numerals; the positional
Thai, Devanagari, Bengali, Khmer, Lao, Myanmar and Extended Arabic-Indic;
Armenian, Georgian and Ethiopic; the Chinese ledger and its financial form;
the Cyrillic, Greek and Hebrew character sequences; and the four national
character sequences — katakana iroha (47), katakana (46), hangul (14) and
the right-to-left Arabic abjad (28).

The `formats` table is twenty-four entries in seven kinds: one `decimal`;
four `additive` (Roman upper and lower, Armenian, Georgian); two
`bijective_alpha`; eight `positional` (the Arabic-Indic, Extended Arabic,
Devanagari, Bengali, Myanmar, Thai, Lao and Khmer digits); three `enclosed`
(circled, parenthesized, CJK circled); one `ethiopic`; and five `cjk`
(Chinese, Japanese, Korean, and the two ledger forms). An `additive`
format carries its table — a list of value/string pairs — so Roman
numerals are data, not code; a `positional` format carries its zero and
digit table; an `enclosed` format its range; a `cjk` format its compound
tables. The `label_vocabulary` is the default English term catalogue
(twenty keys: clause, subclause, annex, appendix, section, figure, table,
formula, inequality, note, note_xref, note_to_entry, note_to_entry_xref,
example, example_xref, termexample, list, introduction, norm_annex,
inform_annex), each a Fluent message pattern. And `profile_instance_types`
is the eight model types the profile schema's `type` enum is built from.

The vocabulary is data for the same reason the sequences are. A template
writes `{note}` or `{note_to_entry}`, not the word: the default English
table resolves `note_to_entry` to the Fluent message `Note { $n } to
entry`, and a host can hand the engine its own catalog — the French table
turns it into `Note { $n } à l'article`. One default table, shared and
vendored like the sequences, is what keeps `Clause`, `Figure` and `NOTE`
spelled the same way in every runtime.

Vendoring is a byte identity, not a resemblance. Each runtime loads the
JSON at startup and builds its lookup tables from it — the Ruby
`Sequences::Registry` defaults, the Rust core's built-in sequence table,
the Python and TypeScript registries — so the thirty-four sequences are
the same definitions in every process, and a change to the file is a
change to every runtime at once.

## Where the file sits in each repository

When you bump the shared file, bump the testsuite copy first, then the
vendored copies — the TypeScript build check tells you if you forgot one.
Each runtime vendors the same bytes under its own tree: the core reads
`src/builtins.json`; the TypeScript port builds `src/builtins-data.ts`
from `src/builtins.json` with `scripts/sync-builtins.mjs`, and its build
checks the sync so a hand edit to the generated module fails; the Python
and pure-Ruby ports carry it as `python/kaleidl/builtins.json` and
`lib/kaleidl/builtins.json`. The testsuite's schema gate validates
`data/builtins.json` itself, so a malformed sequence or an undefined
format name fails there first.

## The schema is tied to the same file

The profile schema's closed enums cannot drift either. `profile.schema.json`
now takes its instance `type` enum from the shared
`profile_instance_types` (all eight types), its numbering `format` enum from
the shared `formats` table, and its `schema` constant from
`profile_schema`. The schema gate (`tools/validate_schemas.rb`) checks those
links directly, so changing the shared data without updating the schema —
or the reverse — fails CI. The gate reads the three links out of the
schema document — the `schema` const, the instance `type` enum and the
`format` enum — and compares them with `profile_schema`,
`profile_instance_types` and the `formats` keys respectively, reporting the
drift by name rather than leaving it to a validation failure later.

## Verified across six rows

We make the shared definitions testable end to end with two checks:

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

The fuzzer's `--amended-sequences` switch draws each labeller's sequence
from all thirty-four built-ins, and case N starts at built-in N mod 34 — so
thirty-four consecutive seeds exercise every one of them, and a runtime
that got a single sequence's table wrong shows up as a divergence rather
than as a quiet typo in a numbered list.

Recent sweeps are clean: catalog-message rounds of 30 seeds, amended-sequence
and explicit-number rounds of 30 seeds each, a 50-seed combined sweep, and
zero divergences. The fuzzer has already earned its keep: a Russian plural
selector inside a referenced catalog message picked the wrong arm in
TypeScript because an older rhoella dropped the locale through message
references. Updating to rhoella 0.3.40 and locking rhoella-cldr fixed it,
with a regression test in the TypeScript suite.

**Limits.** The shared file carries the 34 built-in sequences and the default
English vocabulary only: sequences a profile declares itself, and the label
catalogs a host passes in, stay outside it. Every runtime still parses the
file at startup rather than compiling tables into code.

## Try it

The [specification page](/labels/spec) documents the sequences and the
grammar; the [labels page](/labels#conformance) describes the conformance
contract; and the [playground](/playground) runs the shared engine in your
browser. Want to check a table yourself? Open the playground and pick any of
the thirty-four sequences in the sequence explorer.

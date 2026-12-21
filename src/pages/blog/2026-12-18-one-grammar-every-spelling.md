---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl's LML profile syntax unifies: one grammar, every spelling"
date: 2026-12-18
image: /og/blog/2026-12-18-one-grammar-every-spelling.png
description: "The MN 112 header forms and the lutaml-lml isa body statement now load through one sealed grammar in every runtime — with negative integers, definition-only shorthand, integer arrays and one parser contract."
authors:
  - Kaleidl Team
---

LML — the textual realization of an MN 112 labeling profile — had grown two
dialects. MN 112 writes inheritance in the instance header
(`instance Foo < Bar`), while the released LutaML grammar spells it as a
body statement (`instance "Foo" { isa Bar; ... }`). The pure-Ruby reference
parser accepted both; the sealed parsanol grammar the runtimes share stopped
at the MN 112 headers. Profiles were portable in principle, not in fact.

That gap is now closed. The sealed parsanol grammar
(`parsanol/grammars` `lml.parg`) accepts every header form:

- `instance Foo < Bar { ... }`
- `Type "Name" { ... }`
- `instance Foo { isa Bar; ... }`
- `instance "Foo" { isa Bar; ... }`

If a header `< Bar` and a body `isa` are both present the header wins; the
last `isa` wins if there are several. The recompiled artifact — checksum
`sha256:7d625758…120` — travels byte-exact in the Rust core, the Python and
TypeScript runtimes, and the site's playground. The pure-Ruby reference
parser was aligned against it as well.

## The small print, made identical

A differential harness compares the pure-Ruby parser and the sealed
artifact on the same snippets. It closed the corners that remained:

- **Negative integers.** `increment = -1` (a descending sequence) and a
  negative condition `threshold` are valid mn112/1 profile values, and the
  grammar now parses them. A bare `-` is still rejected.
- **Definition shorthand.** The `key "value"` / `key { prose }` shorthand is
  restricted to the `definition` key, matching the reference parser;
  `definition = "..."` is accepted as an ordinary assignment.
- **Integer array items.** `values = [1, -2]` parses, matching the
  reference's own `list = ["a", OtherRef, 3]` example.
- **Spaced references.** `ref : (Name)` and comments between the tokens of
  `ref:(Name)` are accepted, following the grammar's rule that comments are
  legal wherever whitespace is.
- **Single-line strings, `//` comments.** A raw newline or tab inside a
  string is a parse error; only `//` line comments exist (no C-style
  `/* */` blocks).
- **Inline blocks hold attributes only.** `condition = { isa Base }` is
  rejected; `isa` belongs to an instance body.

The differential now covers 79 snippets across every form, comment
placement and value shape, with zero disagreements; the grammar's own test
suite and every runtime's LML tests pass.

## Try it

The [specification page](/labels/spec#grammar) carries the normative grammar
with its checksum and the full grammar source. The [labels
page](/labels#realizations) describes the two profile realizations, and the
[playground](/playground) parses LML in the browser with the same sealed
artifact.

**Update (2026-12-20):** the grammar now lives in `parsanol/grammars` as
`grammars/ladl.parg`, grammar `Ladl` — see the [0.1.22 / 0.1.24 release
post](/blog/2026-12-20-kaleidl-0-1-22-ladl-grammar-typed-ruby-api).

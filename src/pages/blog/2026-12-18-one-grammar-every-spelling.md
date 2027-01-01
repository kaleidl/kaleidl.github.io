---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl's LML profile syntax unifies: one grammar, every spelling"
date: 2026-12-18
image: /og/blog/2026-12-18-one-grammar-every-spelling.png
description: "The MN 112 header forms and the lutaml-lml isa body statement now load through one sealed grammar in every runtime."
authors:
  - Kaleidl Team
---

LML — the textual realization of an MN 112 labeling profile — had grown two
dialects. MN 112 writes inheritance in the instance header
(`instance Foo < Bar`), while the released LutaML grammar spells it as a
body statement (`instance "Foo" { isa Bar; ... }`). The pure-Ruby reference
parser accepted both; the sealed parsanol grammar the runtimes share stopped
at the MN 112 headers. Profiles were portable in principle, not in fact —
write an `isa` body and you could watch one runtime accept it while another
refused it.

The two spellings are the same statement. LML is the single source of
truth for the shared profile corpus: every profile in the testsuite ships
as an `.lml` file, and the YAML realization beside it is machine-verified
to derive the same instance data. A profile written in the body-statement
form that one runtime read and another refused was a portability hole in
exactly the place where portability is claimed.

The gap is now closed. The sealed parsanol grammar
(`parsanol/grammars` `lml.parg`) accepts every header form you can write:

- `instance Foo < Bar { ... }`
- `Type "Name" { ... }`
- `instance Foo { isa Bar; ... }`
- `instance "Foo" { isa Bar; ... }`

If a header `< Bar` and a body `isa` are both present the header wins; the
last `isa` wins if there are several. The recompiled artifact — checksum
`sha256:7d625758…120` — travels byte-exact in the Rust core, the Python and
TypeScript runtimes, and the site's playground. The pure-Ruby reference
parser was aligned against it as well.

## One artifact, every runtime

We compile the grammar once and no runtime parses LML with one of its own.
The sealed parsanol grammar is compiled once from `parsanol/grammars`, and
the artifact travels byte-exact: the Rust core embeds it, the Python and
TypeScript ports bundle the same bytes, and the playground parses LML in
the browser with the same artifact, loaded on first use. The checksum
pinned in each repository is the proof of identity — a runtime that
shipped different grammar bytes would not match its pinned checksum. You can
check that identity yourself: the checksum appears in every repository and on
the specification page.

The grammar has since moved and been renamed without changing that
arrangement: it lives in `parsanol/grammars` as `grammars/ladl.parg`,
grammar `Ladl`, version 1.0.0, edition 2, compiled with parsanol
1.8.18.2, with canonical checksum
`sha256:96883b51d784aafc914a7cc1cfe0e5635382946a8ad27c972eb4370e5cb1d479`.
It also captures the definition prose body and comment lines explicitly,
so every runtime's LML tree mapper reads the `definition_text` body of a
definition block and skips the comment captures.

## The small print, made identical

We run a differential harness comparing the pure-Ruby parser and the sealed
artifact on the same snippets. It closed the corners that remained, so you
can rely on them:

- **Negative integers.** `increment = -1` (a descending sequence) and a
  negative condition `threshold` are valid mn112/1 profile values, and the
  grammar now parses them. A bare `-` is still rejected: the sign has to
  precede a number.
- **Definition shorthand.** The `key "value"` / `key { prose }` shorthand is
  restricted to the `definition` key, matching the reference parser;
  `definition = "..."` is accepted as an ordinary assignment.
- **Integer array items.** `values = [1, -2]` parses, matching the
  reference's own `list = ["a", OtherRef, 3]` example — a list may mix
  strings, references and integers.
- **Spaced references.** `ref : (Name)` and comments between the tokens of
  `ref:(Name)` are accepted, following the grammar's rule that comments are
  legal wherever whitespace is.
- **Single-line strings, `//` comments.** A raw newline or tab inside a
  string is a parse error; only `//` line comments exist (no C-style
  `/* */` blocks).
- **Inline blocks hold attributes only.** `condition = { isa Base }` is
  rejected; `isa` belongs to an instance body.

Our differential now covers 79 snippets across every form, comment
placement and value shape, with zero disagreements; the grammar's own test
suite and every runtime's LML tests pass.

## The whole value syntax, one grammar

The header forms were the visible gap; the grammar also has to read every
value shape a profile uses. The [LML quick reference](/labels/lml) lists
the constructs in one screen: the instance header (`instance Name < Type`),
the quoted-name header (`Type "Name"`), the `isa Type;` body statement,
and the values — string, integer, symbol, reference, array, inline block,
definition prose block, definition string and a `//` comment. Each
construct has a complete runnable profile in the playground — the quickest
way to see whether your profile parses.

A profile is a stream of typed instances: a header, then a `{ ... }` body
of attributes. The differential compares the two parsers over all of those
shapes — comments between tokens, spaced references, negative integers in
arrays, a definition prose block beside an `isa` body — so the two parsers
agree not only on which header forms exist but on what may sit inside the
braces.

## Where the grammar is written down

The normative grammar is on the [specification page](/labels/spec#grammar)
with its checksum and the full grammar source; the site also serves the
source at [`/grammars/ladl.parg`](/grammars/ladl.parg). The grammar is the
one the runtimes compile in; it is not restated per runtime.

## The precedence rule

The two spellings are settled by precedence rather than by dialect
switching. A reader that meets `instance Foo < Bar` and a body `isa Bar;`
takes the header as the declaration; a second `isa` inside the same body
loses to the last one. That is one rule, stated once in the grammar, and
the same in every runtime because the runtime runs the same artifact.

The grammar is also what the LML writer round-trips through:
`Profile#to_lml` in the Ruby reference and `profileToLml` in TypeScript
write a profile back to canonical LML, and the text they produce parses
again through the same artifact to the same instance data. A canonicalizer
that wrote a spelling the grammar did not accept would fail its own
round-trip test.

**Limits.** Only `//` line comments exist — there are no `/* */` blocks — a
raw newline or tab inside a string is a parse error, an inline block holds
attributes only (`isa` belongs to an instance body), and a bare `-` is
rejected: the sign must precede a number.

## Try it

The [specification page](/labels/spec#grammar) carries the normative grammar
with its checksum and the full grammar source. The [labels
page](/labels#realizations) describes the two profile realizations. Want to
try your own profile in either spelling? Open the
[playground](/playground): it parses LML in your browser with the same sealed
artifact.

**Update (2026-12-20):** the grammar now lives in `parsanol/grammars` as
`grammars/ladl.parg`, grammar `Ladl` — see the [0.1.22 / 0.1.24 release
post](/blog/2026-12-20-kaleidl-0-1-22-ladl-grammar-typed-ruby-api).

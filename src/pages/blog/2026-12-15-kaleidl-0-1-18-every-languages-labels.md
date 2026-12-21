---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl 0.1.18 — every language's labels"
date: 2026-12-15
image: /og/blog/2026-12-15-kaleidl-0-1-18-every-languages-labels.png
description: "Label catalogs resolve as Fluent messages through rhoella, CLDR cardinal plural categories pick the right form in every locale, the sequence registry grows to thirty-four built-ins — and profile errors refuse instead of falling back."
authors:
  - Kaleidl Team
---

Kaleidl 0.1.18 is out across the fleet — the Rust core (kaleidl-rs), the
Ruby, Python and TypeScript runtimes, and testsuite v0.1.6 — and this
release is about the languages a label can be written in.

## One profile, any language

A profile does not spell its label words. A template says `{clause} %n`,
not `Clause %n`: `{clause}` is a *catalog key*, and the host hands the
engine the catalog for its language — English, French, Russian, Arabic.
The same profile renders "Clause 1" or "Article 1" with no change to the
profile, because language selection is catalog selection.

## Fluent catalogs, resolved by rhoella

A catalog value is a **Fluent message pattern**. The labeller's values
bind its placeables — `{ $n }`, `{ $pn }`, `{ $parent }`, `{ $self }` —
and a message may reference another catalog message. Every runtime now
delegates this layer to [rhoella](https://github.com/rhoella/rhoella),
the Fluent engine, so the same parser and formatter run in Rust, Ruby,
Python and TypeScript, fed by the sealed `rhoella-cldr` data package.

## Plural forms, by CLDR category

Selectors pick the form from the value. The reserved `_locale` catalog
entry (a BCP 47 tag, default `en`) selects the locale's CLDR cardinal
plural table:

```
{ $n -> [one] { $n } пункт [few] { $n } пункта *[many] { $n } пунктов }
```

The selector matches an exact key first, then the integer's CLDR
category (`zero` / `one` / `two` / `few` / `many`), then the default
arm. Under `_locale: ru` the clause counter reads **1 пункт, 2 пункта,
5 пунктов, 21 пункт**; Arabic uses all six of its categories.

## Thirty-four built-in sequences

Four national-standards character sequences join the registry —
`KatakanaIrohaCharacterSequence` (47), `KatakanaCharacterSequence`
(46), `HangulCharacterSequence` (14) and
`ArabicAbjadCharacterSequence` (28, right to left). With the fifteen
published sequences and the fifteen added by the merged MN 112
amendments, every runtime now ships **34 built-ins**, each exercised by
a published conformance vector.

## Errors that refuse

A catalog that references an unknown message, a cyclic chain, a chain
nested past the bound, or a malformed Fluent pattern is a profile
error: the engine raises a `ResolutionError` rather than rendering a
fallback string into a label — MN 112's "Error reporting" clause, now
enforced identically in every runtime.

## Try it

The [playground](/playground) has a new **CLDR plurals** preset — the
Russian clause catalogue over a 22-clause document — and the
[specification page](/labels/spec) documents the catalog, selector and
sequence rules in full.

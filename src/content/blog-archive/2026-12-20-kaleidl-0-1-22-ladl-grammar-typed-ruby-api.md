---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl 0.1.22 and 0.1.24 — the ladl grammar artifact and a typed Ruby API"
date: 2026-12-20
image: /og/blog/2026-12-20-kaleidl-0-1-22-ladl-grammar-typed-ruby-api.png
description: "kaleidl-rs, kaleidl-py and kaleidl-ts 0.1.22 and kaleidl-ruby 0.1.24 re-vendor the sealed LML grammar artifact from the parsanol/grammars ladl flavor, and the Ruby runtime loads typed Profile and Instance objects, with Engine.label returning typed Labels."
authors:
  - Kaleidl Team
---

The LML profile grammar now lives in `parsanol/grammars` under its own name —
grammar `Ladl`, in `grammars/ladl.parg` — and the fleet ships the
recompiled artifact:

- **kaleidl-rs 0.1.22** — crates.io (sealed `ladl` artifact, updated LML
  tree mapper, parity tests).
- **kaleidl-py 0.1.22** — PyPI (native and pure paths; `parsanol~=1.8.18.0`;
  core re-pinned to `decd268`).
- **kaleidl-ts 0.1.22** — npm (byte-exact artifact with its trailing
  newline, mapper updates, `parsanol ^1.8.180`).
- **kaleidl-ruby 0.1.24** — RubyGems (core re-pinned to `decd268`, plus the
  typed Ruby API below).

## One sealed artifact, grammar `Ladl`

The artifact is grammar `Ladl` version 1.0.0, edition 2, compiled with
parsanol 1.8.18.2; its canonical checksum is
`sha256:96883b51d784aafc914a7cc1cfe0e5635382946a8ad27c972eb4370e5cb1d479`
— the same checksum embedded in every runtime. The [specification
page](/labels/spec) documents the grammar and serves the source at
[`/grammars/ladl.parg`](/grammars/ladl.parg).

The grammar captures the definition prose body and comment lines explicitly,
so every runtime's LML tree mapper now reads the `definition_text` body of a
definition block and skips the comment captures (inside attribute blocks,
arrays and at the root of the document).

## A typed Ruby API

The Ruby runtimes now return typed objects from the loaders instead of
instance hashes. The loaders — and the native tier underneath them —
construct `Kaleidl::Profile` and `Kaleidl::Instance` directly:

```ruby
profile = Kaleidl.load_profile("iso_iec_label_style.lml")  # => Kaleidl::Profile

profile.instances                     # => [Kaleidl::Instance, ...]
profile.style.name                    # => "ISOIECLabelStyle"
profile.labeller("ClauseLabeller")    # => the Labeller instance (or nil)
profile.labeller("ClauseLabeller").ref("sequence")
                                      # => "DecimalNumericSequence"
```

`Kaleidl::Instance` carries `name`, `type` and `properties`, with `ref(key)`
and `refs(key)` unwrapping `{ref: Name}` references. `Kaleidl::Profile` adds
the typed lookups (`labeller`, `labeller_by_id`, `context`, `template`,
`sequence`, `element`, `label`) and the four name listings
(`labeller_names`, `context_names`, `template_names`, `sequence_names`).

`Kaleidl::Native.load_profile` / `load_yaml` / `load_lml` return the same
typed `Kaleidl::Profile` of `Kaleidl::Instance` records, and
`Kaleidl::Native::Engine.label` returns `Kaleidl::Label` objects per element
— no loader-Hash key access at the boundary. `Kaleidl::Engine.new(profile)`
takes the `Profile` directly:

```ruby
labels = Kaleidl::Engine.new(profile).label(tree).labels_by_element_id
labels["c1"].value      # => "1"
labels["c1"].reference  # => "Clause 1"
```

All consumers pin the testsuite at v0.1.9 and carry the same shared
`builtins.json` definitions.

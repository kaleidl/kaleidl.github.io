---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl 0.1.23 and 0.1.25 — Profile#to_lml, the LML serializer"
date: 2026-12-22
image: /og/blog/2026-12-22-kaleidl-0-1-23-lml-serializer.png
description: "kaleidl-rs, kaleidl-py and kaleidl-ts 0.1.23 and kaleidl-ruby 0.1.25 bring the LML profile serializer — Kaleidl::Profile#to_lml in Ruby and profileToLml in TypeScript write a loaded profile back to canonical LML."
authors:
  - Kaleidl Team
---

Profiles come in two equivalent realizations — LML (the MN 112 instance
syntax) and YAML — and until now Kaleidl could only read them. This
release ships the writer: a loaded profile serializes back to canonical
LML that parses to the same instance data and the same labels.

- **kaleidl-ts 0.1.23** — npm: `profileToLml` and `writeInstance`, exported
  from the package root.
- **kaleidl-rs 0.1.23** and **kaleidl-py 0.1.23** — crates.io and PyPI,
  version-aligned with the fleet release.
- **kaleidl-ruby 0.1.25** — RubyGems: continues the native gem's 0.1.x line
  on the same release.
- **Pure-Ruby reference 0.1.23** — the original `kaleidl` repository,
  where `Kaleidl::Profile#to_lml` and `Kaleidl::Lml::Writer` originate.

## Write a profile back to LML

In the Ruby reference implementation:

```ruby
profile = Kaleidl.load_yaml(File.read("profile.yaml"))
puts profile.to_lml
```

The writer emits `instance Name < Type` headers, `ref:(Name)` references
for reference paths, quoted strings, integers, arrays, inline attribute
blocks and multiline definition prose. The parser and the YAML loader now
record `reference_paths` on `Lml::Instance` alongside `references`, so
serialization knows which string values are references rather than plain
text. Parse the output with `ProfileLoader.load_lml` and the instance data
and computed labels are identical to the source — from either
realization.

The TypeScript port mirrors it:

```ts
import { loadProfile, profileToLml } from "kaleidl";

const profile = loadProfile(yamlText);
const lml = profileToLml(profile); // canonical LML
```

`profileToLml` is deterministic — serializing a re-parsed profile gives
the same text — and round-trips through the sealed LML grammar artifact.

## Convert in the playground

The [playground](/playground)'s Convert action uses the same writer: load
a YAML or LML profile, convert it to the other realization, and the label
results stay unchanged. The site vendors the writer from kaleidl-ts, so the
in-browser conversion and the npm package agree byte for byte. The
[LML quick reference](/labels/lml) documents the syntax the writer emits.

All runtimes pin kaleidl-testsuite v0.1.9 and carry the shared
`builtins.json` definitions; the full history is on the
[releases page](/releases).

---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl 0.1.21 — the parent-separator tranche ships fleet-wide"
date: 2026-12-19
image: /og/blog/2026-12-19-kaleidl-0-1-21-fleet-release.png
description: "kaleidl-rs, kaleidl-py and kaleidl-ts 0.1.21 are live on crates.io, PyPI and npm; kaleidl-testsuite v0.1.9 adds the isa-syntax conformance profile; kaleidl-ruby 0.1.23 supersedes pure-Ruby 0.1.22 on RubyGems."
authors:
  - Kaleidl Team
---

The parent-separator and LML-parity tranches are now published across the
fleet:

- **kaleidl-rs 0.1.21** — crates.io (parent-separator core, unified LML
  grammar artifact, testsuite v0.1.9 vectors).
- **kaleidl-py 0.1.21** — PyPI (native and pure paths; `parent_separator`,
  core re-pinned to `f4194ae`, testsuite v0.1.9 vectors).
- **kaleidl-ts 0.1.21** — npm (dual ESM/CJS + sealed artifact;
  `parent_separator`, testsuite v0.1.9 vectors).
- **kaleidl-testsuite v0.1.9** — tagged snapshot adding the
  `isa_syntax_label_style` profile pair, whose labels on the golden tree
  are checked against the expected map in the contract workflow.
- **kaleidl-ruby 0.1.23** — the native Ruby runtime on RubyGems (platform
  gems + source): it supersedes the pure-Ruby 0.1.22 gem on the shared
  `kaleidl` record, restoring the native 0.1.x API for `~> 0.1` consumers,
  and carries testsuite v0.1.9 vectors (core `f4194ae`).

All consumers pin the testsuite at v0.1.9 and carry the same shared
`builtins.json` definitions. The [specification page](/labels/spec)
documents `parent_separator` and the unified LML grammar.

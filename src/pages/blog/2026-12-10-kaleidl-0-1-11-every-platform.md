---
layout: ../../layouts/BlogPostLayout.astro
title: Kaleidl 0.1.11 — one engine, every platform
date: 2026-12-10
image: /og/blog/2026-12-10-kaleidl-0-1-11-every-platform.png
description: The kaleidl engine now ships natively in four languages — gem install kaleidl, pip install kaleidl, cargo add kaleidl, npm install kaleidl — with prebuilt packages on every major platform.
authors:
  - Kaleidl Team
---

The 0.1.x line is now released in all four languages, under one name and with the same labels everywhere:

```
gem install kaleidl        # Ruby — native magnus runtime, prebuilt gems
pip install kaleidl        # Python — PyO3 wheels, pure-Python fallback
cargo add kaleidl          # Rust  — the core engine crate
npm install kaleidl        # TypeScript — browser and Node
```

What shipped:

- **Ruby** (`kaleidl` 0.1.11): a magnus extension over the Rust core, with
  prebuilt gems for Linux (glibc and musl, x86_64/aarch64/arm), macOS
  (Intel and Apple silicon) and Windows — no Rust toolchain needed to
  install.
- **Python** (`kaleidl` 0.1.10): PyO3 wheels for the same platforms as a
  single abi3 wheel series covering the supported Python range, plus a
  pure-Python fallback that computes identical labels.
- **Rust** (`kaleidl` 0.1.10): the core crate, together with the tools
  that generate and verify the engine's shared example suite.
- **TypeScript** (`kaleidl` 0.1.9): dual ESM/CJS builds, the same core
  that runs this site's playground in your browser.

Every platform is automatically checked against the same worked
documents — clauses, annexes, figures, notes, fifteen numbering styles,
English and French label words — so the label your build computes is
exactly the label every other build computes.

Try it in the [playground](/playground), or start with the
[guide](/guide).

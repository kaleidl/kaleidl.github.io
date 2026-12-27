---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl 0.1.25 and 0.1.27 — Ractor support across the Ruby runtimes"
date: 2026-12-22
image: /og/blog/2026-12-22-kaleidl-0-1-25-ractor-support.png
description: "kaleidl-ruby 0.1.27 marks its magnus extension Ractor-safe, and the pure-Ruby reference 0.1.25 publishes rhoella state, shareable caches and worker-side profile loading — plus Ruby 4.1 readiness and QEMU smoke legs for the 32-bit Python wheels."
authors:
  - Kaleidl Team
---

Both Ruby runtimes of the fleet now work inside non-main Ractors.

- **kaleidl-ruby 0.1.27** — RubyGems: the magnus extension calls
  `rb_ext_ractor_safe(true)` before defining its methods, so the
  loaders, `Engine#label`, sequence evaluation and the typed model
  classes work inside non-main Ractors.
- **kaleidl-py 0.1.25** — PyPI, **kaleidl-rs 0.1.25** — crates.io,
  **kaleidl-ts 0.1.25** — npm: fleet alignment; kaleidl-py adds QEMU
  smoke legs for its 32-bit wheels (`manylinux2014` and `musllinux_1_2`
  armv7l / i686).
- **Pure-Ruby reference 0.1.25** — in git.

## Ractors in the Ruby runtimes

The native runtime declares itself Ractor-safe and ships specs that load
and label identically inside a non-main Ractor, share a
`Ractor.make_shareable` profile across Ractors, run sequential workers
and keep engine errors inside the Ractor.

The pure-Ruby reference calls `Rhoella.publish_ractor_state!` in the main
Ractor on `require "kaleidl"` (resolving rhoella's sealed package
directories and seeding its native core) and keeps its builtin data and
sequence-registry caches shareable. With lutaml 0.12.31 or later, a
profile can now also be loaded *inside* a worker Ractor — both LML and
YAML realizations — and labels identically to the main Ractor.

## Ruby 4.1 readiness

Ruby 4.1 joins the CI and release matrices as experimental:

- kaleidl-ruby runs `rspec` on Ruby 3.4, 4.0 and 4.1 (ubuntu; the
  windows 4.1 leg waits on a `ruby/setup-ruby` Windows build), and the
  cross-gem release list includes 4.1 alongside 3.2–4.0.
- kaleidl-testsuite's schema-validation job runs on 4.0 and 4.1.

All runtimes pin kaleidl-testsuite v0.1.9 and carry the shared
`builtins.json` definitions; the full history is on the
[releases page](/releases).

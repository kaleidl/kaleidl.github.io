---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl 0.1.24 and 0.1.26 — parsanol 1.8.19.1 and the complete wheel matrix"
date: 2026-12-22
image: /og/blog/2026-12-22-kaleidl-0-1-24-full-wheel-matrix.png
description: "kaleidl-rs, kaleidl-py and kaleidl-ts 0.1.24 and kaleidl-ruby 0.1.26 raise the parsanol requirement to 1.8.19.1 and make every platform wheel installable — macOS universal2, manylinux2014 across six arches, musllinux_1_2 across four, and Windows x86, x64 and ARM64."
authors:
  - Kaleidl Team
---

The Python runtime's wheel matrix now installs everywhere it builds, and
every built wheel is smoke-tested before a release publishes.

- **kaleidl-py 0.1.24** — PyPI: raises `parsanol` to `~=1.8.19.1`, whose
  14-wheel matrix makes the `musllinux_1_2_x86_64` / `i686` and
  `manylinux2014_armv7l` / `i686` wheels pip-installable and lowers the
  manylinux floor from glibc 2.35 to 2.17.
- **kaleidl-rs 0.1.24** — crates.io, and **kaleidl-ts 0.1.24** — npm:
  fleet alignment.
- **kaleidl-ruby 0.1.26** — RubyGems: continues the native gem's 0.1.x line.
- **Pure-Ruby reference 0.1.24** — in git.

## The wheel matrix

`kaleidl-py` ships 14 wheels plus the sdist:

- Linux `manylinux2014`: `x86_64`, `i686`, `aarch64`, `armv7l`, `ppc64le`, `s390x`
- Linux `musllinux_1_2`: `x86_64`, `i686`, `aarch64`, `armv7l`
- macOS `universal2` (x86_64 + arm64 in one fat wheel)
- Windows: `win32`, `win_amd64`, `win_arm64`

`parsanol` 1.8.19.1 ships the same shape, so pip resolves `kaleidl` on
every one of those platforms — including Alpine on x86_64 and arm64.

## Smoke-tested wheels

The reusable `wheels` workflow rebuilds the full matrix on pull requests
and smoke-tests every installable wheel by installing the built wheel and
replaying the 810-test suite through it: manylinux x86_64 and aarch64,
macOS universal2 on arm64 and Intel, Windows x64 and ARM64, and inside
Alpine for musllinux x86_64 and aarch64. A release publishes only after
the whole workflow is green.

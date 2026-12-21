---
layout: ../../layouts/BlogPostLayout.astro
title: "Kaleidl 0.1.20 — hyphenated asset numbers"
date: 2026-12-19
image: /og/blog/2026-12-19-kaleidl-0-1-20-hyphenated-asset-numbers.png
description: "Labeller.parent_separator joins figures and subfigures with a hyphen (1-1, 1-1-1) while clause levels stay dotted — new in the core, testsuite v0.1.8 and every runtime."
authors:
  - Kaleidl Team
---

Hierarchical paths in MN 112 joined every level with one separator — the
parent's `hierarchical_separator`, default `.`. That covers clauses inside
annexes (`A.1.1`) and lettered parts (`A 1.1`), but not the way standards
number assets: a figure inside clause 1 is **1-1**, its subfigures
**1-1-1**, even though that clause's subclauses stay **1.1**.

The fleet now carries `Labeller.parent_separator`. A labeller declares the
separator used between its parent's hierarchical path and its own value:

```
Labeller "SubfigureLabeller" {
  id = "subfigure_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  parent = FigureLabeller
  type = "subfigure"
  template = "%pn-%n"
  global_template = "%h"
  parent_separator = "-"
}
```

The labeller's own `parent_separator` overrides the parent labeller's
`hierarchical_separator` for that join; without it the previous rules apply
unchanged. A table labeller that declares no `parent_separator` still uses
the default join, so tables and their parts keep `1.1-1`.

## What ships

- **Conformance vector** (`kaleidl-testsuite` **v0.1.8**): the
  `parent-separator-tree` set covers hyphenated figures and subfigures
  (`1-1`, `1-1-1`, `A-1-1`), dotted subclauses and annex clauses (`1.1`,
  `A.1`), and the default join for tables (`1.1-1`). `%h` pins each
  element's full hierarchical path in the reference form.
- **Core**: kaleidl-rs `f4194ae` implements the override.
- **Runtimes**: the native Ruby runtime (`kaleidl` 0.1.20 on RubyGems) rides
  the re-pinned core; the pure-Ruby reference, Python and TypeScript ports
  implement `parent_separator` and vendor the v0.1.8 vectors.

## Try it

The [specification page](/labels/spec) lists `parent_separator` with the
other labeller attributes and explains the hierarchical-path rules; the
playground's engine is the same TypeScript implementation.

---
layout: ../../layouts/BlogPostLayout.astro
date: 2026-12-09
authors:
  - Kaleidl Team


title: "Kaleidl: declarative label assignment in accordance with MN 112"
description: "Kaleidl implements LADL, the Label Auto-assignment Definition Language: labeling schemes are written as declarative profiles, and the engine produces the labels."
---

Technical documents assign labels throughout their structure: sections receive
numbers, figures and tables receive captions, and notes and examples are
counted in ordered sequences. In most toolchains the rules that govern this
assignment are implemented as code inside a renderer, where they cannot be
inspected or changed by the parties who define the conventions.

Kaleidl
implements LADL, the Label Auto-assignment Definition Language (specification
MN 112), as a declarative alternative. A labeling scheme is written as a style
profile; the engine parses the profile, evaluates it against the content tree,
and produces the labels, covering numbering schemes, figure and table
captions, note and example counting, and ordered-list structures.

The engine
ships without bundled profiles. Flavor profiles are distributed in flavor
gems, and taste profiles are distributed through metanorma-taste, so that a
publishing system defines its own conventions without modification of the
engine.

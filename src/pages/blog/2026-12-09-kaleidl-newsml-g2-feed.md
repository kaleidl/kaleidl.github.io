---
layout: ../../layouts/BlogPostLayout.astro
date: 2026-12-09
authors:
  - Kaleidl Team

title: "Kaleidl: labels that assign themselves"
description: "The LADL engine — declarative numbering, captions, and list schemes for technical documentation, per MN 112."
---

Numbering sections, captioning figures, counting notes and examples — label assignment across a technical document has always been code pretending to be configuration.

Kaleidl implements LADL, the Label Auto-assignment Definition Language (MN 112): a declarative modeling language for label assignment. You describe the labeling scheme; the engine parses the profile, evaluates it against the content tree, and produces the labels. The engine is shared — flavor behavior comes entirely from profiles, loaded per flavor via Kaleidl.load_profile.

Kaleidl ships as a Ruby gem with Python, Rust, and TypeScript implementations of the same semantics. Source and the worked profile instances are in the [kaleidl organization](https://github.com/kaleidl).

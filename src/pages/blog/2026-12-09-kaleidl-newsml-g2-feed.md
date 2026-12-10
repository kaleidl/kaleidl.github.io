---
layout: ../../layouts/BlogPostLayout.astro
date: 2026-12-09
authors:
  - Kaleidl Team

title: "Kaleidl: labels that assign themselves"
description: "Declarative numbering, captions, and list schemes for technical documentation — Kaleidl implements MN 112, the published specification for document labeling."
---

Numbering sections, captioning figures, counting notes and examples — label assignment across a technical document has always been code pretending to be configuration.

Kaleidl implements MN 112, the published specification for document labeling: LADL, the Label Auto-assignment Definition Language, a declarative way to state how a document labels itself. You describe the labeling scheme; the engine parses the profile, evaluates it against the content tree, and produces the labels. The engine is shared — behavior comes entirely from profiles, loaded via Kaleidl.load_profile.

Kaleidl ships in Ruby, Python, Rust, and TypeScript — install the gem or the package and you get the same engine natively, checked against the same examples on every change. Source and the worked profile instances are in the [kaleidl organization](https://github.com/kaleidl).

---
layout: ../../layouts/BlogPostLayout.astro
title: "A walkthrough of the Kaleidl playground"
date: 2026-12-21
image: /og/blog/2026-12-21-a-walkthrough-of-the-playground.png
description: "The Kaleidl playground runs the real kaleidl-ts engine in the browser: 16 profiles in both YAML and LML, starter templates, share links, download and import, and Convert to LML."
authors:
  - Kaleidl Team
---

The <a href="/playground">playground</a> is the fastest way to see what a
labeling profile does. Every edit re-labels the document in your browser
with nothing sent to a server — through the conformance core itself, the
kaleidl-rs engine compiled to WebAssembly, with the kaleidl-ts TypeScript
port as the fallback where WebAssembly is unavailable. The badge beside the
label count names the engine that served the walk and the core version.

## The engine behind the page

A playground that approximated the engine would be a demo. This one runs
the engine the runtimes ship. The badge reads `wasm · core 0.1.25` when the
WebAssembly core served the walk, or `ts` when the TypeScript port took it.

Two paths keep the edits instant. A profile is compiled once per distinct
profile text, and every document-tree edit labels from the compiled form —
the compiled load is the one the performance page measures at 0.16 ms
against 16.69 ms for parsing the LML realization. And an edit that
replaces one subtree is **relabeled**: only that subtree is walked again,
the labels that moved are rendered again, and the rest keep their labels.
The badge says `relabeled` when that path served the edit.

When the profile or the tree cannot be read, the playground refuses instead
of rendering a guess: the failure pane shows the error name and message the
engine raised, and an element that reaches no context appears in the tree
pane as `unlabeled` rather than disappearing quietly from the label table.
Give an element no reachable context and it stays unlabeled — that is the
engine's answer, shown as such.

## Sixteen profiles, each in both realizations

The preset row covers the range of MN 112:

- [Compact demo](/playground#preset=demo) — a small profile in one screen;
- [ISO/IEC Directives Part 2](/playground#preset=iso) and the
  [worked golden document](/playground#preset=iso-golden);
- [French catalog](/playground#preset=fr), [GB 2020](/playground#preset=gb),
  [JIS 2019](/playground#preset=jis);
- [world numerals](/playground#preset=world-numerals), [CLDR plurals](/playground#preset=cldr-plurals),
  [Chinese ledger](/playground#preset=chinese-ledger),
  [i18n label style](/playground#preset=i18n-label-style);
- the [mixed join](/playground#preset=mixed-join),
  [parent separator](/playground#preset=parent-separator),
  [isa syntax](/playground#preset=isa-syntax),
  [MN 112 sequences](/playground#preset=mn112-sequences),
  [sequence zoo](/playground#preset=sequence-zoo) and [vocabulary](/playground#preset=vocab).

Each preset carries **two realizations of the same profile**: YAML and
LML. The `YAML | LML` switch swaps the realization and re-labels the
tree with the same labels. LML parses in the browser through the sealed
wasm grammar parser, loaded on first use; its artifact is the same one
embedded in every runtime.

## Craft your own

- **New profile** starts from one of three starter templates: clause
  only, annex clauses, or figures and tables.
- Edits autosave to your browser as a draft and survive a reload; the
  **edited** marker and **Reset to preset** keep you oriented.
- The profile pane has line numbers and tab insertion, and the tree pane
  has a pretty-print button.

## Save and share

- **Copy share link** encodes the whole state — profile, tree and
  vocabulary catalog — into the URL fragment (`#p=…`, deflate-raw +
  base64url, with a plain fallback). Open the link in a fresh tab and the
  same profile, tree and labels come back.
- `#preset=<id>` links dip straight into a preset — that is how the
  links in this post work.
- **Download profile**, **Download bundle** and **Load file…** move
  profiles, trees and catalogs as files.

## Convert to LML

The profile pane has a **convert → LML** button: a YAML profile is written
to the canonical LML realization by the LML writer (the same serializer
that round-trips all fourteen vector pairs in the reference gem and the
TypeScript port) and switched into the LML view. An LML profile is
rewritten in canonical form.

The writer is the one the runtimes carry — `profileToLml` in the
TypeScript port, `Profile#to_lml` in the Ruby reference — so converting in
the browser is a round trip, not a rewrite. Parse the output again through
the sealed grammar and the instance data and the computed labels are
unchanged.

## Learn while you poke

Below the edit panes the page shows the label table (element, label,
reference), the document tree with each element's computed label, the
instance summary of the loaded profile, and a **Use this profile** panel
with copyable Ruby, Python, Rust and TypeScript snippets. At the foot of
the page the **sequence explorer** lists positions 1–12 of all
thirty-four built-in sequences.

The label table is the same two-form record the conformance vectors pin:
each row is an element, its **label** — the assignment printed on the
element — and its **reference**, the form another element cites it by. The
tree pane prints the computed label beside each element as the tree is
edited, and the instance summary counts what the loaded profile declares.
The **Use this profile** panel prints the three-step driver — load the
profile, label the tree, read the table — in all four languages, against
the profile text the pane currently holds.

The sequence explorer is a useful thing to leave open: it is where you can
see that the katakana iroha runs to 47 positions, that the ledger numerals
begin 壹 贰 叁, and that the circled numerals are ① ② ③ — the whole
thirty-four, without writing a profile to find out.

The <a href="/guide">guide</a> teaches the profile language in seven
lessons, the <a href="/labels/lml">LML quick reference</a> covers the
syntax in one screen, and the <a href="/start">start page</a> has the
three-step recipe in each runtime.

---
layout: ../../layouts/BlogPostLayout.astro
date: 2026-12-09
image: /og/blog/2026-12-09-introducing-kaleidl.png
authors:
  - Kaleidl Team
title: "One profile, every label: LADL and Kaleidl"
description: "Technical documents are navigated and cited by their labels — and those labels are computed by hard-coded routines buried in renderers. LADL makes the rules data; Kaleidl is the engine that runs them natively in Ruby, Python, Rust and TypeScript."
---

A technical document is navigated by its labels. Almost nobody reads a
hundred-page standard from the first line onward; they are *sent* to it —
"see 7.3", "per Figure A.1 a)", "as required by Clause 5.2, NOTE 2" — and
the citation works only because every part of the document numbers itself
by the same rules. In a normative standard, a label is not decoration. It
is the address of an obligation. When a regulation says "comply with
5.2.1", the number is the contract between the document and everyone who
acts on it.

That is why the way technical documents compute their labels deserves
scrutiny — and why that one part of the publishing stack is in worse shape
than almost any other. This post is about the problem, the language that
solves it, and the engine that runs the language: LADL, the Label
Auto-assignment Definition Language (published as specification MN 112),
and Kaleidl, its engine.

## The problem: the convention is the code

Look inside any toolchain that produces standards, specifications, or
regulated documents, and you will find the labeling rules as a program.
Somewhere in the renderer there is a routine that walks the document tree,
increments counters, tests scope, and concatenates strings: `"Annex " +
letter + "." + n`. That program *is* the numbering convention — and that is
the problem, four times over.

**The institution that owns the convention cannot read it.** A committee
decrees: "a note standing alone is unnumbered; two or more notes are
numbered; they restart in every clause." That decree is policy — the
committee's own words, in the committee's own document. But its expression
is an `if`-statement inside a renderer routine, written by a programmer
years later, invisible to every member of the committee. The people who
define the convention do not own the thing they defined.

**Every toolchain duplicates it, and the duplicates drift.** The same
scheme — say, the ISO/IEC document scheme — is re-implemented independently
in every pipeline that publishes ISO-style documents. National bodies adapt
international schemes; each adaptation is another fork of imperative code.
Drift shows up at exactly the edges where conventions are subtle: does a
lone example carry a number? does the third list level use letters or
roman? does an annex figure restart at 1? Two toolchains, two answers, one
convention — and the disagreement surfaces in print.

**The words are welded to the numbers.** Figure, Table, Annex, NOTE — 図,
表, 附属書, 注記 — live in the same routine as the counters. A French or
Japanese edition forks the code a third time. And a citation is a compound
object — "Clause 5.2, NOTE 1" — so the code that builds captions and the
code that builds references grow up as siblings, and they drift apart too.

**Every new output means a rewrite.** The moment the document must exist in
a second format — print, web, data pipeline — the labeling program is
re-written from scratch, because the convention was never written down
anywhere else.

Nothing about this is necessary. The rules are finite, stateable, and
stable. They deserve the same treatment every other layer of the stack
eventually received: to be taken out of the program and stated as data.

## The idea: labels are declarations

LADL's premise is one sentence long: *a labeling convention is data*. The
language lets the institution that owns the convention state it directly —
which elements get labeled, from which sequence, within which scope,
rendered through which template, in which words — and any engine that
implements the language can compute the labels from that statement.

A profile declares three kinds of thing:

- **Labellers** — what gets labeled, and from which sequence: clauses count
  decimally, annexes take letters, subfigures take a letter beneath the
  figure's number.
- **Templates** — what the label looks like: `"Clause %n"`, `"%pn.%n"`,
  `"Figure %pn %n"`, where `%n` is the sequence value and `%pn` the parent
  path.
- **Contexts** — where in the document a scheme applies, and what resets
  when: notes count *within* a clause; annex figures count within the
  annex.

A real fragment, with the labels it produces:

```yaml
- name: AnnexLabeller
  type: Labeller
  properties:
    id: annex_labeller
    sequence: {ref: AlphaUpperNumericSequence}
    context: {ref: DocumentContext}
    type: annex
    template: {ref: AnnexTemplate}
- name: AnnexTemplate
  type: LabelTemplate
  properties:
    pattern: '"Annex %n"'
```

Point the engine at a document and the annexes come out `Annex A`, `Annex
B`, … their clauses `A.1`, `A.2`, … their figures `Figure A.1`, their notes
restart inside each annex clause. The declaration above is the entire
contribution of the publisher; the engine does all of the arithmetic.

The move will be familiar. Presentation was once hard-coded into documents
and programs — every tag carried its own font, every renderer its own
layout logic — until stylesheets took the policy out of the program and let
the people who own the appearance declare it. LADL does the same for the
one layer of the publishing stack still imprisoned in code: the address
system. Labeling is to document navigation what stylesheets are to
presentation — and it was the last layer waiting for its stylesheet.

## Why a language, not a counter library

If labeling were just "increment and print", a counter library would do.
Everything that makes real conventions real is conditional and contextual,
and that is exactly what LADL's declarations express — and exactly where
hand-written code drifts.

**Location changes identity.** The same element labels differently depending
on where it stands. A clause in the body is `Clause 7`; the *same kind of
clause* inside Annex A is `A.1`. A note inside a subclause restarts per
subclause; a note inside an annex clause restarts per annex clause. In
LADL this is the context tree: the host marks where a scope begins, and
every descendant inherits the nearest declaration. One rule covers the body
and the annex, because the declaration says what varies, not where. And
where two publishers diverge — ISO/IEC counts its notes per section while
GB/T 1.1 restarts examples in every clause — the difference is one
declaration in one profile, not one branch in one vendor's code.

**Rendering waits for the final count.** A lone note is printed `NOTE`; two
notes are `NOTE 1` and `NOTE 2`. Whether the first note is "the only note"
cannot be known when it is reached — only after its scope is complete. The
engine plans and counts first and renders second, so conditional labels are
correct by construction instead of correct by patch.

**Addresses are hierarchical.** A subsection is cited through its parents:
`A.1.1` inside `A.1` inside `Annex A`. The `%pn` placeholder carries the
parent path; the engine computes it from the ancestor chain, so `A.1.1`
cannot disagree with the `A.1` it lives in.

**Sequences are a subject, not an afterthought.** Documents count in more
than decimal. Twenty-nine sequence families ship with the engine — decimal;
upper and lower Roman; upper and lower alphabetic; Arabic-script numerals;
Chinese, Japanese and Korean numerals with proper compounding; Cyrillic;
Greek; Hebrew; the circled, parenthesized and circled-CJK numerals; seven
more positional digit systems, Thai, Devanagari, Bengali, Khmer, Lao,
Myanmar and the extended Arabic-Indic; the Armenian, Georgian and Ethiopic
letter-numeral traditions; and the alteration-resistant Chinese ledger
numerals. Profiles can define their own besides: start at 2 and step by
2; cycle through a fixed set; continue past `Z` with `AA`, past `AA` with
`BB`. After the twenty-sixth annex, the twenty-seventh is `Annex AA`, and
the rule that says so is three words of data.

**One label, two forms.** The note itself reads `NOTE 1`; the clause that
cites it says `Clause 5.2, NOTE 1`. The caption and the citation are
different strings produced by one evaluation, so a cross-reference can
never disagree with the thing it points to.

**The words are data too.** Label words come from per-language catalogs,
and the catalogs hold Fluent patterns, not flat strings — so plurals,
selection and composition work. English ships by default; a French table
turns `Figure` into `Figure` and `Clause` into `Article`; a Japanese table
turns the whole scheme into 図, 表, 附属書, 注記. One profile, every
language edition — and the words belong to the translators, not the code.

## The model: three trees

MN 112 models a labeling scheme as three instance trees, and every part
of the model lives in one of them.

The **content tree** arrives from the host and describes the elements
being labeled — clauses, annexes, figures, notes, list items — each with
a type and an identity. It is the host's data, not the profile's: the
same profile labels any document family that supplies a tree of the same
element types.

The **context tree** comes from the profile and describes where labeling
scopes begin, with contexts linked by a parent reference the way the
document itself nests. An element that has children to be labeled carries
an association to a context — a clause carries the clause context, an
annex clause carries the annex clause context — and the engine resolves
an element's applicable context by walking from the element through its
ancestors to the nearest declared association. The engine never infers
this structure from the shape of the tree; the host declares it, which is
what lets the same profile label an arbitrary document family.

The **labeller tree** binds the two: each labeller serves one element type
within one context, draws its value from a sequence, and may name a parent
labeller so that subclauses know the clause they hang from.

## Kaleidl: the engine

A language needs an engine, and documents are processed everywhere — so
Kaleidl is not one program but one semantic in four native runtimes: the
**Rust** core (the reference every version is checked against), a **Ruby**
runtime installed as a gem with prebuilt binaries, a **Python** package on
native wheels with a pure-Python fallback, and a **TypeScript** engine that
runs in the browser and in Node. The same profile fed to the same document
produces the same labels in all four — and that sentence is not a claim
about intent but a machine-checked fact: every runtime is tested against
the same worked documents on every change, byte for byte. The guarantee
also runs through time: a citation printed today and the same citation
recomputed a decade from now, from the same profile and the same content,
carry the same number — which is what makes a label usable as a permanent
address rather than an artifact of one rendering.

The worked documents are real schemes. The ISO/IEC style from the
specification's own worked example — clauses, annexes, `Figure A.1 a)`
subfigures, notes that restart per section, numbered bibliography entries.
GB 2020 — the Chinese national scheme: `第1章` for the opening clause,
`附录A` for the annex, `示例1：` examples restarting in every clause, `图A.1`
in the annex, `(A.1)` formulas. JIS 2019 — the Japanese scheme: `附属書A`,
`注記1` restarting per clause, `図A.1` and `表A.1` beneath the annex letter.
These are not mock-ups; they are the profiles the engine executes, and the
labels quoted here are its output.

What you can do today:

```text
gem install kaleidl     # Ruby — native runtime, prebuilt binaries
pip install kaleidl     # Python — native wheels, pure-Python fallback
cargo add kaleidl       # Rust — the core crate
npm install kaleidl     # TypeScript — browser and Node
```

Open the [playground](/playground), pick a scheme, edit the profile, and
watch the labels recompute as you type. Work through the
[guide](/guide) to write your first profile. Read the
[model](/labels) and the [specification](/labels/spec) if you want every
declaration the language offers.

## What exists today

The fleet is early, and it states its status plainly. The runtimes ship
under one name on all four registries: the pure-Ruby reference
implementation — the fixture source for the shared corpus — the Rust core
that is the conformance reference, a Python package on native wheels with
a pure-Python fallback, a TypeScript port that runs in Node and in the
browser, and the native Ruby runtime gem. Every one is held to the same
corpus: eighteen vector tree sets and twenty expected maps, run by six
runtime rows, with a seeded differential fuzzer over seven rows besides.

Thirty-four built-in sequences ship with the engine, and profiles can
declare their own. The shared builtins live in one `builtins.json` that
every runtime vendors byte-identically; the LML grammar is one sealed
artifact with the same checksum in every runtime. The corpus is published,
the [conformance page](/conformance) lists the pins and the
`kaleidl-testsuite` snapshot the releases are verified against, and every
expected map is regenerated from the Rust core on each change.

Each label also carries its provenance, not only its text: the
**assignment** (the label printed on the element) and the **reference**
(how another element cites it), but also the hierarchical path, the raw
sequence value, the 1-based position among like-labeled siblings, and the
labeller that produced it — the same record, in the same document order,
in every runtime.

## How it differs

Against **renderer-embedded logic** — the default today — Kaleidl moves the
convention out of shipped code and into an auditable file. A change to a
convention becomes a change to data: reviewed by the people who own it,
versioned like any document, applied without touching the pipeline.

Against **per-project scripts**, it is a language with a published
specification and a machine-checked guarantee that all runtimes agree —
so the scheme written once serves every output format and every platform,
instead of being re-derived per project.

Against **presentation-layer counters** — the counters inside CSS, word
processors, and typesetting systems — Kaleidl is not bound to one output
format and does more than number what it renders: it produces the citation
forms, the hierarchical paths, the conditional variants and the language
editions, and it runs server-side in your pipeline, not only at the point
of display.

Against **one-off numbering libraries**, it carries the whole convention:
the sequences, the scoping, the conditions, the words — with the corner
cases (the lone note, the annex that follows `Z`, the note cited from
another clause) handled by the language rather than remembered by the
programmer.

## Why the name

A kaleidoscope takes a few declared fragments and reflects them into
endless ordered patterns — the same pieces, coherent at every turn.
*Kaleidl* joins that instrument to the language it runs: a profile declares
the fragments, and the engine reflects them through the document as every
label it needs. The mark on this site is the same idea drawn once — light
through three facets, cyan, magenta, amber: the labellers, the templates,
the contexts.

One profile, every label.

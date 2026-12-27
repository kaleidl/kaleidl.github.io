---
layout: ../../layouts/BlogPostLayout.astro
title: "LADL vs. document numbering in Word and LaTeX"
date: 2026-12-21
image: /og/blog/2026-12-21-ladl-vs-word-and-latex-counters.png
description: "In Word and LaTeX a labeling scheme is code — fields, counters and macros scattered through the document. LADL makes the scheme data: one profile declares how a document family counts, and an engine computes every label and cross-reference from it."
authors:
  - Kaleidl Team
---

Every technical document family has a numbering scheme. An ISO/IEC
deliverable numbers its clauses 1, 2, 3, puts annex clauses at A.1 and
prints a lone note as NOTE while two notes become NOTE 1 and NOTE 2. A
GB/T document writes 附录A and 图A.1. A JIS document writes 附属書A and
図A.1. Today those schemes live as code — fields and styles in a Word
template, counters and macros in a LaTeX class.

LADL — the Label Auto-assignment Definition Language of
[MN 112](https://metanorma.github.io/docs/documents/112/document.html) —
turns the scheme into data. A **profile** declares it, and an engine
walks your content and computes every label and cross-reference.

## The same concepts, moved from code to data

| Word / LaTeX | LADL profile |
| --- | --- |
| `\newcounter{section}`, a Word SEQ field | a **sequence** — one of 34 built-ins or a profile-declared one |
| `\thesection` (`\arabic{section}`), a Word numbering format | a **template** — `%n`, `%pn`, `%h`, `%parent`, `%self`, fixed text and `{key}` words |
| `\newtheorem{note}`, a list environment | a **labeller** — which element type gets a label, from which sequence, with which template |
| `\counterwithin{section}{chapter}` | a **context** — the scope a labeller counts in, and the tree of scopes |
| `\ref{sec:intro}` | the **reference** form of a label |
| babel/polyglossia name definitions | a **vocabulary catalog** of Fluent messages |

The difference is not cosmetic. A LaTeX class and a Word template each
re-implement the scheme; an LADL profile is the scheme, and the engine is
the same in every runtime.

## What the profile model buys you

- **Two forms, one meaning.** A profile is written in LML (the LutaML
  instance syntax) or YAML; every runtime accepts both, and the corpus
  machine-verifies that a pair derives identical instance data. The
  [LML quick reference](/labels/lml) covers the syntax in one screen.
- **Counting before rendering.** The engine plans and counts first, then
  renders, so a template condition is evaluated against the final count of
  like-labeled siblings in its scope. That is how a lone note stays NOTE
  and two notes become NOTE 1 and NOTE 2 without hacks in the text.
- **Hierarchical paths as a first-class value.** `%h` renders the
  ancestor chain and `hierarchical_separator` / `parent_separator` choose
  how values join — a lettered part with a space gives A 1, A 1.1, while
  subfigures can join 1-1.
- **Words follow the catalog.** Term words are `{key}` tokens resolved
  through Fluent message catalogs with rhoella semantics; CLDR cardinal
  plural categories come from the catalog's `_locale` entry, so a Russian
  catalog gives 1 пункт, 2 пункта, 5 пунктов through the same template.
- **Validation at load.** A profile with an unresolved reference, an
  unknown model type, duplicate names or malformed YAML is rejected when
  loaded — not when a document happens to misnumber.
- **One profile, four runtimes, same labels.** Ruby, Python, Rust and
  TypeScript run the same profile through the same conformance corpus.
  See the [examples by standard](/examples) — ISO/IEC Directives Part 2,
  GB/T 1.1—2020 and JIS Z 8301:2019 — with the label table computed by
  the engine.

## The labeling walk in four steps

What a LaTeX class scatters across a package is, in LADL, one fixed
procedure. The engine walks the content tree depth-first and resolves each
element in four steps:

1. finds the element's applicable context — the element's own declared
   association first, then the declared associations of its ancestors,
   nearest first;
2. skips any association whose context binds no labeller for the element's
   type, because such an association scopes the element's descendants
   without labeling the element itself;
3. applies the labeller bound to that context and type: the counter
   increments, the sequence produces the value at the new position, and
   the first template whose condition holds renders the string; and
4. keys the counter on the element that declared the context, the
   labeller, and the parent hierarchical value, so like-labeled elements
   under different carriers number independently.

Step 2 is where a counter macro usually ends up with a special case. In
the MN 112 worked document, a terminological entry is declared in the
term-entry context; that context binds a note labeller but no subclause
labeller, so the entry itself falls through to the enclosing clause
context and is labeled `1.3` by the subclause labeller — while its note
resolves the term-entry context as its nearest association and is labeled
`Note 1 to entry`. In a Word template the same behaviour is an `if`
around a field code; here it is the absence of a binding.

Step 4 is the restart rule: because counters are keyed on the declaring
carrier element, numbering restarts wherever a new carrier begins. Annexes
A and B each number their clauses, figures and tables from one, and a list
under the next clause numbers its items from `a)` again.

## Every label carries its provenance

Word gives you a number. LADL gives you the record behind it: for every
labeled element the engine produces an `assignment` (the label printed on
the element), a `reference` (how another element cites it), the
`hierarchical` path, the `sequence_value` the counter produced, the
1-based `position` among like-labeled siblings, and the `labeller_id` that
assigned it — in document order, the same in every runtime. A
cross-reference that reads "Clause 5.2, NOTE 1" is therefore not a string
a macro assembled; it is the reference form of the same evaluation that
produced the note's own label.

## When the profile is wrong, the engine says so

Counters in a Word template or a LaTeX class print what they compute and
leave you to notice when the scheme is wrong. A LADL profile that does not
hold fails at load: an unresolved reference raises `ResolutionError`, a
bad shape a `ParseError`, a `CharacterSequence` with `expansion_rule: none`
asked for a position past its characters a `SequenceExhaustedError`. A
template that uses `%pn` where no parent labeller is bound raises rather
than rendering an empty piece of the address, and a `{key}` absent from
both the host catalog and the default vocabulary does the same. The
[specification page](/labels/spec) lists the error cases.

## Try it

The [playground](/playground) runs the engine in your browser: pick a
preset such as the [ISO/IEC Directives Part 2 profile](/playground#preset=iso)
or the [French catalog](/playground#preset=fr), edit the profile or the
document tree, and watch every label update. The
[guide](/guide) walks through the profile language in seven lessons.

---
layout: ../../layouts/BlogPostLayout.astro
date: 2026-12-09
authors:
  - Kaleidl Team
title: "Kaleidl: declarative label assignment in accordance with MN 112"
description: "Kaleidl implements LADL, the Label Auto-assignment Definition Language (specification MN 112), as a runtime engine: labeling schemes are written as declarative profiles, the engine evaluates them against the content tree, and fifteen built-in sequence families carry numbering from decimal to Arabic-Indic, Chinese, and Hebrew."
---

A technical document assigns labels throughout its structure. Sections receive
numbers, and their subsections receive hierarchical numbers that a reader can
cite; figures, tables, and formulas receive captions; notes and examples are
counted within their enclosing clause; ordered lists enumerate their items;
annexes are lettered and their subclauses numbered beneath the letter. The
labels are not decoration. Cross-references resolve through them, a table
cited from clause 5 must be findable from clause 5, and a citation such as
"Clause 7.3" or "Figure A.1 a)" functions only if every part of the document
assigns labels by the same rules on every rendering. A document whose rules disagree with
itself mislabels a citation, and a mislabeled citation in a normative
standard is an error with compliance consequences, because readers act on
the clause the citation names.

In most publishing toolchains, those rules are not stated anywhere a reader
or an implementer can consult. They are implemented as code inside a renderer:
a routine that walks the document tree and increments counters, written once
by the toolchain's authors and invisible to the committee that defined the
numbering convention. The engine's own documentation illustrates the pattern
from the Metanorma lineage it replaces: the annex naming behavior of the
ISO rendering stack lived in a recursive routine of its own, and the anchor
naming of notes and examples lived in dedicated routines beside it, each one
a private convention expressed in a programming language. When two
publishers follow different conventions — and standards publishers differ in
how notes are counted, how annex subclauses are numbered, and which numerals
their lists use — the differences end up as separate code paths in each
renderer, each maintained by hand, and a change to a convention is a change
to shipped code rather than to data.

Kaleidl is the engine for the declarative alternative. The name joins
"kaleidoscope" with the closing syllable of LADL, and the relationship it
names is exact: LADL is the labeling language, and Kaleidl is the engine
that implements it. It implements LADL, the Label Auto-assignment Definition
Language, specified in document MN 112, as a runtime: a labeling scheme is
written as a data profile, the engine parses the profile, evaluates it
against the content tree of a document, and produces the labels. The
conventions that were previously buried in renderer code become data that
can be read, reviewed, versioned, and shared.

## The language

LADL, pronounced "ladel", is a platform-independent modeling language for
automatic label assignment. Its specification defines the language together
with the requirements that an auto-labeling system shall satisfy, and it is
deliberately independent of any rendering engine, programming language, or
document format. The specification motivates the model on four grounds: that
referencing requires labels to be assigned consistently across rendering
engines; that international documents require labeling beyond Western Arabic
numerals; that labels are hierarchical and contextual rather than flat
counters; and that the semantics of a labeling scheme should be separated
from its presentation, so that one scheme can be defined once and applied
everywhere.

The language models the concepts that a labeling scheme actually involves. A
Label is the value assigned to an element. A Labeller binds a labeling rule
to a class of elements. A Sequence generates values — numeric or character —
under a stated format. A Label context scopes counting, so that notes count
within a clause and reset in the next. A Label context condition states when
a context applies. A Label template renders the value into a string. A Label
style collects these declarations into a named, reusable scheme. The
specification defines each of these as an instance type with declared
fields, and a profile is an instance document: a label style declares its
labellers, each labeller references a sequence and a template, and the
template's placeholders refer to the sequence values and context positions
that the engine computes.

A style profile is expressed in the MN 112 instance syntax, an application of
the LutaML instance syntax, and the engine also accepts a YAML realization of
the same model; the two forms are machine-verified as equivalent, so a
publisher can choose the representation that suits its tooling without
diverging in meaning. The equivalence is not a claim about intent but a
checked property: the parser loads either form into the same typed models,
and the test corpus carries each profile in both forms to keep the
realization honest.

The specification's own worked example shows the language at full scale. The
ISO/IEC label style profile — the worked example of MN 112 — declares how an
ISO/IEC document labels its clauses, its annexes, its figures and tables,
and its notes and examples: which sequence each element class draws from,
which contexts reset which counters, and which templates render the values
into the citation forms that ISO/IEC publishing requires. That profile is
the reference against which the engine is exercised, and it doubles as the
worked introduction for any publisher preparing its own scheme: a house
style is written by declaring the same kinds of statements for its own
conventions, and the engine does the rest.

## The engine

Kaleidl loads a profile through its parser and profile loader into typed
models, and then evaluates it against a document in three coordinated trees.
The content tree is provided by the host application and consists of content
elements — the sections, figures, notes, and list items of the document. The
context tree holds the label contexts declared by the profile. The labeller
tree holds the labellers, each bound to the element classes it labels. A
resolver wires the references among the three trees into indexes before
evaluation begins, so that evaluation itself follows indexes rather than
searching the trees.

Evaluation walks the content tree depth-first. The engine plans and counts
before it renders: sibling counts are established in advance, so that a
conditional template — a note rendered as "NOTE" when it is the only note in
its scope and as "NOTE 1" when it is not — observes the final counts rather
than partial ones. The result of evaluation is, for each labeled element, a
label object carrying the local string used at the element itself, the global
string used when the element is cited from elsewhere in the document, the
hierarchical path of its ancestors' labels, and its position. The two
strings exist because citation conventions differ from caption conventions:
a note reads "NOTE 1" where it stands but may be cited as "Clause 5.2, NOTE
1" from another clause, and both forms are produced by one evaluation, so a
cross-reference can never disagree with the caption it points to.

## Coverage

The engine's built-in sequences cover the numbering systems that published
documents use. Fifteen sequence families ship with the engine: decimal;
upper and lower Roman; upper and lower alphabetic; Arabic; Arabic-Indic;
Chinese; Japanese; Korean; upper and lower Cyrillic; upper and lower Greek;
and Hebrew. Sequence expansion rules — repeating a label, prepending a
prefix, doubling a character, appending a suffix — derive compound forms
from the built-ins, and a profile may define its own sequences where the
built-ins do not suffice, which is what makes international labeling a
matter of data rather than of engine releases.

The element coverage follows the structure of real standards documents. The
engine labels clauses and subclauses; annexes and their subclauses, producing
forms such as "A.1" and "A.1.1"; figures, tables, and formulas; notes and
examples, with conditional templates for first and subsequent instances;
ordered list items at arbitrary nesting levels; and subfigures, producing
forms such as "Figure A.1 a)".

## From specification to engine

The specification and the engine meet in a conformance corpus. The worked
example of MN 112, the ISO/IEC label style, is carried as a fixture in the
engine's test suite and exercised end to end. Where the written specification
left twelve points of interpretation open — among them the behavior of the
Arabic-Indic numeric sequence, the rendering of multi-level numbering
placeholders, and the bijection that a cyclic sequence must maintain between
its values and its cycle length — the engine resolved each point against the
usage that the specification's own examples and the ISO/IEC style imply, and
the resolutions are recorded in the repository alongside the evidence, so
that implementers of other engines inherit documented decisions instead of
repeating the analysis. The record serves the specification as well: each
resolved point is a candidate for incorporation into the next edition of the
text, and the repository states its resolutions in the specification's own
terms.

## Profiles as data, not code

The engine ships without bundled profiles. This is deliberate: the engine
implements the language, and the conventions belong to the publishers who
define them. A Metanorma flavor gem carries the label style of the standards
it publishes — the IEC flavor, for example, ships its label style as a data
file loaded by the engine at render time — and the metanorma-taste
distribution carries seventeen further taste profiles, each a labeled scheme
for one publisher's house convention, from national bodies to consortium
document series. A publisher that defines a new convention therefore ships a
profile, not a patch, and the rendering pipeline is unchanged.

In the Metanorma rendering pipeline, the label engine runs at render time:
the document's nodes are projected onto the LADL content tree, the engine
evaluates the flavor's profile, and the labels enter the rendered output
from a single evaluation. The integration is exercised
by the Metanorma command-line toolchain's current release line, and the
rendering seam that carries it is the same one that the toolchain's
documentation identifies as its current output path, so labels and content
travel through one pipeline rather than through a post-processing pass.

## Cross-runtime conformance

The labeling model is verified beyond the Ruby reference implementation. The
project maintains a cross-runtime test suite in which the LML profiles are
the source of truth and YAML realizations are machine-verified as equivalent.
The vector sets have names that state their scope: a golden-tree set that
exercises full evaluation on a fixed content tree, a multi-annex-tree set for
hierarchical annex labeling, a list-levels set for nested ordered lists, and
an MN 112 sequences set that walks the specification's sequence inventory.
Each vector carries the expected label output generated by the reference
implementation, and the Rust, Python, and TypeScript implementations vendor
those vectors at pinned revisions and diff their own outputs against them in
continuous integration. A label produced for a document is therefore the
same label regardless of the runtime that produced it.

The corpus states its own boundaries. The published vectors do not yet
exercise every built-in sequence family, and the test suite records the
pending families in its coverage notes. The engine ships them as implemented
code, and the corpus remains the source of truth for what is proven end to
end rather than for what exists; a publisher that depends on a sequence
family can consult the coverage table and know which parts of its scheme are
verified.

## Availability

Kaleidl is developed in the open under the kaleidl organization. The engine
is published on RubyGems as `kaleidl`, currently at version 0.1.11, and
installs with `gem install kaleidl`; the specification fixture set, the
cross-runtime test vectors, and the implementations in other languages are
available in the organization's repositories; and the profile language is
documented on this site, where the guide walks through a profile and the
specification pages present the instance types. The engine is licensed under
the MIT license.

The project's history is visible in its release record. The engine was
released originally under the `ladl` name and was renamed to `kaleidl` in
the 0.1.6 release, and the release line now spans twenty-six published
versions; the pre-rename integration gems that remain in the Metanorma
organization predate the current engine and are superseded by it. Publishers
who maintain labeling conventions in renderer code today can express them
as LADL profiles and evaluate them with the engine, and the repository
documents the profile syntax and the resolution of each specification
ambiguity in full.

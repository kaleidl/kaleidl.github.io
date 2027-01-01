/**
 * Playground presets, vendored from the kaleidl-ts conformance vectors.
 * Provenance (kaleidl/kaleidl-ts):
 *  - ISO preset profile: vectors/profiles/mn112a-label-style.yaml, the
 *    MN 112-A worked profile realizing the ISO/IEC Directives Part 2
 *    labeling scheme.
 *  - ISO preset document: vectors/documents/mn112a-tree.json (root
 *    element; the vector's name/description wrapper is omitted because
 *    the engine consumes the element alone).
 *  - French catalog: vectors/documents/labels-fr.json.
 *  - GB 2020 profile: vectors/profiles/gb_2020_label_style.yaml, the
 *    gb-2020 DocumentStyle realization of GB/T 1.1—2020; document:
 *    vectors/documents/gb-tree.json (root element), expected map
 *    vectors/expected/gb-tree-labels.json.
 *  - JIS 2019 profile: vectors/profiles/jis_2019_label_style.yaml, the
 *    jis-2019 DocumentStyle realization of JIS Z 8301:2019; document:
 *    vectors/documents/jis-tree.json (root element), expected map
 *    vectors/expected/jis-tree-labels.json.
 *  - World numerals profile: vectors/profiles/numerals_2_label_style.yaml,
 *    the amended-sequences coverage style — one labeller per amended
 *    built-in sequence family plus a compound-value labeller per
 *    composition family; document: vectors/documents/numerals-2-tree.json
 *    (root element), expected map
 *    vectors/expected/numerals-2-tree-labels.json.
 * The GB and JIS vector pairs are taken from the kaleidl-testsuite tag
 * v0.1.1 (kaleidl/kaleidl-testsuite), byte-exact, so the playground
 * output is the vector output by construction; a jiti lab verifies the
 * vendored engine labels both preset trees with the expected maps
 * value-for-value and reference-for-reference. The world numerals pair
 * is taken from the tag v0.1.3 the same way, under the same lab.
 * The compact demo reuses the engine-verified specimen in src/lib/demo.ts.
 * Default outputs for the ISO and French presets are verified by a tsx
 * lab against vectors/expected/mn112a-tree-labels.json and
 * vectors/expected/mn112a-tree-labels-fr.json; the sequence explorer
 * renders Formatters.format over BUILTIN_SEQUENCE_SPECS live.
 * The CLDR plurals preset carries the cldr-plurals vector of
 * kaleidl/kaleidl-testsuite v0.1.6 (vectors/profiles/
 * cldr_plurals_label_style.yaml, documents/cldr-plurals-tree.json,
 * documents/cldr-plurals-labels.json) byte-exact.
 * The mixed-join preset carries the mixed_join_label_style vector of
 * kaleidl/kaleidl-testsuite v0.1.7 (vectors/profiles/
 * mixed_join_label_style.yaml, documents/mixed-join-tree.json, expected
 * maps/expected/mixed-join-tree-labels.json) byte-exact: the part
 * labeller's hierarchical_separator and the clause template's %h.
 * The collection preset carries the collection_label_style vector of
 * kaleidl/kaleidl-testsuite v0.1.10 (vectors/profiles/
 * collection_label_style.yaml and collection_label_style.lml,
 * vectors/documents/collection-tree.json, expected/
 * collection-tree-labels.json) byte-exact: two parts, per-part clauses,
 * and citations rendering their targets through the %target placeholders.
 * The ISO LML preset carries the golden fixture itself
 * (kaleidl/kaleidl spec/fixtures/iso_iec_label_style.lml, byte-exact);
 * a tsx lab verifies that it labels the ISO preset's document tree with
 * the same labels as the YAML preset, through the parsanol wasm parser
 * (src/lib/lml.ts).
 */

import { DEMO_PROFILE, DEMO_PROFILE_LML, DEMO_TREE } from './demo'

/** The namespaced id prefix of the Metanorma flavor presets
 * (kaleidl/kaleidl.github.io#167, src/lib/flavor-presets.ts). The flavor
 * group is loaded lazily, and the prefix keeps its ids distinct from the
 * core presets: `iso` is the MN 112-A worked profile, `metanorma-iso` the
 * metanorma-iso flavor gem's profile. */
export const FLAVOR_PRESET_PREFIX = 'metanorma-'

export interface Preset {
  id: string
  name: string
  description: string
  /** The profile's default (YAML) realization. */
  profile: string
  /** The LML realization of the same profile, when the vectors carry one. */
  profileLml?: string
  tree: string
  vocabulary: string
  /** The realization shown when the preset is selected (YAML by default). */
  format?: 'yaml' | 'lml'
}

export const ISO_PROFILE_YAML = `---
# MN 112-A worked profile instance — YAML realization.
# Equivalent realization of the ISA-syntax LML fixture
# (ladl spec/fixtures/iso_iec_label_style.lml). Label words are {key}
# tokens resolved through the host document i18n table at runtime; the
# English default vocabulary reproduces the specification outputs.

schema: mn112/1
instances:
# Main label style instance for ISO/IEC
- name: ISOIECLabelStyle
  type: LabelStyle
  properties:
    name: "ISO/IEC Label Style"
    definition: "The ISO/IEC label style originates from and implements the requirements of:\\n    * the ISO/IEC Directives, Part 2\\n    * the ISO House Style.\\n\\n    This style defines the labeling scheme used by ISO/IEC deliverables."
    labellers:
    - "id:clause_labeller"
    - "id:subclause_labeller"
    - "id:annex_labeller"
    - "id:annex_clause_labeller"
    - "id:annex_subclause_labeller"
    - "id:annex_note_labeller"
    - "id:annex_example_labeller"
    - "id:subclause_note_labeller"
    - "id:subclause_example_labeller"
    - "id:figure_labeller"
    - "id:annex_figure_labeller"
    - "id:subfigure_labeller"
    - "id:table_labeller"
    - "id:annex_table_labeller"
    - "id:figure_note_labeller"
    - "id:table_note_labeller"
    - "id:note_labeller"
    - "id:note_to_entry_labeller"
    - "id:example_labeller"
    - "id:formula_labeller"
    - "id:annex_formula_labeller"
    - "id:list_labeller"
    - "id:annex_list_labeller"
    - "id:unordered_list_item_labeller"
    - "id:ordered_list_item_level1_labeller"
    - "id:ordered_list_item_level2_labeller"
    - "id:ordered_list_item_level3_labeller"
    - "id:ordered_list_item_level4_labeller"
    - "id:footnote_labeller"
    - "id:bibliography_item_labeller"
    - "id:introduction_subclause_labeller"
    sequences:
    - ref: DecimalNumericSequence
    - ref: AlphaLowerNumericSequence
    - ref: AlphaUpperNumericSequence
    - ref: RomanLowerNumericSequence
    templates:
    - ref: ClauseLabelTemplate
    - ref: ClauseGlobalLabelTemplate
    - ref: SubclauseLabelTemplate
    - ref: SubclauseGlobalLabelTemplate
    - ref: AnnexLabelTemplate
    - ref: AnnexGlobalLabelTemplate
    - ref: AnnexClauseLabelTemplate
    - ref: AnnexClauseGlobalLabelTemplate
    - ref: AnnexSubclauseLabelTemplate
    - ref: AnnexSubclauseGlobalLabelTemplate
    - ref: FigureLabelTemplate
    - ref: FigureGlobalLabelTemplate
    - ref: AnnexFigureLabelTemplate
    - ref: AnnexFigureGlobalLabelTemplate
    - ref: SubfigureLabelTemplate
    - ref: SubfigureGlobalLabelTemplate
    - ref: TableLabelTemplate
    - ref: TableGlobalLabelTemplate
    - ref: AnnexTableLabelTemplate
    - ref: AnnexTableGlobalLabelTemplate
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    - ref: NoteToEntryLabelTemplate
    - ref: NoteToEntryGlobalLabelTemplate
    - ref: FootnoteLabelTemplate
    - ref: FootnoteGlobalLabelTemplate
    - ref: BibliographyItemLabelTemplate
    - ref: BibliographyItemGlobalLabelTemplate
    - ref: IntroSubclauseLabelTemplate
    - ref: IntroSubclauseGlobalLabelTemplate
    - ref: ExampleSingleLabelTemplate
    - ref: ExampleMultipleLabelTemplate
    - ref: ExampleSingleGlobalLabelTemplate
    - ref: ExampleMultipleGlobalLabelTemplate
    - ref: FormulaLabelTemplate
    - ref: FormulaGlobalLabelTemplate
    - ref: AnnexFormulaLabelTemplate
    - ref: AnnexFormulaGlobalLabelTemplate
    - ref: ListLabelTemplate
    - ref: ListGlobalLabelTemplate
    - ref: AnnexListLabelTemplate
    - ref: AnnexListGlobalLabelTemplate
    - ref: UnorderedListItemLabelTemplate
    - ref: OrderedListItemLevel1LabelTemplate
    - ref: OrderedListItemLevel2LabelTemplate
    - ref: OrderedListItemLevel3LabelTemplate
    - ref: OrderedListItemLevel4LabelTemplate
    contexts:
    - ref: DocumentContext
    - ref: ClauseContext
    - ref: SubclauseContext
    - ref: AnnexContext
    - ref: AnnexClauseContext
    - ref: ListContext
    - ref: FigureContext
    - ref: TableContext
    - ref: TermEntryContext
    - ref: BibliographyContext
    - ref: IntroductionContext

# Define the document context
- name: DocumentContext
  type: LabelContext
  properties:
    name: "document"
    definition: "Top-level document context for ISO/IEC documents"

# Clause labeling
- name: ClauseContext
  type: LabelContext
  properties:
    name: "clause"
    parent: {ref: DocumentContext}
    definition: "Context for clauses within the main document"

- name: SubclauseContext
  type: LabelContext
  properties:
    name: "subclause"
    parent: {ref: ClauseContext}
    definition: "Context for subclauses within clauses"

# Clause templates
- name: ClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause} %n"
    definition: "Template for local clause references"

- name: ClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause} %n"
    definition: "Template for global clause references"

- name: ClauseLabeller
  type: Labeller
  properties:
    id: "clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "clause"
    template: {ref: ClauseLabelTemplate}
    global_template: {ref: ClauseGlobalLabelTemplate}
    definition: "Labeller for clauses in the main document"

# Subclause templates
- name: SubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for local subclause references"

- name: SubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for global subclause references"

- name: SubclauseLabeller
  type: Labeller
  properties:
    id: "subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    parent: {ref: ClauseLabeller}
    type: "subclause"
    template: {ref: SubclauseLabelTemplate}
    global_template: {ref: SubclauseGlobalLabelTemplate}
    definition: "Labeller for subclauses within clauses"

# Annex labeling
- name: AnnexContext
  type: LabelContext
  properties:
    name: "annex"
    parent: {ref: DocumentContext}
    definition: "Context for annexes within the document"

- name: AnnexClauseContext
  type: LabelContext
  properties:
    name: "annex_clause"
    parent: {ref: AnnexContext}
    definition: "Context for clauses within annexes"

- name: AnnexLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{annex} %n"
    definition: "Template for local annex references"

- name: AnnexGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{annex} %n"
    definition: "Template for global annex references"

- name: AnnexLabeller
  type: Labeller
  properties:
    id: "annex_labeller"
    sequence: {ref: AlphaUpperNumericSequence}
    context: {ref: DocumentContext}
    type: "annex"
    template: {ref: AnnexLabelTemplate}
    global_template: {ref: AnnexGlobalLabelTemplate}
    definition: "Labeller for annexes in the document"

- name: AnnexClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for local annex clause references"

- name: AnnexClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for global annex clause references"

- name: AnnexClauseLabeller
  type: Labeller
  properties:
    id: "annex_clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "clause"
    template: {ref: AnnexClauseLabelTemplate}
    global_template: {ref: AnnexClauseGlobalLabelTemplate}
    definition: "Labeller for clauses within annexes"

# Annex subclauses: ISO/IEC documents label clause descendants inside
# annexes hierarchically (A.1.1, A.1.1.1), per the current ISO engine
# (isodoc annex_names recursion) and the ISO/IEC Directives Part 2.
- name: AnnexSubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for local annex subclause references"

- name: AnnexSubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for global annex subclause references"

- name: AnnexSubclauseLabeller
  type: Labeller
  properties:
    id: "annex_subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexClauseContext}
    parent: {ref: AnnexClauseLabeller}
    type: "subclause"
    template: {ref: AnnexSubclauseLabelTemplate}
    global_template: {ref: AnnexSubclauseGlobalLabelTemplate}
    definition: "Labeller for subclauses within annex clauses"

# Notes and examples inside annexes: bound to the annex clause context
# so they label (and restart per annex clause) instead of falling
# through to the main-document labellers.
- name: AnnexNoteLabeller
  type: Labeller
  properties:
    id: "annex_note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexClauseContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes within annex clauses"

- name: AnnexExampleLabeller
  type: Labeller
  properties:
    id: "annex_example_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexClauseContext}
    type: "example"
    template:
    - ref: ExampleSingleLabelTemplate
    - ref: ExampleMultipleLabelTemplate
    global_template:
    - ref: ExampleSingleGlobalLabelTemplate
    - ref: ExampleMultipleGlobalLabelTemplate
    definition: "Labeller for examples within annex clauses"

# Figure labeling
- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{figure} %n"
    definition: "Template for local figure references in the main document"

- name: FigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{figure} %n"
    definition: "Template for global figure references in the main document"

- name: FigureLabeller
  type: Labeller
  properties:
    id: "figure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "figure"
    template: {ref: FigureLabelTemplate}
    global_template: {ref: FigureGlobalLabelTemplate}
    definition: "Labeller for figures in the main document"

- name: AnnexFigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{figure} %pn.%n"
    definition: "Template for local figure references in annexes"

- name: AnnexFigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{figure} %pn.%n"
    definition: "Template for global figure references in annexes"

- name: AnnexFigureLabeller
  type: Labeller
  properties:
    id: "annex_figure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "figure"
    template: {ref: AnnexFigureLabelTemplate}
    global_template: {ref: AnnexFigureGlobalLabelTemplate}
    definition: "Labeller for figures in annexes"

# Subfigure labeling
- name: SubfigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{figure} %pn %n)"
    definition: "Template for local subfigure references"

- name: SubfigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{figure} %pn %n)"
    definition: "Template for global subfigure references"

- name: SubfigureLabeller
  type: Labeller
  properties:
    id: "subfigure_labeller"
    sequence: {ref: AlphaLowerNumericSequence}
    context: {ref: DocumentContext}
    parent: {ref: FigureLabeller}
    type: "subfigure"
    template: {ref: SubfigureLabelTemplate}
    global_template: {ref: SubfigureGlobalLabelTemplate}
    definition: "Labeller for subfigures in the document"

# Table labeling
- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{table} %n"
    definition: "Template for local table references in the main document"

- name: TableGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{table} %n"
    definition: "Template for global table references in the main document"

- name: TableLabeller
  type: Labeller
  properties:
    id: "table_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "table"
    template: {ref: TableLabelTemplate}
    global_template: {ref: TableGlobalLabelTemplate}
    definition: "Labeller for tables in the main document"

- name: AnnexTableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{table} %pn.%n"
    definition: "Template for local table references in annexes"

- name: AnnexTableGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{table} %pn.%n"
    definition: "Template for global table references in annexes"

- name: AnnexTableLabeller
  type: Labeller
  properties:
    id: "annex_table_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "table"
    template: {ref: AnnexTableLabelTemplate}
    global_template: {ref: AnnexTableGlobalLabelTemplate}
    definition: "Labeller for tables in annexes"

# Note labeling
- name: NoteSingleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{note}"
    definition: "Template for single note references"

- name: NoteMultipleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{note} %n"
    definition: "Template for multiple note references"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: NoteSingleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, {note}"
    definition: "Template for global single note references"

- name: NoteMultipleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, {note} %n"
    definition: "Template for global multiple note references"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: NoteLabeller
  type: Labeller
  properties:
    id: "note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes in clauses with conditional templates based on note count"

# Notes count per section in ISO/IEC documents: the current ISO engine
# (isodoc note_anchor_names) restarts the counter for every clause and
# subclause, so notes inside subclauses bind to SubclauseContext rather
# than continuing the enclosing clause's counter.
- name: SubclauseNoteLabeller
  type: Labeller
  properties:
    id: "subclause_note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: SubclauseContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes within subclauses (counter restarts per subclause)"

# Example labeling
- name: ExampleSingleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{example}"
    definition: "Template for single example references"

- name: ExampleMultipleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{example} %n"
    definition: "Template for multiple example references"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: ExampleSingleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, {example}"
    definition: "Template for global single example references"

- name: ExampleMultipleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, {example} %n"
    definition: "Template for global multiple example references"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: ExampleLabeller
  type: Labeller
  properties:
    id: "example_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "example"
    template:
    - ref: ExampleSingleLabelTemplate
    - ref: ExampleMultipleLabelTemplate
    global_template:
    - ref: ExampleSingleGlobalLabelTemplate
    - ref: ExampleMultipleGlobalLabelTemplate
    definition: "Labeller for examples in clauses with conditional templates based on example count"

# Examples count per section in ISO/IEC documents, like notes (isodoc
# example_anchor_names restarts the counter per clause and subclause).
- name: SubclauseExampleLabeller
  type: Labeller
  properties:
    id: "subclause_example_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: SubclauseContext}
    type: "example"
    template:
    - ref: ExampleSingleLabelTemplate
    - ref: ExampleMultipleLabelTemplate
    global_template:
    - ref: ExampleSingleGlobalLabelTemplate
    - ref: ExampleMultipleGlobalLabelTemplate
    definition: "Labeller for examples within subclauses (counter restarts per subclause)"

# Formula labeling
- name: FormulaLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%n)"
    definition: "Template for local formula references in the main document"

- name: FormulaGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{formula} (%n)"
    definition: "Template for global formula references in the main document"

- name: FormulaLabeller
  type: Labeller
  properties:
    id: "formula_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "formula"
    template: {ref: FormulaLabelTemplate}
    global_template: {ref: FormulaGlobalLabelTemplate}
    definition: "Labeller for formulas in the main document"

- name: AnnexFormulaLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%pn.%n)"
    definition: "Template for local formula references in annexes"

- name: AnnexFormulaGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{formula} (%pn.%n)"
    definition: "Template for global formula references in annexes"

- name: AnnexFormulaLabeller
  type: Labeller
  properties:
    id: "annex_formula_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "formula"
    template: {ref: AnnexFormulaLabelTemplate}
    global_template: {ref: AnnexFormulaGlobalLabelTemplate}
    definition: "Labeller for formulas in annexes"

# List labeling
- name: ListContext
  type: LabelContext
  properties:
    name: "list"
    parent: {ref: ClauseContext}
    definition: "Context for lists within clauses"

- name: ListLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{list} %n"
    definition: "Template for local list references in the main document"

- name: ListGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{list} %n"
    definition: "Template for global list references in the main document"

- name: ListLabeller
  type: Labeller
  properties:
    id: "list_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "list"
    template: {ref: ListLabelTemplate}
    global_template: {ref: ListGlobalLabelTemplate}
    definition: "Labeller for lists in the main document"

- name: AnnexListLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{list} %pn.%n"
    definition: "Template for local list references in annexes"

- name: AnnexListGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{list} %pn.%n"
    definition: "Template for global list references in annexes"

- name: AnnexListLabeller
  type: Labeller
  properties:
    id: "annex_list_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "list"
    template: {ref: AnnexListLabelTemplate}
    global_template: {ref: AnnexListGlobalLabelTemplate}
    definition: "Labeller for lists in annexes"

# List item labeling - unordered
- name: UnorderedListItemLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "—"
    definition: "Template for unordered list items at all levels"

- name: UnorderedListItemLabeller
  type: Labeller
  properties:
    id: "unordered_list_item_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ListContext}
    type: "list_item_unordered"
    template: {ref: UnorderedListItemLabelTemplate}
    definition: "Labeller for unordered list items"

# List item labeling - ordered, level 1 (a), b), c)...)
- name: OrderedListItemLevel1LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: "Template for first level ordered list items"

- name: OrderedListItemLevel1Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level1_labeller"
    sequence: {ref: AlphaLowerNumericSequence}
    context: {ref: ListContext}
    type: "list_item_ordered_level1"
    template: {ref: OrderedListItemLevel1LabelTemplate}
    definition: "Labeller for first level ordered list items"

# List item labeling - ordered, level 2 (1), 2), 3)...)
- name: OrderedListItemLevel2LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: "Template for second level ordered list items"

- name: OrderedListItemLevel2Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level2_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ListContext}
    parent: {ref: OrderedListItemLevel1Labeller}
    type: "list_item_ordered_level2"
    template: {ref: OrderedListItemLevel2LabelTemplate}
    definition: "Labeller for second level ordered list items"

# List item labeling - ordered, level 3 (i), ii), iii)...)
- name: OrderedListItemLevel3LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: "Template for third level ordered list items"

- name: OrderedListItemLevel3Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level3_labeller"
    sequence: {ref: RomanLowerNumericSequence}
    context: {ref: ListContext}
    parent: {ref: OrderedListItemLevel2Labeller}
    type: "list_item_ordered_level3"
    template: {ref: OrderedListItemLevel3LabelTemplate}
    definition: "Labeller for third level ordered list items"

# List item labeling - ordered, level 4 (a), b), c)... - repeats first level)
- name: OrderedListItemLevel4LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: "Template for fourth level ordered list items"

- name: OrderedListItemLevel4Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level4_labeller"
    sequence: {ref: AlphaLowerNumericSequence}
    context: {ref: ListContext}
    parent: {ref: OrderedListItemLevel3Labeller}
    type: "list_item_ordered_level4"
    template: {ref: OrderedListItemLevel4LabelTemplate}
    definition: "Labeller for fourth level ordered list items"

# Labeling categories required by the ISO/IEC Directives, Part 2 that
# bind to their own element context rather than the text of a clause:
# notes to figures (28.5.4), notes to tables (29.5.1), notes to
# terminological entries (16.5.9), footnotes (26.3), numbered
# bibliography entries (21.4) and Introduction subclauses (13.4).

- name: FigureContext
  type: LabelContext
  properties:
    name: "figure"
    parent: {ref: DocumentContext}
    definition: "Context for figures and the notes they carry"

- name: TableContext
  type: LabelContext
  properties:
    name: "table"
    parent: {ref: DocumentContext}
    definition: "Context for tables and the notes they carry"

- name: TermEntryContext
  type: LabelContext
  properties:
    name: "term_entry"
    parent: {ref: ClauseContext}
    definition: "Context for terminological entries within the terms clause"

- name: BibliographyContext
  type: LabelContext
  properties:
    name: "bibliography"
    parent: {ref: DocumentContext}
    definition: "Context for the bibliography and its numbered entries"

- name: IntroductionContext
  type: LabelContext
  properties:
    name: "introduction"
    parent: {ref: DocumentContext}
    definition: "Context for the unnumbered Introduction and its numbered subclauses"

# Notes to figures number independently from the notes to the text and
# restart for each new figure; a single note is unnumbered (28.5.4).
- name: FigureNoteLabeller
  type: Labeller
  properties:
    id: "figure_note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: FigureContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes within figures (counter restarts per figure)"

# Notes to tables follow the same rules as notes to figures (29.5.1).
- name: TableNoteLabeller
  type: Labeller
  properties:
    id: "table_note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: TableContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes within tables (counter restarts per table)"

# Notes to entry are always numbered, even when a single one, and
# restart within each terminological entry (16.5.9). The whole
# designation is a Fluent catalog message: the English default
# vocabulary carries "Note { $n } to entry", a French catalog carries
# "Note { $n } à l'article" — the designation structure itself is
# language data, resolved by the fluent-min engine.
- name: NoteToEntryLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{note_to_entry}"
    definition: "Template for notes to terminological entries"

- name: NoteToEntryGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{note_to_entry_xref}"
    definition: "Template for global references to notes to terminological entries"

- name: NoteToEntryLabeller
  type: Labeller
  properties:
    id: "note_to_entry_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: TermEntryContext}
    type: "note"
    template: {ref: NoteToEntryLabelTemplate}
    global_template: {ref: NoteToEntryGlobalLabelTemplate}
    definition: "Labeller for notes to terminological entries (always numbered)"

# Footnotes are numbered sequentially throughout the document; the
# designation is the bare number (26.3, 26.4).
- name: FootnoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: "Template for footnote designations"

- name: FootnoteGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: "Template for global references to footnotes"

- name: FootnoteLabeller
  type: Labeller
  properties:
    id: "footnote_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "footnote"
    template: {ref: FootnoteLabelTemplate}
    global_template: {ref: FootnoteGlobalLabelTemplate}
    definition: "Labeller for footnotes (sequential throughout the document)"

# Bibliography entries may be numbered to simplify cross-referencing;
# the reference form is the bracketed number (21.4).
- name: BibliographyItemLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "[%n]"
    definition: "Template for numbered bibliography entries"

- name: BibliographyItemGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "[%n]"
    definition: "Template for global references to numbered bibliography entries"

- name: BibliographyItemLabeller
  type: Labeller
  properties:
    id: "bibliography_item_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: BibliographyContext}
    type: "bibliography_item"
    template: {ref: BibliographyItemLabelTemplate}
    global_template: {ref: BibliographyItemGlobalLabelTemplate}
    definition: "Labeller for numbered bibliography entries"

# The Introduction itself carries no clause number; where it is
# subdivided, its subclauses are numbered 0.1, 0.2 (13.4).
- name: IntroSubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "0.%n"
    definition: "Template for first level Introduction subclauses"

- name: IntroSubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "0.%n"
    definition: "Template for global references to Introduction subclauses"

- name: IntroductionSubclauseLabeller
  type: Labeller
  properties:
    id: "introduction_subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: IntroductionContext}
    type: "subclause"
    template: {ref: IntroSubclauseLabelTemplate}
    global_template: {ref: IntroSubclauseGlobalLabelTemplate}
    definition: "Labeller for Introduction subclauses (0.1, 0.2, ...)"
`

/** The golden ISO/IEC LML fixture, byte-exact (spec/fixtures/iso_iec_label_style.lml). */
export const ISO_PROFILE_LML = `// ISO/IEC Label Style Definition in LutaML (the MN 112-A worked
// profile instance). Label words are {key} tokens resolved through the
// host document i18n table at runtime; the English default vocabulary
// reproduces the specification outputs.

// Main label style instance for ISO/IEC
instance ISOIECLabelStyle < LabelStyle {
  name = "ISO/IEC Label Style"
  definition {
    The ISO/IEC label style originates from and implements the requirements of:
    * the ISO/IEC Directives, Part 2
    * the ISO House Style.

    This style defines the labeling scheme used by ISO/IEC deliverables.
  }

  // References to all labellers defined in this style
  labellers = [
    "id:clause_labeller",
    "id:subclause_labeller",
    "id:annex_labeller",
    "id:annex_clause_labeller",
    "id:annex_subclause_labeller",
    "id:annex_note_labeller",
    "id:annex_example_labeller",
    "id:subclause_note_labeller",
    "id:subclause_example_labeller",
    "id:figure_labeller",
    "id:annex_figure_labeller",
    "id:subfigure_labeller",
    "id:table_labeller",
    "id:annex_table_labeller",
    "id:figure_note_labeller",
    "id:table_note_labeller",
    "id:note_labeller",
    "id:note_to_entry_labeller",
    "id:example_labeller",
    "id:formula_labeller",
    "id:annex_formula_labeller",
    "id:list_labeller",
    "id:annex_list_labeller",
    "id:unordered_list_item_labeller",
    "id:ordered_list_item_level1_labeller",
    "id:ordered_list_item_level2_labeller",
    "id:ordered_list_item_level3_labeller",
    "id:ordered_list_item_level4_labeller",
    "id:footnote_labeller",
    "id:bibliography_item_labeller",
    "id:introduction_subclause_labeller"
  ]

  // References to all sequences used in this style
  sequences = [
    DecimalNumericSequence,
    AlphaLowerNumericSequence,
    AlphaUpperNumericSequence,
    RomanLowerNumericSequence
  ]

  // References to all templates used in this style
  templates = [
    ClauseLabelTemplate,
    ClauseGlobalLabelTemplate,
    SubclauseLabelTemplate,
    SubclauseGlobalLabelTemplate,
    AnnexLabelTemplate,
    AnnexGlobalLabelTemplate,
    AnnexClauseLabelTemplate,
    AnnexClauseGlobalLabelTemplate,
    AnnexSubclauseLabelTemplate,
    AnnexSubclauseGlobalLabelTemplate,
    FigureLabelTemplate,
    FigureGlobalLabelTemplate,
    AnnexFigureLabelTemplate,
    AnnexFigureGlobalLabelTemplate,
    SubfigureLabelTemplate,
    SubfigureGlobalLabelTemplate,
    TableLabelTemplate,
    TableGlobalLabelTemplate,
    AnnexTableLabelTemplate,
    AnnexTableGlobalLabelTemplate,
    NoteSingleLabelTemplate,
    NoteMultipleLabelTemplate,
    NoteSingleGlobalLabelTemplate,
    NoteMultipleGlobalLabelTemplate,
    NoteToEntryLabelTemplate,
    NoteToEntryGlobalLabelTemplate,
    FootnoteLabelTemplate,
    FootnoteGlobalLabelTemplate,
    BibliographyItemLabelTemplate,
    BibliographyItemGlobalLabelTemplate,
    IntroSubclauseLabelTemplate,
    IntroSubclauseGlobalLabelTemplate,
    ExampleSingleLabelTemplate,
    ExampleMultipleLabelTemplate,
    ExampleSingleGlobalLabelTemplate,
    ExampleMultipleGlobalLabelTemplate,
    FormulaLabelTemplate,
    FormulaGlobalLabelTemplate,
    AnnexFormulaLabelTemplate,
    AnnexFormulaGlobalLabelTemplate,
    ListLabelTemplate,
    ListGlobalLabelTemplate,
    AnnexListLabelTemplate,
    AnnexListGlobalLabelTemplate,
    UnorderedListItemLabelTemplate,
    OrderedListItemLevel1LabelTemplate,
    OrderedListItemLevel2LabelTemplate,
    OrderedListItemLevel3LabelTemplate,
    OrderedListItemLevel4LabelTemplate
  ]

  // References to all contexts used in this style
  contexts = [
    DocumentContext,
    ClauseContext,
    SubclauseContext,
    AnnexContext,
    AnnexClauseContext,
    ListContext,
    FigureContext,
    TableContext,
    TermEntryContext,
    BibliographyContext,
    IntroductionContext
  ]
}

// Define the document context
instance DocumentContext < LabelContext {
  name = "document"
  definition "Top-level document context for ISO/IEC documents"
}

// Clause labeling
instance ClauseContext < LabelContext {
  name = "clause"
  parent = DocumentContext
  definition "Context for clauses within the main document"
}

instance SubclauseContext < LabelContext {
  name = "subclause"
  parent = ClauseContext
  definition "Context for subclauses within clauses"
}

// Clause templates
instance ClauseLabelTemplate < LabelTemplate {
  pattern = "{clause} %n"
  definition "Template for local clause references"
}

instance ClauseGlobalLabelTemplate < LabelTemplate {
  pattern = "{clause} %n"
  definition "Template for global clause references"
}

instance ClauseLabeller < Labeller {
  id = "clause_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "clause"
  template = ClauseLabelTemplate
  global_template = ClauseGlobalLabelTemplate
  definition "Labeller for clauses in the main document"
}

// Subclause templates
instance SubclauseLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Template for local subclause references"
}

instance SubclauseGlobalLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Template for global subclause references"
}

instance SubclauseLabeller < Labeller {
  id = "subclause_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  parent = ClauseLabeller
  type = "subclause"
  template = SubclauseLabelTemplate
  global_template = SubclauseGlobalLabelTemplate
  definition "Labeller for subclauses within clauses"
}

// Annex labeling
instance AnnexContext < LabelContext {
  name = "annex"
  parent = DocumentContext
  definition "Context for annexes within the document"
}

instance AnnexClauseContext < LabelContext {
  name = "annex_clause"
  parent = AnnexContext
  definition "Context for clauses within annexes"
}

instance AnnexLabelTemplate < LabelTemplate {
  pattern = "{annex} %n"
  definition "Template for local annex references"
}

instance AnnexGlobalLabelTemplate < LabelTemplate {
  pattern = "{annex} %n"
  definition "Template for global annex references"
}

instance AnnexLabeller < Labeller {
  id = "annex_labeller"
  sequence = AlphaUpperNumericSequence
  context = DocumentContext
  type = "annex"
  template = AnnexLabelTemplate
  global_template = AnnexGlobalLabelTemplate
  definition "Labeller for annexes in the document"
}

instance AnnexClauseLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Template for local annex clause references"
}

instance AnnexClauseGlobalLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Template for global annex clause references"
}

instance AnnexClauseLabeller < Labeller {
  id = "annex_clause_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "clause"
  template = AnnexClauseLabelTemplate
  global_template = AnnexClauseGlobalLabelTemplate
  definition "Labeller for clauses within annexes"
}

// Annex subclauses: ISO/IEC documents label clause descendants inside
// annexes hierarchically (A.1.1, A.1.1.1), per the current ISO engine
// (isodoc annex_names recursion) and the ISO/IEC Directives Part 2.
instance AnnexSubclauseLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Template for local annex subclause references"
}

instance AnnexSubclauseGlobalLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Template for global annex subclause references"
}

instance AnnexSubclauseLabeller < Labeller {
  id = "annex_subclause_labeller"
  sequence = DecimalNumericSequence
  context = AnnexClauseContext
  parent = AnnexClauseLabeller
  type = "subclause"
  template = AnnexSubclauseLabelTemplate
  global_template = AnnexSubclauseGlobalLabelTemplate
  definition "Labeller for subclauses within annex clauses"
}

// Notes and examples inside annexes: bound to the annex clause context
// so they label (and restart per annex clause) instead of falling
// through to the main-document labellers.
instance AnnexNoteLabeller < Labeller {
  id = "annex_note_labeller"
  sequence = DecimalNumericSequence
  context = AnnexClauseContext
  type = "note"
  template = [NoteSingleLabelTemplate, NoteMultipleLabelTemplate]
  global_template = [NoteSingleGlobalLabelTemplate, NoteMultipleGlobalLabelTemplate]
  definition "Labeller for notes within annex clauses"
}

instance AnnexExampleLabeller < Labeller {
  id = "annex_example_labeller"
  sequence = DecimalNumericSequence
  context = AnnexClauseContext
  type = "example"
  template = [ExampleSingleLabelTemplate, ExampleMultipleLabelTemplate]
  global_template = [ExampleSingleGlobalLabelTemplate, ExampleMultipleGlobalLabelTemplate]
  definition "Labeller for examples within annex clauses"
}

// Figure labeling
instance FigureLabelTemplate < LabelTemplate {
  pattern = "{figure} %n"
  definition "Template for local figure references in the main document"
}

instance FigureGlobalLabelTemplate < LabelTemplate {
  pattern = "{figure} %n"
  definition "Template for global figure references in the main document"
}

instance FigureLabeller < Labeller {
  id = "figure_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "figure"
  template = FigureLabelTemplate
  global_template = FigureGlobalLabelTemplate
  definition "Labeller for figures in the main document"
}

instance AnnexFigureLabelTemplate < LabelTemplate {
  pattern = "{figure} %pn.%n"
  definition "Template for local figure references in annexes"
}

instance AnnexFigureGlobalLabelTemplate < LabelTemplate {
  pattern = "{figure} %pn.%n"
  definition "Template for global figure references in annexes"
}

instance AnnexFigureLabeller < Labeller {
  id = "annex_figure_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "figure"
  template = AnnexFigureLabelTemplate
  global_template = AnnexFigureGlobalLabelTemplate
  definition "Labeller for figures in annexes"
}

// Subfigure labeling
instance SubfigureLabelTemplate < LabelTemplate {
  pattern = "{figure} %pn %n)"
  definition "Template for local subfigure references"
}

instance SubfigureGlobalLabelTemplate < LabelTemplate {
  pattern = "{figure} %pn %n)"
  definition "Template for global subfigure references"
}

instance SubfigureLabeller < Labeller {
  id = "subfigure_labeller"
  sequence = AlphaLowerNumericSequence
  context = DocumentContext
  parent = FigureLabeller
  type = "subfigure"
  template = SubfigureLabelTemplate
  global_template = SubfigureGlobalLabelTemplate
  definition "Labeller for subfigures in the document"
}

// Table labeling
instance TableLabelTemplate < LabelTemplate {
  pattern = "{table} %n"
  definition "Template for local table references in the main document"
}

instance TableGlobalLabelTemplate < LabelTemplate {
  pattern = "{table} %n"
  definition "Template for global table references in the main document"
}

instance TableLabeller < Labeller {
  id = "table_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "table"
  template = TableLabelTemplate
  global_template = TableGlobalLabelTemplate
  definition "Labeller for tables in the main document"
}

instance AnnexTableLabelTemplate < LabelTemplate {
  pattern = "{table} %pn.%n"
  definition "Template for local table references in annexes"
}

instance AnnexTableGlobalLabelTemplate < LabelTemplate {
  pattern = "{table} %pn.%n"
  definition "Template for global table references in annexes"
}

instance AnnexTableLabeller < Labeller {
  id = "annex_table_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "table"
  template = AnnexTableLabelTemplate
  global_template = AnnexTableGlobalLabelTemplate
  definition "Labeller for tables in annexes"
}

// Note labeling
instance NoteSingleLabelTemplate < LabelTemplate {
  pattern = "{note}"
  definition "Template for single note references"
}

instance NoteMultipleLabelTemplate < LabelTemplate {
  pattern = "{note} %n"
  definition "Template for multiple note references"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

instance NoteSingleGlobalLabelTemplate < LabelTemplate {
  pattern = "%parent, {note}"
  definition "Template for global single note references"
}

instance NoteMultipleGlobalLabelTemplate < LabelTemplate {
  pattern = "%parent, {note} %n"
  definition "Template for global multiple note references"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

instance NoteLabeller < Labeller {
  id = "note_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  type = "note"
  template = [NoteSingleLabelTemplate, NoteMultipleLabelTemplate]
  global_template = [NoteSingleGlobalLabelTemplate, NoteMultipleGlobalLabelTemplate]
  definition "Labeller for notes in clauses with conditional templates based on note count"
}

// Notes count per section in ISO/IEC documents: the current ISO engine
// (isodoc note_anchor_names) restarts the counter for every clause and
// subclause, so notes inside subclauses bind to SubclauseContext rather
// than continuing the enclosing clause's counter.
instance SubclauseNoteLabeller < Labeller {
  id = "subclause_note_labeller"
  sequence = DecimalNumericSequence
  context = SubclauseContext
  type = "note"
  template = [NoteSingleLabelTemplate, NoteMultipleLabelTemplate]
  global_template = [NoteSingleGlobalLabelTemplate, NoteMultipleGlobalLabelTemplate]
  definition "Labeller for notes within subclauses (counter restarts per subclause)"
}

// Example labeling
instance ExampleSingleLabelTemplate < LabelTemplate {
  pattern = "{example}"
  definition "Template for single example references"
}

instance ExampleMultipleLabelTemplate < LabelTemplate {
  pattern = "{example} %n"
  definition "Template for multiple example references"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

instance ExampleSingleGlobalLabelTemplate < LabelTemplate {
  pattern = "%parent, {example}"
  definition "Template for global single example references"
}

instance ExampleMultipleGlobalLabelTemplate < LabelTemplate {
  pattern = "%parent, {example} %n"
  definition "Template for global multiple example references"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

instance ExampleLabeller < Labeller {
  id = "example_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  type = "example"
  template = [ExampleSingleLabelTemplate, ExampleMultipleLabelTemplate]
  global_template = [ExampleSingleGlobalLabelTemplate, ExampleMultipleGlobalLabelTemplate]
  definition "Labeller for examples in clauses with conditional templates based on example count"
}

// Examples count per section in ISO/IEC documents, like notes (isodoc
// example_anchor_names restarts the counter per clause and subclause).
instance SubclauseExampleLabeller < Labeller {
  id = "subclause_example_labeller"
  sequence = DecimalNumericSequence
  context = SubclauseContext
  type = "example"
  template = [ExampleSingleLabelTemplate, ExampleMultipleLabelTemplate]
  global_template = [ExampleSingleGlobalLabelTemplate, ExampleMultipleGlobalLabelTemplate]
  definition "Labeller for examples within subclauses (counter restarts per subclause)"
}

// Formula labeling
instance FormulaLabelTemplate < LabelTemplate {
  pattern = "(%n)"
  definition "Template for local formula references in the main document"
}

instance FormulaGlobalLabelTemplate < LabelTemplate {
  pattern = "{formula} (%n)"
  definition "Template for global formula references in the main document"
}

instance FormulaLabeller < Labeller {
  id = "formula_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "formula"
  template = FormulaLabelTemplate
  global_template = FormulaGlobalLabelTemplate
  definition "Labeller for formulas in the main document"
}

instance AnnexFormulaLabelTemplate < LabelTemplate {
  pattern = "(%pn.%n)"
  definition "Template for local formula references in annexes"
}

instance AnnexFormulaGlobalLabelTemplate < LabelTemplate {
  pattern = "{formula} (%pn.%n)"
  definition "Template for global formula references in annexes"
}

instance AnnexFormulaLabeller < Labeller {
  id = "annex_formula_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "formula"
  template = AnnexFormulaLabelTemplate
  global_template = AnnexFormulaGlobalLabelTemplate
  definition "Labeller for formulas in annexes"
}

// List labeling
instance ListContext < LabelContext {
  name = "list"
  parent = ClauseContext
  definition "Context for lists within clauses"
}

instance ListLabelTemplate < LabelTemplate {
  pattern = "{list} %n"
  definition "Template for local list references in the main document"
}

instance ListGlobalLabelTemplate < LabelTemplate {
  pattern = "{list} %n"
  definition "Template for global list references in the main document"
}

instance ListLabeller < Labeller {
  id = "list_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  type = "list"
  template = ListLabelTemplate
  global_template = ListGlobalLabelTemplate
  definition "Labeller for lists in the main document"
}

instance AnnexListLabelTemplate < LabelTemplate {
  pattern = "{list} %pn.%n"
  definition "Template for local list references in annexes"
}

instance AnnexListGlobalLabelTemplate < LabelTemplate {
  pattern = "{list} %pn.%n"
  definition "Template for global list references in annexes"
}

instance AnnexListLabeller < Labeller {
  id = "annex_list_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "list"
  template = AnnexListLabelTemplate
  global_template = AnnexListGlobalLabelTemplate
  definition "Labeller for lists in annexes"
}

// List item labeling - unordered
instance UnorderedListItemLabelTemplate < LabelTemplate {
  pattern = "—"
  definition "Template for unordered list items at all levels"
}

instance UnorderedListItemLabeller < Labeller {
  id = "unordered_list_item_labeller"
  sequence = DecimalNumericSequence  // Not used but required
  context = ListContext
  type = "list_item_unordered"
  template = UnorderedListItemLabelTemplate
  definition "Labeller for unordered list items"
}

// List item labeling - ordered, level 1 (a), b), c)...)
instance OrderedListItemLevel1LabelTemplate < LabelTemplate {
  pattern = "%n)"
  definition "Template for first level ordered list items"
}

instance OrderedListItemLevel1Labeller < Labeller {
  id = "ordered_list_item_level1_labeller"
  sequence = AlphaLowerNumericSequence
  context = ListContext
  type = "list_item_ordered_level1"
  template = OrderedListItemLevel1LabelTemplate
  definition "Labeller for first level ordered list items"
}

// List item labeling - ordered, level 2 (1), 2), 3)...)
instance OrderedListItemLevel2LabelTemplate < LabelTemplate {
  pattern = "%n)"
  definition "Template for second level ordered list items"
}

instance OrderedListItemLevel2Labeller < Labeller {
  id = "ordered_list_item_level2_labeller"
  sequence = DecimalNumericSequence
  context = ListContext
  parent = OrderedListItemLevel1Labeller
  type = "list_item_ordered_level2"
  template = OrderedListItemLevel2LabelTemplate
  definition "Labeller for second level ordered list items"
}

// List item labeling - ordered, level 3 (i), ii), iii)...)
instance OrderedListItemLevel3LabelTemplate < LabelTemplate {
  pattern = "%n)"
  definition "Template for third level ordered list items"
}

instance OrderedListItemLevel3Labeller < Labeller {
  id = "ordered_list_item_level3_labeller"
  sequence = RomanLowerNumericSequence
  context = ListContext
  parent = OrderedListItemLevel2Labeller
  type = "list_item_ordered_level3"
  template = OrderedListItemLevel3LabelTemplate
  definition "Labeller for third level ordered list items"
}

// List item labeling - ordered, level 4 (a), b), c)... - repeats first level)
instance OrderedListItemLevel4LabelTemplate < LabelTemplate {
  pattern = "%n)"
  definition "Template for fourth level ordered list items"
}

instance OrderedListItemLevel4Labeller < Labeller {
  id = "ordered_list_item_level4_labeller"
  sequence = AlphaLowerNumericSequence
  context = ListContext
  parent = OrderedListItemLevel3Labeller
  type = "list_item_ordered_level4"
  template = OrderedListItemLevel4LabelTemplate
  definition "Labeller for fourth level ordered list items"
}

// Labeling categories required by the ISO/IEC Directives, Part 2 that
// bind to their own element context rather than the text of a clause:
// notes to figures (28.5.4), notes to tables (29.5.1), notes to
// terminological entries (16.5.9), footnotes (26.3), numbered
// bibliography entries (21.4) and Introduction subclauses (13.4).

instance FigureContext < LabelContext {
  name = "figure"
  parent = DocumentContext
  definition "Context for figures and the notes they carry"
}

instance TableContext < LabelContext {
  name = "table"
  parent = DocumentContext
  definition "Context for tables and the notes they carry"
}

instance TermEntryContext < LabelContext {
  name = "term_entry"
  parent = ClauseContext
  definition "Context for terminological entries within the terms clause"
}

instance BibliographyContext < LabelContext {
  name = "bibliography"
  parent = DocumentContext
  definition "Context for the bibliography and its numbered entries"
}

instance IntroductionContext < LabelContext {
  name = "introduction"
  parent = DocumentContext
  definition "Context for the unnumbered Introduction and its numbered subclauses"
}

// Notes to figures number independently from the notes to the text and
// restart for each new figure; a single note is unnumbered (28.5.4).
instance FigureNoteLabeller < Labeller {
  id = "figure_note_labeller"
  sequence = DecimalNumericSequence
  context = FigureContext
  type = "note"
  template = [NoteSingleLabelTemplate, NoteMultipleLabelTemplate]
  global_template = [NoteSingleGlobalLabelTemplate, NoteMultipleGlobalLabelTemplate]
  definition "Labeller for notes within figures (counter restarts per figure)"
}

// Notes to tables follow the same rules as notes to figures (29.5.1).
instance TableNoteLabeller < Labeller {
  id = "table_note_labeller"
  sequence = DecimalNumericSequence
  context = TableContext
  type = "note"
  template = [NoteSingleLabelTemplate, NoteMultipleLabelTemplate]
  global_template = [NoteSingleGlobalLabelTemplate, NoteMultipleGlobalLabelTemplate]
  definition "Labeller for notes within tables (counter restarts per table)"
}

// Notes to entry are always numbered, even when a single one, and
// restart within each terminological entry (16.5.9). The whole
// designation is a Fluent catalog message: the English default
// vocabulary carries "Note { $n } to entry", a French catalog
// carries "Note { $n } à l'article" — the designation structure
// itself is language data, resolved by the rhoella engine.
instance NoteToEntryLabelTemplate < LabelTemplate {
  pattern = "{note_to_entry}"
  definition "Template for notes to terminological entries"
}

instance NoteToEntryGlobalLabelTemplate < LabelTemplate {
  pattern = "{note_to_entry_xref}"
  definition "Template for global references to notes to terminological entries"
}

instance NoteToEntryLabeller < Labeller {
  id = "note_to_entry_labeller"
  sequence = DecimalNumericSequence
  context = TermEntryContext
  type = "note"
  template = NoteToEntryLabelTemplate
  global_template = NoteToEntryGlobalLabelTemplate
  definition "Labeller for notes to terminological entries (always numbered)"
}

// Footnotes are numbered sequentially throughout the document; the
// designation is the bare number (26.3, 26.4).
instance FootnoteLabelTemplate < LabelTemplate {
  pattern = "%n"
  definition "Template for footnote designations"
}

instance FootnoteGlobalLabelTemplate < LabelTemplate {
  pattern = "%n"
  definition "Template for global references to footnotes"
}

instance FootnoteLabeller < Labeller {
  id = "footnote_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "footnote"
  template = FootnoteLabelTemplate
  global_template = FootnoteGlobalLabelTemplate
  definition "Labeller for footnotes (sequential throughout the document)"
}

// Bibliography entries may be numbered to simplify cross-referencing;
// the reference form is the bracketed number (21.4).
instance BibliographyItemLabelTemplate < LabelTemplate {
  pattern = "[%n]"
  definition "Template for numbered bibliography entries"
}

instance BibliographyItemGlobalLabelTemplate < LabelTemplate {
  pattern = "[%n]"
  definition "Template for global references to numbered bibliography entries"
}

instance BibliographyItemLabeller < Labeller {
  id = "bibliography_item_labeller"
  sequence = DecimalNumericSequence
  context = BibliographyContext
  type = "bibliography_item"
  template = BibliographyItemLabelTemplate
  global_template = BibliographyItemGlobalLabelTemplate
  definition "Labeller for numbered bibliography entries"
}

// The Introduction itself carries no clause number; where it is
// subdivided, its subclauses are numbered 0.1, 0.2 (13.4).
instance IntroSubclauseLabelTemplate < LabelTemplate {
  pattern = "0.%n"
  definition "Template for first level Introduction subclauses"
}

instance IntroSubclauseGlobalLabelTemplate < LabelTemplate {
  pattern = "0.%n"
  definition "Template for global references to Introduction subclauses"
}

instance IntroductionSubclauseLabeller < Labeller {
  id = "introduction_subclause_labeller"
  sequence = DecimalNumericSequence
  context = IntroductionContext
  type = "subclause"
  template = IntroSubclauseLabelTemplate
  global_template = IntroSubclauseGlobalLabelTemplate
  definition "Labeller for Introduction subclauses (0.1, 0.2, ...)"
}
`

export const ISO_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "introduction",
      "id": "intro",
      "context": "IntroductionContext",
      "children": [
        {
          "type": "subclause",
          "id": "intro_s1"
        },
        {
          "type": "subclause",
          "id": "intro_s2"
        }
      ]
    },
    {
      "type": "clause",
      "id": "c1",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "c1_s1",
          "context": "SubclauseContext",
          "children": [
            {
              "type": "note",
              "id": "c1_s1_n1"
            },
            {
              "type": "example",
              "id": "c1_s1_x1"
            }
          ]
        },
        {
          "type": "subclause",
          "id": "c1_s2",
          "context": "SubclauseContext",
          "children": [
            {
              "type": "note",
              "id": "c1_s2_n1"
            }
          ]
        },
        {
          "type": "subclause",
          "id": "c1_e1",
          "context": "TermEntryContext",
          "children": [
            {
              "type": "note",
              "id": "c1_e1_n1"
            }
          ]
        },
        {
          "type": "note",
          "id": "c1_n1"
        },
        {
          "type": "note",
          "id": "c1_n2"
        },
        {
          "type": "footnote",
          "id": "c1_fn1"
        }
      ]
    },
    {
      "type": "clause",
      "id": "c2",
      "context": "ClauseContext",
      "children": [
        {
          "type": "figure",
          "id": "f1",
          "context": "FigureContext",
          "children": [
            {
              "type": "subfigure",
              "id": "f1_a"
            },
            {
              "type": "note",
              "id": "f1_n1"
            },
            {
              "type": "note",
              "id": "f1_n2"
            }
          ]
        },
        {
          "type": "figure",
          "id": "f2",
          "context": "FigureContext",
          "children": [
            {
              "type": "note",
              "id": "f2_n1"
            }
          ]
        },
        {
          "type": "table",
          "id": "t1",
          "context": "TableContext",
          "children": [
            {
              "type": "note",
              "id": "t1_n1"
            },
            {
              "type": "note",
              "id": "t1_n2"
            }
          ]
        },
        {
          "type": "formula",
          "id": "eq1"
        },
        {
          "type": "footnote",
          "id": "c2_fn1"
        },
        {
          "type": "list",
          "id": "L1",
          "context": "ListContext",
          "children": [
            {
              "type": "list_item_ordered_level1",
              "id": "li1"
            }
          ]
        }
      ]
    },
    {
      "type": "annex",
      "id": "ax_a",
      "context": "AnnexContext",
      "children": [
        {
          "type": "clause",
          "id": "ax_a_c1",
          "context": "AnnexClauseContext",
          "children": [
            {
              "type": "subclause",
              "id": "ax_a_c1_s1",
              "context": "AnnexClauseContext"
            },
            {
              "type": "note",
              "id": "ax_a_c1_n1"
            },
            {
              "type": "example",
              "id": "ax_a_c1_x1"
            },
            {
              "type": "figure",
              "id": "ax_a_f1"
            },
            {
              "type": "list",
              "id": "ax_a_L1",
              "context": "ListContext",
              "children": [
                {
                  "type": "list_item_ordered_level1",
                  "id": "ax_a_li1"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "type": "annex",
      "id": "ax_b",
      "context": "AnnexContext",
      "children": [
        {
          "type": "clause",
          "id": "ax_b_c1",
          "context": "AnnexClauseContext",
          "children": [
            {
              "type": "note",
              "id": "ax_b_c1_n1"
            }
          ]
        }
      ]
    },
    {
      "type": "bibliography",
      "id": "bib",
      "context": "BibliographyContext",
      "children": [
        {
          "type": "bibliography_item",
          "id": "bib_1"
        },
        {
          "type": "bibliography_item",
          "id": "bib_2"
        }
      ]
    }
  ]
}
`

export const FRENCH_CATALOG_JSON = `{
  "clause": "Article",
  "subclause": "Paragraphe",
  "annex": "Annexe",
  "figure": "Figure",
  "table": "Tableau",
  "formula": "Formule",
  "example": "EXEMPLE",
  "note_to_entry": "Note { $n } à l'article",
  "note_to_entry_xref": "Note { $n } à l'article { $parent }"
}
`

/** The GB/T 1.1—2020 vector profile, byte-exact from kaleidl/kaleidl-testsuite v0.1.1. */
export const GB_PROFILE_YAML = `---
# GB/T 1.1—2020 label style — the gb-2020 DocumentStyle realization
# (GB/T 1.1—2020, 标准化文件的结构和起草), covering 附录 annexes,
# per-clause 示例/注 restart and continuous body figures. Vendored from
# kaleidl/kaleidl-testsuite v0.1.1 (vectors/profiles/gb_2020_label_style.yaml).

schema: mn112/1
instances:
- name: GB2020LabelStyle
  type: LabelStyle
  properties:
    name: GB/T 1.1—2020 Label Style
    definition: The GB document style realized from the gb-2020 DocumentStyle profile
      (GB/T 1.1—2020, 标准化文件的结构和起草).
    labellers:
    - id:clause_labeller
    - id:subclause_labeller
    - id:annex_labeller
    - id:annex_clause_labeller
    - id:annex_subclause_labeller
    - id:figure_labeller
    - id:annex_figure_labeller
    - id:subfigure_labeller
    - id:table_labeller
    - id:annex_table_labeller
    - id:formula_labeller
    - id:annex_formula_labeller
    - id:example_labeller
    - id:note_labeller
    - id:term_entry_labeller
    - id:footnote_labeller
    - id:figure_footnote_labeller
    - id:table_footnote_labeller
    sequences:
    - ref: DecimalNumericSequence
    - ref: AlphaUpperNumericSequence
    - ref: AlphaLowerNumericSequence
    templates:
    - ref: ClauseLabelTemplate
    - ref: ClauseGlobalLabelTemplate
    - ref: SubclauseLabelTemplate
    - ref: SubclauseGlobalLabelTemplate
    - ref: AnnexLabelTemplate
    - ref: AnnexGlobalLabelTemplate
    - ref: AnnexClauseLabelTemplate
    - ref: AnnexClauseGlobalLabelTemplate
    - ref: AnnexSubclauseLabelTemplate
    - ref: AnnexSubclauseGlobalLabelTemplate
    - ref: FigureLabelTemplate
    - ref: FigureGlobalLabelTemplate
    - ref: AnnexFigureLabelTemplate
    - ref: AnnexFigureGlobalLabelTemplate
    - ref: SubfigureLabelTemplate
    - ref: TableLabelTemplate
    - ref: TableGlobalLabelTemplate
    - ref: AnnexTableLabelTemplate
    - ref: AnnexTableGlobalLabelTemplate
    - ref: FormulaLabelTemplate
    - ref: FormulaGlobalLabelTemplate
    - ref: AnnexFormulaLabelTemplate
    - ref: AnnexFormulaGlobalLabelTemplate
    - ref: ExampleLabelTemplate
    - ref: NoteLabelTemplate
    - ref: TermEntryLabelTemplate
    - ref: TermEntryGlobalLabelTemplate
    - ref: FootnoteLabelTemplate
    - ref: FigureFootnoteLabelTemplate
    - ref: TableFootnoteLabelTemplate
    contexts:
    - ref: DocumentContext
    - ref: ClauseContext
    - ref: AnnexContext
    - ref: AnnexClauseContext
    - ref: FigureContext
    - ref: TableContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for GB documents
- name: ClauseContext
  type: LabelContext
  properties:
    name: clause
    parent:
      ref: DocumentContext
    definition: Context for clauses within a GB document; notes and examples bound
      here restart per enclosing clause (9.10.2, 9.11.2)
- name: AnnexContext
  type: LabelContext
  properties:
    name: annex
    parent:
      ref: DocumentContext
    definition: Context for 附录 within a GB document
- name: AnnexClauseContext
  type: LabelContext
  properties:
    name: annex_clause
    parent:
      ref: AnnexContext
    definition: Context for clauses within annexes
- name: FigureContext
  type: LabelContext
  properties:
    name: figure
    parent:
      ref: DocumentContext
    definition: Context for figures and the footnotes they carry
- name: TableContext
  type: LabelContext
  properties:
    name: table
    parent:
      ref: DocumentContext
    definition: Context for tables and the footnotes they carry
- name: ClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: Local clause designation (章 heading number)
- name: ClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 第%n章
    definition: 'Cross-reference form of a chapter (gb-2020 xrefs: chapter 第%1章)'
- name: ClauseLabeller
  type: Labeller
  properties:
    id: clause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: clause
    template:
      ref: ClauseLabelTemplate
    global_template:
      ref: ClauseGlobalLabelTemplate
    definition: Labeller for clauses in the document body
- name: SubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: Local subclause designation (5.1, 5.1.1)
- name: SubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: 'Cross-reference form of a clause (gb-2020 xrefs: clause %1)'
- name: SubclauseLabeller
  type: Labeller
  properties:
    id: subclause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ClauseContext
    parent:
      ref: ClauseLabeller
    type: subclause
    template:
      ref: SubclauseLabelTemplate
    global_template:
      ref: SubclauseGlobalLabelTemplate
    definition: Labeller for subclauses within clauses
- name: AnnexLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 附录%n
    definition: Local annex designation (附录A, 9.6.2)
- name: AnnexGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 附录%n
    definition: 'Cross-reference form of an annex (gb-2020 xrefs: annex 附录%1)'
- name: AnnexLabeller
  type: Labeller
  properties:
    id: annex_labeller
    sequence:
      ref: AlphaUpperNumericSequence
    context:
      ref: DocumentContext
    type: annex
    template:
      ref: AnnexLabelTemplate
    global_template:
      ref: AnnexGlobalLabelTemplate
    definition: Labeller for annexes (附录A, 附录B)
- name: AnnexClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: Local annex clause designation (A.1, A.1.1, 9.6.3.1)
- name: AnnexClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: Cross-reference form of an annex clause
- name: AnnexClauseLabeller
  type: Labeller
  properties:
    id: annex_clause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: AnnexContext
    parent:
      ref: AnnexLabeller
    type: clause
    template:
      ref: AnnexClauseLabelTemplate
    global_template:
      ref: AnnexClauseGlobalLabelTemplate
    definition: Labeller for clauses within annexes
- name: AnnexSubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: Local annex subclause designation (A.1.1)
- name: AnnexSubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: Cross-reference form of an annex subclause
- name: AnnexSubclauseLabeller
  type: Labeller
  properties:
    id: annex_subclause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: AnnexClauseContext
    parent:
      ref: AnnexClauseLabeller
    type: subclause
    template:
      ref: AnnexSubclauseLabelTemplate
    global_template:
      ref: AnnexSubclauseGlobalLabelTemplate
    definition: Labeller for subclauses within annex clauses
- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 图%n
    definition: Local figure designation in the body (图1, continuous to the annexes)
- name: FigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 图%n
    definition: 'Cross-reference form of a body figure (gb-2020 xrefs: figure 图%1)'
- name: FigureLabeller
  type: Labeller
  properties:
    id: figure_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: figure
    template:
      ref: FigureLabelTemplate
    global_template:
      ref: FigureGlobalLabelTemplate
    definition: Labeller for figures in the document body (continuous across clauses)
- name: AnnexFigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 图%pn.%n
    definition: Local figure designation in annexes (图A.1, restarting per annex)
- name: AnnexFigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 图%pn.%n
    definition: Cross-reference form of an annex figure
- name: AnnexFigureLabeller
  type: Labeller
  properties:
    id: annex_figure_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: AnnexContext
    parent:
      ref: AnnexLabeller
    type: figure
    template:
      ref: AnnexFigureLabelTemplate
    global_template:
      ref: AnnexFigureGlobalLabelTemplate
    definition: Labeller for figures in annexes
- name: SubfigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: Local subfigure designation (a), b))
- name: SubfigureLabeller
  type: Labeller
  properties:
    id: subfigure_labeller
    sequence:
      ref: AlphaLowerNumericSequence
    context:
      ref: DocumentContext
    parent:
      ref: FigureLabeller
    type: subfigure
    template:
      ref: SubfigureLabelTemplate
    definition: Labeller for subfigures, restarting per figure; gb-2020 declares no
      subfigure xref form
- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 表%n
    definition: Local table designation in the body (表1, continuous to the annexes)
- name: TableGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 表%n
    definition: 'Cross-reference form of a body table (gb-2020 xrefs: table 表%1)'
- name: TableLabeller
  type: Labeller
  properties:
    id: table_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: table
    template:
      ref: TableLabelTemplate
    global_template:
      ref: TableGlobalLabelTemplate
    definition: Labeller for tables in the document body (continuous across clauses)
- name: AnnexTableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 表%pn.%n
    definition: Local table designation in annexes (表A.1, restarting per annex)
- name: AnnexTableGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 表%pn.%n
    definition: Cross-reference form of an annex table
- name: AnnexTableLabeller
  type: Labeller
  properties:
    id: annex_table_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: AnnexContext
    parent:
      ref: AnnexLabeller
    type: table
    template:
      ref: AnnexTableLabelTemplate
    global_template:
      ref: AnnexTableGlobalLabelTemplate
    definition: Labeller for tables in annexes
- name: FormulaLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%n)"
    definition: Local formula designation in the body ((1), continuous)
- name: FormulaGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 公式(%n)
    definition: 'Cross-reference form of a body formula (gb-2020 xrefs: formula 公式(%1))'
- name: FormulaLabeller
  type: Labeller
  properties:
    id: formula_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: formula
    template:
      ref: FormulaLabelTemplate
    global_template:
      ref: FormulaGlobalLabelTemplate
    definition: Labeller for formulas in the document body (continuous)
- name: AnnexFormulaLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%pn.%n)"
    definition: Local formula designation in annexes ((A.1), restarting per annex)
- name: AnnexFormulaGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 公式(%pn.%n)
    definition: Cross-reference form of an annex formula
- name: AnnexFormulaLabeller
  type: Labeller
  properties:
    id: annex_formula_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: AnnexContext
    parent:
      ref: AnnexLabeller
    type: formula
    template:
      ref: AnnexFormulaLabelTemplate
    global_template:
      ref: AnnexFormulaGlobalLabelTemplate
    definition: Labeller for formulas in annexes
- name: ExampleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 示例%n：
    definition: Local example designation (示例1：); gb-2020 declares no example xref
      form
- name: ExampleLabeller
  type: Labeller
  properties:
    id: example_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ClauseContext
    type: example
    template:
      ref: ExampleLabelTemplate
    definition: Labeller for examples, continuing across subclauses within one clause
      and restarting in the next
- name: NoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 注%n：
    definition: Local note designation (注1：); gb-2020 declares no note xref form
- name: NoteLabeller
  type: Labeller
  properties:
    id: note_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ClauseContext
    type: note
    template:
      ref: NoteLabelTemplate
    definition: Labeller for notes, continuing across subclauses within one clause
      and restarting in the next
- name: TermEntryLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: Local term entry designation (3.1.1)
- name: TermEntryGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: 'Cross-reference form of a term entry (gb-2020 xrefs: clause %1)'
- name: TermEntryLabeller
  type: Labeller
  properties:
    id: term_entry_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ClauseContext
    parent:
      ref: SubclauseLabeller
    type: term_entry
    template:
      ref: TermEntryLabelTemplate
    global_template:
      ref: TermEntryGlobalLabelTemplate
    definition: Labeller for terminological entries (条目编号不是条编号)
- name: FootnoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: Footnote designation (1), 2), continuous document-wide)
- name: FootnoteLabeller
  type: Labeller
  properties:
    id: footnote_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: footnote
    template:
      ref: FootnoteLabelTemplate
    definition: Labeller for footnotes (sequential throughout the document)
- name: FigureFootnoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: Figure footnote designation (a), b))
- name: FigureFootnoteLabeller
  type: Labeller
  properties:
    id: figure_footnote_labeller
    sequence:
      ref: AlphaLowerNumericSequence
    context:
      ref: FigureContext
    type: figure_footnote
    template:
      ref: FigureFootnoteLabelTemplate
    definition: Labeller for figure footnotes, restarting per figure
- name: TableFootnoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: Table footnote designation (a), b))
- name: TableFootnoteLabeller
  type: Labeller
  properties:
    id: table_footnote_labeller
    sequence:
      ref: AlphaLowerNumericSequence
    context:
      ref: TableContext
    type: table_footnote
    template:
      ref: TableFootnoteLabelTemplate
    definition: Labeller for table footnotes, restarting per table
`

/** The JIS Z 8301:2019 vector profile, byte-exact from kaleidl/kaleidl-testsuite v0.1.1. */
export const JIS_PROFILE_YAML = `---
# JIS Z 8301:2019 label style — the jis-2019 DocumentStyle realization
# (JIS Z 8301:2019, 規格の構造及び作成方法), covering 附属書 annexes,
# continuous 図/表 and per-clause 注記. Vendored from
# kaleidl/kaleidl-testsuite v0.1.1 (vectors/profiles/jis_2019_label_style.yaml).

schema: mn112/1
instances:
- name: JIS2019LabelStyle
  type: LabelStyle
  properties:
    name: JIS Z 8301:2019 Label Style
    definition: The JIS document style realized from the jis-2019 DocumentStyle profile
      (JIS Z 8301:2019, 規格の構造及び作成方法).
    labellers:
    - id:clause_labeller
    - id:subclause_labeller
    - id:annex_labeller
    - id:annex_clause_labeller
    - id:annex_subclause_labeller
    - id:figure_labeller
    - id:annex_figure_labeller
    - id:table_labeller
    - id:annex_table_labeller
    - id:formula_labeller
    - id:annex_formula_labeller
    - id:note_labeller
    - id:example_labeller
    - id:footnote_labeller
    sequences:
    - ref: DecimalNumericSequence
    - ref: AlphaUpperNumericSequence
    templates:
    - ref: ClauseLabelTemplate
    - ref: ClauseGlobalLabelTemplate
    - ref: SubclauseLabelTemplate
    - ref: SubclauseGlobalLabelTemplate
    - ref: AnnexLabelTemplate
    - ref: AnnexGlobalLabelTemplate
    - ref: AnnexClauseLabelTemplate
    - ref: AnnexClauseGlobalLabelTemplate
    - ref: AnnexSubclauseLabelTemplate
    - ref: AnnexSubclauseGlobalLabelTemplate
    - ref: FigureLabelTemplate
    - ref: FigureGlobalLabelTemplate
    - ref: AnnexFigureLabelTemplate
    - ref: AnnexFigureGlobalLabelTemplate
    - ref: TableLabelTemplate
    - ref: TableGlobalLabelTemplate
    - ref: AnnexTableLabelTemplate
    - ref: AnnexTableGlobalLabelTemplate
    - ref: FormulaLabelTemplate
    - ref: AnnexFormulaLabelTemplate
    - ref: NoteLabelTemplate
    - ref: ExampleLabelTemplate
    - ref: FootnoteLabelTemplate
    contexts:
    - ref: DocumentContext
    - ref: ClauseContext
    - ref: AnnexContext
    - ref: AnnexClauseContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for JIS documents
- name: ClauseContext
  type: LabelContext
  properties:
    name: clause
    parent:
      ref: DocumentContext
    definition: Context for clauses within a JIS document; notes and examples bound
      here restart per clause
- name: AnnexContext
  type: LabelContext
  properties:
    name: annex
    parent:
      ref: DocumentContext
    definition: Context for 附属書 within a JIS document
- name: AnnexClauseContext
  type: LabelContext
  properties:
    name: annex_clause
    parent:
      ref: AnnexContext
    definition: Context for clauses within annexes
- name: ClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: Local clause designation
- name: ClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: 'Cross-reference form of a clause (jis-2019 xrefs: clause %1)'
- name: ClauseLabeller
  type: Labeller
  properties:
    id: clause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: clause
    template:
      ref: ClauseLabelTemplate
    global_template:
      ref: ClauseGlobalLabelTemplate
    definition: Labeller for clauses in the document body
- name: SubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: Local subclause designation (6.1, 6.1.1)
- name: SubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: Cross-reference form of a subclause
- name: SubclauseLabeller
  type: Labeller
  properties:
    id: subclause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ClauseContext
    parent:
      ref: ClauseLabeller
    type: subclause
    template:
      ref: SubclauseLabelTemplate
    global_template:
      ref: SubclauseGlobalLabelTemplate
    definition: Labeller for subclauses within clauses
- name: AnnexLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 附属書%n
    definition: Local annex designation (附属書A)
- name: AnnexGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 附属書%n
    definition: 'Cross-reference form of an annex (jis-2019 xrefs: annex 附属書%1)'
- name: AnnexLabeller
  type: Labeller
  properties:
    id: annex_labeller
    sequence:
      ref: AlphaUpperNumericSequence
    context:
      ref: DocumentContext
    type: annex
    template:
      ref: AnnexLabelTemplate
    global_template:
      ref: AnnexGlobalLabelTemplate
    definition: Labeller for annexes (附属書A, 附属書B)
- name: AnnexClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: Local annex clause designation (附属書A.1)
- name: AnnexClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: Cross-reference form of an annex clause
- name: AnnexClauseLabeller
  type: Labeller
  properties:
    id: annex_clause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: AnnexContext
    parent:
      ref: AnnexLabeller
    type: clause
    template:
      ref: AnnexClauseLabelTemplate
    global_template:
      ref: AnnexClauseGlobalLabelTemplate
    definition: Labeller for clauses within annexes
- name: AnnexSubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: Local annex subclause designation (附属書A.1.1)
- name: AnnexSubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: Cross-reference form of an annex subclause
- name: AnnexSubclauseLabeller
  type: Labeller
  properties:
    id: annex_subclause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: AnnexClauseContext
    parent:
      ref: AnnexClauseLabeller
    type: subclause
    template:
      ref: AnnexSubclauseLabelTemplate
    global_template:
      ref: AnnexSubclauseGlobalLabelTemplate
    definition: Labeller for subclauses within annex clauses
- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 図%n
    definition: Local figure designation in the body (図1, continuous)
- name: FigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 図%n
    definition: 'Cross-reference form of a body figure (jis-2019 xrefs: figure 図%1)'
- name: FigureLabeller
  type: Labeller
  properties:
    id: figure_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: figure
    template:
      ref: FigureLabelTemplate
    global_template:
      ref: FigureGlobalLabelTemplate
    definition: Labeller for figures in the document body (continuous across clauses)
- name: AnnexFigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 図%pn.%n
    definition: Local figure designation in annexes (図A.1, restarting per annex)
- name: AnnexFigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 図%pn.%n
    definition: Cross-reference form of an annex figure
- name: AnnexFigureLabeller
  type: Labeller
  properties:
    id: annex_figure_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: AnnexContext
    parent:
      ref: AnnexLabeller
    type: figure
    template:
      ref: AnnexFigureLabelTemplate
    global_template:
      ref: AnnexFigureGlobalLabelTemplate
    definition: Labeller for figures in annexes
- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 表%n
    definition: Local table designation in the body (表1, continuous)
- name: TableGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 表%n
    definition: 'Cross-reference form of a body table (jis-2019 xrefs: table 表%1)'
- name: TableLabeller
  type: Labeller
  properties:
    id: table_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: table
    template:
      ref: TableLabelTemplate
    global_template:
      ref: TableGlobalLabelTemplate
    definition: Labeller for tables in the document body (continuous across clauses)
- name: AnnexTableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 表%pn.%n
    definition: Local table designation in annexes (表A.1, restarting per annex)
- name: AnnexTableGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 表%pn.%n
    definition: Cross-reference form of an annex table
- name: AnnexTableLabeller
  type: Labeller
  properties:
    id: annex_table_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: AnnexContext
    parent:
      ref: AnnexLabeller
    type: table
    template:
      ref: AnnexTableLabelTemplate
    global_template:
      ref: AnnexTableGlobalLabelTemplate
    definition: Labeller for tables in annexes
- name: FormulaLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%n)"
    definition: Local formula designation in the body ((1), continuous)
- name: FormulaLabeller
  type: Labeller
  properties:
    id: formula_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: formula
    template:
      ref: FormulaLabelTemplate
    definition: Labeller for formulas in the document body; jis-2019 declares no formula
      xref form
- name: AnnexFormulaLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%pn.%n)"
    definition: Local formula designation in annexes ((A.1), restarting per annex)
- name: AnnexFormulaLabeller
  type: Labeller
  properties:
    id: annex_formula_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: AnnexContext
    parent:
      ref: AnnexLabeller
    type: formula
    template:
      ref: AnnexFormulaLabelTemplate
    definition: Labeller for formulas in annexes
- name: NoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 注記%n
    definition: Local note designation (注記1); jis-2019 declares no note xref form
- name: NoteLabeller
  type: Labeller
  properties:
    id: note_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ClauseContext
    type: note
    template:
      ref: NoteLabelTemplate
    definition: Labeller for notes, restarting per clause
- name: ExampleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: 例%n
    definition: Local example designation (例1)
- name: ExampleLabeller
  type: Labeller
  properties:
    id: example_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ClauseContext
    type: example
    template:
      ref: ExampleLabelTemplate
    definition: Labeller for examples, restarting per clause
- name: FootnoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: Footnote designation (continuous document-wide)
- name: FootnoteLabeller
  type: Labeller
  properties:
    id: footnote_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: footnote
    template:
      ref: FootnoteLabelTemplate
    definition: Labeller for footnotes (sequential throughout the document)
`

/** The gb-tree vector document root (vectors/documents/gb-tree.json; the vector's name/description wrapper is omitted, as with the ISO tree). */
export const GB_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "foreword",
      "id": "fw",
      "children": [
        {
          "type": "footnote",
          "id": "fn1"
        }
      ]
    },
    {
      "type": "clause",
      "id": "c1",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "c1s1",
          "children": [
            {
              "type": "note",
              "id": "n1"
            },
            {
              "type": "example",
              "id": "ex1"
            }
          ]
        },
        {
          "type": "subclause",
          "id": "c1s2",
          "children": [
            {
              "type": "note",
              "id": "n2"
            },
            {
              "type": "example",
              "id": "ex2"
            }
          ]
        },
        {
          "type": "figure",
          "id": "f1",
          "context": "FigureContext",
          "children": [
            {
              "type": "subfigure",
              "id": "f1a"
            },
            {
              "type": "figure_footnote",
              "id": "ffn1"
            }
          ]
        },
        {
          "type": "formula",
          "id": "form1"
        },
        {
          "type": "footnote",
          "id": "fn2"
        }
      ]
    },
    {
      "type": "clause",
      "id": "c2",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "c2s1",
          "children": [
            {
              "type": "note",
              "id": "n3"
            },
            {
              "type": "example",
              "id": "ex3"
            }
          ]
        },
        {
          "type": "subclause",
          "id": "c2s2",
          "children": [
            {
              "type": "note",
              "id": "n4"
            },
            {
              "type": "example",
              "id": "ex4"
            }
          ]
        },
        {
          "type": "figure",
          "id": "f2"
        },
        {
          "type": "table",
          "id": "t1",
          "context": "TableContext",
          "children": [
            {
              "type": "table_footnote",
              "id": "tfn1"
            }
          ]
        },
        {
          "type": "formula",
          "id": "form2"
        },
        {
          "type": "footnote",
          "id": "fn3"
        }
      ]
    },
    {
      "type": "annex",
      "id": "ax",
      "context": "AnnexContext",
      "children": [
        {
          "type": "clause",
          "id": "axc1",
          "context": "AnnexClauseContext",
          "children": [
            {
              "type": "subclause",
              "id": "axc1s1"
            },
            {
              "type": "figure",
              "id": "af1"
            },
            {
              "type": "table",
              "id": "at1"
            },
            {
              "type": "formula",
              "id": "afm1"
            }
          ]
        },
        {
          "type": "footnote",
          "id": "fn4"
        }
      ]
    }
  ]
}
`

/** The jis-tree vector document root (vectors/documents/jis-tree.json; the vector's name/description wrapper is omitted, as with the ISO tree). */
export const JIS_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "clause",
      "id": "c1",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "c1s1"
        },
        {
          "type": "figure",
          "id": "f1"
        },
        {
          "type": "table",
          "id": "t1"
        },
        {
          "type": "formula",
          "id": "fm1"
        },
        {
          "type": "note",
          "id": "n1"
        },
        {
          "type": "footnote",
          "id": "fn1"
        }
      ]
    },
    {
      "type": "clause",
      "id": "c2",
      "context": "ClauseContext",
      "children": [
        {
          "type": "figure",
          "id": "f2"
        },
        {
          "type": "table",
          "id": "t2"
        },
        {
          "type": "formula",
          "id": "fm2"
        },
        {
          "type": "example",
          "id": "ex1"
        },
        {
          "type": "note",
          "id": "n2"
        },
        {
          "type": "footnote",
          "id": "fn2"
        }
      ]
    },
    {
      "type": "annex",
      "id": "ax",
      "context": "AnnexContext",
      "children": [
        {
          "type": "clause",
          "id": "axc1",
          "context": "AnnexClauseContext",
          "children": [
            {
              "type": "subclause",
              "id": "axc1s1"
            },
            {
              "type": "table",
              "id": "at1"
            },
            {
              "type": "formula",
              "id": "afm1"
            }
          ]
        },
        {
          "type": "figure",
          "id": "af1"
        }
      ]
    }
  ]
}
`

/** The amended-numerals vector profile, byte-exact from kaleidl/kaleidl-testsuite v0.1.3. */
export const WORLD_NUMERALS_PROFILE_YAML = `---
# The world numerals profile — the amended-numerals coverage style, one
# labeller per amended built-in sequence family (circled, Thai, Armenian,
# Ethiopic, the Chinese ledger, Extended Arabic-Indic among them) plus a
# compound-value labeller per composition family. Vendored from
# kaleidl/kaleidl-testsuite v0.1.3 (vectors/profiles/numerals_2_label_style.yaml).

# The amended-numerals coverage profile in YAML (mn112/1)
# Equivalent realization of numerals_2_label_style.lml (the SSOT).
# The sequences amendment's fourteen built-ins, one labeller per family,
# plus one compound-value labeller per composition family counting from
# 11 through the \`base_sequence\` knob. Templates render the bare "%n".
schema: mn112/1
instances:
- name: Numerals2LabelStyle
  type: LabelStyle
  properties:
    name: Amended Numerals Label Style
    definition: |-
      The sequences-amendment coverage style: one labeller per amended
          built-in sequence, plus one compound-value labeller per composition
          family counting from 11 through the \`base_sequence\` knob.
    labellers:
    - id:circled_labeller
    - id:parenthesized_labeller
    - id:cjk_circled_labeller
    - id:thai_labeller
    - id:devanagari_labeller
    - id:bengali_labeller
    - id:khmer_labeller
    - id:lao_labeller
    - id:myanmar_labeller
    - id:extended_arabic_labeller
    - id:armenian_labeller
    - id:georgian_labeller
    - id:ethiopic_labeller
    - id:chinese_ledger_labeller
    - id:cjk_circled_compound_labeller
    - id:armenian_compound_labeller
    - id:georgian_compound_labeller
    - id:ethiopic_compound_labeller
    - id:chinese_ledger_compound_labeller
    sequences:
    - ref: CircledNumericSequence
    - ref: ParenthesizedNumericSequence
    - ref: CJKCircledNumericSequence
    - ref: ThaiNumericSequence
    - ref: DevanagariNumericSequence
    - ref: BengaliNumericSequence
    - ref: KhmerNumericSequence
    - ref: LaoNumericSequence
    - ref: MyanmarNumericSequence
    - ref: ExtendedArabicNumericSequence
    - ref: ArmenianNumericSequence
    - ref: GeorgianNumericSequence
    - ref: EthiopicNumericSequence
    - ref: ChineseLedgerNumericSequence
    - ref: CJKCircledCompoundSequence
    - ref: ArmenianCompoundSequence
    - ref: GeorgianCompoundSequence
    - ref: EthiopicCompoundSequence
    - ref: ChineseLedgerCompoundSequence
    templates:
    - ref: NumeralsValueTemplate
    contexts:
    - ref: DocumentContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for the amended numerals
- name: NumeralsValueTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    direction: ltr
    definition: Template rendering the bare sequence value
- name: CircledLabeller
  type: Labeller
  properties:
    id: circled_labeller
    sequence:
      ref: CircledNumericSequence
    context:
      ref: DocumentContext
    type: circled_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for circled items in circled decimal numbers
- name: ParenthesizedLabeller
  type: Labeller
  properties:
    id: parenthesized_labeller
    sequence:
      ref: ParenthesizedNumericSequence
    context:
      ref: DocumentContext
    type: parenthesized_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for parenthesized items in parenthesized decimal numbers
- name: CJKCircledLabeller
  type: Labeller
  properties:
    id: cjk_circled_labeller
    sequence:
      ref: CJKCircledNumericSequence
    context:
      ref: DocumentContext
    type: cjk_circled_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for circled CJK items in circled CJK numerals
- name: ThaiLabeller
  type: Labeller
  properties:
    id: thai_labeller
    sequence:
      ref: ThaiNumericSequence
    context:
      ref: DocumentContext
    type: thai_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for items in Thai digits
- name: DevanagariLabeller
  type: Labeller
  properties:
    id: devanagari_labeller
    sequence:
      ref: DevanagariNumericSequence
    context:
      ref: DocumentContext
    type: devanagari_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for items in Devanagari digits
- name: BengaliLabeller
  type: Labeller
  properties:
    id: bengali_labeller
    sequence:
      ref: BengaliNumericSequence
    context:
      ref: DocumentContext
    type: bengali_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for items in Bengali digits
- name: KhmerLabeller
  type: Labeller
  properties:
    id: khmer_labeller
    sequence:
      ref: KhmerNumericSequence
    context:
      ref: DocumentContext
    type: khmer_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for items in Khmer digits
- name: LaoLabeller
  type: Labeller
  properties:
    id: lao_labeller
    sequence:
      ref: LaoNumericSequence
    context:
      ref: DocumentContext
    type: lao_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for items in Lao digits
- name: MyanmarLabeller
  type: Labeller
  properties:
    id: myanmar_labeller
    sequence:
      ref: MyanmarNumericSequence
    context:
      ref: DocumentContext
    type: myanmar_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for items in Myanmar digits
- name: ExtendedArabicLabeller
  type: Labeller
  properties:
    id: extended_arabic_labeller
    sequence:
      ref: ExtendedArabicNumericSequence
    context:
      ref: DocumentContext
    type: extended_arabic_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for items in extended Arabic-Indic digits
- name: ArmenianLabeller
  type: Labeller
  properties:
    id: armenian_labeller
    sequence:
      ref: ArmenianNumericSequence
    context:
      ref: DocumentContext
    type: armenian_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for items in Armenian letter numerals
- name: GeorgianLabeller
  type: Labeller
  properties:
    id: georgian_labeller
    sequence:
      ref: GeorgianNumericSequence
    context:
      ref: DocumentContext
    type: georgian_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for items in Georgian letter numerals
- name: EthiopicLabeller
  type: Labeller
  properties:
    id: ethiopic_labeller
    sequence:
      ref: EthiopicNumericSequence
    context:
      ref: DocumentContext
    type: ethiopic_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for items in Ethiopic numerals
- name: ChineseLedgerLabeller
  type: Labeller
  properties:
    id: chinese_ledger_labeller
    sequence:
      ref: ChineseLedgerNumericSequence
    context:
      ref: DocumentContext
    type: chinese_ledger_item
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for items in the Chinese ledger numerals
- name: CJKCircledCompoundSequence
  type: NumericSequence
  properties:
    char_direction: ltr
    initial_value: 11
    increment: 1
    base_sequence:
      ref: CJKCircledNumericSequence
    definition: Counts from 11 through the circled CJK sequence
- name: CJKCircledCompoundLabeller
  type: Labeller
  properties:
    id: cjk_circled_compound_labeller
    sequence:
      ref: CJKCircledCompoundSequence
    context:
      ref: DocumentContext
    type: cjk_circled_compound
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for the circled CJK compound numerals (十一, ...)
- name: ArmenianCompoundSequence
  type: NumericSequence
  properties:
    char_direction: ltr
    initial_value: 11
    increment: 1
    base_sequence:
      ref: ArmenianNumericSequence
    definition: Counts from 11 through the Armenian letter numerals
- name: ArmenianCompoundLabeller
  type: Labeller
  properties:
    id: armenian_compound_labeller
    sequence:
      ref: ArmenianCompoundSequence
    context:
      ref: DocumentContext
    type: armenian_compound
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for the composed Armenian letter numerals (ԺԱ, ...)
- name: GeorgianCompoundSequence
  type: NumericSequence
  properties:
    char_direction: ltr
    initial_value: 11
    increment: 1
    base_sequence:
      ref: GeorgianNumericSequence
    definition: Counts from 11 through the Georgian letter numerals
- name: GeorgianCompoundLabeller
  type: Labeller
  properties:
    id: georgian_compound_labeller
    sequence:
      ref: GeorgianCompoundSequence
    context:
      ref: DocumentContext
    type: georgian_compound
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for the composed Georgian letter numerals (ია, ...)
- name: EthiopicCompoundSequence
  type: NumericSequence
  properties:
    char_direction: ltr
    initial_value: 11
    increment: 1
    base_sequence:
      ref: EthiopicNumericSequence
    definition: Counts from 11 through the Ethiopic numerals
- name: EthiopicCompoundLabeller
  type: Labeller
  properties:
    id: ethiopic_compound_labeller
    sequence:
      ref: EthiopicCompoundSequence
    context:
      ref: DocumentContext
    type: ethiopic_compound
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for the composed Ethiopic numerals (፲፩, ...)
- name: ChineseLedgerCompoundSequence
  type: NumericSequence
  properties:
    char_direction: ltr
    initial_value: 11
    increment: 1
    base_sequence:
      ref: ChineseLedgerNumericSequence
    definition: Counts from 11 through the Chinese ledger numerals
- name: ChineseLedgerCompoundLabeller
  type: Labeller
  properties:
    id: chinese_ledger_compound_labeller
    sequence:
      ref: ChineseLedgerCompoundSequence
    context:
      ref: DocumentContext
    type: chinese_ledger_compound
    template:
    - ref: NumeralsValueTemplate
    definition: Labeller for the compound Chinese ledger numerals (拾壹, ...)
`

/** The numerals-2-tree vector document root (vectors/documents/numerals-2-tree.json; the vector's name/description wrapper is omitted, as with the ISO tree). */
export const WORLD_NUMERALS_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    { "type": "circled_item", "id": "cir1" },
    { "type": "circled_item", "id": "cir2" },
    { "type": "circled_item", "id": "cir3" },
    { "type": "parenthesized_item", "id": "par1" },
    { "type": "parenthesized_item", "id": "par2" },
    { "type": "parenthesized_item", "id": "par3" },
    { "type": "cjk_circled_item", "id": "cjc1" },
    { "type": "cjk_circled_item", "id": "cjc2" },
    { "type": "cjk_circled_item", "id": "cjc3" },
    { "type": "thai_item", "id": "tha1" },
    { "type": "thai_item", "id": "tha2" },
    { "type": "thai_item", "id": "tha3" },
    { "type": "devanagari_item", "id": "dev1" },
    { "type": "devanagari_item", "id": "dev2" },
    { "type": "devanagari_item", "id": "dev3" },
    { "type": "bengali_item", "id": "ben1" },
    { "type": "bengali_item", "id": "ben2" },
    { "type": "bengali_item", "id": "ben3" },
    { "type": "khmer_item", "id": "khm1" },
    { "type": "khmer_item", "id": "khm2" },
    { "type": "khmer_item", "id": "khm3" },
    { "type": "lao_item", "id": "lao1" },
    { "type": "lao_item", "id": "lao2" },
    { "type": "lao_item", "id": "lao3" },
    { "type": "myanmar_item", "id": "mym1" },
    { "type": "myanmar_item", "id": "mym2" },
    { "type": "myanmar_item", "id": "mym3" },
    { "type": "extended_arabic_item", "id": "eax1" },
    { "type": "extended_arabic_item", "id": "eax2" },
    { "type": "extended_arabic_item", "id": "eax3" },
    { "type": "armenian_item", "id": "arm1" },
    { "type": "armenian_item", "id": "arm2" },
    { "type": "armenian_item", "id": "arm3" },
    { "type": "georgian_item", "id": "geo1" },
    { "type": "georgian_item", "id": "geo2" },
    { "type": "georgian_item", "id": "geo3" },
    { "type": "ethiopic_item", "id": "eth1" },
    { "type": "ethiopic_item", "id": "eth2" },
    { "type": "ethiopic_item", "id": "eth3" },
    { "type": "chinese_ledger_item", "id": "led1" },
    { "type": "chinese_ledger_item", "id": "led2" },
    { "type": "chinese_ledger_item", "id": "led3" },
    { "type": "cjk_circled_compound", "id": "cjc_compound" },
    { "type": "armenian_compound", "id": "arm_compound" },
    { "type": "georgian_compound", "id": "geo_compound" },
    { "type": "ethiopic_compound", "id": "eth_compound" },
    { "type": "chinese_ledger_compound", "id": "led_compound" }
  ]
}
`


// The CLDR plural-category vector (kaleidl/kaleidl-testsuite v0.1.6):
// a Russian label catalog whose clause noun resolves through a Fluent
// selector — the one/few/many split over 22 clause positions.
export const CLDR_PLURALS_PROFILE_YAML = `# CLDR cardinal plural categories in a label catalog, in YAML (mn112/1).
# Equivalent realization of cldr_plurals_label_style.lml (the SSOT): the
# catalog's reserved \`_locale\` entry selects Russian, and the clause
# noun resolves through a Fluent selector — exact matches first, then
# the CLDR cardinal category of $n, then the default arm.
schema: mn112/1
instances:
- name: CldrPluralsLabelStyle
  type: LabelStyle
  properties:
    name: CLDR Plurals Label Style
    definition: "The CLDR cardinal plural coverage style: a Russian label catalog whose clause noun resolves one, few and many through a Fluent selector."
    labellers:
    - id:plural_clause_labeller
    sequences:
    - ref: DecimalNumericSequence
    templates:
    - ref: PluralNounTemplate
    contexts:
    - ref: DocumentContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for the plural noun
- name: DecimalNumericSequence
  type: NumericSequence
  properties:
    format: decimal
    definition: The clause counter
- name: PluralNounTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause_noun}"
    direction: ltr
    definition: Template rendering the plural-resolved clause noun
- name: PluralClauseLabeller
  type: Labeller
  properties:
    id: plural_clause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: clause
    template:
    - ref: PluralNounTemplate
    definition: Labeller whose noun resolves through the CLDR plural selector
`

export const CLDR_PLURALS_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "clause",
      "id": "c01"
    },
    {
      "type": "clause",
      "id": "c02"
    },
    {
      "type": "clause",
      "id": "c03"
    },
    {
      "type": "clause",
      "id": "c04"
    },
    {
      "type": "clause",
      "id": "c05"
    },
    {
      "type": "clause",
      "id": "c06"
    },
    {
      "type": "clause",
      "id": "c07"
    },
    {
      "type": "clause",
      "id": "c08"
    },
    {
      "type": "clause",
      "id": "c09"
    },
    {
      "type": "clause",
      "id": "c10"
    },
    {
      "type": "clause",
      "id": "c11"
    },
    {
      "type": "clause",
      "id": "c12"
    },
    {
      "type": "clause",
      "id": "c13"
    },
    {
      "type": "clause",
      "id": "c14"
    },
    {
      "type": "clause",
      "id": "c15"
    },
    {
      "type": "clause",
      "id": "c16"
    },
    {
      "type": "clause",
      "id": "c17"
    },
    {
      "type": "clause",
      "id": "c18"
    },
    {
      "type": "clause",
      "id": "c19"
    },
    {
      "type": "clause",
      "id": "c20"
    },
    {
      "type": "clause",
      "id": "c21"
    },
    {
      "type": "clause",
      "id": "c22"
    }
  ]
}`

export const CLDR_PLURALS_CATALOG_JSON = `{
  "_locale": "ru",
  "clause_noun": "{ $n -> [one] { $n } пункт [few] { $n } пункта *[many] { $n } пунктов }"
}`

// The mixed-join vector (kaleidl/kaleidl-testsuite v0.1.7): the MN 112
// "Hierarchical paths" style — the part labeller declares
// hierarchical_separator " " and the clause template renders %h.
export const MIXED_JOIN_PROFILE_YAML = `# Mixed ancestor join (MN 112 "Hierarchical paths"), in YAML (mn112/1).
# Equivalent realization of mixed_join_label_style.lml (the SSOT).
schema: mn112/1
instances:
- name: MixedJoinLabelStyle
  type: LabelStyle
  properties:
    name: Mixed Join Label Style
    definition: "A lettered-part scheme whose hierarchical path joins the part to its clause chain with a space and the chain's levels with dots."
    labellers:
    - id:part_labeller
    - id:clause_labeller
    sequences:
    - ref: AlphaUpperNumericSequence
    - ref: DecimalNumericSequence
    templates:
    - ref: PartTemplate
    - ref: ClauseTemplate
    contexts:
    - ref: DocumentContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for the lettered parts
- name: PartTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    direction: ltr
    definition: The lettered part label
- name: ClauseTemplate
  type: LabelTemplate
  properties:
    pattern: "%h"
    direction: ltr
    definition: The clause label is the hierarchical path
- name: PartLabeller
  type: Labeller
  properties:
    id: part_labeller
    sequence:
      ref: AlphaUpperNumericSequence
    context:
      ref: DocumentContext
    type: part
    template:
    - ref: PartTemplate
    hierarchical_separator: " "
    definition: Labeller for the lettered parts; the clause chain follows a space
- name: ClauseLabeller
  type: Labeller
  properties:
    id: clause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    parent:
      ref: PartLabeller
    type: clause
    template:
    - ref: ClauseTemplate
    definition: Labeller for clauses within parts and within clauses
`

export const MIXED_JOIN_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "part",
      "id": "part_a",
      "children": [
        {
          "type": "clause",
          "id": "a1",
          "children": [
            {
              "type": "clause",
              "id": "a1a"
            },
            {
              "type": "clause",
              "id": "a1b"
            }
          ]
        },
        {
          "type": "clause",
          "id": "a2"
        }
      ]
    },
    {
      "type": "part",
      "id": "part_b",
      "children": [
        {
          "type": "clause",
          "id": "b1"
        },
        {
          "type": "clause",
          "id": "b2"
        }
      ]
    }
  ]
}
`

/* ------------------------------------------------------------------ */
/* Re-vendored realizations and vector presets (kaleidl-ts vectors at   */
/* the testsuite v0.1.9 tag) — verbatim, never hand-edited.             */
/* ------------------------------------------------------------------ */

export const GB_PROFILE_LML = `// The GB/T 1.1—2020 document style as an MN 112 labeling profile
// instance: the gb-2020 DocumentStyle profile (metanorma/standoc-models,
// document-style/gb-2020.yml @ eb307b2) realized in the LML instance
// syntax. The YAML realization beside it (gb_2020_label_style.yaml)
// derives the same instance data.
//
// Rules not carried here (recorded on kaleidl#34):
// - clause max_depth: 5 is a host-side tree constraint, not label
//   emission; the models carry no depth attribute;
// - annex_obligation (（规范性）/（资料性）) needs a content-based
//   choice between two static words, which the element-count template
//   conditions cannot express;
// - the lists section (markers, separators, indents) and the part
//   designation are list/page layout data, outside label assignment;
// - example/note scope is body, so no annex note/example labellers.

// Main label style instance for GB
instance GB2020LabelStyle < LabelStyle {
  name = "GB/T 1.1—2020 Label Style"
  definition "The GB document style realized from the gb-2020 DocumentStyle profile (GB/T 1.1—2020, 标准化文件的结构和起草)."
  labellers = [
    "id:clause_labeller",
    "id:subclause_labeller",
    "id:annex_labeller",
    "id:annex_clause_labeller",
    "id:annex_subclause_labeller",
    "id:figure_labeller",
    "id:annex_figure_labeller",
    "id:subfigure_labeller",
    "id:table_labeller",
    "id:annex_table_labeller",
    "id:formula_labeller",
    "id:annex_formula_labeller",
    "id:example_labeller",
    "id:note_labeller",
    "id:term_entry_labeller",
    "id:footnote_labeller",
    "id:figure_footnote_labeller",
    "id:table_footnote_labeller"
  ]
  sequences = [DecimalNumericSequence, AlphaUpperNumericSequence, AlphaLowerNumericSequence]
  templates = [
    ClauseLabelTemplate,
    ClauseGlobalLabelTemplate,
    SubclauseLabelTemplate,
    SubclauseGlobalLabelTemplate,
    AnnexLabelTemplate,
    AnnexGlobalLabelTemplate,
    AnnexClauseLabelTemplate,
    AnnexClauseGlobalLabelTemplate,
    AnnexSubclauseLabelTemplate,
    AnnexSubclauseGlobalLabelTemplate,
    FigureLabelTemplate,
    FigureGlobalLabelTemplate,
    AnnexFigureLabelTemplate,
    AnnexFigureGlobalLabelTemplate,
    SubfigureLabelTemplate,
    TableLabelTemplate,
    TableGlobalLabelTemplate,
    AnnexTableLabelTemplate,
    AnnexTableGlobalLabelTemplate,
    FormulaLabelTemplate,
    FormulaGlobalLabelTemplate,
    AnnexFormulaLabelTemplate,
    AnnexFormulaGlobalLabelTemplate,
    ExampleLabelTemplate,
    NoteLabelTemplate,
    TermEntryLabelTemplate,
    TermEntryGlobalLabelTemplate,
    FootnoteLabelTemplate,
    FigureFootnoteLabelTemplate,
    TableFootnoteLabelTemplate
  ]
  contexts = [
    DocumentContext,
    ClauseContext,
    AnnexContext,
    AnnexClauseContext,
    FigureContext,
    TableContext
  ]
}

// Contexts
instance DocumentContext < LabelContext {
  name = "document"
  definition "Top-level document context for GB documents"
}

instance ClauseContext < LabelContext {
  name = "clause"
  parent = DocumentContext
  definition "Context for clauses within a GB document; notes and examples bound here restart per enclosing clause (9.10.2, 9.11.2)"
}

instance AnnexContext < LabelContext {
  name = "annex"
  parent = DocumentContext
  definition "Context for 附录 within a GB document"
}

instance AnnexClauseContext < LabelContext {
  name = "annex_clause"
  parent = AnnexContext
  definition "Context for clauses within annexes"
}

// Scopes the notes and footnotes carried by a figure (9.12.2)
instance FigureContext < LabelContext {
  name = "figure"
  parent = DocumentContext
  definition "Context for figures and the footnotes they carry"
}

// Scopes the notes and footnotes carried by a table (9.12.2)
instance TableContext < LabelContext {
  name = "table"
  parent = DocumentContext
  definition "Context for tables and the footnotes they carry"
}

// Clause labeling: arabic, restarting per clause, at most five levels
instance ClauseLabelTemplate < LabelTemplate {
  pattern = "%n"
  definition "Local clause designation (章 heading number)"
}

instance ClauseGlobalLabelTemplate < LabelTemplate {
  pattern = "第%n章"
  definition "Cross-reference form of a chapter (gb-2020 xrefs: chapter 第%1章)"
}

instance ClauseLabeller < Labeller {
  id = "clause_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "clause"
  template = ClauseLabelTemplate
  global_template = ClauseGlobalLabelTemplate
  definition "Labeller for clauses in the document body"
}

instance SubclauseLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Local subclause designation (5.1, 5.1.1)"
}

instance SubclauseGlobalLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Cross-reference form of a clause (gb-2020 xrefs: clause %1)"
}

instance SubclauseLabeller < Labeller {
  id = "subclause_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  parent = ClauseLabeller
  type = "subclause"
  template = SubclauseLabelTemplate
  global_template = SubclauseGlobalLabelTemplate
  definition "Labeller for subclauses within clauses"
}

// Annex labeling: upperalpha, restarting per document
instance AnnexLabelTemplate < LabelTemplate {
  pattern = "附录%n"
  definition "Local annex designation (附录A, 9.6.2)"
}

instance AnnexGlobalLabelTemplate < LabelTemplate {
  pattern = "附录%n"
  definition "Cross-reference form of an annex (gb-2020 xrefs: annex 附录%1)"
}

instance AnnexLabeller < Labeller {
  id = "annex_labeller"
  sequence = AlphaUpperNumericSequence
  context = DocumentContext
  type = "annex"
  template = AnnexLabelTemplate
  global_template = AnnexGlobalLabelTemplate
  definition "Labeller for annexes (附录A, 附录B)"
}

instance AnnexClauseLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Local annex clause designation (A.1, A.1.1, 9.6.3.1)"
}

instance AnnexClauseGlobalLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Cross-reference form of an annex clause"
}

instance AnnexClauseLabeller < Labeller {
  id = "annex_clause_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "clause"
  template = AnnexClauseLabelTemplate
  global_template = AnnexClauseGlobalLabelTemplate
  definition "Labeller for clauses within annexes"
}

instance AnnexSubclauseLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Local annex subclause designation (A.1.1)"
}

instance AnnexSubclauseGlobalLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Cross-reference form of an annex subclause"
}

instance AnnexSubclauseLabeller < Labeller {
  id = "annex_subclause_labeller"
  sequence = DecimalNumericSequence
  context = AnnexClauseContext
  parent = AnnexClauseLabeller
  type = "subclause"
  template = AnnexSubclauseLabelTemplate
  global_template = AnnexSubclauseGlobalLabelTemplate
  definition "Labeller for subclauses within annex clauses"
}

// Figure labeling: arabic continuous over the body (9.7.2.1),
// re-prefixed with the annex letter per annex (图A.1)
instance FigureLabelTemplate < LabelTemplate {
  pattern = "图%n"
  definition "Local figure designation in the body (图1, continuous to the annexes)"
}

instance FigureGlobalLabelTemplate < LabelTemplate {
  pattern = "图%n"
  definition "Cross-reference form of a body figure (gb-2020 xrefs: figure 图%1)"
}

instance FigureLabeller < Labeller {
  id = "figure_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "figure"
  template = FigureLabelTemplate
  global_template = FigureGlobalLabelTemplate
  definition "Labeller for figures in the document body (continuous across clauses)"
}

instance AnnexFigureLabelTemplate < LabelTemplate {
  pattern = "图%pn.%n"
  definition "Local figure designation in annexes (图A.1, restarting per annex)"
}

instance AnnexFigureGlobalLabelTemplate < LabelTemplate {
  pattern = "图%pn.%n"
  definition "Cross-reference form of an annex figure"
}

instance AnnexFigureLabeller < Labeller {
  id = "annex_figure_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "figure"
  template = AnnexFigureLabelTemplate
  global_template = AnnexFigureGlobalLabelTemplate
  definition "Labeller for figures in annexes"
}

// Subfigure labeling: loweralpha, one level, restarting per figure (9.7.6.2)
instance SubfigureLabelTemplate < LabelTemplate {
  pattern = "%n)"
  definition "Local subfigure designation (a), b))"
}

instance SubfigureLabeller < Labeller {
  id = "subfigure_labeller"
  sequence = AlphaLowerNumericSequence
  context = DocumentContext
  parent = FigureLabeller
  type = "subfigure"
  template = SubfigureLabelTemplate
  definition "Labeller for subfigures, restarting per figure; gb-2020 declares no subfigure xref form"
}

// Table labeling: arabic continuous over the body (9.8.2.1), no
// subtables (9.8.1.3), re-prefixed with the annex letter per annex
instance TableLabelTemplate < LabelTemplate {
  pattern = "表%n"
  definition "Local table designation in the body (表1, continuous to the annexes)"
}

instance TableGlobalLabelTemplate < LabelTemplate {
  pattern = "表%n"
  definition "Cross-reference form of a body table (gb-2020 xrefs: table 表%1)"
}

instance TableLabeller < Labeller {
  id = "table_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "table"
  template = TableLabelTemplate
  global_template = TableGlobalLabelTemplate
  definition "Labeller for tables in the document body (continuous across clauses)"
}

instance AnnexTableLabelTemplate < LabelTemplate {
  pattern = "表%pn.%n"
  definition "Local table designation in annexes (表A.1, restarting per annex)"
}

instance AnnexTableGlobalLabelTemplate < LabelTemplate {
  pattern = "表%pn.%n"
  definition "Cross-reference form of an annex table"
}

instance AnnexTableLabeller < Labeller {
  id = "annex_table_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "table"
  template = AnnexTableLabelTemplate
  global_template = AnnexTableGlobalLabelTemplate
  definition "Labeller for tables in annexes"
}

// Formula labeling: (%1) in the body, (%1.%2) per annex (9.9.2)
instance FormulaLabelTemplate < LabelTemplate {
  pattern = "(%n)"
  definition "Local formula designation in the body ((1), continuous)"
}

instance FormulaGlobalLabelTemplate < LabelTemplate {
  pattern = "公式(%n)"
  definition "Cross-reference form of a body formula (gb-2020 xrefs: formula 公式(%1))"
}

instance FormulaLabeller < Labeller {
  id = "formula_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "formula"
  template = FormulaLabelTemplate
  global_template = FormulaGlobalLabelTemplate
  definition "Labeller for formulas in the document body (continuous)"
}

instance AnnexFormulaLabelTemplate < LabelTemplate {
  pattern = "(%pn.%n)"
  definition "Local formula designation in annexes ((A.1), restarting per annex)"
}

instance AnnexFormulaGlobalLabelTemplate < LabelTemplate {
  pattern = "公式(%pn.%n)"
  definition "Cross-reference form of an annex formula"
}

instance AnnexFormulaLabeller < Labeller {
  id = "annex_formula_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "formula"
  template = AnnexFormulaLabelTemplate
  global_template = AnnexFormulaGlobalLabelTemplate
  definition "Labeller for formulas in annexes"
}

// Example labeling: 示例 restarting per enclosing clause (9.10.2)
instance ExampleLabelTemplate < LabelTemplate {
  pattern = "示例%n："
  definition "Local example designation (示例1：); gb-2020 declares no example xref form"
}

instance ExampleLabeller < Labeller {
  id = "example_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  type = "example"
  template = ExampleLabelTemplate
  definition "Labeller for examples, continuing across subclauses within one clause and restarting in the next"
}

// Note labeling: 注 restarting per enclosing clause (9.11.2)
instance NoteLabelTemplate < LabelTemplate {
  pattern = "注%n："
  definition "Local note designation (注1：); gb-2020 declares no note xref form"
}

instance NoteLabeller < Labeller {
  id = "note_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  type = "note"
  template = NoteLabelTemplate
  definition "Labeller for notes, continuing across subclauses within one clause and restarting in the next"
}

// Terminological entry labeling: the entry number follows its position
// in the clause hierarchy (3.1, 3.1.1), restarting per clause (8.7.3.1)
instance TermEntryLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Local term entry designation (3.1.1)"
}

instance TermEntryGlobalLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Cross-reference form of a term entry (gb-2020 xrefs: clause %1)"
}

instance TermEntryLabeller < Labeller {
  id = "term_entry_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  parent = SubclauseLabeller
  type = "term_entry"
  template = TermEntryLabelTemplate
  global_template = TermEntryGlobalLabelTemplate
  definition "Labeller for terminological entries (条目编号不是条编号)"
}

// Footnote labeling: arabic continuous from the foreword (9.12.1)
instance FootnoteLabelTemplate < LabelTemplate {
  pattern = "%n)"
  definition "Footnote designation (1), 2), continuous document-wide)"
}

instance FootnoteLabeller < Labeller {
  id = "footnote_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "footnote"
  template = FootnoteLabelTemplate
  definition "Labeller for footnotes (sequential throughout the document)"
}

// Figure footnotes: loweralpha, restarting per figure (9.12.2)
instance FigureFootnoteLabelTemplate < LabelTemplate {
  pattern = "%n)"
  definition "Figure footnote designation (a), b))"
}

instance FigureFootnoteLabeller < Labeller {
  id = "figure_footnote_labeller"
  sequence = AlphaLowerNumericSequence
  context = FigureContext
  type = "figure_footnote"
  template = FigureFootnoteLabelTemplate
  definition "Labeller for figure footnotes, restarting per figure"
}

// Table footnotes: loweralpha, restarting per table (9.12.2)
instance TableFootnoteLabelTemplate < LabelTemplate {
  pattern = "%n)"
  definition "Table footnote designation (a), b))"
}

instance TableFootnoteLabeller < Labeller {
  id = "table_footnote_labeller"
  sequence = AlphaLowerNumericSequence
  context = TableContext
  type = "table_footnote"
  template = TableFootnoteLabelTemplate
  definition "Labeller for table footnotes, restarting per table"
}
`

export const JIS_PROFILE_LML = `// The JIS Z 8301:2019 document style as an MN 112 labeling profile
// instance: the jis-2019 DocumentStyle profile (metanorma/standoc-models,
// document-style/jis-2019.yml @ eb307b2) realized in the LML instance
// syntax. The YAML realization beside it (jis_2019_label_style.yaml)
// derives the same instance data.
//
// Realization choices recorded on kaleidl#34 (the source profile
// declares no rule for these):
// - the note and example labellers bind to the clause context, the
//   restart scope issue #34 prescribes for 注記 (restart per clause);
// - clause depth is treated as five per issue #34, though jis-2019
//   declares no max_depth — depth is a host-side constraint, not label
//   emission;
// - annex figures carry the declared 図 word with the annex %1.%2
//   pattern (図A.1); the issue's 附図 wording awaits the JDT 2026
//   extraction (jis-2019 provenance: authored_default).

// Main label style instance for JIS
instance JIS2019LabelStyle < LabelStyle {
  name = "JIS Z 8301:2019 Label Style"
  definition "The JIS document style realized from the jis-2019 DocumentStyle profile (JIS Z 8301:2019, 規格の構造及び作成方法)."
  labellers = [
    "id:clause_labeller",
    "id:subclause_labeller",
    "id:annex_labeller",
    "id:annex_clause_labeller",
    "id:annex_subclause_labeller",
    "id:figure_labeller",
    "id:annex_figure_labeller",
    "id:table_labeller",
    "id:annex_table_labeller",
    "id:formula_labeller",
    "id:annex_formula_labeller",
    "id:note_labeller",
    "id:example_labeller",
    "id:footnote_labeller"
  ]
  sequences = [DecimalNumericSequence, AlphaUpperNumericSequence]
  templates = [
    ClauseLabelTemplate,
    ClauseGlobalLabelTemplate,
    SubclauseLabelTemplate,
    SubclauseGlobalLabelTemplate,
    AnnexLabelTemplate,
    AnnexGlobalLabelTemplate,
    AnnexClauseLabelTemplate,
    AnnexClauseGlobalLabelTemplate,
    AnnexSubclauseLabelTemplate,
    AnnexSubclauseGlobalLabelTemplate,
    FigureLabelTemplate,
    FigureGlobalLabelTemplate,
    AnnexFigureLabelTemplate,
    AnnexFigureGlobalLabelTemplate,
    TableLabelTemplate,
    TableGlobalLabelTemplate,
    AnnexTableLabelTemplate,
    AnnexTableGlobalLabelTemplate,
    FormulaLabelTemplate,
    AnnexFormulaLabelTemplate,
    NoteLabelTemplate,
    ExampleLabelTemplate,
    FootnoteLabelTemplate
  ]
  contexts = [DocumentContext, ClauseContext, AnnexContext, AnnexClauseContext]
}

// Contexts
instance DocumentContext < LabelContext {
  name = "document"
  definition "Top-level document context for JIS documents"
}

instance ClauseContext < LabelContext {
  name = "clause"
  parent = DocumentContext
  definition "Context for clauses within a JIS document; notes and examples bound here restart per clause"
}

instance AnnexContext < LabelContext {
  name = "annex"
  parent = DocumentContext
  definition "Context for 附属書 within a JIS document"
}

instance AnnexClauseContext < LabelContext {
  name = "annex_clause"
  parent = AnnexContext
  definition "Context for clauses within annexes"
}

// Clause labeling: arabic, restarting per clause
instance ClauseLabelTemplate < LabelTemplate {
  pattern = "%n"
  definition "Local clause designation"
}

instance ClauseGlobalLabelTemplate < LabelTemplate {
  pattern = "%n"
  definition "Cross-reference form of a clause (jis-2019 xrefs: clause %1)"
}

instance ClauseLabeller < Labeller {
  id = "clause_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "clause"
  template = ClauseLabelTemplate
  global_template = ClauseGlobalLabelTemplate
  definition "Labeller for clauses in the document body"
}

instance SubclauseLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Local subclause designation (6.1, 6.1.1)"
}

instance SubclauseGlobalLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Cross-reference form of a subclause"
}

instance SubclauseLabeller < Labeller {
  id = "subclause_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  parent = ClauseLabeller
  type = "subclause"
  template = SubclauseLabelTemplate
  global_template = SubclauseGlobalLabelTemplate
  definition "Labeller for subclauses within clauses"
}

// Annex labeling: upperalpha, restarting per document
instance AnnexLabelTemplate < LabelTemplate {
  pattern = "附属書%n"
  definition "Local annex designation (附属書A)"
}

instance AnnexGlobalLabelTemplate < LabelTemplate {
  pattern = "附属書%n"
  definition "Cross-reference form of an annex (jis-2019 xrefs: annex 附属書%1)"
}

instance AnnexLabeller < Labeller {
  id = "annex_labeller"
  sequence = AlphaUpperNumericSequence
  context = DocumentContext
  type = "annex"
  template = AnnexLabelTemplate
  global_template = AnnexGlobalLabelTemplate
  definition "Labeller for annexes (附属書A, 附属書B)"
}

instance AnnexClauseLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Local annex clause designation (附属書A.1)"
}

instance AnnexClauseGlobalLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Cross-reference form of an annex clause"
}

instance AnnexClauseLabeller < Labeller {
  id = "annex_clause_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "clause"
  template = AnnexClauseLabelTemplate
  global_template = AnnexClauseGlobalLabelTemplate
  definition "Labeller for clauses within annexes"
}

instance AnnexSubclauseLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Local annex subclause designation (附属書A.1.1)"
}

instance AnnexSubclauseGlobalLabelTemplate < LabelTemplate {
  pattern = "%pn.%n"
  definition "Cross-reference form of an annex subclause"
}

instance AnnexSubclauseLabeller < Labeller {
  id = "annex_subclause_labeller"
  sequence = DecimalNumericSequence
  context = AnnexClauseContext
  parent = AnnexClauseLabeller
  type = "subclause"
  template = AnnexSubclauseLabelTemplate
  global_template = AnnexSubclauseGlobalLabelTemplate
  definition "Labeller for subclauses within annex clauses"
}

// Figure labeling: arabic continuous over the body, renumbered per annex
instance FigureLabelTemplate < LabelTemplate {
  pattern = "図%n"
  definition "Local figure designation in the body (図1, continuous)"
}

instance FigureGlobalLabelTemplate < LabelTemplate {
  pattern = "図%n"
  definition "Cross-reference form of a body figure (jis-2019 xrefs: figure 図%1)"
}

instance FigureLabeller < Labeller {
  id = "figure_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "figure"
  template = FigureLabelTemplate
  global_template = FigureGlobalLabelTemplate
  definition "Labeller for figures in the document body (continuous across clauses)"
}

instance AnnexFigureLabelTemplate < LabelTemplate {
  pattern = "図%pn.%n"
  definition "Local figure designation in annexes (図A.1, restarting per annex)"
}

instance AnnexFigureGlobalLabelTemplate < LabelTemplate {
  pattern = "図%pn.%n"
  definition "Cross-reference form of an annex figure"
}

instance AnnexFigureLabeller < Labeller {
  id = "annex_figure_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "figure"
  template = AnnexFigureLabelTemplate
  global_template = AnnexFigureGlobalLabelTemplate
  definition "Labeller for figures in annexes"
}

// Table labeling: arabic continuous over the body, renumbered per annex
instance TableLabelTemplate < LabelTemplate {
  pattern = "表%n"
  definition "Local table designation in the body (表1, continuous)"
}

instance TableGlobalLabelTemplate < LabelTemplate {
  pattern = "表%n"
  definition "Cross-reference form of a body table (jis-2019 xrefs: table 表%1)"
}

instance TableLabeller < Labeller {
  id = "table_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "table"
  template = TableLabelTemplate
  global_template = TableGlobalLabelTemplate
  definition "Labeller for tables in the document body (continuous across clauses)"
}

instance AnnexTableLabelTemplate < LabelTemplate {
  pattern = "表%pn.%n"
  definition "Local table designation in annexes (表A.1, restarting per annex)"
}

instance AnnexTableGlobalLabelTemplate < LabelTemplate {
  pattern = "表%pn.%n"
  definition "Cross-reference form of an annex table"
}

instance AnnexTableLabeller < Labeller {
  id = "annex_table_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "table"
  template = AnnexTableLabelTemplate
  global_template = AnnexTableGlobalLabelTemplate
  definition "Labeller for tables in annexes"
}

// Formula labeling: (%1) in the body, (%1.%2) per annex
instance FormulaLabelTemplate < LabelTemplate {
  pattern = "(%n)"
  definition "Local formula designation in the body ((1), continuous)"
}

instance FormulaLabeller < Labeller {
  id = "formula_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "formula"
  template = FormulaLabelTemplate
  definition "Labeller for formulas in the document body; jis-2019 declares no formula xref form"
}

instance AnnexFormulaLabelTemplate < LabelTemplate {
  pattern = "(%pn.%n)"
  definition "Local formula designation in annexes ((A.1), restarting per annex)"
}

instance AnnexFormulaLabeller < Labeller {
  id = "annex_formula_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "formula"
  template = AnnexFormulaLabelTemplate
  definition "Labeller for formulas in annexes"
}

// Note labeling: 注記 restarting per clause. jis-2019 declares the
// 注記 word (provenance authored_default) but no note NumberingRule;
// the clause scope is the restart the issue prescribes (kaleidl#34).
instance NoteLabelTemplate < LabelTemplate {
  pattern = "注記%n"
  definition "Local note designation (注記1); jis-2019 declares no note xref form"
}

instance NoteLabeller < Labeller {
  id = "note_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  type = "note"
  template = NoteLabelTemplate
  definition "Labeller for notes, restarting per clause"
}

// Example labeling: 例. jis-2019 declares the 例 word but no numbering
// rule; bound like notes, to the clause context (kaleidl#34).
instance ExampleLabelTemplate < LabelTemplate {
  pattern = "例%n"
  definition "Local example designation (例1)"
}

instance ExampleLabeller < Labeller {
  id = "example_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  type = "example"
  template = ExampleLabelTemplate
  definition "Labeller for examples, restarting per clause"
}

// Footnote labeling: arabic continuous across the document.
// jis-2019 flags the marker style for verification against JDT 2026;
// the designation is the bare arabic number per the numbering rule.
instance FootnoteLabelTemplate < LabelTemplate {
  pattern = "%n"
  definition "Footnote designation (continuous document-wide)"
}

instance FootnoteLabeller < Labeller {
  id = "footnote_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "footnote"
  template = FootnoteLabelTemplate
  definition "Labeller for footnotes (sequential throughout the document)"
}
`

export const WORLD_NUMERALS_PROFILE_LML = `// The amended-numerals coverage profile in LutaML (the MN 112 profile
// instance for the sequences amendment's fourteen built-ins:
// metanorma/docs#16, the enclosed numeral sequences, and #17, the
// extended built-in numeral systems — positional, letter-numeral and
// ledger). One labeller per family
// fires three times under the document context, so positions 1, 2 and 3
// of every new sequence are asserted; each composition family — the
// circled CJK forms past their enclosed range, the three letter-numeral
// traditions and the Chinese ledger numerals — carries a second labeller
// counting from 11 through the \`base_sequence\` knob, so one composed
// value per family is asserted too. Templates are the bare "%n": this
// set is about the sequence output, so every template renders the pure
// value.

// Main label style instance for the amended numerals
instance Numerals2LabelStyle < LabelStyle {
  name = "Amended Numerals Label Style"
  definition {
    The sequences-amendment coverage style: one labeller per amended
    built-in sequence, plus one compound-value labeller per composition
    family counting from 11 through the \`base_sequence\` knob.
  }

  // References to all labellers defined in this style
  labellers = [
    "id:circled_labeller",
    "id:parenthesized_labeller",
    "id:cjk_circled_labeller",
    "id:thai_labeller",
    "id:devanagari_labeller",
    "id:bengali_labeller",
    "id:khmer_labeller",
    "id:lao_labeller",
    "id:myanmar_labeller",
    "id:extended_arabic_labeller",
    "id:armenian_labeller",
    "id:georgian_labeller",
    "id:ethiopic_labeller",
    "id:chinese_ledger_labeller",
    "id:cjk_circled_compound_labeller",
    "id:armenian_compound_labeller",
    "id:georgian_compound_labeller",
    "id:ethiopic_compound_labeller",
    "id:chinese_ledger_compound_labeller"
  ]

  // References to all sequences used in this style
  sequences = [
    CircledNumericSequence,
    ParenthesizedNumericSequence,
    CJKCircledNumericSequence,
    ThaiNumericSequence,
    DevanagariNumericSequence,
    BengaliNumericSequence,
    KhmerNumericSequence,
    LaoNumericSequence,
    MyanmarNumericSequence,
    ExtendedArabicNumericSequence,
    ArmenianNumericSequence,
    GeorgianNumericSequence,
    EthiopicNumericSequence,
    ChineseLedgerNumericSequence,
    CJKCircledCompoundSequence,
    ArmenianCompoundSequence,
    GeorgianCompoundSequence,
    EthiopicCompoundSequence,
    ChineseLedgerCompoundSequence
  ]

  // References to all templates used in this style
  templates = [
    NumeralsValueTemplate
  ]

  // References to all contexts used in this style
  contexts = [
    DocumentContext
  ]
}

// Define the document context
instance DocumentContext < LabelContext {
  name = "document"
  definition "Top-level document context for the amended numerals"
}

// The shared value template: every designation is the bare sequence
// value, so the vector set isolates the sequence output.
instance NumeralsValueTemplate < LabelTemplate {
  pattern = "%n"
  definition "Template rendering the bare sequence value"
}

instance CircledLabeller < Labeller {
  id = "circled_labeller"
  sequence = CircledNumericSequence
  context = DocumentContext
  type = "circled_item"
  template = NumeralsValueTemplate
  definition "Labeller for circled items in circled decimal numbers"
}

instance ParenthesizedLabeller < Labeller {
  id = "parenthesized_labeller"
  sequence = ParenthesizedNumericSequence
  context = DocumentContext
  type = "parenthesized_item"
  template = NumeralsValueTemplate
  definition "Labeller for parenthesized items in parenthesized decimal numbers"
}

instance CJKCircledLabeller < Labeller {
  id = "cjk_circled_labeller"
  sequence = CJKCircledNumericSequence
  context = DocumentContext
  type = "cjk_circled_item"
  template = NumeralsValueTemplate
  definition "Labeller for circled CJK items in circled CJK numerals"
}

instance ThaiLabeller < Labeller {
  id = "thai_labeller"
  sequence = ThaiNumericSequence
  context = DocumentContext
  type = "thai_item"
  template = NumeralsValueTemplate
  definition "Labeller for items in Thai digits"
}

instance DevanagariLabeller < Labeller {
  id = "devanagari_labeller"
  sequence = DevanagariNumericSequence
  context = DocumentContext
  type = "devanagari_item"
  template = NumeralsValueTemplate
  definition "Labeller for items in Devanagari digits"
}

instance BengaliLabeller < Labeller {
  id = "bengali_labeller"
  sequence = BengaliNumericSequence
  context = DocumentContext
  type = "bengali_item"
  template = NumeralsValueTemplate
  definition "Labeller for items in Bengali digits"
}

instance KhmerLabeller < Labeller {
  id = "khmer_labeller"
  sequence = KhmerNumericSequence
  context = DocumentContext
  type = "khmer_item"
  template = NumeralsValueTemplate
  definition "Labeller for items in Khmer digits"
}

instance LaoLabeller < Labeller {
  id = "lao_labeller"
  sequence = LaoNumericSequence
  context = DocumentContext
  type = "lao_item"
  template = NumeralsValueTemplate
  definition "Labeller for items in Lao digits"
}

instance MyanmarLabeller < Labeller {
  id = "myanmar_labeller"
  sequence = MyanmarNumericSequence
  context = DocumentContext
  type = "myanmar_item"
  template = NumeralsValueTemplate
  definition "Labeller for items in Myanmar digits"
}

instance ExtendedArabicLabeller < Labeller {
  id = "extended_arabic_labeller"
  sequence = ExtendedArabicNumericSequence
  context = DocumentContext
  type = "extended_arabic_item"
  template = NumeralsValueTemplate
  definition "Labeller for items in extended Arabic-Indic digits"
}

instance ArmenianLabeller < Labeller {
  id = "armenian_labeller"
  sequence = ArmenianNumericSequence
  context = DocumentContext
  type = "armenian_item"
  template = NumeralsValueTemplate
  definition "Labeller for items in Armenian letter numerals"
}

instance GeorgianLabeller < Labeller {
  id = "georgian_labeller"
  sequence = GeorgianNumericSequence
  context = DocumentContext
  type = "georgian_item"
  template = NumeralsValueTemplate
  definition "Labeller for items in Georgian letter numerals"
}

instance EthiopicLabeller < Labeller {
  id = "ethiopic_labeller"
  sequence = EthiopicNumericSequence
  context = DocumentContext
  type = "ethiopic_item"
  template = NumeralsValueTemplate
  definition "Labeller for items in Ethiopic numerals"
}

instance ChineseLedgerLabeller < Labeller {
  id = "chinese_ledger_labeller"
  sequence = ChineseLedgerNumericSequence
  context = DocumentContext
  type = "chinese_ledger_item"
  template = NumeralsValueTemplate
  definition "Labeller for items in the Chinese ledger numerals"
}

// The compound-value labellers: each \`base_sequence\` knob counts from
// 11, so the first element of its type renders the composed form for 11
// of the family's sequence.
instance CJKCircledCompoundSequence < NumericSequence {
  base_sequence = CJKCircledNumericSequence
  initial_value = 11
  definition "Counts from 11 through the circled CJK sequence"
}

instance CJKCircledCompoundLabeller < Labeller {
  id = "cjk_circled_compound_labeller"
  sequence = CJKCircledCompoundSequence
  context = DocumentContext
  type = "cjk_circled_compound"
  template = NumeralsValueTemplate
  definition "Labeller for the circled CJK compound numerals (十一, ...)"
}

instance ArmenianCompoundSequence < NumericSequence {
  base_sequence = ArmenianNumericSequence
  initial_value = 11
  definition "Counts from 11 through the Armenian letter numerals"
}

instance ArmenianCompoundLabeller < Labeller {
  id = "armenian_compound_labeller"
  sequence = ArmenianCompoundSequence
  context = DocumentContext
  type = "armenian_compound"
  template = NumeralsValueTemplate
  definition "Labeller for the composed Armenian letter numerals (ԺԱ, ...)"
}

instance GeorgianCompoundSequence < NumericSequence {
  base_sequence = GeorgianNumericSequence
  initial_value = 11
  definition "Counts from 11 through the Georgian letter numerals"
}

instance GeorgianCompoundLabeller < Labeller {
  id = "georgian_compound_labeller"
  sequence = GeorgianCompoundSequence
  context = DocumentContext
  type = "georgian_compound"
  template = NumeralsValueTemplate
  definition "Labeller for the composed Georgian letter numerals (ია, ...)"
}

instance EthiopicCompoundSequence < NumericSequence {
  base_sequence = EthiopicNumericSequence
  initial_value = 11
  definition "Counts from 11 through the Ethiopic numerals"
}

instance EthiopicCompoundLabeller < Labeller {
  id = "ethiopic_compound_labeller"
  sequence = EthiopicCompoundSequence
  context = DocumentContext
  type = "ethiopic_compound"
  template = NumeralsValueTemplate
  definition "Labeller for the composed Ethiopic numerals (፲፩, ...)"
}

instance ChineseLedgerCompoundSequence < NumericSequence {
  base_sequence = ChineseLedgerNumericSequence
  initial_value = 11
  definition "Counts from 11 through the Chinese ledger numerals"
}

instance ChineseLedgerCompoundLabeller < Labeller {
  id = "chinese_ledger_compound_labeller"
  sequence = ChineseLedgerCompoundSequence
  context = DocumentContext
  type = "chinese_ledger_compound"
  template = NumeralsValueTemplate
  definition "Labeller for the compound Chinese ledger numerals (拾壹, ...)"
}
`

export const CLDR_PLURALS_PROFILE_LML = `// CLDR cardinal plural categories in a label catalog, in LML (the
// SSOT; the YAML realization derives the same instance data). The
// catalog's reserved \`_locale\` entry selects Russian, and the clause
// noun resolves through a Fluent selector — exact matches first, then
// the CLDR cardinal category of $n, then the default arm.

LabelStyle "CldrPluralsLabelStyle" {
  name = "CLDR Plurals Label Style"
  definition "The CLDR cardinal plural coverage style: a Russian label catalog whose clause noun resolves one, few and many through a Fluent selector."
  labellers = [
    "id:plural_clause_labeller"
  ]
  sequences = [
    DecimalNumericSequence
  ]
  templates = [
    PluralNounTemplate
  ]
  contexts = [
    DocumentContext
  ]
}

LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context for the plural noun"
}

NumericSequence "DecimalNumericSequence" {
  format = "decimal"
  definition "The clause counter"
}

LabelTemplate "PluralNounTemplate" {
  pattern = "{clause_noun}"
  direction = "ltr"
  definition "Template rendering the plural-resolved clause noun"
}

Labeller "PluralClauseLabeller" {
  id = "plural_clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "clause"
  template = ref:(PluralNounTemplate)
  definition "Labeller whose noun resolves through the CLDR plural selector"
}
`

export const MIXED_JOIN_PROFILE_LML = `// Mixed ancestor join (MN 112 "Hierarchical paths"), in LML (the SSOT;
// the YAML realization derives the same instance data). A lettered
// part joins its decimal clause chain with a space, while the chain's
// own levels join with dots — "A", "A 1", "A 1.1", "A 2", "B 1". The
// part labeller declares \`hierarchical_separator = " "\`; the clause
// template renders the \`%h\` hierarchical path.

LabelStyle "MixedJoinLabelStyle" {
  name = "Mixed Join Label Style"
  definition "A lettered-part scheme whose hierarchical path joins the part to its clause chain with a space and the chain's levels with dots."
  labellers = [
    "id:part_labeller",
    "id:clause_labeller"
  ]
  sequences = [
    AlphaUpperNumericSequence,
    DecimalNumericSequence
  ]
  templates = [
    PartTemplate,
    ClauseTemplate
  ]
  contexts = [
    DocumentContext
  ]
}

LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context for the lettered parts"
}

LabelTemplate "PartTemplate" {
  pattern = "%n"
  direction = "ltr"
  definition "The lettered part label"
}

LabelTemplate "ClauseTemplate" {
  pattern = "%h"
  direction = "ltr"
  definition "The clause label is the hierarchical path"
}

Labeller "PartLabeller" {
  id = "part_labeller"
  sequence = ref:(AlphaUpperNumericSequence)
  context = ref:(DocumentContext)
  type = "part"
  template = ref:(PartTemplate)
  hierarchical_separator = " "
  definition "Labeller for the lettered parts; the clause chain follows a space"
}

Labeller "ClauseLabeller" {
  id = "clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  parent = ref:(PartLabeller)
  type = "clause"
  template = ref:(ClauseTemplate)
  definition "Labeller for clauses within parts and within clauses"
}
`

export const ISO_IEC_PROFILE_YAML = `---
# ISO/IEC Label Style Definition in YAML (mn112/1)
# Equivalent realization of iso_iec_label_style.lml

schema: mn112/1
instances:
# Main label style instance for ISO/IEC
- name: ISOIECLabelStyle
  type: LabelStyle
  properties:
    name: "ISO/IEC Label Style"
    definition: "The ISO/IEC label style originates from and implements the requirements of:\\n    * the ISO/IEC Directives, Part 2\\n    * the ISO House Style.\\n\\n    This style defines the labeling scheme used by ISO/IEC deliverables."
    # References to all labellers defined in this style
    labellers:
    - "id:clause_labeller"
    - "id:subclause_labeller"
    - "id:annex_labeller"
    - "id:annex_clause_labeller"
    - "id:annex_subclause_labeller"
    - "id:annex_note_labeller"
    - "id:annex_example_labeller"
    - "id:subclause_note_labeller"
    - "id:subclause_example_labeller"
    - "id:figure_labeller"
    - "id:annex_figure_labeller"
    - "id:subfigure_labeller"
    - "id:table_labeller"
    - "id:annex_table_labeller"
    - "id:figure_note_labeller"
    - "id:table_note_labeller"
    - "id:note_labeller"
    - "id:note_to_entry_labeller"
    - "id:example_labeller"
    - "id:formula_labeller"
    - "id:annex_formula_labeller"
    - "id:list_labeller"
    - "id:annex_list_labeller"
    - "id:unordered_list_item_labeller"
    - "id:ordered_list_item_level1_labeller"
    - "id:ordered_list_item_level2_labeller"
    - "id:ordered_list_item_level3_labeller"
    - "id:ordered_list_item_level4_labeller"
    - "id:footnote_labeller"
    - "id:bibliography_item_labeller"
    - "id:introduction_subclause_labeller"
    # References to all sequences used in this style
    sequences:
    - ref: DecimalNumericSequence
    - ref: AlphaLowerNumericSequence
    - ref: AlphaUpperNumericSequence
    - ref: RomanLowerNumericSequence
    # References to all templates used in this style
    templates:
    - ref: ClauseLabelTemplate
    - ref: ClauseGlobalLabelTemplate
    - ref: SubclauseLabelTemplate
    - ref: SubclauseGlobalLabelTemplate
    - ref: AnnexLabelTemplate
    - ref: AnnexGlobalLabelTemplate
    - ref: AnnexClauseLabelTemplate
    - ref: AnnexClauseGlobalLabelTemplate
    - ref: AnnexSubclauseLabelTemplate
    - ref: AnnexSubclauseGlobalLabelTemplate
    - ref: FigureLabelTemplate
    - ref: FigureGlobalLabelTemplate
    - ref: AnnexFigureLabelTemplate
    - ref: AnnexFigureGlobalLabelTemplate
    - ref: SubfigureLabelTemplate
    - ref: SubfigureGlobalLabelTemplate
    - ref: TableLabelTemplate
    - ref: TableGlobalLabelTemplate
    - ref: AnnexTableLabelTemplate
    - ref: AnnexTableGlobalLabelTemplate
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    - ref: NoteToEntryLabelTemplate
    - ref: NoteToEntryGlobalLabelTemplate
    - ref: FootnoteLabelTemplate
    - ref: FootnoteGlobalLabelTemplate
    - ref: BibliographyItemLabelTemplate
    - ref: BibliographyItemGlobalLabelTemplate
    - ref: IntroSubclauseLabelTemplate
    - ref: IntroSubclauseGlobalLabelTemplate
    - ref: ExampleSingleLabelTemplate
    - ref: ExampleMultipleLabelTemplate
    - ref: ExampleSingleGlobalLabelTemplate
    - ref: ExampleMultipleGlobalLabelTemplate
    - ref: FormulaLabelTemplate
    - ref: FormulaGlobalLabelTemplate
    - ref: AnnexFormulaLabelTemplate
    - ref: AnnexFormulaGlobalLabelTemplate
    - ref: ListLabelTemplate
    - ref: ListGlobalLabelTemplate
    - ref: AnnexListLabelTemplate
    - ref: AnnexListGlobalLabelTemplate
    - ref: UnorderedListItemLabelTemplate
    - ref: OrderedListItemLevel1LabelTemplate
    - ref: OrderedListItemLevel2LabelTemplate
    - ref: OrderedListItemLevel3LabelTemplate
    - ref: OrderedListItemLevel4LabelTemplate
    # References to all contexts used in this style
    contexts:
    - ref: DocumentContext
    - ref: ClauseContext
    - ref: SubclauseContext
    - ref: AnnexContext
    - ref: AnnexClauseContext
    - ref: ListContext
    - ref: FigureContext
    - ref: TableContext
    - ref: TermEntryContext
    - ref: BibliographyContext
    - ref: IntroductionContext

# Define the document context
- name: DocumentContext
  type: LabelContext
  properties:
    name: "document"
    definition: "Top-level document context for ISO/IEC documents"

# Clause labeling
- name: ClauseContext
  type: LabelContext
  properties:
    name: "clause"
    parent: {ref: DocumentContext}
    definition: "Context for clauses within the main document"

- name: SubclauseContext
  type: LabelContext
  properties:
    name: "subclause"
    parent: {ref: ClauseContext}
    definition: "Context for subclauses within clauses"

# Clause templates
- name: ClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: "Template for local clause references"

- name: ClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Clause %n"
    definition: "Template for global clause references"

- name: ClauseLabeller
  type: Labeller
  properties:
    id: "clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "clause"
    template: {ref: ClauseLabelTemplate}
    global_template: {ref: ClauseGlobalLabelTemplate}
    definition: "Labeller for clauses in the main document"

# Subclause templates
- name: SubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for local subclause references"

- name: SubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for global subclause references"

- name: SubclauseLabeller
  type: Labeller
  properties:
    id: "subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    parent: {ref: ClauseLabeller}
    type: "subclause"
    template: {ref: SubclauseLabelTemplate}
    global_template: {ref: SubclauseGlobalLabelTemplate}
    definition: "Labeller for subclauses within clauses"

# Annex labeling
- name: AnnexContext
  type: LabelContext
  properties:
    name: "annex"
    parent: {ref: DocumentContext}
    definition: "Context for annexes within the document"

- name: AnnexClauseContext
  type: LabelContext
  properties:
    name: "annex_clause"
    parent: {ref: AnnexContext}
    definition: "Context for clauses within annexes"

- name: AnnexLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Annex %n"
    definition: "Template for local annex references"

- name: AnnexGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Annex %n"
    definition: "Template for global annex references"

- name: AnnexLabeller
  type: Labeller
  properties:
    id: "annex_labeller"
    sequence: {ref: AlphaUpperNumericSequence}
    context: {ref: DocumentContext}
    type: "annex"
    template: {ref: AnnexLabelTemplate}
    global_template: {ref: AnnexGlobalLabelTemplate}
    definition: "Labeller for annexes in the document"

- name: AnnexClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for local annex clause references"

- name: AnnexClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Clause %pn.%n"
    definition: "Template for global annex clause references"

- name: AnnexClauseLabeller
  type: Labeller
  properties:
    id: "annex_clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "clause"
    template: {ref: AnnexClauseLabelTemplate}
    global_template: {ref: AnnexClauseGlobalLabelTemplate}
    definition: "Labeller for clauses within annexes"

# Annex subclauses: annex clause descendants label hierarchically
# (A.1.1, A.1.1.1), per the ISO/IEC Directives Part 2.
- name: AnnexSubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for local annex subclause references"

- name: AnnexSubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for global annex subclause references"

- name: AnnexSubclauseLabeller
  type: Labeller
  properties:
    id: "annex_subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexClauseContext}
    parent: {ref: AnnexClauseLabeller}
    type: "subclause"
    template: {ref: AnnexSubclauseLabelTemplate}
    global_template: {ref: AnnexSubclauseGlobalLabelTemplate}
    definition: "Labeller for subclauses within annex clauses"

# Notes and examples inside annexes: bound to the annex clause context
# so they label (and restart per annex clause) instead of falling
# through to the main-document labellers.
- name: AnnexNoteLabeller
  type: Labeller
  properties:
    id: "annex_note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexClauseContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes within annex clauses"

- name: AnnexExampleLabeller
  type: Labeller
  properties:
    id: "annex_example_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexClauseContext}
    type: "example"
    template:
    - ref: ExampleSingleLabelTemplate
    - ref: ExampleMultipleLabelTemplate
    global_template:
    - ref: ExampleSingleGlobalLabelTemplate
    - ref: ExampleMultipleGlobalLabelTemplate
    definition: "Labeller for examples within annex clauses"


# Figure labeling
- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %n"
    definition: "Template for local figure references in the main document"

- name: FigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %n"
    definition: "Template for global figure references in the main document"

- name: FigureLabeller
  type: Labeller
  properties:
    id: "figure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "figure"
    template: {ref: FigureLabelTemplate}
    global_template: {ref: FigureGlobalLabelTemplate}
    definition: "Labeller for figures in the main document"

- name: AnnexFigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %pn.%n"
    definition: "Template for local figure references in annexes"

- name: AnnexFigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %pn.%n"
    definition: "Template for global figure references in annexes"

- name: AnnexFigureLabeller
  type: Labeller
  properties:
    id: "annex_figure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "figure"
    template: {ref: AnnexFigureLabelTemplate}
    global_template: {ref: AnnexFigureGlobalLabelTemplate}
    definition: "Labeller for figures in annexes"

# Subfigure labeling
- name: SubfigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %pn %n)"
    definition: "Template for local subfigure references"

- name: SubfigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %pn %n)"
    definition: "Template for global subfigure references"

- name: SubfigureLabeller
  type: Labeller
  properties:
    id: "subfigure_labeller"
    sequence: {ref: AlphaLowerNumericSequence}
    context: {ref: DocumentContext}
    parent: {ref: FigureLabeller}
    type: "subfigure"
    template: {ref: SubfigureLabelTemplate}
    global_template: {ref: SubfigureGlobalLabelTemplate}
    definition: "Labeller for subfigures in the document"

# Table labeling
- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %n"
    definition: "Template for local table references in the main document"

- name: TableGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %n"
    definition: "Template for global table references in the main document"

- name: TableLabeller
  type: Labeller
  properties:
    id: "table_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "table"
    template: {ref: TableLabelTemplate}
    global_template: {ref: TableGlobalLabelTemplate}
    definition: "Labeller for tables in the main document"

- name: AnnexTableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %pn.%n"
    definition: "Template for local table references in annexes"

- name: AnnexTableGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %pn.%n"
    definition: "Template for global table references in annexes"

- name: AnnexTableLabeller
  type: Labeller
  properties:
    id: "annex_table_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "table"
    template: {ref: AnnexTableLabelTemplate}
    global_template: {ref: AnnexTableGlobalLabelTemplate}
    definition: "Labeller for tables in annexes"

# Note labeling
- name: NoteSingleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "NOTE"
    definition: "Template for single note references"

- name: NoteMultipleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "NOTE %n"
    definition: "Template for multiple note references"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: NoteSingleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, NOTE"
    definition: "Template for global single note references"

- name: NoteMultipleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, NOTE %n"
    definition: "Template for global multiple note references"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: NoteLabeller
  type: Labeller
  properties:
    id: "note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes in clauses with conditional templates based on note count"

# Notes count per subdivision: the numbering restarts for each new
# clause or subclause (24.3, Table 8), so notes inside subclauses bind
# to SubclauseContext rather than continuing the enclosing clause's
# counter.
- name: SubclauseNoteLabeller
  type: Labeller
  properties:
    id: "subclause_note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: SubclauseContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes within subclauses (counter restarts per subclause)"


# Example labeling
- name: ExampleSingleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "EXAMPLE"
    definition: "Template for single example references"

- name: ExampleMultipleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "EXAMPLE %n"
    definition: "Template for multiple example references"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: ExampleSingleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, EXAMPLE"
    definition: "Template for global single example references"

- name: ExampleMultipleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, EXAMPLE %n"
    definition: "Template for global multiple example references"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: ExampleLabeller
  type: Labeller
  properties:
    id: "example_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "example"
    template:
    - ref: ExampleSingleLabelTemplate
    - ref: ExampleMultipleLabelTemplate
    global_template:
    - ref: ExampleSingleGlobalLabelTemplate
    - ref: ExampleMultipleGlobalLabelTemplate
    definition: "Labeller for examples in clauses with conditional templates based on example count"

# Examples count per subdivision like notes (25.3).
- name: SubclauseExampleLabeller
  type: Labeller
  properties:
    id: "subclause_example_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: SubclauseContext}
    type: "example"
    template:
    - ref: ExampleSingleLabelTemplate
    - ref: ExampleMultipleLabelTemplate
    global_template:
    - ref: ExampleSingleGlobalLabelTemplate
    - ref: ExampleMultipleGlobalLabelTemplate
    definition: "Labeller for examples within subclauses (counter restarts per subclause)"


# Formula labeling
- name: FormulaLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%n)"
    definition: "Template for local formula references in the main document"

- name: FormulaGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Formula (%n)"
    definition: "Template for global formula references in the main document"

- name: FormulaLabeller
  type: Labeller
  properties:
    id: "formula_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "formula"
    template: {ref: FormulaLabelTemplate}
    global_template: {ref: FormulaGlobalLabelTemplate}
    definition: "Labeller for formulas in the main document"

- name: AnnexFormulaLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%pn.%n)"
    definition: "Template for local formula references in annexes"

- name: AnnexFormulaGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Formula (%pn.%n)"
    definition: "Template for global formula references in annexes"

- name: AnnexFormulaLabeller
  type: Labeller
  properties:
    id: "annex_formula_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "formula"
    template: {ref: AnnexFormulaLabelTemplate}
    global_template: {ref: AnnexFormulaGlobalLabelTemplate}
    definition: "Labeller for formulas in annexes"

# List labeling
- name: ListContext
  type: LabelContext
  properties:
    name: "list"
    parent: {ref: ClauseContext}
    definition: "Context for lists within clauses"

- name: ListLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "List %n"
    definition: "Template for local list references in the main document"

- name: ListGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "List %n"
    definition: "Template for global list references in the main document"

- name: ListLabeller
  type: Labeller
  properties:
    id: "list_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "list"
    template: {ref: ListLabelTemplate}
    global_template: {ref: ListGlobalLabelTemplate}
    definition: "Labeller for lists in the main document"

- name: AnnexListLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "List %pn.%n"
    definition: "Template for local list references in annexes"

- name: AnnexListGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "List %pn.%n"
    definition: "Template for global list references in annexes"

- name: AnnexListLabeller
  type: Labeller
  properties:
    id: "annex_list_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "list"
    template: {ref: AnnexListLabelTemplate}
    global_template: {ref: AnnexListGlobalLabelTemplate}
    definition: "Labeller for lists in annexes"

# List item labeling - unordered
- name: UnorderedListItemLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "—"
    definition: "Template for unordered list items at all levels"

- name: UnorderedListItemLabeller
  type: Labeller
  properties:
    id: "unordered_list_item_labeller"
    sequence: {ref: DecimalNumericSequence}  # Not used but required
    context: {ref: ListContext}
    type: "list_item_unordered"
    template: {ref: UnorderedListItemLabelTemplate}
    definition: "Labeller for unordered list items"

# List item labeling - ordered, level 1 (a), b), c)...)
- name: OrderedListItemLevel1LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: "Template for first level ordered list items"

- name: OrderedListItemLevel1Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level1_labeller"
    sequence: {ref: AlphaLowerNumericSequence}
    context: {ref: ListContext}
    type: "list_item_ordered_level1"
    template: {ref: OrderedListItemLevel1LabelTemplate}
    definition: "Labeller for first level ordered list items"

# List item labeling - ordered, level 2 (1), 2), 3)...)
- name: OrderedListItemLevel2LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: "Template for second level ordered list items"

- name: OrderedListItemLevel2Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level2_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ListContext}
    parent: {ref: OrderedListItemLevel1Labeller}
    type: "list_item_ordered_level2"
    template: {ref: OrderedListItemLevel2LabelTemplate}
    definition: "Labeller for second level ordered list items"

# List item labeling - ordered, level 3 (i), ii), iii)...)
- name: OrderedListItemLevel3LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: "Template for third level ordered list items"

- name: OrderedListItemLevel3Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level3_labeller"
    sequence: {ref: RomanLowerNumericSequence}
    context: {ref: ListContext}
    parent: {ref: OrderedListItemLevel2Labeller}
    type: "list_item_ordered_level3"
    template: {ref: OrderedListItemLevel3LabelTemplate}
    definition: "Labeller for third level ordered list items"

# List item labeling - ordered, level 4 (a), b), c)... - repeats first level)
- name: OrderedListItemLevel4LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: "Template for fourth level ordered list items"

- name: OrderedListItemLevel4Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level4_labeller"
    sequence: {ref: AlphaLowerNumericSequence}
    context: {ref: ListContext}
    parent: {ref: OrderedListItemLevel3Labeller}
    type: "list_item_ordered_level4"
    template: {ref: OrderedListItemLevel4LabelTemplate}
    definition: "Labeller for fourth level ordered list items"

# Labeling categories required by the ISO/IEC Directives, Part 2 that
# bind to their own element context rather than the text of a clause:
# notes to figures (28.5.4), notes to tables (29.5.1), notes to
# terminological entries (16.5.9), footnotes (26.3), numbered
# bibliography entries (21.4) and Introduction subclauses (13.4).

- name: FigureContext
  type: LabelContext
  properties:
    name: "figure"
    parent: {ref: DocumentContext}
    definition: "Context for figures and the notes they carry"

- name: TableContext
  type: LabelContext
  properties:
    name: "table"
    parent: {ref: DocumentContext}
    definition: "Context for tables and the notes they carry"

- name: TermEntryContext
  type: LabelContext
  properties:
    name: "term_entry"
    parent: {ref: ClauseContext}
    definition: "Context for terminological entries within the terms clause"

- name: BibliographyContext
  type: LabelContext
  properties:
    name: "bibliography"
    parent: {ref: DocumentContext}
    definition: "Context for the bibliography and its numbered entries"

- name: IntroductionContext
  type: LabelContext
  properties:
    name: "introduction"
    parent: {ref: DocumentContext}
    definition: "Context for the unnumbered Introduction and its numbered subclauses"

# Notes to figures number independently from the notes to the text and
# restart for each new figure; a single note is unnumbered (28.5.4).
- name: FigureNoteLabeller
  type: Labeller
  properties:
    id: "figure_note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: FigureContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes within figures (counter restarts per figure)"

# Notes to tables follow the same rules as notes to figures (29.5.1).
- name: TableNoteLabeller
  type: Labeller
  properties:
    id: "table_note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: TableContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes within tables (counter restarts per table)"

# Notes to entry are always numbered, even when a single one, and
# restart within each terminological entry (16.5.9).
- name: NoteToEntryLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Note %n to entry"
    definition: "Template for notes to terminological entries"

- name: NoteToEntryGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, Note %n to entry"
    definition: "Template for global references to notes to terminological entries"

- name: NoteToEntryLabeller
  type: Labeller
  properties:
    id: "note_to_entry_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: TermEntryContext}
    type: "note"
    template: {ref: NoteToEntryLabelTemplate}
    global_template: {ref: NoteToEntryGlobalLabelTemplate}
    definition: "Labeller for notes to terminological entries (always numbered)"

# Footnotes are numbered sequentially throughout the document; the
# designation is the bare number (26.3, 26.4).
- name: FootnoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: "Template for footnote designations"

- name: FootnoteGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: "Template for global references to footnotes"

- name: FootnoteLabeller
  type: Labeller
  properties:
    id: "footnote_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "footnote"
    template: {ref: FootnoteLabelTemplate}
    global_template: {ref: FootnoteGlobalLabelTemplate}
    definition: "Labeller for footnotes (sequential throughout the document)"

# Bibliography entries may be numbered to simplify cross-referencing;
# the reference form is the bracketed number (21.4).
- name: BibliographyItemLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "[%n]"
    definition: "Template for numbered bibliography entries"

- name: BibliographyItemGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "[%n]"
    definition: "Template for global references to numbered bibliography entries"

- name: BibliographyItemLabeller
  type: Labeller
  properties:
    id: "bibliography_item_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: BibliographyContext}
    type: "bibliography_item"
    template: {ref: BibliographyItemLabelTemplate}
    global_template: {ref: BibliographyItemGlobalLabelTemplate}
    definition: "Labeller for numbered bibliography entries"

# The Introduction itself carries no clause number; where it is
# subdivided, its subclauses are numbered 0.1, 0.2 (13.4).
- name: IntroSubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "0.%n"
    definition: "Template for first level Introduction subclauses"

- name: IntroSubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "0.%n"
    definition: "Template for global references to Introduction subclauses"

- name: IntroductionSubclauseLabeller
  type: Labeller
  properties:
    id: "introduction_subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: IntroductionContext}
    type: "subclause"
    template: {ref: IntroSubclauseLabelTemplate}
    global_template: {ref: IntroSubclauseGlobalLabelTemplate}
    definition: "Labeller for Introduction subclauses (0.1, 0.2, ...)"
`
export const ISO_IEC_PROFILE_LML = `// ISO/IEC Label Style Definition in LutaML
// Based on LADL specification in document.adoc

// Main label style instance for ISO/IEC
LabelStyle "ISOIECLabelStyle" {
  name = "ISO/IEC Label Style"
  definition {
    The ISO/IEC label style originates from and implements the requirements of:
    * the ISO/IEC Directives, Part 2
    * the ISO House Style.

    This style defines the labeling scheme used by ISO/IEC deliverables.
  }

  // References to all labellers defined in this style
  labellers = [
    "id:clause_labeller",
    "id:subclause_labeller",
    "id:annex_labeller",
    "id:annex_clause_labeller",
    "id:annex_subclause_labeller",
    "id:annex_note_labeller",
    "id:annex_example_labeller",
    "id:subclause_note_labeller",
    "id:subclause_example_labeller",
    "id:figure_labeller",
    "id:annex_figure_labeller",
    "id:subfigure_labeller",
    "id:table_labeller",
    "id:annex_table_labeller",
    "id:figure_note_labeller",
    "id:table_note_labeller",
    "id:note_labeller",
    "id:note_to_entry_labeller",
    "id:example_labeller",
    "id:formula_labeller",
    "id:annex_formula_labeller",
    "id:list_labeller",
    "id:annex_list_labeller",
    "id:unordered_list_item_labeller",
    "id:ordered_list_item_level1_labeller",
    "id:ordered_list_item_level2_labeller",
    "id:ordered_list_item_level3_labeller",
    "id:ordered_list_item_level4_labeller",
    "id:footnote_labeller",
    "id:bibliography_item_labeller",
    "id:introduction_subclause_labeller"
  ]

  // References to all sequences used in this style
  sequences = [
    ref:(DecimalNumericSequence),
    ref:(AlphaLowerNumericSequence),
    ref:(AlphaUpperNumericSequence),
    ref:(RomanLowerNumericSequence)
  ]

  // References to all templates used in this style
  templates = [
    ref:(ClauseLabelTemplate),
    ref:(ClauseGlobalLabelTemplate),
    ref:(SubclauseLabelTemplate),
    ref:(SubclauseGlobalLabelTemplate),
    ref:(AnnexLabelTemplate),
    ref:(AnnexGlobalLabelTemplate),
    ref:(AnnexClauseLabelTemplate),
    ref:(AnnexClauseGlobalLabelTemplate),
    ref:(AnnexSubclauseLabelTemplate),
    ref:(AnnexSubclauseGlobalLabelTemplate),
    ref:(FigureLabelTemplate),
    ref:(FigureGlobalLabelTemplate),
    ref:(AnnexFigureLabelTemplate),
    ref:(AnnexFigureGlobalLabelTemplate),
    ref:(SubfigureLabelTemplate),
    ref:(SubfigureGlobalLabelTemplate),
    ref:(TableLabelTemplate),
    ref:(TableGlobalLabelTemplate),
    ref:(AnnexTableLabelTemplate),
    ref:(AnnexTableGlobalLabelTemplate),
    ref:(NoteSingleLabelTemplate),
    ref:(NoteMultipleLabelTemplate),
    ref:(NoteSingleGlobalLabelTemplate),
    ref:(NoteMultipleGlobalLabelTemplate),
    ref:(NoteToEntryLabelTemplate),
    ref:(NoteToEntryGlobalLabelTemplate),
    ref:(FootnoteLabelTemplate),
    ref:(FootnoteGlobalLabelTemplate),
    ref:(BibliographyItemLabelTemplate),
    ref:(BibliographyItemGlobalLabelTemplate),
    ref:(IntroSubclauseLabelTemplate),
    ref:(IntroSubclauseGlobalLabelTemplate),
    ref:(ExampleSingleLabelTemplate),
    ref:(ExampleMultipleLabelTemplate),
    ref:(ExampleSingleGlobalLabelTemplate),
    ref:(ExampleMultipleGlobalLabelTemplate),
    ref:(FormulaLabelTemplate),
    ref:(FormulaGlobalLabelTemplate),
    ref:(AnnexFormulaLabelTemplate),
    ref:(AnnexFormulaGlobalLabelTemplate),
    ref:(ListLabelTemplate),
    ref:(ListGlobalLabelTemplate),
    ref:(AnnexListLabelTemplate),
    ref:(AnnexListGlobalLabelTemplate),
    ref:(UnorderedListItemLabelTemplate),
    ref:(OrderedListItemLevel1LabelTemplate),
    ref:(OrderedListItemLevel2LabelTemplate),
    ref:(OrderedListItemLevel3LabelTemplate),
    ref:(OrderedListItemLevel4LabelTemplate)
  ]

  // References to all contexts used in this style
  contexts = [
    ref:(DocumentContext),
    ref:(ClauseContext),
    ref:(SubclauseContext),
    ref:(AnnexContext),
    ref:(AnnexClauseContext),
    ref:(ListContext),
    ref:(FigureContext),
    ref:(TableContext),
    ref:(TermEntryContext),
    ref:(BibliographyContext),
    ref:(IntroductionContext)
  ]
}

// Define the document context
LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context for ISO/IEC documents"
}

// Clause labeling
LabelContext "ClauseContext" {
  name = "clause"
  parent = ref:(DocumentContext)
  definition "Context for clauses within the main document"
}

LabelContext "SubclauseContext" {
  name = "subclause"
  parent = ref:(ClauseContext)
  definition "Context for subclauses within clauses"
}

// Clause templates
LabelTemplate "ClauseLabelTemplate" {
  pattern = "%n"
  definition "Template for local clause references"
}

LabelTemplate "ClauseGlobalLabelTemplate" {
  pattern = "Clause %n"
  definition "Template for global clause references"
}

Labeller "ClauseLabeller" {
  id = "clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "clause"
  template = ref:(ClauseLabelTemplate)
  global_template = ref:(ClauseGlobalLabelTemplate)
  definition "Labeller for clauses in the main document"
}

// Subclause templates
LabelTemplate "SubclauseLabelTemplate" {
  pattern = "%pn.%n"
  definition "Template for local subclause references"
}

LabelTemplate "SubclauseGlobalLabelTemplate" {
  pattern = "%pn.%n"
  definition "Template for global subclause references"
}

Labeller "SubclauseLabeller" {
  id = "subclause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  parent = ref:(ClauseLabeller)
  type = "subclause"
  template = ref:(SubclauseLabelTemplate)
  global_template = ref:(SubclauseGlobalLabelTemplate)
  definition "Labeller for subclauses within clauses"
}

// Annex labeling
LabelContext "AnnexContext" {
  name = "annex"
  parent = ref:(DocumentContext)
  definition "Context for annexes within the document"
}

LabelContext "AnnexClauseContext" {
  name = "annex_clause"
  parent = ref:(AnnexContext)
  definition "Context for clauses within annexes"
}

LabelTemplate "AnnexLabelTemplate" {
  pattern = "Annex %n"
  definition "Template for local annex references"
}

LabelTemplate "AnnexGlobalLabelTemplate" {
  pattern = "Annex %n"
  definition "Template for global annex references"
}

Labeller "AnnexLabeller" {
  id = "annex_labeller"
  sequence = ref:(AlphaUpperNumericSequence)
  context = ref:(DocumentContext)
  type = "annex"
  template = ref:(AnnexLabelTemplate)
  global_template = ref:(AnnexGlobalLabelTemplate)
  definition "Labeller for annexes in the document"
}

LabelTemplate "AnnexClauseLabelTemplate" {
  pattern = "%pn.%n"
  definition "Template for local annex clause references"
}

LabelTemplate "AnnexClauseGlobalLabelTemplate" {
  pattern = "Clause %pn.%n"
  definition "Template for global annex clause references"
}

Labeller "AnnexClauseLabeller" {
  id = "annex_clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "clause"
  template = ref:(AnnexClauseLabelTemplate)
  global_template = ref:(AnnexClauseGlobalLabelTemplate)
  definition "Labeller for clauses within annexes"
}

// Annex subclauses: annex clause descendants label hierarchically
// (A.1.1, A.1.1.1), per the ISO/IEC Directives Part 2.
LabelTemplate "AnnexSubclauseLabelTemplate" {
  pattern = "%pn.%n"
  definition "Template for local annex subclause references"
}

LabelTemplate "AnnexSubclauseGlobalLabelTemplate" {
  pattern = "%pn.%n"
  definition "Template for global annex subclause references"
}

Labeller "AnnexSubclauseLabeller" {
  id = "annex_subclause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexClauseContext)
  parent = ref:(AnnexClauseLabeller)
  type = "subclause"
  template = ref:(AnnexSubclauseLabelTemplate)
  global_template = ref:(AnnexSubclauseGlobalLabelTemplate)
  definition "Labeller for subclauses within annex clauses"
}

// Notes and examples inside annexes: bound to the annex clause context
// so they label (and restart per annex clause) instead of falling
// through to the main-document labellers.
Labeller "AnnexNoteLabeller" {
  id = "annex_note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexClauseContext)
  type = "note"
  template = [ref:(NoteSingleLabelTemplate), ref:(NoteMultipleLabelTemplate)]
  global_template = [ref:(NoteSingleGlobalLabelTemplate), ref:(NoteMultipleGlobalLabelTemplate)]
  definition "Labeller for notes within annex clauses"
}

Labeller "AnnexExampleLabeller" {
  id = "annex_example_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexClauseContext)
  type = "example"
  template = [ref:(ExampleSingleLabelTemplate), ref:(ExampleMultipleLabelTemplate)]
  global_template = [ref:(ExampleSingleGlobalLabelTemplate), ref:(ExampleMultipleGlobalLabelTemplate)]
  definition "Labeller for examples within annex clauses"
}

// Figure labeling
LabelTemplate "FigureLabelTemplate" {
  pattern = "Figure %n"
  definition "Template for local figure references in the main document"
}

LabelTemplate "FigureGlobalLabelTemplate" {
  pattern = "Figure %n"
  definition "Template for global figure references in the main document"
}

Labeller "FigureLabeller" {
  id = "figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "figure"
  template = ref:(FigureLabelTemplate)
  global_template = ref:(FigureGlobalLabelTemplate)
  definition "Labeller for figures in the main document"
}

LabelTemplate "AnnexFigureLabelTemplate" {
  pattern = "Figure %pn.%n"
  definition "Template for local figure references in annexes"
}

LabelTemplate "AnnexFigureGlobalLabelTemplate" {
  pattern = "Figure %pn.%n"
  definition "Template for global figure references in annexes"
}

Labeller "AnnexFigureLabeller" {
  id = "annex_figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "figure"
  template = ref:(AnnexFigureLabelTemplate)
  global_template = ref:(AnnexFigureGlobalLabelTemplate)
  definition "Labeller for figures in annexes"
}

// Subfigure labeling
LabelTemplate "SubfigureLabelTemplate" {
  pattern = "Figure %pn %n)"
  definition "Template for local subfigure references"
}

LabelTemplate "SubfigureGlobalLabelTemplate" {
  pattern = "Figure %pn %n)"
  definition "Template for global subfigure references"
}

Labeller "SubfigureLabeller" {
  id = "subfigure_labeller"
  sequence = ref:(AlphaLowerNumericSequence)
  context = ref:(DocumentContext)
  parent = ref:(FigureLabeller)
  type = "subfigure"
  template = ref:(SubfigureLabelTemplate)
  global_template = ref:(SubfigureGlobalLabelTemplate)
  definition "Labeller for subfigures in the document"
}

// Table labeling
LabelTemplate "TableLabelTemplate" {
  pattern = "Table %n"
  definition "Template for local table references in the main document"
}

LabelTemplate "TableGlobalLabelTemplate" {
  pattern = "Table %n"
  definition "Template for global table references in the main document"
}

Labeller "TableLabeller" {
  id = "table_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "table"
  template = ref:(TableLabelTemplate)
  global_template = ref:(TableGlobalLabelTemplate)
  definition "Labeller for tables in the main document"
}

LabelTemplate "AnnexTableLabelTemplate" {
  pattern = "Table %pn.%n"
  definition "Template for local table references in annexes"
}

LabelTemplate "AnnexTableGlobalLabelTemplate" {
  pattern = "Table %pn.%n"
  definition "Template for global table references in annexes"
}

Labeller "AnnexTableLabeller" {
  id = "annex_table_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "table"
  template = ref:(AnnexTableLabelTemplate)
  global_template = ref:(AnnexTableGlobalLabelTemplate)
  definition "Labeller for tables in annexes"
}

// Note labeling
LabelTemplate "NoteSingleLabelTemplate" {
  pattern = "NOTE"
  definition "Template for single note references"
}

LabelTemplate "NoteMultipleLabelTemplate" {
  pattern = "NOTE %n"
  definition "Template for multiple note references"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

LabelTemplate "NoteSingleGlobalLabelTemplate" {
  pattern = "%parent, NOTE"
  definition "Template for global single note references"
}

LabelTemplate "NoteMultipleGlobalLabelTemplate" {
  pattern = "%parent, NOTE %n"
  definition "Template for global multiple note references"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

Labeller "NoteLabeller" {
  id = "note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  type = "note"
  template = [ref:(NoteSingleLabelTemplate), ref:(NoteMultipleLabelTemplate)]
  global_template = [ref:(NoteSingleGlobalLabelTemplate), ref:(NoteMultipleGlobalLabelTemplate)]
  definition "Labeller for notes in clauses with conditional templates based on note count"
}

// Notes count per subdivision: the numbering restarts for each new
// clause or subclause (24.3, Table 8), so notes inside subclauses bind
// to SubclauseContext rather than continuing the enclosing clause's
// counter.
Labeller "SubclauseNoteLabeller" {
  id = "subclause_note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(SubclauseContext)
  type = "note"
  template = [ref:(NoteSingleLabelTemplate), ref:(NoteMultipleLabelTemplate)]
  global_template = [ref:(NoteSingleGlobalLabelTemplate), ref:(NoteMultipleGlobalLabelTemplate)]
  definition "Labeller for notes within subclauses (counter restarts per subclause)"
}

// Example labeling
LabelTemplate "ExampleSingleLabelTemplate" {
  pattern = "EXAMPLE"
  definition "Template for single example references"
}

LabelTemplate "ExampleMultipleLabelTemplate" {
  pattern = "EXAMPLE %n"
  definition "Template for multiple example references"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

LabelTemplate "ExampleSingleGlobalLabelTemplate" {
  pattern = "%parent, EXAMPLE"
  definition "Template for global single example references"
}

LabelTemplate "ExampleMultipleGlobalLabelTemplate" {
  pattern = "%parent, EXAMPLE %n"
  definition "Template for global multiple example references"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

Labeller "ExampleLabeller" {
  id = "example_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  type = "example"
  template = [ref:(ExampleSingleLabelTemplate), ref:(ExampleMultipleLabelTemplate)]
  global_template = [ref:(ExampleSingleGlobalLabelTemplate), ref:(ExampleMultipleGlobalLabelTemplate)]
  definition "Labeller for examples in clauses with conditional templates based on example count"
}

// Examples count per subdivision like notes (25.3).
Labeller "SubclauseExampleLabeller" {
  id = "subclause_example_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(SubclauseContext)
  type = "example"
  template = [ref:(ExampleSingleLabelTemplate), ref:(ExampleMultipleLabelTemplate)]
  global_template = [ref:(ExampleSingleGlobalLabelTemplate), ref:(ExampleMultipleGlobalLabelTemplate)]
  definition "Labeller for examples within subclauses (counter restarts per subclause)"
}

// Formula labeling
LabelTemplate "FormulaLabelTemplate" {
  pattern = "(%n)"
  definition "Template for local formula references in the main document"
}

LabelTemplate "FormulaGlobalLabelTemplate" {
  pattern = "Formula (%n)"
  definition "Template for global formula references in the main document"
}

Labeller "FormulaLabeller" {
  id = "formula_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "formula"
  template = ref:(FormulaLabelTemplate)
  global_template = ref:(FormulaGlobalLabelTemplate)
  definition "Labeller for formulas in the main document"
}

LabelTemplate "AnnexFormulaLabelTemplate" {
  pattern = "(%pn.%n)"
  definition "Template for local formula references in annexes"
}

LabelTemplate "AnnexFormulaGlobalLabelTemplate" {
  pattern = "Formula (%pn.%n)"
  definition "Template for global formula references in annexes"
}

Labeller "AnnexFormulaLabeller" {
  id = "annex_formula_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "formula"
  template = ref:(AnnexFormulaLabelTemplate)
  global_template = ref:(AnnexFormulaGlobalLabelTemplate)
  definition "Labeller for formulas in annexes"
}

// List labeling
LabelContext "ListContext" {
  name = "list"
  parent = ref:(ClauseContext)
  definition "Context for lists within clauses"
}

LabelTemplate "ListLabelTemplate" {
  pattern = "List %n"
  definition "Template for local list references in the main document"
}

LabelTemplate "ListGlobalLabelTemplate" {
  pattern = "List %n"
  definition "Template for global list references in the main document"
}

Labeller "ListLabeller" {
  id = "list_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  type = "list"
  template = ref:(ListLabelTemplate)
  global_template = ref:(ListGlobalLabelTemplate)
  definition "Labeller for lists in the main document"
}

LabelTemplate "AnnexListLabelTemplate" {
  pattern = "List %pn.%n"
  definition "Template for local list references in annexes"
}

LabelTemplate "AnnexListGlobalLabelTemplate" {
  pattern = "List %pn.%n"
  definition "Template for global list references in annexes"
}

Labeller "AnnexListLabeller" {
  id = "annex_list_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "list"
  template = ref:(AnnexListLabelTemplate)
  global_template = ref:(AnnexListGlobalLabelTemplate)
  definition "Labeller for lists in annexes"
}

// List item labeling - unordered
LabelTemplate "UnorderedListItemLabelTemplate" {
  pattern = "—"
  definition "Template for unordered list items at all levels"
}

Labeller "UnorderedListItemLabeller" {
  id = "unordered_list_item_labeller"
  sequence = ref:(DecimalNumericSequence)  // Not used but required
  context = ref:(ListContext)
  type = "list_item_unordered"
  template = ref:(UnorderedListItemLabelTemplate)
  definition "Labeller for unordered list items"
}

// List item labeling - ordered, level 1 (a), b), c)...)
LabelTemplate "OrderedListItemLevel1LabelTemplate" {
  pattern = "%n)"
  definition "Template for first level ordered list items"
}

Labeller "OrderedListItemLevel1Labeller" {
  id = "ordered_list_item_level1_labeller"
  sequence = ref:(AlphaLowerNumericSequence)
  context = ref:(ListContext)
  type = "list_item_ordered_level1"
  template = ref:(OrderedListItemLevel1LabelTemplate)
  definition "Labeller for first level ordered list items"
}

// List item labeling - ordered, level 2 (1), 2), 3)...)
LabelTemplate "OrderedListItemLevel2LabelTemplate" {
  pattern = "%n)"
  definition "Template for second level ordered list items"
}

Labeller "OrderedListItemLevel2Labeller" {
  id = "ordered_list_item_level2_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ListContext)
  parent = ref:(OrderedListItemLevel1Labeller)
  type = "list_item_ordered_level2"
  template = ref:(OrderedListItemLevel2LabelTemplate)
  definition "Labeller for second level ordered list items"
}

// List item labeling - ordered, level 3 (i), ii), iii)...)
LabelTemplate "OrderedListItemLevel3LabelTemplate" {
  pattern = "%n)"
  definition "Template for third level ordered list items"
}

Labeller "OrderedListItemLevel3Labeller" {
  id = "ordered_list_item_level3_labeller"
  sequence = ref:(RomanLowerNumericSequence)
  context = ref:(ListContext)
  parent = ref:(OrderedListItemLevel2Labeller)
  type = "list_item_ordered_level3"
  template = ref:(OrderedListItemLevel3LabelTemplate)
  definition "Labeller for third level ordered list items"
}

// List item labeling - ordered, level 4 (a), b), c)... - repeats first level)
LabelTemplate "OrderedListItemLevel4LabelTemplate" {
  pattern = "%n)"
  definition "Template for fourth level ordered list items"
}

Labeller "OrderedListItemLevel4Labeller" {
  id = "ordered_list_item_level4_labeller"
  sequence = ref:(AlphaLowerNumericSequence)
  context = ref:(ListContext)
  parent = ref:(OrderedListItemLevel3Labeller)
  type = "list_item_ordered_level4"
  template = ref:(OrderedListItemLevel4LabelTemplate)
  definition "Labeller for fourth level ordered list items"
}

// Labeling categories required by the ISO/IEC Directives, Part 2 that
// bind to their own element context rather than the text of a clause:
// notes to figures (28.5.4), notes to tables (29.5.1), notes to
// terminological entries (16.5.9), footnotes (26.3), numbered
// bibliography entries (21.4) and Introduction subclauses (13.4).

LabelContext "FigureContext" {
  name = "figure"
  parent = ref:(DocumentContext)
  definition "Context for figures and the notes they carry"
}

LabelContext "TableContext" {
  name = "table"
  parent = ref:(DocumentContext)
  definition "Context for tables and the notes they carry"
}

LabelContext "TermEntryContext" {
  name = "term_entry"
  parent = ref:(ClauseContext)
  definition "Context for terminological entries within the terms clause"
}

LabelContext "BibliographyContext" {
  name = "bibliography"
  parent = ref:(DocumentContext)
  definition "Context for the bibliography and its numbered entries"
}

LabelContext "IntroductionContext" {
  name = "introduction"
  parent = ref:(DocumentContext)
  definition "Context for the unnumbered Introduction and its numbered subclauses"
}

// Notes to figures number independently from the notes to the text and
// restart for each new figure; a single note is unnumbered (28.5.4).
Labeller "FigureNoteLabeller" {
  id = "figure_note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(FigureContext)
  type = "note"
  template = [ref:(NoteSingleLabelTemplate), ref:(NoteMultipleLabelTemplate)]
  global_template = [ref:(NoteSingleGlobalLabelTemplate), ref:(NoteMultipleGlobalLabelTemplate)]
  definition "Labeller for notes within figures (counter restarts per figure)"
}

// Notes to tables follow the same rules as notes to figures (29.5.1).
Labeller "TableNoteLabeller" {
  id = "table_note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(TableContext)
  type = "note"
  template = [ref:(NoteSingleLabelTemplate), ref:(NoteMultipleLabelTemplate)]
  global_template = [ref:(NoteSingleGlobalLabelTemplate), ref:(NoteMultipleGlobalLabelTemplate)]
  definition "Labeller for notes within tables (counter restarts per table)"
}

// Notes to entry are always numbered, even when a single one, and
// restart within each terminological entry (16.5.9).
LabelTemplate "NoteToEntryLabelTemplate" {
  pattern = "Note %n to entry"
  definition "Template for notes to terminological entries"
}

LabelTemplate "NoteToEntryGlobalLabelTemplate" {
  pattern = "%parent, Note %n to entry"
  definition "Template for global references to notes to terminological entries"
}

Labeller "NoteToEntryLabeller" {
  id = "note_to_entry_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(TermEntryContext)
  type = "note"
  template = ref:(NoteToEntryLabelTemplate)
  global_template = ref:(NoteToEntryGlobalLabelTemplate)
  definition "Labeller for notes to terminological entries (always numbered)"
}

// Footnotes are numbered sequentially throughout the document; the
// designation is the bare number (26.3, 26.4).
LabelTemplate "FootnoteLabelTemplate" {
  pattern = "%n"
  definition "Template for footnote designations"
}

LabelTemplate "FootnoteGlobalLabelTemplate" {
  pattern = "%n"
  definition "Template for global references to footnotes"
}

Labeller "FootnoteLabeller" {
  id = "footnote_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "footnote"
  template = ref:(FootnoteLabelTemplate)
  global_template = ref:(FootnoteGlobalLabelTemplate)
  definition "Labeller for footnotes (sequential throughout the document)"
}

// Bibliography entries may be numbered to simplify cross-referencing;
// the reference form is the bracketed number (21.4).
LabelTemplate "BibliographyItemLabelTemplate" {
  pattern = "[%n]"
  definition "Template for numbered bibliography entries"
}

LabelTemplate "BibliographyItemGlobalLabelTemplate" {
  pattern = "[%n]"
  definition "Template for global references to numbered bibliography entries"
}

Labeller "BibliographyItemLabeller" {
  id = "bibliography_item_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(BibliographyContext)
  type = "bibliography_item"
  template = ref:(BibliographyItemLabelTemplate)
  global_template = ref:(BibliographyItemGlobalLabelTemplate)
  definition "Labeller for numbered bibliography entries"
}

// The Introduction itself carries no clause number; where it is
// subdivided, its subclauses are numbered 0.1, 0.2 (13.4).
LabelTemplate "IntroSubclauseLabelTemplate" {
  pattern = "0.%n"
  definition "Template for first level Introduction subclauses"
}

LabelTemplate "IntroSubclauseGlobalLabelTemplate" {
  pattern = "0.%n"
  definition "Template for global references to Introduction subclauses"
}

Labeller "IntroductionSubclauseLabeller" {
  id = "introduction_subclause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(IntroductionContext)
  type = "subclause"
  template = ref:(IntroSubclauseLabelTemplate)
  global_template = ref:(IntroSubclauseGlobalLabelTemplate)
  definition "Labeller for Introduction subclauses (0.1, 0.2, ...)"
}
`
export const ISO_IEC_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "clause",
      "id": "scope",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "general",
          "context": "ClauseContext"
        }
      ]
    },
    {
      "type": "clause",
      "id": "requirements",
      "context": "ClauseContext",
      "children": [
        {
          "type": "figure",
          "id": "fig_arch"
        },
        {
          "type": "table",
          "id": "tab_params"
        },
        {
          "type": "formula",
          "id": "form_load"
        },
        {
          "type": "list",
          "id": "list_config",
          "context": "ListContext",
          "children": [
            {
              "type": "list_item_ordered_level1",
              "id": "li_a"
            }
          ]
        },
        {
          "type": "note",
          "id": "note_single"
        }
      ]
    },
    {
      "type": "clause",
      "id": "compliance",
      "context": "ClauseContext",
      "children": [
        {
          "type": "example",
          "id": "example_1"
        }
      ]
    },
    {
      "type": "annex",
      "id": "annex_a",
      "context": "AnnexContext",
      "children": [
        {
          "type": "clause",
          "id": "annex_a_intro",
          "context": "AnnexClauseContext",
          "children": [
            {
              "type": "figure",
              "id": "fig_a1",
              "children": [
                {
                  "type": "subfigure",
                  "id": "fig_a1_a"
                }
              ]
            },
            {
              "type": "table",
              "id": "tab_a1"
            }
          ]
        }
      ]
    },
    {
      "type": "annex",
      "id": "annex_b",
      "context": "AnnexContext"
    }
  ]
}`

export const ISA_SYNTAX_PROFILE_YAML = `---
# ISO/IEC Label Style Definition in YAML (mn112/1)
# Equivalent realization of iso_iec_label_style.lml

schema: mn112/1
instances:
# Main label style instance for ISO/IEC
- name: ISOIECLabelStyle
  type: LabelStyle
  properties:
    name: "ISO/IEC Label Style"
    definition: "The ISO/IEC label style originates from and implements the requirements of:\\n    * the ISO/IEC Directives, Part 2\\n    * the ISO House Style.\\n\\n    This style defines the labeling scheme used by ISO/IEC deliverables."
    # References to all labellers defined in this style
    labellers:
    - "id:clause_labeller"
    - "id:subclause_labeller"
    - "id:annex_labeller"
    - "id:annex_clause_labeller"
    - "id:annex_subclause_labeller"
    - "id:annex_note_labeller"
    - "id:annex_example_labeller"
    - "id:subclause_note_labeller"
    - "id:subclause_example_labeller"
    - "id:figure_labeller"
    - "id:annex_figure_labeller"
    - "id:subfigure_labeller"
    - "id:table_labeller"
    - "id:annex_table_labeller"
    - "id:figure_note_labeller"
    - "id:table_note_labeller"
    - "id:note_labeller"
    - "id:note_to_entry_labeller"
    - "id:example_labeller"
    - "id:formula_labeller"
    - "id:annex_formula_labeller"
    - "id:list_labeller"
    - "id:annex_list_labeller"
    - "id:unordered_list_item_labeller"
    - "id:ordered_list_item_level1_labeller"
    - "id:ordered_list_item_level2_labeller"
    - "id:ordered_list_item_level3_labeller"
    - "id:ordered_list_item_level4_labeller"
    - "id:footnote_labeller"
    - "id:bibliography_item_labeller"
    - "id:introduction_subclause_labeller"
    # References to all sequences used in this style
    sequences:
    - ref: DecimalNumericSequence
    - ref: AlphaLowerNumericSequence
    - ref: AlphaUpperNumericSequence
    - ref: RomanLowerNumericSequence
    # References to all templates used in this style
    templates:
    - ref: ClauseLabelTemplate
    - ref: ClauseGlobalLabelTemplate
    - ref: SubclauseLabelTemplate
    - ref: SubclauseGlobalLabelTemplate
    - ref: AnnexLabelTemplate
    - ref: AnnexGlobalLabelTemplate
    - ref: AnnexClauseLabelTemplate
    - ref: AnnexClauseGlobalLabelTemplate
    - ref: AnnexSubclauseLabelTemplate
    - ref: AnnexSubclauseGlobalLabelTemplate
    - ref: FigureLabelTemplate
    - ref: FigureGlobalLabelTemplate
    - ref: AnnexFigureLabelTemplate
    - ref: AnnexFigureGlobalLabelTemplate
    - ref: SubfigureLabelTemplate
    - ref: SubfigureGlobalLabelTemplate
    - ref: TableLabelTemplate
    - ref: TableGlobalLabelTemplate
    - ref: AnnexTableLabelTemplate
    - ref: AnnexTableGlobalLabelTemplate
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    - ref: NoteToEntryLabelTemplate
    - ref: NoteToEntryGlobalLabelTemplate
    - ref: FootnoteLabelTemplate
    - ref: FootnoteGlobalLabelTemplate
    - ref: BibliographyItemLabelTemplate
    - ref: BibliographyItemGlobalLabelTemplate
    - ref: IntroSubclauseLabelTemplate
    - ref: IntroSubclauseGlobalLabelTemplate
    - ref: ExampleSingleLabelTemplate
    - ref: ExampleMultipleLabelTemplate
    - ref: ExampleSingleGlobalLabelTemplate
    - ref: ExampleMultipleGlobalLabelTemplate
    - ref: FormulaLabelTemplate
    - ref: FormulaGlobalLabelTemplate
    - ref: AnnexFormulaLabelTemplate
    - ref: AnnexFormulaGlobalLabelTemplate
    - ref: ListLabelTemplate
    - ref: ListGlobalLabelTemplate
    - ref: AnnexListLabelTemplate
    - ref: AnnexListGlobalLabelTemplate
    - ref: UnorderedListItemLabelTemplate
    - ref: OrderedListItemLevel1LabelTemplate
    - ref: OrderedListItemLevel2LabelTemplate
    - ref: OrderedListItemLevel3LabelTemplate
    - ref: OrderedListItemLevel4LabelTemplate
    # References to all contexts used in this style
    contexts:
    - ref: DocumentContext
    - ref: ClauseContext
    - ref: SubclauseContext
    - ref: AnnexContext
    - ref: AnnexClauseContext
    - ref: ListContext
    - ref: FigureContext
    - ref: TableContext
    - ref: TermEntryContext
    - ref: BibliographyContext
    - ref: IntroductionContext

# Define the document context
- name: DocumentContext
  type: LabelContext
  properties:
    name: "document"
    definition: "Top-level document context for ISO/IEC documents"

# Clause labeling
- name: ClauseContext
  type: LabelContext
  properties:
    name: "clause"
    parent: {ref: DocumentContext}
    definition: "Context for clauses within the main document"

- name: SubclauseContext
  type: LabelContext
  properties:
    name: "subclause"
    parent: {ref: ClauseContext}
    definition: "Context for subclauses within clauses"

# Clause templates
- name: ClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: "Template for local clause references"

- name: ClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Clause %n"
    definition: "Template for global clause references"

- name: ClauseLabeller
  type: Labeller
  properties:
    id: "clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "clause"
    template: {ref: ClauseLabelTemplate}
    global_template: {ref: ClauseGlobalLabelTemplate}
    definition: "Labeller for clauses in the main document"

# Subclause templates
- name: SubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for local subclause references"

- name: SubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for global subclause references"

- name: SubclauseLabeller
  type: Labeller
  properties:
    id: "subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    parent: {ref: ClauseLabeller}
    type: "subclause"
    template: {ref: SubclauseLabelTemplate}
    global_template: {ref: SubclauseGlobalLabelTemplate}
    definition: "Labeller for subclauses within clauses"

# Annex labeling
- name: AnnexContext
  type: LabelContext
  properties:
    name: "annex"
    parent: {ref: DocumentContext}
    definition: "Context for annexes within the document"

- name: AnnexClauseContext
  type: LabelContext
  properties:
    name: "annex_clause"
    parent: {ref: AnnexContext}
    definition: "Context for clauses within annexes"

- name: AnnexLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Annex %n"
    definition: "Template for local annex references"

- name: AnnexGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Annex %n"
    definition: "Template for global annex references"

- name: AnnexLabeller
  type: Labeller
  properties:
    id: "annex_labeller"
    sequence: {ref: AlphaUpperNumericSequence}
    context: {ref: DocumentContext}
    type: "annex"
    template: {ref: AnnexLabelTemplate}
    global_template: {ref: AnnexGlobalLabelTemplate}
    definition: "Labeller for annexes in the document"

- name: AnnexClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for local annex clause references"

- name: AnnexClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Clause %pn.%n"
    definition: "Template for global annex clause references"

- name: AnnexClauseLabeller
  type: Labeller
  properties:
    id: "annex_clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "clause"
    template: {ref: AnnexClauseLabelTemplate}
    global_template: {ref: AnnexClauseGlobalLabelTemplate}
    definition: "Labeller for clauses within annexes"

# Annex subclauses: annex clause descendants label hierarchically
# (A.1.1, A.1.1.1), per the ISO/IEC Directives Part 2.
- name: AnnexSubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for local annex subclause references"

- name: AnnexSubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: "Template for global annex subclause references"

- name: AnnexSubclauseLabeller
  type: Labeller
  properties:
    id: "annex_subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexClauseContext}
    parent: {ref: AnnexClauseLabeller}
    type: "subclause"
    template: {ref: AnnexSubclauseLabelTemplate}
    global_template: {ref: AnnexSubclauseGlobalLabelTemplate}
    definition: "Labeller for subclauses within annex clauses"

# Notes and examples inside annexes: bound to the annex clause context
# so they label (and restart per annex clause) instead of falling
# through to the main-document labellers.
- name: AnnexNoteLabeller
  type: Labeller
  properties:
    id: "annex_note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexClauseContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes within annex clauses"

- name: AnnexExampleLabeller
  type: Labeller
  properties:
    id: "annex_example_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexClauseContext}
    type: "example"
    template:
    - ref: ExampleSingleLabelTemplate
    - ref: ExampleMultipleLabelTemplate
    global_template:
    - ref: ExampleSingleGlobalLabelTemplate
    - ref: ExampleMultipleGlobalLabelTemplate
    definition: "Labeller for examples within annex clauses"


# Figure labeling
- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %n"
    definition: "Template for local figure references in the main document"

- name: FigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %n"
    definition: "Template for global figure references in the main document"

- name: FigureLabeller
  type: Labeller
  properties:
    id: "figure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "figure"
    template: {ref: FigureLabelTemplate}
    global_template: {ref: FigureGlobalLabelTemplate}
    definition: "Labeller for figures in the main document"

- name: AnnexFigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %pn.%n"
    definition: "Template for local figure references in annexes"

- name: AnnexFigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %pn.%n"
    definition: "Template for global figure references in annexes"

- name: AnnexFigureLabeller
  type: Labeller
  properties:
    id: "annex_figure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "figure"
    template: {ref: AnnexFigureLabelTemplate}
    global_template: {ref: AnnexFigureGlobalLabelTemplate}
    definition: "Labeller for figures in annexes"

# Subfigure labeling
- name: SubfigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %pn %n)"
    definition: "Template for local subfigure references"

- name: SubfigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %pn %n)"
    definition: "Template for global subfigure references"

- name: SubfigureLabeller
  type: Labeller
  properties:
    id: "subfigure_labeller"
    sequence: {ref: AlphaLowerNumericSequence}
    context: {ref: DocumentContext}
    parent: {ref: FigureLabeller}
    type: "subfigure"
    template: {ref: SubfigureLabelTemplate}
    global_template: {ref: SubfigureGlobalLabelTemplate}
    definition: "Labeller for subfigures in the document"

# Table labeling
- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %n"
    definition: "Template for local table references in the main document"

- name: TableGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %n"
    definition: "Template for global table references in the main document"

- name: TableLabeller
  type: Labeller
  properties:
    id: "table_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "table"
    template: {ref: TableLabelTemplate}
    global_template: {ref: TableGlobalLabelTemplate}
    definition: "Labeller for tables in the main document"

- name: AnnexTableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %pn.%n"
    definition: "Template for local table references in annexes"

- name: AnnexTableGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %pn.%n"
    definition: "Template for global table references in annexes"

- name: AnnexTableLabeller
  type: Labeller
  properties:
    id: "annex_table_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "table"
    template: {ref: AnnexTableLabelTemplate}
    global_template: {ref: AnnexTableGlobalLabelTemplate}
    definition: "Labeller for tables in annexes"

# Note labeling
- name: NoteSingleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "NOTE"
    definition: "Template for single note references"

- name: NoteMultipleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "NOTE %n"
    definition: "Template for multiple note references"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: NoteSingleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, NOTE"
    definition: "Template for global single note references"

- name: NoteMultipleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, NOTE %n"
    definition: "Template for global multiple note references"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: NoteLabeller
  type: Labeller
  properties:
    id: "note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes in clauses with conditional templates based on note count"

# Notes count per subdivision: the numbering restarts for each new
# clause or subclause (24.3, Table 8), so notes inside subclauses bind
# to SubclauseContext rather than continuing the enclosing clause's
# counter.
- name: SubclauseNoteLabeller
  type: Labeller
  properties:
    id: "subclause_note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: SubclauseContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes within subclauses (counter restarts per subclause)"


# Example labeling
- name: ExampleSingleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "EXAMPLE"
    definition: "Template for single example references"

- name: ExampleMultipleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "EXAMPLE %n"
    definition: "Template for multiple example references"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: ExampleSingleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, EXAMPLE"
    definition: "Template for global single example references"

- name: ExampleMultipleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, EXAMPLE %n"
    definition: "Template for global multiple example references"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: ExampleLabeller
  type: Labeller
  properties:
    id: "example_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "example"
    template:
    - ref: ExampleSingleLabelTemplate
    - ref: ExampleMultipleLabelTemplate
    global_template:
    - ref: ExampleSingleGlobalLabelTemplate
    - ref: ExampleMultipleGlobalLabelTemplate
    definition: "Labeller for examples in clauses with conditional templates based on example count"

# Examples count per subdivision like notes (25.3).
- name: SubclauseExampleLabeller
  type: Labeller
  properties:
    id: "subclause_example_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: SubclauseContext}
    type: "example"
    template:
    - ref: ExampleSingleLabelTemplate
    - ref: ExampleMultipleLabelTemplate
    global_template:
    - ref: ExampleSingleGlobalLabelTemplate
    - ref: ExampleMultipleGlobalLabelTemplate
    definition: "Labeller for examples within subclauses (counter restarts per subclause)"


# Formula labeling
- name: FormulaLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%n)"
    definition: "Template for local formula references in the main document"

- name: FormulaGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Formula (%n)"
    definition: "Template for global formula references in the main document"

- name: FormulaLabeller
  type: Labeller
  properties:
    id: "formula_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "formula"
    template: {ref: FormulaLabelTemplate}
    global_template: {ref: FormulaGlobalLabelTemplate}
    definition: "Labeller for formulas in the main document"

- name: AnnexFormulaLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%pn.%n)"
    definition: "Template for local formula references in annexes"

- name: AnnexFormulaGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Formula (%pn.%n)"
    definition: "Template for global formula references in annexes"

- name: AnnexFormulaLabeller
  type: Labeller
  properties:
    id: "annex_formula_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "formula"
    template: {ref: AnnexFormulaLabelTemplate}
    global_template: {ref: AnnexFormulaGlobalLabelTemplate}
    definition: "Labeller for formulas in annexes"

# List labeling
- name: ListContext
  type: LabelContext
  properties:
    name: "list"
    parent: {ref: ClauseContext}
    definition: "Context for lists within clauses"

- name: ListLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "List %n"
    definition: "Template for local list references in the main document"

- name: ListGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "List %n"
    definition: "Template for global list references in the main document"

- name: ListLabeller
  type: Labeller
  properties:
    id: "list_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "list"
    template: {ref: ListLabelTemplate}
    global_template: {ref: ListGlobalLabelTemplate}
    definition: "Labeller for lists in the main document"

- name: AnnexListLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "List %pn.%n"
    definition: "Template for local list references in annexes"

- name: AnnexListGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "List %pn.%n"
    definition: "Template for global list references in annexes"

- name: AnnexListLabeller
  type: Labeller
  properties:
    id: "annex_list_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "list"
    template: {ref: AnnexListLabelTemplate}
    global_template: {ref: AnnexListGlobalLabelTemplate}
    definition: "Labeller for lists in annexes"

# List item labeling - unordered
- name: UnorderedListItemLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "—"
    definition: "Template for unordered list items at all levels"

- name: UnorderedListItemLabeller
  type: Labeller
  properties:
    id: "unordered_list_item_labeller"
    sequence: {ref: DecimalNumericSequence}  # Not used but required
    context: {ref: ListContext}
    type: "list_item_unordered"
    template: {ref: UnorderedListItemLabelTemplate}
    definition: "Labeller for unordered list items"

# List item labeling - ordered, level 1 (a), b), c)...)
- name: OrderedListItemLevel1LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: "Template for first level ordered list items"

- name: OrderedListItemLevel1Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level1_labeller"
    sequence: {ref: AlphaLowerNumericSequence}
    context: {ref: ListContext}
    type: "list_item_ordered_level1"
    template: {ref: OrderedListItemLevel1LabelTemplate}
    definition: "Labeller for first level ordered list items"

# List item labeling - ordered, level 2 (1), 2), 3)...)
- name: OrderedListItemLevel2LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: "Template for second level ordered list items"

- name: OrderedListItemLevel2Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level2_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ListContext}
    parent: {ref: OrderedListItemLevel1Labeller}
    type: "list_item_ordered_level2"
    template: {ref: OrderedListItemLevel2LabelTemplate}
    definition: "Labeller for second level ordered list items"

# List item labeling - ordered, level 3 (i), ii), iii)...)
- name: OrderedListItemLevel3LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: "Template for third level ordered list items"

- name: OrderedListItemLevel3Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level3_labeller"
    sequence: {ref: RomanLowerNumericSequence}
    context: {ref: ListContext}
    parent: {ref: OrderedListItemLevel2Labeller}
    type: "list_item_ordered_level3"
    template: {ref: OrderedListItemLevel3LabelTemplate}
    definition: "Labeller for third level ordered list items"

# List item labeling - ordered, level 4 (a), b), c)... - repeats first level)
- name: OrderedListItemLevel4LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"
    definition: "Template for fourth level ordered list items"

- name: OrderedListItemLevel4Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level4_labeller"
    sequence: {ref: AlphaLowerNumericSequence}
    context: {ref: ListContext}
    parent: {ref: OrderedListItemLevel3Labeller}
    type: "list_item_ordered_level4"
    template: {ref: OrderedListItemLevel4LabelTemplate}
    definition: "Labeller for fourth level ordered list items"

# Labeling categories required by the ISO/IEC Directives, Part 2 that
# bind to their own element context rather than the text of a clause:
# notes to figures (28.5.4), notes to tables (29.5.1), notes to
# terminological entries (16.5.9), footnotes (26.3), numbered
# bibliography entries (21.4) and Introduction subclauses (13.4).

- name: FigureContext
  type: LabelContext
  properties:
    name: "figure"
    parent: {ref: DocumentContext}
    definition: "Context for figures and the notes they carry"

- name: TableContext
  type: LabelContext
  properties:
    name: "table"
    parent: {ref: DocumentContext}
    definition: "Context for tables and the notes they carry"

- name: TermEntryContext
  type: LabelContext
  properties:
    name: "term_entry"
    parent: {ref: ClauseContext}
    definition: "Context for terminological entries within the terms clause"

- name: BibliographyContext
  type: LabelContext
  properties:
    name: "bibliography"
    parent: {ref: DocumentContext}
    definition: "Context for the bibliography and its numbered entries"

- name: IntroductionContext
  type: LabelContext
  properties:
    name: "introduction"
    parent: {ref: DocumentContext}
    definition: "Context for the unnumbered Introduction and its numbered subclauses"

# Notes to figures number independently from the notes to the text and
# restart for each new figure; a single note is unnumbered (28.5.4).
- name: FigureNoteLabeller
  type: Labeller
  properties:
    id: "figure_note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: FigureContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes within figures (counter restarts per figure)"

# Notes to tables follow the same rules as notes to figures (29.5.1).
- name: TableNoteLabeller
  type: Labeller
  properties:
    id: "table_note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: TableContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    definition: "Labeller for notes within tables (counter restarts per table)"

# Notes to entry are always numbered, even when a single one, and
# restart within each terminological entry (16.5.9).
- name: NoteToEntryLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Note %n to entry"
    definition: "Template for notes to terminological entries"

- name: NoteToEntryGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, Note %n to entry"
    definition: "Template for global references to notes to terminological entries"

- name: NoteToEntryLabeller
  type: Labeller
  properties:
    id: "note_to_entry_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: TermEntryContext}
    type: "note"
    template: {ref: NoteToEntryLabelTemplate}
    global_template: {ref: NoteToEntryGlobalLabelTemplate}
    definition: "Labeller for notes to terminological entries (always numbered)"

# Footnotes are numbered sequentially throughout the document; the
# designation is the bare number (26.3, 26.4).
- name: FootnoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: "Template for footnote designations"

- name: FootnoteGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: "Template for global references to footnotes"

- name: FootnoteLabeller
  type: Labeller
  properties:
    id: "footnote_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "footnote"
    template: {ref: FootnoteLabelTemplate}
    global_template: {ref: FootnoteGlobalLabelTemplate}
    definition: "Labeller for footnotes (sequential throughout the document)"

# Bibliography entries may be numbered to simplify cross-referencing;
# the reference form is the bracketed number (21.4).
- name: BibliographyItemLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "[%n]"
    definition: "Template for numbered bibliography entries"

- name: BibliographyItemGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "[%n]"
    definition: "Template for global references to numbered bibliography entries"

- name: BibliographyItemLabeller
  type: Labeller
  properties:
    id: "bibliography_item_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: BibliographyContext}
    type: "bibliography_item"
    template: {ref: BibliographyItemLabelTemplate}
    global_template: {ref: BibliographyItemGlobalLabelTemplate}
    definition: "Labeller for numbered bibliography entries"

# The Introduction itself carries no clause number; where it is
# subdivided, its subclauses are numbered 0.1, 0.2 (13.4).
- name: IntroSubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "0.%n"
    definition: "Template for first level Introduction subclauses"

- name: IntroSubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "0.%n"
    definition: "Template for global references to Introduction subclauses"

- name: IntroductionSubclauseLabeller
  type: Labeller
  properties:
    id: "introduction_subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: IntroductionContext}
    type: "subclause"
    template: {ref: IntroSubclauseLabelTemplate}
    global_template: {ref: IntroSubclauseGlobalLabelTemplate}
    definition: "Labeller for Introduction subclauses (0.1, 0.2, ...)"
`
export const ISA_SYNTAX_PROFILE_LML = `// isa body-statement realization of the ISO/IEC label style —
// the conformance vector for the unified LML grammar (instance "Name" { isa Type; }).
// ISO/IEC Label Style Definition in LutaML
// Based on LADL specification in document.adoc

// Main label style instance for ISO/IEC
instance "ISOIECLabelStyle" { isa LabelStyle;
  name = "ISO/IEC Label Style"
  definition {
    The ISO/IEC label style originates from and implements the requirements of:
    * the ISO/IEC Directives, Part 2
    * the ISO House Style.

    This style defines the labeling scheme used by ISO/IEC deliverables.
  }

  // References to all labellers defined in this style
  labellers = [
    "id:clause_labeller",
    "id:subclause_labeller",
    "id:annex_labeller",
    "id:annex_clause_labeller",
    "id:annex_subclause_labeller",
    "id:annex_note_labeller",
    "id:annex_example_labeller",
    "id:subclause_note_labeller",
    "id:subclause_example_labeller",
    "id:figure_labeller",
    "id:annex_figure_labeller",
    "id:subfigure_labeller",
    "id:table_labeller",
    "id:annex_table_labeller",
    "id:figure_note_labeller",
    "id:table_note_labeller",
    "id:note_labeller",
    "id:note_to_entry_labeller",
    "id:example_labeller",
    "id:formula_labeller",
    "id:annex_formula_labeller",
    "id:list_labeller",
    "id:annex_list_labeller",
    "id:unordered_list_item_labeller",
    "id:ordered_list_item_level1_labeller",
    "id:ordered_list_item_level2_labeller",
    "id:ordered_list_item_level3_labeller",
    "id:ordered_list_item_level4_labeller",
    "id:footnote_labeller",
    "id:bibliography_item_labeller",
    "id:introduction_subclause_labeller"
  ]

  // References to all sequences used in this style
  sequences = [
    ref:(DecimalNumericSequence),
    ref:(AlphaLowerNumericSequence),
    ref:(AlphaUpperNumericSequence),
    ref:(RomanLowerNumericSequence)
  ]

  // References to all templates used in this style
  templates = [
    ref:(ClauseLabelTemplate),
    ref:(ClauseGlobalLabelTemplate),
    ref:(SubclauseLabelTemplate),
    ref:(SubclauseGlobalLabelTemplate),
    ref:(AnnexLabelTemplate),
    ref:(AnnexGlobalLabelTemplate),
    ref:(AnnexClauseLabelTemplate),
    ref:(AnnexClauseGlobalLabelTemplate),
    ref:(AnnexSubclauseLabelTemplate),
    ref:(AnnexSubclauseGlobalLabelTemplate),
    ref:(FigureLabelTemplate),
    ref:(FigureGlobalLabelTemplate),
    ref:(AnnexFigureLabelTemplate),
    ref:(AnnexFigureGlobalLabelTemplate),
    ref:(SubfigureLabelTemplate),
    ref:(SubfigureGlobalLabelTemplate),
    ref:(TableLabelTemplate),
    ref:(TableGlobalLabelTemplate),
    ref:(AnnexTableLabelTemplate),
    ref:(AnnexTableGlobalLabelTemplate),
    ref:(NoteSingleLabelTemplate),
    ref:(NoteMultipleLabelTemplate),
    ref:(NoteSingleGlobalLabelTemplate),
    ref:(NoteMultipleGlobalLabelTemplate),
    ref:(NoteToEntryLabelTemplate),
    ref:(NoteToEntryGlobalLabelTemplate),
    ref:(FootnoteLabelTemplate),
    ref:(FootnoteGlobalLabelTemplate),
    ref:(BibliographyItemLabelTemplate),
    ref:(BibliographyItemGlobalLabelTemplate),
    ref:(IntroSubclauseLabelTemplate),
    ref:(IntroSubclauseGlobalLabelTemplate),
    ref:(ExampleSingleLabelTemplate),
    ref:(ExampleMultipleLabelTemplate),
    ref:(ExampleSingleGlobalLabelTemplate),
    ref:(ExampleMultipleGlobalLabelTemplate),
    ref:(FormulaLabelTemplate),
    ref:(FormulaGlobalLabelTemplate),
    ref:(AnnexFormulaLabelTemplate),
    ref:(AnnexFormulaGlobalLabelTemplate),
    ref:(ListLabelTemplate),
    ref:(ListGlobalLabelTemplate),
    ref:(AnnexListLabelTemplate),
    ref:(AnnexListGlobalLabelTemplate),
    ref:(UnorderedListItemLabelTemplate),
    ref:(OrderedListItemLevel1LabelTemplate),
    ref:(OrderedListItemLevel2LabelTemplate),
    ref:(OrderedListItemLevel3LabelTemplate),
    ref:(OrderedListItemLevel4LabelTemplate)
  ]

  // References to all contexts used in this style
  contexts = [
    ref:(DocumentContext),
    ref:(ClauseContext),
    ref:(SubclauseContext),
    ref:(AnnexContext),
    ref:(AnnexClauseContext),
    ref:(ListContext),
    ref:(FigureContext),
    ref:(TableContext),
    ref:(TermEntryContext),
    ref:(BibliographyContext),
    ref:(IntroductionContext)
  ]
}

// Define the document context
instance "DocumentContext" { isa LabelContext;
  name = "document"
  definition "Top-level document context for ISO/IEC documents"
}

// Clause labeling
instance "ClauseContext" { isa LabelContext;
  name = "clause"
  parent = ref:(DocumentContext)
  definition "Context for clauses within the main document"
}

instance "SubclauseContext" { isa LabelContext;
  name = "subclause"
  parent = ref:(ClauseContext)
  definition "Context for subclauses within clauses"
}

// Clause templates
instance "ClauseLabelTemplate" { isa LabelTemplate;
  pattern = "%n"
  definition "Template for local clause references"
}

instance "ClauseGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "Clause %n"
  definition "Template for global clause references"
}

instance "ClauseLabeller" { isa Labeller;
  id = "clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "clause"
  template = ref:(ClauseLabelTemplate)
  global_template = ref:(ClauseGlobalLabelTemplate)
  definition "Labeller for clauses in the main document"
}

// Subclause templates
instance "SubclauseLabelTemplate" { isa LabelTemplate;
  pattern = "%pn.%n"
  definition "Template for local subclause references"
}

instance "SubclauseGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "%pn.%n"
  definition "Template for global subclause references"
}

instance "SubclauseLabeller" { isa Labeller;
  id = "subclause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  parent = ref:(ClauseLabeller)
  type = "subclause"
  template = ref:(SubclauseLabelTemplate)
  global_template = ref:(SubclauseGlobalLabelTemplate)
  definition "Labeller for subclauses within clauses"
}

// Annex labeling
instance "AnnexContext" { isa LabelContext;
  name = "annex"
  parent = ref:(DocumentContext)
  definition "Context for annexes within the document"
}

instance "AnnexClauseContext" { isa LabelContext;
  name = "annex_clause"
  parent = ref:(AnnexContext)
  definition "Context for clauses within annexes"
}

instance "AnnexLabelTemplate" { isa LabelTemplate;
  pattern = "Annex %n"
  definition "Template for local annex references"
}

instance "AnnexGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "Annex %n"
  definition "Template for global annex references"
}

instance "AnnexLabeller" { isa Labeller;
  id = "annex_labeller"
  sequence = ref:(AlphaUpperNumericSequence)
  context = ref:(DocumentContext)
  type = "annex"
  template = ref:(AnnexLabelTemplate)
  global_template = ref:(AnnexGlobalLabelTemplate)
  definition "Labeller for annexes in the document"
}

instance "AnnexClauseLabelTemplate" { isa LabelTemplate;
  pattern = "%pn.%n"
  definition "Template for local annex clause references"
}

instance "AnnexClauseGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "Clause %pn.%n"
  definition "Template for global annex clause references"
}

instance "AnnexClauseLabeller" { isa Labeller;
  id = "annex_clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "clause"
  template = ref:(AnnexClauseLabelTemplate)
  global_template = ref:(AnnexClauseGlobalLabelTemplate)
  definition "Labeller for clauses within annexes"
}

// Annex subclauses: annex clause descendants label hierarchically
// (A.1.1, A.1.1.1), per the ISO/IEC Directives Part 2.
instance "AnnexSubclauseLabelTemplate" { isa LabelTemplate;
  pattern = "%pn.%n"
  definition "Template for local annex subclause references"
}

instance "AnnexSubclauseGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "%pn.%n"
  definition "Template for global annex subclause references"
}

instance "AnnexSubclauseLabeller" { isa Labeller;
  id = "annex_subclause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexClauseContext)
  parent = ref:(AnnexClauseLabeller)
  type = "subclause"
  template = ref:(AnnexSubclauseLabelTemplate)
  global_template = ref:(AnnexSubclauseGlobalLabelTemplate)
  definition "Labeller for subclauses within annex clauses"
}

// Notes and examples inside annexes: bound to the annex clause context
// so they label (and restart per annex clause) instead of falling
// through to the main-document labellers.
instance "AnnexNoteLabeller" { isa Labeller;
  id = "annex_note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexClauseContext)
  type = "note"
  template = [ref:(NoteSingleLabelTemplate), ref:(NoteMultipleLabelTemplate)]
  global_template = [ref:(NoteSingleGlobalLabelTemplate), ref:(NoteMultipleGlobalLabelTemplate)]
  definition "Labeller for notes within annex clauses"
}

instance "AnnexExampleLabeller" { isa Labeller;
  id = "annex_example_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexClauseContext)
  type = "example"
  template = [ref:(ExampleSingleLabelTemplate), ref:(ExampleMultipleLabelTemplate)]
  global_template = [ref:(ExampleSingleGlobalLabelTemplate), ref:(ExampleMultipleGlobalLabelTemplate)]
  definition "Labeller for examples within annex clauses"
}

// Figure labeling
instance "FigureLabelTemplate" { isa LabelTemplate;
  pattern = "Figure %n"
  definition "Template for local figure references in the main document"
}

instance "FigureGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "Figure %n"
  definition "Template for global figure references in the main document"
}

instance "FigureLabeller" { isa Labeller;
  id = "figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "figure"
  template = ref:(FigureLabelTemplate)
  global_template = ref:(FigureGlobalLabelTemplate)
  definition "Labeller for figures in the main document"
}

instance "AnnexFigureLabelTemplate" { isa LabelTemplate;
  pattern = "Figure %pn.%n"
  definition "Template for local figure references in annexes"
}

instance "AnnexFigureGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "Figure %pn.%n"
  definition "Template for global figure references in annexes"
}

instance "AnnexFigureLabeller" { isa Labeller;
  id = "annex_figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "figure"
  template = ref:(AnnexFigureLabelTemplate)
  global_template = ref:(AnnexFigureGlobalLabelTemplate)
  definition "Labeller for figures in annexes"
}

// Subfigure labeling
instance "SubfigureLabelTemplate" { isa LabelTemplate;
  pattern = "Figure %pn %n)"
  definition "Template for local subfigure references"
}

instance "SubfigureGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "Figure %pn %n)"
  definition "Template for global subfigure references"
}

instance "SubfigureLabeller" { isa Labeller;
  id = "subfigure_labeller"
  sequence = ref:(AlphaLowerNumericSequence)
  context = ref:(DocumentContext)
  parent = ref:(FigureLabeller)
  type = "subfigure"
  template = ref:(SubfigureLabelTemplate)
  global_template = ref:(SubfigureGlobalLabelTemplate)
  definition "Labeller for subfigures in the document"
}

// Table labeling
instance "TableLabelTemplate" { isa LabelTemplate;
  pattern = "Table %n"
  definition "Template for local table references in the main document"
}

instance "TableGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "Table %n"
  definition "Template for global table references in the main document"
}

instance "TableLabeller" { isa Labeller;
  id = "table_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "table"
  template = ref:(TableLabelTemplate)
  global_template = ref:(TableGlobalLabelTemplate)
  definition "Labeller for tables in the main document"
}

instance "AnnexTableLabelTemplate" { isa LabelTemplate;
  pattern = "Table %pn.%n"
  definition "Template for local table references in annexes"
}

instance "AnnexTableGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "Table %pn.%n"
  definition "Template for global table references in annexes"
}

instance "AnnexTableLabeller" { isa Labeller;
  id = "annex_table_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "table"
  template = ref:(AnnexTableLabelTemplate)
  global_template = ref:(AnnexTableGlobalLabelTemplate)
  definition "Labeller for tables in annexes"
}

// Note labeling
instance "NoteSingleLabelTemplate" { isa LabelTemplate;
  pattern = "NOTE"
  definition "Template for single note references"
}

instance "NoteMultipleLabelTemplate" { isa LabelTemplate;
  pattern = "NOTE %n"
  definition "Template for multiple note references"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

instance "NoteSingleGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "%parent, NOTE"
  definition "Template for global single note references"
}

instance "NoteMultipleGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "%parent, NOTE %n"
  definition "Template for global multiple note references"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

instance "NoteLabeller" { isa Labeller;
  id = "note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  type = "note"
  template = [ref:(NoteSingleLabelTemplate), ref:(NoteMultipleLabelTemplate)]
  global_template = [ref:(NoteSingleGlobalLabelTemplate), ref:(NoteMultipleGlobalLabelTemplate)]
  definition "Labeller for notes in clauses with conditional templates based on note count"
}

// Notes count per subdivision: the numbering restarts for each new
// clause or subclause (24.3, Table 8), so notes inside subclauses bind
// to SubclauseContext rather than continuing the enclosing clause's
// counter.
instance "SubclauseNoteLabeller" { isa Labeller;
  id = "subclause_note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(SubclauseContext)
  type = "note"
  template = [ref:(NoteSingleLabelTemplate), ref:(NoteMultipleLabelTemplate)]
  global_template = [ref:(NoteSingleGlobalLabelTemplate), ref:(NoteMultipleGlobalLabelTemplate)]
  definition "Labeller for notes within subclauses (counter restarts per subclause)"
}

// Example labeling
instance "ExampleSingleLabelTemplate" { isa LabelTemplate;
  pattern = "EXAMPLE"
  definition "Template for single example references"
}

instance "ExampleMultipleLabelTemplate" { isa LabelTemplate;
  pattern = "EXAMPLE %n"
  definition "Template for multiple example references"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

instance "ExampleSingleGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "%parent, EXAMPLE"
  definition "Template for global single example references"
}

instance "ExampleMultipleGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "%parent, EXAMPLE %n"
  definition "Template for global multiple example references"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

instance "ExampleLabeller" { isa Labeller;
  id = "example_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  type = "example"
  template = [ref:(ExampleSingleLabelTemplate), ref:(ExampleMultipleLabelTemplate)]
  global_template = [ref:(ExampleSingleGlobalLabelTemplate), ref:(ExampleMultipleGlobalLabelTemplate)]
  definition "Labeller for examples in clauses with conditional templates based on example count"
}

// Examples count per subdivision like notes (25.3).
instance "SubclauseExampleLabeller" { isa Labeller;
  id = "subclause_example_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(SubclauseContext)
  type = "example"
  template = [ref:(ExampleSingleLabelTemplate), ref:(ExampleMultipleLabelTemplate)]
  global_template = [ref:(ExampleSingleGlobalLabelTemplate), ref:(ExampleMultipleGlobalLabelTemplate)]
  definition "Labeller for examples within subclauses (counter restarts per subclause)"
}

// Formula labeling
instance "FormulaLabelTemplate" { isa LabelTemplate;
  pattern = "(%n)"
  definition "Template for local formula references in the main document"
}

instance "FormulaGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "Formula (%n)"
  definition "Template for global formula references in the main document"
}

instance "FormulaLabeller" { isa Labeller;
  id = "formula_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "formula"
  template = ref:(FormulaLabelTemplate)
  global_template = ref:(FormulaGlobalLabelTemplate)
  definition "Labeller for formulas in the main document"
}

instance "AnnexFormulaLabelTemplate" { isa LabelTemplate;
  pattern = "(%pn.%n)"
  definition "Template for local formula references in annexes"
}

instance "AnnexFormulaGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "Formula (%pn.%n)"
  definition "Template for global formula references in annexes"
}

instance "AnnexFormulaLabeller" { isa Labeller;
  id = "annex_formula_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "formula"
  template = ref:(AnnexFormulaLabelTemplate)
  global_template = ref:(AnnexFormulaGlobalLabelTemplate)
  definition "Labeller for formulas in annexes"
}

// List labeling
instance "ListContext" { isa LabelContext;
  name = "list"
  parent = ref:(ClauseContext)
  definition "Context for lists within clauses"
}

instance "ListLabelTemplate" { isa LabelTemplate;
  pattern = "List %n"
  definition "Template for local list references in the main document"
}

instance "ListGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "List %n"
  definition "Template for global list references in the main document"
}

instance "ListLabeller" { isa Labeller;
  id = "list_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  type = "list"
  template = ref:(ListLabelTemplate)
  global_template = ref:(ListGlobalLabelTemplate)
  definition "Labeller for lists in the main document"
}

instance "AnnexListLabelTemplate" { isa LabelTemplate;
  pattern = "List %pn.%n"
  definition "Template for local list references in annexes"
}

instance "AnnexListGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "List %pn.%n"
  definition "Template for global list references in annexes"
}

instance "AnnexListLabeller" { isa Labeller;
  id = "annex_list_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "list"
  template = ref:(AnnexListLabelTemplate)
  global_template = ref:(AnnexListGlobalLabelTemplate)
  definition "Labeller for lists in annexes"
}

// List item labeling - unordered
instance "UnorderedListItemLabelTemplate" { isa LabelTemplate;
  pattern = "—"
  definition "Template for unordered list items at all levels"
}

instance "UnorderedListItemLabeller" { isa Labeller;
  id = "unordered_list_item_labeller"
  sequence = ref:(DecimalNumericSequence)  // Not used but required
  context = ref:(ListContext)
  type = "list_item_unordered"
  template = ref:(UnorderedListItemLabelTemplate)
  definition "Labeller for unordered list items"
}

// List item labeling - ordered, level 1 (a), b), c)...)
instance "OrderedListItemLevel1LabelTemplate" { isa LabelTemplate;
  pattern = "%n)"
  definition "Template for first level ordered list items"
}

instance "OrderedListItemLevel1Labeller" { isa Labeller;
  id = "ordered_list_item_level1_labeller"
  sequence = ref:(AlphaLowerNumericSequence)
  context = ref:(ListContext)
  type = "list_item_ordered_level1"
  template = ref:(OrderedListItemLevel1LabelTemplate)
  definition "Labeller for first level ordered list items"
}

// List item labeling - ordered, level 2 (1), 2), 3)...)
instance "OrderedListItemLevel2LabelTemplate" { isa LabelTemplate;
  pattern = "%n)"
  definition "Template for second level ordered list items"
}

instance "OrderedListItemLevel2Labeller" { isa Labeller;
  id = "ordered_list_item_level2_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ListContext)
  parent = ref:(OrderedListItemLevel1Labeller)
  type = "list_item_ordered_level2"
  template = ref:(OrderedListItemLevel2LabelTemplate)
  definition "Labeller for second level ordered list items"
}

// List item labeling - ordered, level 3 (i), ii), iii)...)
instance "OrderedListItemLevel3LabelTemplate" { isa LabelTemplate;
  pattern = "%n)"
  definition "Template for third level ordered list items"
}

instance "OrderedListItemLevel3Labeller" { isa Labeller;
  id = "ordered_list_item_level3_labeller"
  sequence = ref:(RomanLowerNumericSequence)
  context = ref:(ListContext)
  parent = ref:(OrderedListItemLevel2Labeller)
  type = "list_item_ordered_level3"
  template = ref:(OrderedListItemLevel3LabelTemplate)
  definition "Labeller for third level ordered list items"
}

// List item labeling - ordered, level 4 (a), b), c)... - repeats first level)
instance "OrderedListItemLevel4LabelTemplate" { isa LabelTemplate;
  pattern = "%n)"
  definition "Template for fourth level ordered list items"
}

instance "OrderedListItemLevel4Labeller" { isa Labeller;
  id = "ordered_list_item_level4_labeller"
  sequence = ref:(AlphaLowerNumericSequence)
  context = ref:(ListContext)
  parent = ref:(OrderedListItemLevel3Labeller)
  type = "list_item_ordered_level4"
  template = ref:(OrderedListItemLevel4LabelTemplate)
  definition "Labeller for fourth level ordered list items"
}

// Labeling categories required by the ISO/IEC Directives, Part 2 that
// bind to their own element context rather than the text of a clause:
// notes to figures (28.5.4), notes to tables (29.5.1), notes to
// terminological entries (16.5.9), footnotes (26.3), numbered
// bibliography entries (21.4) and Introduction subclauses (13.4).

instance "FigureContext" { isa LabelContext;
  name = "figure"
  parent = ref:(DocumentContext)
  definition "Context for figures and the notes they carry"
}

instance "TableContext" { isa LabelContext;
  name = "table"
  parent = ref:(DocumentContext)
  definition "Context for tables and the notes they carry"
}

instance "TermEntryContext" { isa LabelContext;
  name = "term_entry"
  parent = ref:(ClauseContext)
  definition "Context for terminological entries within the terms clause"
}

instance "BibliographyContext" { isa LabelContext;
  name = "bibliography"
  parent = ref:(DocumentContext)
  definition "Context for the bibliography and its numbered entries"
}

instance "IntroductionContext" { isa LabelContext;
  name = "introduction"
  parent = ref:(DocumentContext)
  definition "Context for the unnumbered Introduction and its numbered subclauses"
}

// Notes to figures number independently from the notes to the text and
// restart for each new figure; a single note is unnumbered (28.5.4).
instance "FigureNoteLabeller" { isa Labeller;
  id = "figure_note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(FigureContext)
  type = "note"
  template = [ref:(NoteSingleLabelTemplate), ref:(NoteMultipleLabelTemplate)]
  global_template = [ref:(NoteSingleGlobalLabelTemplate), ref:(NoteMultipleGlobalLabelTemplate)]
  definition "Labeller for notes within figures (counter restarts per figure)"
}

// Notes to tables follow the same rules as notes to figures (29.5.1).
instance "TableNoteLabeller" { isa Labeller;
  id = "table_note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(TableContext)
  type = "note"
  template = [ref:(NoteSingleLabelTemplate), ref:(NoteMultipleLabelTemplate)]
  global_template = [ref:(NoteSingleGlobalLabelTemplate), ref:(NoteMultipleGlobalLabelTemplate)]
  definition "Labeller for notes within tables (counter restarts per table)"
}

// Notes to entry are always numbered, even when a single one, and
// restart within each terminological entry (16.5.9).
instance "NoteToEntryLabelTemplate" { isa LabelTemplate;
  pattern = "Note %n to entry"
  definition "Template for notes to terminological entries"
}

instance "NoteToEntryGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "%parent, Note %n to entry"
  definition "Template for global references to notes to terminological entries"
}

instance "NoteToEntryLabeller" { isa Labeller;
  id = "note_to_entry_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(TermEntryContext)
  type = "note"
  template = ref:(NoteToEntryLabelTemplate)
  global_template = ref:(NoteToEntryGlobalLabelTemplate)
  definition "Labeller for notes to terminological entries (always numbered)"
}

// Footnotes are numbered sequentially throughout the document; the
// designation is the bare number (26.3, 26.4).
instance "FootnoteLabelTemplate" { isa LabelTemplate;
  pattern = "%n"
  definition "Template for footnote designations"
}

instance "FootnoteGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "%n"
  definition "Template for global references to footnotes"
}

instance "FootnoteLabeller" { isa Labeller;
  id = "footnote_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "footnote"
  template = ref:(FootnoteLabelTemplate)
  global_template = ref:(FootnoteGlobalLabelTemplate)
  definition "Labeller for footnotes (sequential throughout the document)"
}

// Bibliography entries may be numbered to simplify cross-referencing;
// the reference form is the bracketed number (21.4).
instance "BibliographyItemLabelTemplate" { isa LabelTemplate;
  pattern = "[%n]"
  definition "Template for numbered bibliography entries"
}

instance "BibliographyItemGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "[%n]"
  definition "Template for global references to numbered bibliography entries"
}

instance "BibliographyItemLabeller" { isa Labeller;
  id = "bibliography_item_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(BibliographyContext)
  type = "bibliography_item"
  template = ref:(BibliographyItemLabelTemplate)
  global_template = ref:(BibliographyItemGlobalLabelTemplate)
  definition "Labeller for numbered bibliography entries"
}

// The Introduction itself carries no clause number; where it is
// subdivided, its subclauses are numbered 0.1, 0.2 (13.4).
instance "IntroSubclauseLabelTemplate" { isa LabelTemplate;
  pattern = "0.%n"
  definition "Template for first level Introduction subclauses"
}

instance "IntroSubclauseGlobalLabelTemplate" { isa LabelTemplate;
  pattern = "0.%n"
  definition "Template for global references to Introduction subclauses"
}

instance "IntroductionSubclauseLabeller" { isa Labeller;
  id = "introduction_subclause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(IntroductionContext)
  type = "subclause"
  template = ref:(IntroSubclauseLabelTemplate)
  global_template = ref:(IntroSubclauseGlobalLabelTemplate)
  definition "Labeller for Introduction subclauses (0.1, 0.2, ...)"
}
`
export const ISA_SYNTAX_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "clause",
      "id": "scope",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "general",
          "context": "ClauseContext"
        }
      ]
    },
    {
      "type": "clause",
      "id": "requirements",
      "context": "ClauseContext",
      "children": [
        {
          "type": "figure",
          "id": "fig_arch"
        },
        {
          "type": "table",
          "id": "tab_params"
        },
        {
          "type": "formula",
          "id": "form_load"
        },
        {
          "type": "list",
          "id": "list_config",
          "context": "ListContext",
          "children": [
            {
              "type": "list_item_ordered_level1",
              "id": "li_a"
            }
          ]
        },
        {
          "type": "note",
          "id": "note_single"
        }
      ]
    },
    {
      "type": "clause",
      "id": "compliance",
      "context": "ClauseContext",
      "children": [
        {
          "type": "example",
          "id": "example_1"
        }
      ]
    },
    {
      "type": "annex",
      "id": "annex_a",
      "context": "AnnexContext",
      "children": [
        {
          "type": "clause",
          "id": "annex_a_intro",
          "context": "AnnexClauseContext",
          "children": [
            {
              "type": "figure",
              "id": "fig_a1",
              "children": [
                {
                  "type": "subfigure",
                  "id": "fig_a1_a"
                }
              ]
            },
            {
              "type": "table",
              "id": "tab_a1"
            }
          ]
        }
      ]
    },
    {
      "type": "annex",
      "id": "annex_b",
      "context": "AnnexContext"
    }
  ]
}`

export const PARENT_SEPARATOR_PROFILE_YAML = `schema: mn112/1
instances:
- name: ParentSeparatorLabelStyle
  type: LabelStyle
  properties:
    name: "Parent Separator Label Style"
    definition: "Labeller#parent_separator: assets join their parent's path with a hyphen while clause levels stay dotted."
    labellers:
    - id:clause_labeller
    - id:subclause_labeller
    - id:annex_labeller
    - id:annex_clause_labeller
    - id:clause_figure_labeller
    - id:annex_figure_labeller
    - id:figure_labeller
    - id:subfigure_labeller
    - id:clause_table_labeller
    - id:subtable_labeller
    sequences:
    - ref: AlphaUpperNumericSequence
    - ref: DecimalNumericSequence
    templates:
    - ref: PlainTemplate
    - ref: ChildTemplate
    - ref: AssetTemplate
    - ref: PathTemplate
    contexts:
    - ref: DocumentContext
    - ref: ClauseContext
    - ref: AnnexContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: "document"
    definition: "Top-level document context"
- name: ClauseContext
  type: LabelContext
  properties:
    name: "clause"
    parent: {ref: DocumentContext}
    definition: "Context for a clause and its assets"
- name: AnnexContext
  type: LabelContext
  properties:
    name: "annex"
    parent: {ref: DocumentContext}
    definition: "Context for an annex and its assets"
- name: PlainTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    direction: "ltr"
    definition: "The bare value"
- name: ChildTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    direction: "ltr"
    definition: "A dotted descendant"
- name: AssetTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn-%n"
    direction: "ltr"
    definition: "The parent path, a hyphen and the value"
- name: PathTemplate
  type: LabelTemplate
  properties:
    pattern: "%h"
    direction: "ltr"
    definition: "The hierarchical path, so the reference form pins it"
- name: ClauseLabeller
  type: Labeller
  properties:
    id: "clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "clause"
    template: {ref: PlainTemplate}
    definition: "Labeller for clauses"
- name: SubclauseLabeller
  type: Labeller
  properties:
    id: "subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    parent: {ref: ClauseLabeller}
    type: "subclause"
    template: {ref: ChildTemplate}
    definition: "Subclauses stay dotted under their clause"
- name: AnnexLabeller
  type: Labeller
  properties:
    id: "annex_labeller"
    sequence: {ref: AlphaUpperNumericSequence}
    context: {ref: DocumentContext}
    type: "annex"
    template: {ref: PlainTemplate}
    definition: "Labeller for annexes"
- name: AnnexClauseLabeller
  type: Labeller
  properties:
    id: "annex_clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "clause"
    template: {ref: ChildTemplate}
    definition: "Clauses stay dotted under their annex"
- name: ClauseFigureLabeller
  type: Labeller
  properties:
    id: "clause_figure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    parent: {ref: ClauseLabeller}
    type: "figure"
    template: {ref: AssetTemplate}
    global_template: {ref: PathTemplate}
    parent_separator: "-"
    definition: "Figures numbered by clause"
- name: AnnexFigureLabeller
  type: Labeller
  properties:
    id: "annex_figure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "figure"
    template: {ref: AssetTemplate}
    global_template: {ref: PathTemplate}
    parent_separator: "-"
    definition: "Figures numbered by annex"
- name: FigureLabeller
  type: Labeller
  properties:
    id: "figure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "figure"
    template: {ref: PlainTemplate}
    definition: "Figures outside a clause or annex"
- name: SubfigureLabeller
  type: Labeller
  properties:
    id: "subfigure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    parent: {ref: FigureLabeller}
    type: "subfigure"
    template: {ref: AssetTemplate}
    global_template: {ref: PathTemplate}
    parent_separator: "-"
    definition: "Parts of a figure"
- name: ClauseTableLabeller
  type: Labeller
  properties:
    id: "clause_table_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    parent: {ref: ClauseLabeller}
    type: "table"
    template: {ref: AssetTemplate}
    global_template: {ref: PathTemplate}
    definition: "Declares no parent_separator: the default join applies"
- name: SubtableLabeller
  type: Labeller
  properties:
    id: "subtable_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    parent: {ref: ClauseTableLabeller}
    type: "subtable"
    template: {ref: AssetTemplate}
    global_template: {ref: PathTemplate}
    definition: "Parts of a table without parent_separator"
`
export const PARENT_SEPARATOR_PROFILE_LML = `// Labeller#parent_separator, in LML (the SSOT; the YAML realization derives
// the same instance data). Figures and subfigures declare "-", so they
// number "1-1" and "1-1-1" while subclauses stay "1.1". The table pair
// declares nothing and keeps the default join. The \`%h\` reference templates
// pin each asset's hierarchical path.

LabelStyle "ParentSeparatorLabelStyle" {
  name = "Parent Separator Label Style"
  definition "Labeller#parent_separator: assets join their parent's path with a hyphen while clause levels stay dotted."
  labellers = [
    "id:clause_labeller",
    "id:subclause_labeller",
    "id:annex_labeller",
    "id:annex_clause_labeller",
    "id:clause_figure_labeller",
    "id:annex_figure_labeller",
    "id:figure_labeller",
    "id:subfigure_labeller",
    "id:clause_table_labeller",
    "id:subtable_labeller"
  ]
  sequences = [
    AlphaUpperNumericSequence,
    DecimalNumericSequence
  ]
  templates = [
    PlainTemplate,
    ChildTemplate,
    AssetTemplate,
    PathTemplate
  ]
  contexts = [
    DocumentContext,
    ClauseContext,
    AnnexContext
  ]
}

LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context"
}

LabelContext "ClauseContext" {
  name = "clause"
  parent = ref:(DocumentContext)
  definition "Context for a clause and its assets"
}

LabelContext "AnnexContext" {
  name = "annex"
  parent = ref:(DocumentContext)
  definition "Context for an annex and its assets"
}

LabelTemplate "PlainTemplate" {
  pattern = "%n"
  direction = "ltr"
  definition "The bare value"
}

LabelTemplate "ChildTemplate" {
  pattern = "%pn.%n"
  direction = "ltr"
  definition "A dotted descendant"
}

LabelTemplate "AssetTemplate" {
  pattern = "%pn-%n"
  direction = "ltr"
  definition "The parent path, a hyphen and the value"
}

LabelTemplate "PathTemplate" {
  pattern = "%h"
  direction = "ltr"
  definition "The hierarchical path, so the reference form pins it"
}

Labeller "ClauseLabeller" {
  id = "clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "clause"
  template = ref:(PlainTemplate)
  definition "Labeller for clauses"
}

Labeller "SubclauseLabeller" {
  id = "subclause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  parent = ref:(ClauseLabeller)
  type = "subclause"
  template = ref:(ChildTemplate)
  definition "Subclauses stay dotted under their clause"
}

Labeller "AnnexLabeller" {
  id = "annex_labeller"
  sequence = ref:(AlphaUpperNumericSequence)
  context = ref:(DocumentContext)
  type = "annex"
  template = ref:(PlainTemplate)
  definition "Labeller for annexes"
}

Labeller "AnnexClauseLabeller" {
  id = "annex_clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "clause"
  template = ref:(ChildTemplate)
  definition "Clauses stay dotted under their annex"
}

Labeller "ClauseFigureLabeller" {
  id = "clause_figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  parent = ref:(ClauseLabeller)
  type = "figure"
  template = ref:(AssetTemplate)
  global_template = ref:(PathTemplate)
  parent_separator = "-"
  definition "Figures numbered by clause"
}

Labeller "AnnexFigureLabeller" {
  id = "annex_figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "figure"
  template = ref:(AssetTemplate)
  global_template = ref:(PathTemplate)
  parent_separator = "-"
  definition "Figures numbered by annex"
}

Labeller "FigureLabeller" {
  id = "figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "figure"
  template = ref:(PlainTemplate)
  definition "Figures outside a clause or annex"
}

Labeller "SubfigureLabeller" {
  id = "subfigure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  parent = ref:(FigureLabeller)
  type = "subfigure"
  template = ref:(AssetTemplate)
  global_template = ref:(PathTemplate)
  parent_separator = "-"
  definition "Parts of a figure"
}

Labeller "ClauseTableLabeller" {
  id = "clause_table_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  parent = ref:(ClauseLabeller)
  type = "table"
  template = ref:(AssetTemplate)
  global_template = ref:(PathTemplate)
  definition "Declares no parent_separator: the default join applies"
}

Labeller "SubtableLabeller" {
  id = "subtable_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  parent = ref:(ClauseTableLabeller)
  type = "subtable"
  template = ref:(AssetTemplate)
  global_template = ref:(PathTemplate)
  definition "Parts of a table without parent_separator"
}
`
export const PARENT_SEPARATOR_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "clause",
      "id": "c1",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "c1s1"
        },
        {
          "type": "figure",
          "id": "c1f1",
          "children": [
            {
              "type": "subfigure",
              "id": "c1f1a"
            },
            {
              "type": "subfigure",
              "id": "c1f1b"
            }
          ]
        },
        {
          "type": "table",
          "id": "c1t1",
          "children": [
            {
              "type": "subtable",
              "id": "c1t1a"
            }
          ]
        }
      ]
    },
    {
      "type": "clause",
      "id": "c2",
      "context": "ClauseContext",
      "children": [
        {
          "type": "figure",
          "id": "c2f1"
        },
        {
          "type": "figure",
          "id": "c2f2",
          "children": [
            {
              "type": "subfigure",
              "id": "c2f2a"
            }
          ]
        }
      ]
    },
    {
      "type": "annex",
      "id": "a",
      "context": "AnnexContext",
      "children": [
        {
          "type": "figure",
          "id": "af1",
          "children": [
            {
              "type": "subfigure",
              "id": "af1a"
            }
          ]
        },
        {
          "type": "clause",
          "id": "ac1",
          "children": [
            {
              "type": "figure",
              "id": "ac1f1",
              "children": [
                {
                  "type": "subfigure",
                  "id": "ac1f1a"
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}`

export const CHINESE_LEDGER_PROFILE_YAML = `---
# The financial-instrument form of the Chinese ledger numerals in YAML
# (mn112/1). Equivalent realization of
# chinese_ledger_financial_label_style.lml (the SSOT): the
# ChineseLedgerFinancialNumericSequence built-in through its first twenty
# positions, plus three \`base_sequence\` labellers asserting its composed
# values from 100, 1000 and 10000. Templates render the bare "%n".
schema: mn112/1
instances:
- name: ChineseLedgerFinancialLabelStyle
  type: LabelStyle
  properties:
    name: Chinese Ledger Financial Label Style
    definition: "The financial-instrument ledger coverage style: the ChineseLedgerFinancialNumericSequence built-in through its first twenty positions, plus three base_sequence labellers asserting its composed values from 100, 1000 and 10000."
    labellers:
    - id:ledger_financial_unit_labeller
    - id:ledger_financial_hundred_labeller
    - id:ledger_financial_thousand_labeller
    - id:ledger_financial_myriad_labeller
    sequences:
    - ref: ChineseLedgerFinancialNumericSequence
    - ref: LedgerFinancialHundredSequence
    - ref: LedgerFinancialThousandSequence
    - ref: LedgerFinancialMyriadSequence
    templates:
    - ref: LedgerFinancialValueTemplate
    contexts:
    - ref: DocumentContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for the financial ledger numerals
- name: LedgerFinancialValueTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    direction: ltr
    definition: Template rendering the bare sequence value
- name: LedgerFinancialUnitLabeller
  type: Labeller
  properties:
    id: ledger_financial_unit_labeller
    sequence:
      ref: ChineseLedgerFinancialNumericSequence
    context:
      ref: DocumentContext
    type: ledger_financial_unit
    template:
    - ref: LedgerFinancialValueTemplate
    definition: Labeller for the first twenty positions of the financial ledger numerals
- name: LedgerFinancialHundredSequence
  type: NumericSequence
  properties:
    char_direction: ltr
    base_sequence:
      ref: ChineseLedgerFinancialNumericSequence
    initial_value: 100
    increment: 5
    definition: Counts 100, 105 and 110 through the financial ledger numerals
- name: LedgerFinancialHundredLabeller
  type: Labeller
  properties:
    id: ledger_financial_hundred_labeller
    sequence:
      ref: LedgerFinancialHundredSequence
    context:
      ref: DocumentContext
    type: ledger_financial_hundred
    template:
    - ref: LedgerFinancialValueTemplate
    definition: Labeller for the hundreds positions of the financial ledger numerals
- name: LedgerFinancialThousandSequence
  type: NumericSequence
  properties:
    char_direction: ltr
    base_sequence:
      ref: ChineseLedgerFinancialNumericSequence
    initial_value: 1000
    increment: 1
    definition: Counts 1000 through 1010 through the financial ledger numerals
- name: LedgerFinancialThousandLabeller
  type: Labeller
  properties:
    id: ledger_financial_thousand_labeller
    sequence:
      ref: LedgerFinancialThousandSequence
    context:
      ref: DocumentContext
    type: ledger_financial_thousand
    template:
    - ref: LedgerFinancialValueTemplate
    definition: Labeller for the thousands positions of the financial ledger numerals
- name: LedgerFinancialMyriadSequence
  type: NumericSequence
  properties:
    char_direction: ltr
    base_sequence:
      ref: ChineseLedgerFinancialNumericSequence
    initial_value: 10000
    increment: 1
    definition: Counts from 10000 through the financial ledger numerals
- name: LedgerFinancialMyriadLabeller
  type: Labeller
  properties:
    id: ledger_financial_myriad_labeller
    sequence:
      ref: LedgerFinancialMyriadSequence
    context:
      ref: DocumentContext
    type: ledger_financial_myriad
    template:
    - ref: LedgerFinancialValueTemplate
    definition: Labeller for the 10^4 group marker of the financial ledger numerals
`
export const CHINESE_LEDGER_PROFILE_LML = `// The financial-instrument form of the Chinese ledger numerals as an
// MN 112 labeling profile instance: the ledger-conventions amendment of
// MN 112 "Ledger numerals". Two ledger conventions exist and they are
// distinct built-ins — the counter form (ChineseLedgerNumericSequence,
// exercised by numerals_2_label_style) drops its lone unit before the
// tens marker (10 拾), where the financial-instrument form
// (ChineseLedgerFinancialNumericSequence) keeps it (10 壹拾).
//
// Four labellers, all under one document context: the first counts the
// built-in itself through its first twenty positions (1 壹, 9 玖, 10
// 壹拾, 11 壹拾壹, 20 贰拾), and the other three count from 100, 1000
// and 10000 through the \`base_sequence\` knob, so the composed values are
// asserted too — the 零 that marks an empty position (105 壹佰零伍, 1001
// 壹仟零壹), the in-group markers past the tens (110 壹佰壹拾, 1010
// 壹仟零壹拾) and the 10^4 group marker (10000 壹万). Templates are the
// bare "%n": this set is about the sequence output, so every template
// renders the pure value.

// Main label style instance for the financial ledger numerals
instance ChineseLedgerFinancialLabelStyle < LabelStyle {
  name = "Chinese Ledger Financial Label Style"
  definition "The financial-instrument ledger coverage style: the ChineseLedgerFinancialNumericSequence built-in through its first twenty positions, plus three base_sequence labellers asserting its composed values from 100, 1000 and 10000."
  labellers = [
    "id:ledger_financial_unit_labeller",
    "id:ledger_financial_hundred_labeller",
    "id:ledger_financial_thousand_labeller",
    "id:ledger_financial_myriad_labeller"
  ]
  sequences = [
    ChineseLedgerFinancialNumericSequence,
    LedgerFinancialHundredSequence,
    LedgerFinancialThousandSequence,
    LedgerFinancialMyriadSequence
  ]
  templates = [
    LedgerFinancialValueTemplate
  ]
  contexts = [
    DocumentContext
  ]
}

// Define the document context
instance DocumentContext < LabelContext {
  name = "document"
  definition "Top-level document context for the financial ledger numerals"
}

// The shared value template: every designation is the bare sequence
// value, so the vector set isolates the sequence output.
instance LedgerFinancialValueTemplate < LabelTemplate {
  pattern = "%n"
  definition "Template rendering the bare sequence value"
}

// The built-in itself: its own first twenty positions, so the unit the
// financial form keeps before the tens marker is asserted on both sides
// of it (9 玖, 10 壹拾, 11 壹拾壹).
instance LedgerFinancialUnitLabeller < Labeller {
  id = "ledger_financial_unit_labeller"
  sequence = ChineseLedgerFinancialNumericSequence
  context = DocumentContext
  type = "ledger_financial_unit"
  template = LedgerFinancialValueTemplate
  definition "Labeller for the first twenty positions of the financial ledger numerals"
}

// The compound-value sequences: each counts from its \`initial_value\`
// through the financial form, so every element of the labeller renders a
// composed value.
instance LedgerFinancialHundredSequence < NumericSequence {
  base_sequence = ChineseLedgerFinancialNumericSequence
  initial_value = 100
  increment = 5
  definition "Counts 100, 105 and 110 through the financial ledger numerals"
}

instance LedgerFinancialHundredLabeller < Labeller {
  id = "ledger_financial_hundred_labeller"
  sequence = LedgerFinancialHundredSequence
  context = DocumentContext
  type = "ledger_financial_hundred"
  template = LedgerFinancialValueTemplate
  definition "Labeller for the hundreds positions of the financial ledger numerals"
}

instance LedgerFinancialThousandSequence < NumericSequence {
  base_sequence = ChineseLedgerFinancialNumericSequence
  initial_value = 1000
  definition "Counts 1000 through 1010 through the financial ledger numerals"
}

instance LedgerFinancialThousandLabeller < Labeller {
  id = "ledger_financial_thousand_labeller"
  sequence = LedgerFinancialThousandSequence
  context = DocumentContext
  type = "ledger_financial_thousand"
  template = LedgerFinancialValueTemplate
  definition "Labeller for the thousands positions of the financial ledger numerals"
}

instance LedgerFinancialMyriadSequence < NumericSequence {
  base_sequence = ChineseLedgerFinancialNumericSequence
  initial_value = 10000
  definition "Counts from 10000 through the financial ledger numerals"
}

instance LedgerFinancialMyriadLabeller < Labeller {
  id = "ledger_financial_myriad_labeller"
  sequence = LedgerFinancialMyriadSequence
  context = DocumentContext
  type = "ledger_financial_myriad"
  template = LedgerFinancialValueTemplate
  definition "Labeller for the 10^4 group marker of the financial ledger numerals"
}
`
export const CHINESE_LEDGER_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "ledger_financial_unit",
      "id": "lfu01"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu02"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu03"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu04"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu05"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu06"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu07"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu08"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu09"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu10"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu11"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu12"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu13"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu14"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu15"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu16"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu17"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu18"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu19"
    },
    {
      "type": "ledger_financial_unit",
      "id": "lfu20"
    },
    {
      "type": "ledger_financial_hundred",
      "id": "lfh1"
    },
    {
      "type": "ledger_financial_hundred",
      "id": "lfh2"
    },
    {
      "type": "ledger_financial_hundred",
      "id": "lfh3"
    },
    {
      "type": "ledger_financial_thousand",
      "id": "lft01"
    },
    {
      "type": "ledger_financial_thousand",
      "id": "lft02"
    },
    {
      "type": "ledger_financial_thousand",
      "id": "lft03"
    },
    {
      "type": "ledger_financial_thousand",
      "id": "lft04"
    },
    {
      "type": "ledger_financial_thousand",
      "id": "lft05"
    },
    {
      "type": "ledger_financial_thousand",
      "id": "lft06"
    },
    {
      "type": "ledger_financial_thousand",
      "id": "lft07"
    },
    {
      "type": "ledger_financial_thousand",
      "id": "lft08"
    },
    {
      "type": "ledger_financial_thousand",
      "id": "lft09"
    },
    {
      "type": "ledger_financial_thousand",
      "id": "lft10"
    },
    {
      "type": "ledger_financial_thousand",
      "id": "lft11"
    },
    {
      "type": "ledger_financial_myriad",
      "id": "lfm1"
    }
  ]
}`

export const I18N_LABEL_STYLE_PROFILE_YAML = `---
# The i18n/l10n label style — YAML realization.
# Equivalent realization of the LML profile (the SSOT).
# Exercises the four national-tradition character sequences of the
# sequences amendment (MN 112 "Character sequences": the Japanese
# iroha and gojuon orderings, the Korean Hangul jamo and the Arabic
# abjad) and the Fluent selector expressions of the host label
# catalog. The French ordinal selector \`{ $n -> [1] 1er *[other]
# { $n }e }\` is reached two ways over the same clause: inline in the
# assignment pattern (\`{clause} {ordinal}\`) and through a catalog
# message reference chain in the reference pattern
# (\`{article_designation}\` -> \`{clause} {ordinal}\`).

schema: mn112/1
instances:
- name: I18nLabelStyle
  type: LabelStyle
  properties:
    name: "i18n/L10n label style"
    definition: "Reference style for the national-tradition character sequences and the Fluent catalog selectors."
    labellers:
    - "id:clause_labeller"
    - "id:subclause_labeller"
    - "id:note_labeller"
    - "id:figure_labeller"
    - "id:table_labeller"
    - "id:example_labeller"
    - "id:list_labeller"
    - "id:annex_labeller"
    - "id:ordered_list_item_level1_labeller"
    - "id:ordered_list_item_level2_labeller"
    - "id:ordered_list_item_level3_labeller"
    - "id:ordered_list_item_level4_labeller"
    sequences:
    - ref: DecimalNumericSequence
    - ref: KatakanaIrohaCharacterSequence
    - ref: KatakanaCharacterSequence
    - ref: HangulCharacterSequence
    - ref: ArabicAbjadCharacterSequence
    templates:
    - ref: ClauseLabelTemplate
    - ref: ClauseGlobalLabelTemplate
    - ref: SubclauseLabelTemplate
    - ref: SubclauseGlobalLabelTemplate
    - ref: NoteLabelTemplate
    - ref: NoteGlobalLabelTemplate
    - ref: FigureLabelTemplate
    - ref: FigureGlobalLabelTemplate
    - ref: TableLabelTemplate
    - ref: TableGlobalLabelTemplate
    - ref: ExampleLabelTemplate
    - ref: ExampleGlobalLabelTemplate
    - ref: ListLabelTemplate
    - ref: ListGlobalLabelTemplate
    - ref: AnnexLabelTemplate
    - ref: AnnexGlobalLabelTemplate
    - ref: OrderedListItemLabelTemplate
    contexts:
    - ref: DocumentContext
    - ref: ClauseContext
    - ref: ListContext

# Contexts
- name: DocumentContext
  type: LabelContext
  properties:
    name: "document"
    definition: "Top-level document context"

- name: ClauseContext
  type: LabelContext
  properties:
    name: "clause"
    parent: {ref: DocumentContext}
    definition: "Context for clauses within the main document"

- name: ListContext
  type: LabelContext
  properties:
    name: "list"
    parent: {ref: ClauseContext}
    definition: "Context for lists within clauses; each list is its own item-counter scope"

# Templates
- name: ClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause} {ordinal}"

- name: ClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{article_designation}"

- name: SubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"

- name: SubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"

- name: NoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{note} %n"

- name: NoteGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, {note} %n"

- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{figure} %n"

- name: FigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{figure} %n"

- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{table} %n"

- name: TableGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{table} %n"

- name: ExampleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{example} %n"

- name: ExampleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, {example} %n"

- name: ListLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{list} %n"

- name: ListGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{list} %n"

- name: AnnexLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{annex} %n"

- name: AnnexGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{annex} %n"

- name: OrderedListItemLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"

# Labellers
- name: ClauseLabeller
  type: Labeller
  properties:
    id: "clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "clause"
    template: {ref: ClauseLabelTemplate}
    global_template: {ref: ClauseGlobalLabelTemplate}
    definition: "Clauses number in decimal with the French ordinal selector, reached inline and through a catalog message reference"

- name: SubclauseLabeller
  type: Labeller
  properties:
    id: "subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    parent: {ref: ClauseLabeller}
    type: "subclause"
    template: {ref: SubclauseLabelTemplate}
    global_template: {ref: SubclauseGlobalLabelTemplate}
    definition: "Subclauses number in decimal over the parent clause's hierarchical path"

- name: NoteLabeller
  type: Labeller
  properties:
    id: "note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "note"
    template: {ref: NoteLabelTemplate}
    global_template: {ref: NoteGlobalLabelTemplate}
    definition: "Notes number in decimal per clause, the reference form embedding the parent clause's designation"

- name: FigureLabeller
  type: Labeller
  properties:
    id: "figure_labeller"
    sequence: {ref: HangulCharacterSequence}
    context: {ref: DocumentContext}
    type: "figure"
    template: {ref: FigureLabelTemplate}
    global_template: {ref: FigureGlobalLabelTemplate}
    definition: "Figures number in the Korean Hangul character sequence"

- name: TableLabeller
  type: Labeller
  properties:
    id: "table_labeller"
    sequence: {ref: ArabicAbjadCharacterSequence}
    context: {ref: DocumentContext}
    type: "table"
    template: {ref: TableLabelTemplate}
    global_template: {ref: TableGlobalLabelTemplate}
    definition: "Tables number in the Arabic abjad character sequence, a right-to-left sequence"

- name: ExampleLabeller
  type: Labeller
  properties:
    id: "example_labeller"
    sequence: {ref: KatakanaCharacterSequence}
    context: {ref: ClauseContext}
    type: "example"
    template: {ref: ExampleLabelTemplate}
    global_template: {ref: ExampleGlobalLabelTemplate}
    definition: "Examples number in the Katakana (gojuon) character sequence per clause"

- name: ListLabeller
  type: Labeller
  properties:
    id: "list_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "list"
    template: {ref: ListLabelTemplate}
    global_template: {ref: ListGlobalLabelTemplate}
    definition: "Lists number in decimal per clause"

- name: AnnexLabeller
  type: Labeller
  properties:
    id: "annex_labeller"
    sequence: {ref: KatakanaIrohaCharacterSequence}
    context: {ref: DocumentContext}
    type: "annex"
    template: {ref: AnnexLabelTemplate}
    global_template: {ref: AnnexGlobalLabelTemplate}
    definition: "Annexes number in the Katakana iroha character sequence"

- name: OrderedListItemLevel1Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level1_labeller"
    sequence: {ref: KatakanaIrohaCharacterSequence}
    context: {ref: ListContext}
    type: "list_item_ordered_level1"
    template: {ref: OrderedListItemLabelTemplate}
    definition: "First level list items number in the Katakana iroha character sequence"

- name: OrderedListItemLevel2Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level2_labeller"
    sequence: {ref: KatakanaCharacterSequence}
    context: {ref: ListContext}
    type: "list_item_ordered_level2"
    template: {ref: OrderedListItemLabelTemplate}
    definition: "Second level list items number in the Katakana (gojuon) character sequence"

- name: OrderedListItemLevel3Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level3_labeller"
    sequence: {ref: HangulCharacterSequence}
    context: {ref: ListContext}
    type: "list_item_ordered_level3"
    template: {ref: OrderedListItemLabelTemplate}
    definition: "Third level list items number in the Korean Hangul character sequence"

- name: OrderedListItemLevel4Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level4_labeller"
    sequence: {ref: ArabicAbjadCharacterSequence}
    context: {ref: ListContext}
    type: "list_item_ordered_level4"
    template: {ref: OrderedListItemLabelTemplate}
    definition: "Fourth level list items number in the Arabic abjad character sequence"
`
export const I18N_LABEL_STYLE_PROFILE_LML = `// The i18n/l10n label style — LML realization (the SSOT).
// Exercises the four national-tradition character sequences of the
// sequences amendment (MN 112 "Character sequences": the Japanese
// iroha and gojuon orderings, the Korean Hangul jamo and the Arabic
// abjad) and the Fluent selector expressions of the host label
// catalog. The French ordinal selector \`{ $n -> [1] 1er *[other]
// { $n }e }\` is reached two ways over the same clause: inline in the
// assignment pattern (\`{clause} {ordinal}\`) and through a catalog
// message reference chain in the reference pattern
// (\`{article_designation}\` -> \`{clause} {ordinal}\`).

LabelStyle "I18nLabelStyle" {
  name = "i18n/L10n label style"
  definition "Reference style for the national-tradition character sequences and the Fluent catalog selectors."

  labellers = [
    "id:clause_labeller",
    "id:subclause_labeller",
    "id:note_labeller",
    "id:figure_labeller",
    "id:table_labeller",
    "id:example_labeller",
    "id:list_labeller",
    "id:annex_labeller",
    "id:ordered_list_item_level1_labeller",
    "id:ordered_list_item_level2_labeller",
    "id:ordered_list_item_level3_labeller",
    "id:ordered_list_item_level4_labeller"
  ]

  sequences = [
    ref:(DecimalNumericSequence),
    ref:(KatakanaIrohaCharacterSequence),
    ref:(KatakanaCharacterSequence),
    ref:(HangulCharacterSequence),
    ref:(ArabicAbjadCharacterSequence)
  ]

  templates = [
    ref:(ClauseLabelTemplate),
    ref:(ClauseGlobalLabelTemplate),
    ref:(SubclauseLabelTemplate),
    ref:(SubclauseGlobalLabelTemplate),
    ref:(NoteLabelTemplate),
    ref:(NoteGlobalLabelTemplate),
    ref:(FigureLabelTemplate),
    ref:(FigureGlobalLabelTemplate),
    ref:(TableLabelTemplate),
    ref:(TableGlobalLabelTemplate),
    ref:(ExampleLabelTemplate),
    ref:(ExampleGlobalLabelTemplate),
    ref:(ListLabelTemplate),
    ref:(ListGlobalLabelTemplate),
    ref:(AnnexLabelTemplate),
    ref:(AnnexGlobalLabelTemplate),
    ref:(OrderedListItemLabelTemplate)
  ]

  contexts = [
    ref:(DocumentContext),
    ref:(ClauseContext),
    ref:(ListContext)
  ]
}

LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context"
}

LabelContext "ClauseContext" {
  name = "clause"
  parent = ref:(DocumentContext)
  definition "Context for clauses within the main document"
}

LabelContext "ListContext" {
  name = "list"
  parent = ref:(ClauseContext)
  definition "Context for lists within clauses; each list is its own item-counter scope"
}

// The term-word templates. \`{clause} {ordinal}\` puts the selector
// inline in the pattern: the ordinal message is resolved with this
// labeller's own bindings, so clause 1 carries the \`1er\` variant and
// every later clause the default \`{ $n }e\` one.
LabelTemplate "ClauseLabelTemplate" {
  pattern = "{clause} {ordinal}"
}

// The same designation one message deeper: the reference pattern names
// the catalog message, which carries the term word and the ordinal.
LabelTemplate "ClauseGlobalLabelTemplate" {
  pattern = "{article_designation}"
}

LabelTemplate "SubclauseLabelTemplate" {
  pattern = "%pn.%n"
}

LabelTemplate "SubclauseGlobalLabelTemplate" {
  pattern = "%pn.%n"
}

LabelTemplate "NoteLabelTemplate" {
  pattern = "{note} %n"
}

LabelTemplate "NoteGlobalLabelTemplate" {
  pattern = "%parent, {note} %n"
}

LabelTemplate "FigureLabelTemplate" {
  pattern = "{figure} %n"
}

LabelTemplate "FigureGlobalLabelTemplate" {
  pattern = "{figure} %n"
}

LabelTemplate "TableLabelTemplate" {
  pattern = "{table} %n"
}

LabelTemplate "TableGlobalLabelTemplate" {
  pattern = "{table} %n"
}

LabelTemplate "ExampleLabelTemplate" {
  pattern = "{example} %n"
}

LabelTemplate "ExampleGlobalLabelTemplate" {
  pattern = "%parent, {example} %n"
}

LabelTemplate "ListLabelTemplate" {
  pattern = "{list} %n"
}

LabelTemplate "ListGlobalLabelTemplate" {
  pattern = "{list} %n"
}

LabelTemplate "AnnexLabelTemplate" {
  pattern = "{annex} %n"
}

LabelTemplate "AnnexGlobalLabelTemplate" {
  pattern = "{annex} %n"
}

// Bare \`%n\`: the four list-item levels assert the character tables
// themselves, so nothing but the sequence value is rendered.
LabelTemplate "OrderedListItemLabelTemplate" {
  pattern = "%n"
}

Labeller "ClauseLabeller" {
  id = "clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "clause"
  template = ref:(ClauseLabelTemplate)
  global_template = ref:(ClauseGlobalLabelTemplate)
  definition "Clauses number in decimal with the French ordinal selector, reached inline and through a catalog message reference"
}

Labeller "SubclauseLabeller" {
  id = "subclause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  parent = ref:(ClauseLabeller)
  type = "subclause"
  template = ref:(SubclauseLabelTemplate)
  global_template = ref:(SubclauseGlobalLabelTemplate)
  definition "Subclauses number in decimal over the parent clause's hierarchical path"
}

Labeller "NoteLabeller" {
  id = "note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  type = "note"
  template = ref:(NoteLabelTemplate)
  global_template = ref:(NoteGlobalLabelTemplate)
  definition "Notes number in decimal per clause, the reference form embedding the parent clause's designation"
}

Labeller "FigureLabeller" {
  id = "figure_labeller"
  sequence = ref:(HangulCharacterSequence)
  context = ref:(DocumentContext)
  type = "figure"
  template = ref:(FigureLabelTemplate)
  global_template = ref:(FigureGlobalLabelTemplate)
  definition "Figures number in the Korean Hangul character sequence"
}

Labeller "TableLabeller" {
  id = "table_labeller"
  sequence = ref:(ArabicAbjadCharacterSequence)
  context = ref:(DocumentContext)
  type = "table"
  template = ref:(TableLabelTemplate)
  global_template = ref:(TableGlobalLabelTemplate)
  definition "Tables number in the Arabic abjad character sequence, a right-to-left sequence"
}

Labeller "ExampleLabeller" {
  id = "example_labeller"
  sequence = ref:(KatakanaCharacterSequence)
  context = ref:(ClauseContext)
  type = "example"
  template = ref:(ExampleLabelTemplate)
  global_template = ref:(ExampleGlobalLabelTemplate)
  definition "Examples number in the Katakana (gojuon) character sequence per clause"
}

Labeller "ListLabeller" {
  id = "list_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  type = "list"
  template = ref:(ListLabelTemplate)
  global_template = ref:(ListGlobalLabelTemplate)
  definition "Lists number in decimal per clause"
}

Labeller "AnnexLabeller" {
  id = "annex_labeller"
  sequence = ref:(KatakanaIrohaCharacterSequence)
  context = ref:(DocumentContext)
  type = "annex"
  template = ref:(AnnexLabelTemplate)
  global_template = ref:(AnnexGlobalLabelTemplate)
  definition "Annexes number in the Katakana iroha character sequence"
}

// The four national-tradition character sequences, each counted
// through its whole base list: 47 iroha, 46 gojuon, 14 Hangul jamo and
// 28 abjad positions. Every position is asserted verbatim.
Labeller "OrderedListItemLevel1Labeller" {
  id = "ordered_list_item_level1_labeller"
  sequence = ref:(KatakanaIrohaCharacterSequence)
  context = ref:(ListContext)
  type = "list_item_ordered_level1"
  template = ref:(OrderedListItemLabelTemplate)
  definition "First level list items number in the Katakana iroha character sequence"
}

Labeller "OrderedListItemLevel2Labeller" {
  id = "ordered_list_item_level2_labeller"
  sequence = ref:(KatakanaCharacterSequence)
  context = ref:(ListContext)
  type = "list_item_ordered_level2"
  template = ref:(OrderedListItemLabelTemplate)
  definition "Second level list items number in the Katakana (gojuon) character sequence"
}

Labeller "OrderedListItemLevel3Labeller" {
  id = "ordered_list_item_level3_labeller"
  sequence = ref:(HangulCharacterSequence)
  context = ref:(ListContext)
  type = "list_item_ordered_level3"
  template = ref:(OrderedListItemLabelTemplate)
  definition "Third level list items number in the Korean Hangul character sequence"
}

Labeller "OrderedListItemLevel4Labeller" {
  id = "ordered_list_item_level4_labeller"
  sequence = ref:(ArabicAbjadCharacterSequence)
  context = ref:(ListContext)
  type = "list_item_ordered_level4"
  template = ref:(OrderedListItemLabelTemplate)
  definition "Fourth level list items number in the Arabic abjad character sequence"
}
`
export const I18N_LABEL_STYLE_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "clause",
      "id": "c1",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "c1_1"
        },
        {
          "type": "note",
          "id": "n1"
        },
        {
          "type": "note",
          "id": "n2"
        },
        {
          "type": "list",
          "id": "L1",
          "context": "ListContext",
          "children": [
            {
              "type": "list_item_ordered_level1",
              "id": "iroha01"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha02"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha03"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha04"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha05"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha06"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha07"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha08"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha09"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha10"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha11"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha12"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha13"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha14"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha15"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha16"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha17"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha18"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha19"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha20"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha21"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha22"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha23"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha24"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha25"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha26"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha27"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha28"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha29"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha30"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha31"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha32"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha33"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha34"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha35"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha36"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha37"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha38"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha39"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha40"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha41"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha42"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha43"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha44"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha45"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha46"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "iroha47"
            }
          ]
        },
        {
          "type": "list",
          "id": "L2",
          "context": "ListContext",
          "children": [
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon01"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon02"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon03"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon04"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon05"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon06"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon07"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon08"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon09"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon10"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon11"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon12"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon13"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon14"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon15"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon16"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon17"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon18"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon19"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon20"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon21"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon22"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon23"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon24"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon25"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon26"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon27"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon28"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon29"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon30"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon31"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon32"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon33"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon34"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon35"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon36"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon37"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon38"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon39"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon40"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon41"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon42"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon43"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon44"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon45"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "gojuon46"
            }
          ]
        },
        {
          "type": "figure",
          "id": "f1"
        }
      ]
    },
    {
      "type": "clause",
      "id": "c2",
      "context": "ClauseContext",
      "children": [
        {
          "type": "example",
          "id": "e1"
        },
        {
          "type": "example",
          "id": "e2"
        },
        {
          "type": "figure",
          "id": "f2"
        }
      ]
    },
    {
      "type": "clause",
      "id": "c3",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "c3_1"
        },
        {
          "type": "list",
          "id": "L3",
          "context": "ListContext",
          "children": [
            {
              "type": "list_item_ordered_level3",
              "id": "hangul01"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul02"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul03"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul04"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul05"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul06"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul07"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul08"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul09"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul10"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul11"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul12"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul13"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "hangul14"
            }
          ]
        },
        {
          "type": "table",
          "id": "t1"
        }
      ]
    },
    {
      "type": "clause",
      "id": "c4",
      "context": "ClauseContext",
      "children": [
        {
          "type": "list",
          "id": "L4",
          "context": "ListContext",
          "children": [
            {
              "type": "list_item_ordered_level4",
              "id": "abjad01"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad02"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad03"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad04"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad05"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad06"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad07"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad08"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad09"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad10"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad11"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad12"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad13"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad14"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad15"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad16"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad17"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad18"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad19"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad20"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad21"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad22"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad23"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad24"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad25"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad26"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad27"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "abjad28"
            }
          ]
        },
        {
          "type": "table",
          "id": "t2"
        },
        {
          "type": "figure",
          "id": "f3"
        }
      ]
    },
    {
      "type": "annex",
      "id": "ax1"
    },
    {
      "type": "annex",
      "id": "ax2"
    }
  ]
}`
export const I18N_LABEL_STYLE_CATALOG_JSON = `{
  "clause": "Article",
  "ordinal": "{ $n -> [1] 1er *[other] { $n }e }",
  "article_designation": "{clause} {ordinal}",
  "note": "Note",
  "figure": "Illustration",
  "table": "Tableau",
  "example": "Exemple",
  "list": "Liste",
  "annex": "Annexe"
}
`

export const MN112_SEQUENCES_PROFILE_YAML = `---
# MN 112 Labeling Sequences style — YAML realization.
# Equivalent realization of mn112-sequences.lml (the SSOT).
# Exercises profile-declared NumericSequence instances (initial_value,
# increment, cycle_length) and builtin registry sequences: arabic_indic
# digits, Japanese numerals, and a Cyrillic character sequence.

schema: mn112/1
instances:
- name: Mn112SequencesStyle
  type: LabelStyle
  properties:
    name: "MN 112 Labeling Sequences"
    definition: "Reference style for profile-declared sequence instances and the builtin sequence registry."
    labellers:
    - "id:clause_labeller"
    - "id:subclause_labeller"
    - "id:note_labeller"
    - "id:table_labeller"
    - "id:list_labeller"
    - "id:ordered_list_item_level1_labeller"
    - "id:ordered_list_item_level2_labeller"
    - "id:ordered_list_item_level3_labeller"
    - "id:ordered_list_item_level4_labeller"
    - "id:ordered_list_item_level5_labeller"
    sequences:
    - ref: Mn112ThreeIncrementSequence
    - ref: Mn112CycleSequence
    - ref: ArabicIndicNumericSequence
    - ref: JapaneseNumericSequence
    - ref: CyrillicUpperCharacterSequence
    - ref: Mn112RepeatCharacterSequence
    - ref: Mn112DoubleCharacterSequence
    - ref: Mn112PrefixCharacterSequence
    - ref: Mn112SuffixCharacterSequence
    - ref: DecimalNumericSequence
    templates:
    - ref: ClauseLabelTemplate
    - ref: ClauseGlobalLabelTemplate
    - ref: SubclauseLabelTemplate
    - ref: SubclauseGlobalLabelTemplate
    - ref: NoteLabelTemplate
    - ref: NoteGlobalLabelTemplate
    - ref: TableLabelTemplate
    - ref: TableGlobalLabelTemplate
    - ref: ListLabelTemplate
    - ref: ListGlobalLabelTemplate
    - ref: OrderedListItemLevel1LabelTemplate
    contexts:
    - ref: DocumentContext
    - ref: ClauseContext
    - ref: SubclauseContext
    - ref: ListContext

# Profile-declared sequence instances (MN 112 NumericSequence)
- name: Mn112ThreeIncrementSequence
  type: NumericSequence
  properties:
    initial_value: 3
    increment: 3
    format: "decimal"
    definition: "Counts by three from three (the MN 112 custom-sequence example)"

- name: Mn112CycleSequence
  type: NumericSequence
  properties:
    initial_value: 1
    increment: 1
    format: "decimal"
    cycle_length: 2
    definition: "Renders the bijective two-digit decomposition of the raw value"

# Contexts
- name: DocumentContext
  type: LabelContext
  properties:
    name: "document"
    definition: "Top-level document context"

- name: ClauseContext
  type: LabelContext
  properties:
    name: "clause"
    parent: {ref: DocumentContext}
    definition: "Context for clauses within the main document"

- name: SubclauseContext
  type: LabelContext
  properties:
    name: "subclause"
    parent: {ref: ClauseContext}
    definition: "Context for subclauses within clauses"

- name: ListContext
  type: LabelContext
  properties:
    name: "list"
    parent: {ref: ClauseContext}
    definition: "Context for lists within clauses"

# Templates
- name: ClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause} %n"

- name: ClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause} %n"

- name: SubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"

- name: SubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"

- name: NoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{note} %n"

- name: NoteGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, {note} %n"

- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{table} %n"

- name: TableGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{table} %n"

- name: ListLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{list} %n"

- name: ListGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{list} %n"

- name: OrderedListItemLevel1LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n)"

# Labellers
- name: ClauseLabeller
  type: Labeller
  properties:
    id: "clause_labeller"
    sequence: {ref: ArabicIndicNumericSequence}
    context: {ref: DocumentContext}
    type: "clause"
    template: {ref: ClauseLabelTemplate}
    global_template: {ref: ClauseGlobalLabelTemplate}
    definition: "Clauses number in arabic-indic digits"

- name: SubclauseLabeller
  type: Labeller
  properties:
    id: "subclause_labeller"
    sequence: {ref: JapaneseNumericSequence}
    context: {ref: ClauseContext}
    parent: {ref: ClauseLabeller}
    type: "subclause"
    template: {ref: SubclauseLabelTemplate}
    global_template: {ref: SubclauseGlobalLabelTemplate}
    definition: "Subclauses number in Japanese numerals"

- name: NoteLabeller
  type: Labeller
  properties:
    id: "note_labeller"
    sequence: {ref: Mn112ThreeIncrementSequence}
    context: {ref: ClauseContext}
    type: "note"
    template: {ref: NoteLabelTemplate}
    global_template: {ref: NoteGlobalLabelTemplate}
    definition: "Notes count by three (the MN 112 custom-sequence example)"

- name: TableLabeller
  type: Labeller
  properties:
    id: "table_labeller"
    sequence: {ref: Mn112CycleSequence}
    context: {ref: DocumentContext}
    type: "table"
    template: {ref: TableLabelTemplate}
    global_template: {ref: TableGlobalLabelTemplate}
    definition: "Tables render the two-digit cycle decomposition"

- name: ListLabeller
  type: Labeller
  properties:
    id: "list_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "list"
    template: {ref: ListLabelTemplate}
    global_template: {ref: ListGlobalLabelTemplate}
    definition: "Lists number in decimal"

- name: OrderedListItemLevel1Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level1_labeller"
    sequence: {ref: CyrillicUpperCharacterSequence}
    context: {ref: ListContext}
    type: "list_item_ordered_level1"
    template: {ref: OrderedListItemLevel1LabelTemplate}
    definition: "First level list items use the Cyrillic upper character sequence"

# CharacterSequence expansion rules (MN 112 CharacterSequence): each
# sequence carries a two-character base list, so the fifth item and
# beyond exercise the declared expansion rule.
- name: Mn112RepeatCharacterSequence
  type: CharacterSequence
  properties:
    characters: ["F", "E"]
    expansion_rule: "repeat_label"
    definition: "Repeats the base characters cyclically past the list end"

- name: Mn112DoubleCharacterSequence
  type: CharacterSequence
  properties:
    characters: ["A", "B"]
    expansion_rule: "double_character"
    definition: "Doubles (then triples) the base character on each cycle past the list end"

- name: Mn112PrefixCharacterSequence
  type: CharacterSequence
  properties:
    characters: ["C", "D"]
    expansion_rule: "prepend_prefix"
    expansion_prefix: ["X", "Y"]
    definition: "Prepends the prefix characters cyclically past the list end"

- name: Mn112SuffixCharacterSequence
  type: CharacterSequence
  properties:
    characters: ["G", "H"]
    expansion_rule: "append_suffix"
    expansion_prefix: ["P", "Q"]
    definition: "Appends the suffix characters cyclically past the list end"

- name: OrderedListItemLevel2Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level2_labeller"
    sequence: {ref: Mn112RepeatCharacterSequence}
    context: {ref: ListContext}
    type: "list_item_ordered_level2"
    template: {ref: OrderedListItemLevel1LabelTemplate}
    definition: "Second level list items repeat their base characters past the list end"

- name: OrderedListItemLevel3Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level3_labeller"
    sequence: {ref: Mn112DoubleCharacterSequence}
    context: {ref: ListContext}
    type: "list_item_ordered_level3"
    template: {ref: OrderedListItemLevel1LabelTemplate}
    definition: "Third level list items double their base characters past the list end"

- name: OrderedListItemLevel4Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level4_labeller"
    sequence: {ref: Mn112PrefixCharacterSequence}
    context: {ref: ListContext}
    type: "list_item_ordered_level4"
    template: {ref: OrderedListItemLevel1LabelTemplate}
    definition: "Fourth level list items prepend prefix characters past the list end"

- name: OrderedListItemLevel5Labeller
  type: Labeller
  properties:
    id: "ordered_list_item_level5_labeller"
    sequence: {ref: Mn112SuffixCharacterSequence}
    context: {ref: ListContext}
    type: "list_item_ordered_level5"
    template: {ref: OrderedListItemLevel1LabelTemplate}
    definition: "Fifth level list items append suffix characters past the list end"
`
export const MN112_SEQUENCES_PROFILE_LML = `// MN 112 Labeling Sequences style — LML realization (the SSOT).
// Exercises profile-declared NumericSequence instances (initial_value,
// increment, cycle_length) and builtin registry sequences: arabic_indic
// digits, Japanese numerals, and a Cyrillic character sequence.

LabelStyle "Mn112SequencesStyle" {
  name = "MN 112 Labeling Sequences"
  definition "Reference style for profile-declared sequence instances and the builtin sequence registry."

  labellers = [
    "id:clause_labeller",
    "id:subclause_labeller",
    "id:note_labeller",
    "id:table_labeller",
    "id:list_labeller",
    "id:ordered_list_item_level1_labeller",
    "id:ordered_list_item_level2_labeller",
    "id:ordered_list_item_level3_labeller",
    "id:ordered_list_item_level4_labeller",
    "id:ordered_list_item_level5_labeller"
  ]

  sequences = [
    ref:(Mn112ThreeIncrementSequence),
    ref:(Mn112CycleSequence),
    ref:(ArabicIndicNumericSequence),
    ref:(JapaneseNumericSequence),
    ref:(CyrillicUpperCharacterSequence),
    ref:(Mn112RepeatCharacterSequence),
    ref:(Mn112DoubleCharacterSequence),
    ref:(Mn112PrefixCharacterSequence),
    ref:(Mn112SuffixCharacterSequence),
    ref:(DecimalNumericSequence)
  ]

  templates = [
    ref:(ClauseLabelTemplate),
    ref:(ClauseGlobalLabelTemplate),
    ref:(SubclauseLabelTemplate),
    ref:(SubclauseGlobalLabelTemplate),
    ref:(NoteLabelTemplate),
    ref:(NoteGlobalLabelTemplate),
    ref:(TableLabelTemplate),
    ref:(TableGlobalLabelTemplate),
    ref:(ListLabelTemplate),
    ref:(ListGlobalLabelTemplate),
    ref:(OrderedListItemLevel1LabelTemplate)
  ]

  contexts = [
    ref:(DocumentContext),
    ref:(ClauseContext),
    ref:(SubclauseContext),
    ref:(ListContext)
  ]
}

// Profile-declared sequence instances (MN 112 NumericSequence)
NumericSequence "Mn112ThreeIncrementSequence" {
  initial_value = 3
  increment = 3
  format = "decimal"
  definition "Counts by three from three (the MN 112 custom-sequence example)"
}

NumericSequence "Mn112CycleSequence" {
  initial_value = 1
  increment = 1
  format = "decimal"
  cycle_length = 2
  definition "Renders the bijective two-digit decomposition of the raw value"
}

LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context"
}

LabelContext "ClauseContext" {
  name = "clause"
  parent = ref:(DocumentContext)
  definition "Context for clauses within the main document"
}

LabelContext "SubclauseContext" {
  name = "subclause"
  parent = ref:(ClauseContext)
  definition "Context for subclauses within clauses"
}

LabelContext "ListContext" {
  name = "list"
  parent = ref:(ClauseContext)
  definition "Context for lists within clauses"
}

LabelTemplate "ClauseLabelTemplate" {
  pattern = "{clause} %n"
}

LabelTemplate "ClauseGlobalLabelTemplate" {
  pattern = "{clause} %n"
}

LabelTemplate "SubclauseLabelTemplate" {
  pattern = "%pn.%n"
}

LabelTemplate "SubclauseGlobalLabelTemplate" {
  pattern = "%pn.%n"
}

LabelTemplate "NoteLabelTemplate" {
  pattern = "{note} %n"
}

LabelTemplate "NoteGlobalLabelTemplate" {
  pattern = "%parent, {note} %n"
}

LabelTemplate "TableLabelTemplate" {
  pattern = "{table} %n"
}

LabelTemplate "TableGlobalLabelTemplate" {
  pattern = "{table} %n"
}

LabelTemplate "ListLabelTemplate" {
  pattern = "{list} %n"
}

LabelTemplate "ListGlobalLabelTemplate" {
  pattern = "{list} %n"
}

LabelTemplate "OrderedListItemLevel1LabelTemplate" {
  pattern = "%n)"
}

Labeller "ClauseLabeller" {
  id = "clause_labeller"
  sequence = ref:(ArabicIndicNumericSequence)
  context = ref:(DocumentContext)
  type = "clause"
  template = ref:(ClauseLabelTemplate)
  global_template = ref:(ClauseGlobalLabelTemplate)
  definition "Clauses number in arabic-indic digits"
}

Labeller "SubclauseLabeller" {
  id = "subclause_labeller"
  sequence = ref:(JapaneseNumericSequence)
  context = ref:(ClauseContext)
  parent = ref:(ClauseLabeller)
  type = "subclause"
  template = ref:(SubclauseLabelTemplate)
  global_template = ref:(SubclauseGlobalLabelTemplate)
  definition "Subclauses number in Japanese numerals"
}

Labeller "NoteLabeller" {
  id = "note_labeller"
  sequence = ref:(Mn112ThreeIncrementSequence)
  context = ref:(ClauseContext)
  type = "note"
  template = ref:(NoteLabelTemplate)
  global_template = ref:(NoteGlobalLabelTemplate)
  definition "Notes count by three (the MN 112 custom-sequence example)"
}

Labeller "TableLabeller" {
  id = "table_labeller"
  sequence = ref:(Mn112CycleSequence)
  context = ref:(DocumentContext)
  type = "table"
  template = ref:(TableLabelTemplate)
  global_template = ref:(TableGlobalLabelTemplate)
  definition "Tables render the two-digit cycle decomposition"
}

Labeller "ListLabeller" {
  id = "list_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  type = "list"
  template = ref:(ListLabelTemplate)
  global_template = ref:(ListGlobalLabelTemplate)
  definition "Lists number in decimal"
}

Labeller "OrderedListItemLevel1Labeller" {
  id = "ordered_list_item_level1_labeller"
  sequence = ref:(CyrillicUpperCharacterSequence)
  context = ref:(ListContext)
  type = "list_item_ordered_level1"
  template = ref:(OrderedListItemLevel1LabelTemplate)
  definition "First level list items use the Cyrillic upper character sequence"
}

// CharacterSequence expansion rules (MN 112 CharacterSequence): each
// sequence carries a two-character base list, so the fifth item and
// beyond exercise the declared expansion rule.
CharacterSequence "Mn112RepeatCharacterSequence" {
  characters = ["F", "E"]
  expansion_rule = "repeat_label"
  definition "Repeats the base characters cyclically past the list end"
}

CharacterSequence "Mn112DoubleCharacterSequence" {
  characters = ["A", "B"]
  expansion_rule = "double_character"
  definition "Doubles (then triples) the base character on each cycle past the list end"
}

CharacterSequence "Mn112PrefixCharacterSequence" {
  characters = ["C", "D"]
  expansion_rule = "prepend_prefix"
  expansion_prefix = ["X", "Y"]
  definition "Prepends the prefix characters cyclically past the list end"
}

CharacterSequence "Mn112SuffixCharacterSequence" {
  characters = ["G", "H"]
  expansion_rule = "append_suffix"
  expansion_prefix = ["P", "Q"]
  definition "Appends the suffix characters cyclically past the list end"
}

Labeller "OrderedListItemLevel2Labeller" {
  id = "ordered_list_item_level2_labeller"
  sequence = ref:(Mn112RepeatCharacterSequence)
  context = ref:(ListContext)
  type = "list_item_ordered_level2"
  template = ref:(OrderedListItemLevel1LabelTemplate)
  definition "Second level list items repeat their base characters past the list end"
}

Labeller "OrderedListItemLevel3Labeller" {
  id = "ordered_list_item_level3_labeller"
  sequence = ref:(Mn112DoubleCharacterSequence)
  context = ref:(ListContext)
  type = "list_item_ordered_level3"
  template = ref:(OrderedListItemLevel1LabelTemplate)
  definition "Third level list items double their base characters past the list end"
}

Labeller "OrderedListItemLevel4Labeller" {
  id = "ordered_list_item_level4_labeller"
  sequence = ref:(Mn112PrefixCharacterSequence)
  context = ref:(ListContext)
  type = "list_item_ordered_level4"
  template = ref:(OrderedListItemLevel1LabelTemplate)
  definition "Fourth level list items prepend prefix characters past the list end"
}

Labeller "OrderedListItemLevel5Labeller" {
  id = "ordered_list_item_level5_labeller"
  sequence = ref:(Mn112SuffixCharacterSequence)
  context = ref:(ListContext)
  type = "list_item_ordered_level5"
  template = ref:(OrderedListItemLevel1LabelTemplate)
  definition "Fifth level list items append suffix characters past the list end"
}
`
export const MN112_SEQUENCES_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "clause",
      "id": "c1",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "c1_s1",
          "context": "SubclauseContext"
        },
        {
          "type": "note",
          "id": "c1_n1"
        },
        {
          "type": "note",
          "id": "c1_n2"
        },
        {
          "type": "table",
          "id": "t1"
        }
      ]
    },
    {
      "type": "clause",
      "id": "c2",
      "context": "ClauseContext",
      "children": [
        {
          "type": "table",
          "id": "t2"
        },
        {
          "type": "table",
          "id": "t3"
        },
        {
          "type": "list",
          "id": "L1",
          "context": "ListContext",
          "children": [
            {
              "type": "list_item_ordered_level1",
              "id": "li1"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "li2"
            },
            {
              "type": "list_item_ordered_level1",
              "id": "li3"
            }
          ]
        }
      ]
    },
    {
      "type": "clause",
      "id": "c3",
      "context": "ClauseContext",
      "children": [
        {
          "type": "list",
          "id": "L2",
          "context": "ListContext",
          "children": [
            {
              "type": "list_item_ordered_level2",
              "id": "r1"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "r2"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "r3"
            },
            {
              "type": "list_item_ordered_level2",
              "id": "r4"
            }
          ]
        },
        {
          "type": "list",
          "id": "L3",
          "context": "ListContext",
          "children": [
            {
              "type": "list_item_ordered_level3",
              "id": "d1"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "d2"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "d3"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "d4"
            },
            {
              "type": "list_item_ordered_level3",
              "id": "d5"
            }
          ]
        },
        {
          "type": "list",
          "id": "L4",
          "context": "ListContext",
          "children": [
            {
              "type": "list_item_ordered_level4",
              "id": "p1"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "p2"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "p3"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "p4"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "p5"
            },
            {
              "type": "list_item_ordered_level4",
              "id": "p6"
            }
          ]
        },
        {
          "type": "list",
          "id": "L5",
          "context": "ListContext",
          "children": [
            {
              "type": "list_item_ordered_level5",
              "id": "s1"
            },
            {
              "type": "list_item_ordered_level5",
              "id": "s2"
            },
            {
              "type": "list_item_ordered_level5",
              "id": "s3"
            },
            {
              "type": "list_item_ordered_level5",
              "id": "s4"
            },
            {
              "type": "list_item_ordered_level5",
              "id": "s5"
            }
          ]
        }
      ]
    }
  ]
}`

export const SEQUENCE_ZOO_PROFILE_YAML = `---
# The sequence zoo coverage profile in YAML (mn112/1)
# Equivalent realization of sequence_zoo_label_style.lml (the SSOT).
# Eight built-in registry sequences and the \`base_sequence\` knob with
# no other vector coverage; templates render the bare "%n" value.
schema: mn112/1
instances:
- name: ZooLabelStyle
  type: LabelStyle
  properties:
    name: Sequence Zoo Label Style
    definition: |-
      The sequence zoo coverage style: one labeller per uncovered built-in
          sequence, plus a profile-declared NumericSequence built on the
          \`base_sequence\` knob.
    labellers:
    - id:clause_labeller
    - id:annex_labeller
    - id:figure_labeller
    - id:table_labeller
    - id:formula_labeller
    - id:note_labeller
    - id:example_labeller
    - id:footnote_labeller
    - id:bibliography_item_labeller
    sequences:
    - ref: Stepped
    - ref: RomanUpperNumericSequence
    - ref: ArabicNumericSequence
    - ref: ChineseNumericSequence
    - ref: KoreanNumericSequence
    - ref: CyrillicLowerCharacterSequence
    - ref: GreekUpperCharacterSequence
    - ref: GreekLowerCharacterSequence
    - ref: HebrewNumericSequence
    templates:
    - ref: ZooValueTemplate
    contexts:
    - ref: DocumentContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for the sequence zoo
- name: ZooValueTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    direction: ltr
    definition: Template rendering the bare sequence value
- name: Stepped
  type: NumericSequence
  properties:
    char_direction: ltr
    initial_value: 2
    increment: 2
    base_sequence:
      ref: DecimalNumericSequence
    definition: Counts by two from two through the decimal base sequence
- name: ClauseLabeller
  type: Labeller
  properties:
    id: clause_labeller
    sequence:
      ref: Stepped
    context:
      ref: DocumentContext
    type: clause
    template:
    - ref: ZooValueTemplate
    definition: 'Labeller for clauses (the base_sequence knob: 2, 4, 6 ...)'
- name: AnnexLabeller
  type: Labeller
  properties:
    id: annex_labeller
    sequence:
      ref: RomanUpperNumericSequence
    context:
      ref: DocumentContext
    type: annex
    template:
    - ref: ZooValueTemplate
    definition: Labeller for annexes in Roman upper numerals
- name: FigureLabeller
  type: Labeller
  properties:
    id: figure_labeller
    sequence:
      ref: ArabicNumericSequence
    context:
      ref: DocumentContext
    type: figure
    template:
    - ref: ZooValueTemplate
    definition: Labeller for figures in Arabic (LTR arabic-indic) digits
- name: TableLabeller
  type: Labeller
  properties:
    id: table_labeller
    sequence:
      ref: ChineseNumericSequence
    context:
      ref: DocumentContext
    type: table
    template:
    - ref: ZooValueTemplate
    definition: Labeller for tables in Chinese numerals
- name: FormulaLabeller
  type: Labeller
  properties:
    id: formula_labeller
    sequence:
      ref: KoreanNumericSequence
    context:
      ref: DocumentContext
    type: formula
    template:
    - ref: ZooValueTemplate
    definition: Labeller for formulas in Korean numerals
- name: NoteLabeller
  type: Labeller
  properties:
    id: note_labeller
    sequence:
      ref: CyrillicLowerCharacterSequence
    context:
      ref: DocumentContext
    type: note
    template:
    - ref: ZooValueTemplate
    definition: Labeller for notes in the lower Cyrillic character sequence
- name: ExampleLabeller
  type: Labeller
  properties:
    id: example_labeller
    sequence:
      ref: GreekUpperCharacterSequence
    context:
      ref: DocumentContext
    type: example
    template:
    - ref: ZooValueTemplate
    definition: Labeller for examples in the upper Greek character sequence
- name: FootnoteLabeller
  type: Labeller
  properties:
    id: footnote_labeller
    sequence:
      ref: GreekLowerCharacterSequence
    context:
      ref: DocumentContext
    type: footnote
    template:
    - ref: ZooValueTemplate
    definition: Labeller for footnotes in the lower Greek character sequence
- name: BibliographyItemLabeller
  type: Labeller
  properties:
    id: bibliography_item_labeller
    sequence:
      ref: HebrewNumericSequence
    context:
      ref: DocumentContext
    type: bibliography_item
    template:
    - ref: ZooValueTemplate
    definition: Labeller for numbered bibliography entries in the Hebrew character
      sequence
`
export const SEQUENCE_ZOO_PROFILE_LML = `// The sequence zoo coverage profile in LutaML (the MN 112 profile
// instance for the suite's sequence-coverage gaps). Eight built-in
// sequences of the registry (lib/kaleidl/sequences/registry.rb) and the
// \`base_sequence\` knob are exercised by no other published vector:
// RomanUpper, Arabic (LTR), Chinese, Korean, CyrillicLower, GreekUpper,
// GreekLower and Hebrew. Templates are the bare "%n" — this set is
// about the sequence output, so every template renders the pure value.

// Main label style instance for the sequence zoo
instance ZooLabelStyle < LabelStyle {
  name = "Sequence Zoo Label Style"
  definition {
    The sequence zoo coverage style: one labeller per uncovered built-in
    sequence, plus a profile-declared NumericSequence built on the
    \`base_sequence\` knob.
  }

  // References to all labellers defined in this style
  labellers = [
    "id:clause_labeller",
    "id:annex_labeller",
    "id:figure_labeller",
    "id:table_labeller",
    "id:formula_labeller",
    "id:note_labeller",
    "id:example_labeller",
    "id:footnote_labeller",
    "id:bibliography_item_labeller"
  ]

  // References to all sequences used in this style
  sequences = [
    Stepped,
    RomanUpperNumericSequence,
    ArabicNumericSequence,
    ChineseNumericSequence,
    KoreanNumericSequence,
    CyrillicLowerCharacterSequence,
    GreekUpperCharacterSequence,
    GreekLowerCharacterSequence,
    HebrewNumericSequence
  ]

  // References to all templates used in this style
  templates = [
    ZooValueTemplate
  ]

  // References to all contexts used in this style
  contexts = [
    DocumentContext
  ]
}

// Define the document context
instance DocumentContext < LabelContext {
  name = "document"
  definition "Top-level document context for the sequence zoo"
}

// The shared value template: every designation is the bare sequence
// value, so the vector set isolates the sequence output.
instance ZooValueTemplate < LabelTemplate {
  pattern = "%n"
  definition "Template rendering the bare sequence value"
}

// The \`base_sequence\` knob (MN 112 NumericSequence): counts by two from
// two through the decimal base sequence — 2, 4, 6 ...
instance Stepped < NumericSequence {
  base_sequence = DecimalNumericSequence
  initial_value = 2
  increment = 2
  definition "Counts by two from two through the decimal base sequence"
}

instance ClauseLabeller < Labeller {
  id = "clause_labeller"
  sequence = Stepped
  context = DocumentContext
  type = "clause"
  template = ZooValueTemplate
  definition "Labeller for clauses (the base_sequence knob: 2, 4, 6 ...)"
}

instance AnnexLabeller < Labeller {
  id = "annex_labeller"
  sequence = RomanUpperNumericSequence
  context = DocumentContext
  type = "annex"
  template = ZooValueTemplate
  definition "Labeller for annexes in Roman upper numerals"
}

instance FigureLabeller < Labeller {
  id = "figure_labeller"
  sequence = ArabicNumericSequence
  context = DocumentContext
  type = "figure"
  template = ZooValueTemplate
  definition "Labeller for figures in Arabic (LTR arabic-indic) digits"
}

instance TableLabeller < Labeller {
  id = "table_labeller"
  sequence = ChineseNumericSequence
  context = DocumentContext
  type = "table"
  template = ZooValueTemplate
  definition "Labeller for tables in Chinese numerals"
}

instance FormulaLabeller < Labeller {
  id = "formula_labeller"
  sequence = KoreanNumericSequence
  context = DocumentContext
  type = "formula"
  template = ZooValueTemplate
  definition "Labeller for formulas in Korean numerals"
}

instance NoteLabeller < Labeller {
  id = "note_labeller"
  sequence = CyrillicLowerCharacterSequence
  context = DocumentContext
  type = "note"
  template = ZooValueTemplate
  definition "Labeller for notes in the lower Cyrillic character sequence"
}

instance ExampleLabeller < Labeller {
  id = "example_labeller"
  sequence = GreekUpperCharacterSequence
  context = DocumentContext
  type = "example"
  template = ZooValueTemplate
  definition "Labeller for examples in the upper Greek character sequence"
}

instance FootnoteLabeller < Labeller {
  id = "footnote_labeller"
  sequence = GreekLowerCharacterSequence
  context = DocumentContext
  type = "footnote"
  template = ZooValueTemplate
  definition "Labeller for footnotes in the lower Greek character sequence"
}

instance BibliographyItemLabeller < Labeller {
  id = "bibliography_item_labeller"
  sequence = HebrewNumericSequence
  context = DocumentContext
  type = "bibliography_item"
  template = ZooValueTemplate
  definition "Labeller for numbered bibliography entries in the Hebrew character sequence"
}
`
export const SEQUENCE_ZOO_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "clause",
      "id": "c1"
    },
    {
      "type": "clause",
      "id": "c2"
    },
    {
      "type": "annex",
      "id": "a1"
    },
    {
      "type": "annex",
      "id": "a2"
    },
    {
      "type": "figure",
      "id": "f1"
    },
    {
      "type": "figure",
      "id": "f2"
    },
    {
      "type": "table",
      "id": "t1"
    },
    {
      "type": "table",
      "id": "t2"
    },
    {
      "type": "formula",
      "id": "fm1"
    },
    {
      "type": "formula",
      "id": "fm2"
    },
    {
      "type": "note",
      "id": "n1"
    },
    {
      "type": "note",
      "id": "n2"
    },
    {
      "type": "example",
      "id": "ex1"
    },
    {
      "type": "example",
      "id": "ex2"
    },
    {
      "type": "footnote",
      "id": "fn1"
    },
    {
      "type": "footnote",
      "id": "fn2"
    },
    {
      "type": "bibliography_item",
      "id": "b1"
    },
    {
      "type": "bibliography_item",
      "id": "b2"
    }
  ]
}`

export const VOCAB_PROFILE_YAML = `---
# Vocabulary Label Style in YAML (mn112/1)
# Exercises {key} template tokens: every term word is a vocabulary key
# resolved through the host labels dictionary, falling back to the
# English default vocabulary.

schema: mn112/1
instances:
- name: VocabLabelStyle
  type: LabelStyle
  properties:
    name: "Vocabulary Label Style"
    definition: "Reference style for {key} vocabulary resolution and host i18n."
    labellers:
    - "id:clause_labeller"
    - "id:subclause_labeller"
    - "id:annex_labeller"
    - "id:annex_clause_labeller"
    - "id:figure_labeller"
    - "id:note_labeller"
    sequences:
    - ref: DecimalNumericSequence
    - ref: AlphaUpperNumericSequence
    templates:
    - ref: ClauseLabelTemplate
    - ref: ClauseGlobalLabelTemplate
    - ref: SubclauseLabelTemplate
    - ref: SubclauseGlobalLabelTemplate
    - ref: AnnexLabelTemplate
    - ref: AnnexGlobalLabelTemplate
    - ref: AnnexClauseLabelTemplate
    - ref: AnnexClauseGlobalLabelTemplate
    - ref: FigureLabelTemplate
    - ref: FigureGlobalLabelTemplate
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
    contexts:
    - ref: DocumentContext
    - ref: ClauseContext
    - ref: SubclauseContext
    - ref: AnnexContext
    - ref: AnnexClauseContext

- name: DocumentContext
  type: LabelContext
  properties:
    name: "document"
    definition: "Top-level document context"

- name: ClauseContext
  type: LabelContext
  properties:
    name: "clause"
    parent: {ref: DocumentContext}
    definition: "Context for clauses within the main document"

- name: SubclauseContext
  type: LabelContext
  properties:
    name: "subclause"
    parent: {ref: ClauseContext}
    definition: "Context for subclauses within clauses"

- name: AnnexContext
  type: LabelContext
  properties:
    name: "annex"
    parent: {ref: DocumentContext}
    definition: "Context for annexes"

- name: AnnexClauseContext
  type: LabelContext
  properties:
    name: "annex_clause"
    parent: {ref: AnnexContext}
    definition: "Scopes annex clauses; binds no labeller itself"

- name: ClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause} %n"

- name: ClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause} %n"

- name: SubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"

- name: SubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"

- name: AnnexLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{annex} %n"

- name: AnnexGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{annex} %n"

- name: AnnexClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"

- name: AnnexClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause} %pn.%n"

- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{figure} %n"

- name: FigureGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{figure} %n"

- name: NoteSingleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{note}"

- name: NoteMultipleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "{note} %n"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: NoteSingleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, {note}"

- name: NoteMultipleGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, {note} %n"
    condition:
      type: "element_count_gt"
      threshold: 1

- name: ClauseLabeller
  type: Labeller
  properties:
    id: "clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "clause"
    template: {ref: ClauseLabelTemplate}
    global_template: {ref: ClauseGlobalLabelTemplate}

- name: SubclauseLabeller
  type: Labeller
  properties:
    id: "subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    parent: {ref: ClauseLabeller}
    type: "subclause"
    template: {ref: SubclauseLabelTemplate}
    global_template: {ref: SubclauseGlobalLabelTemplate}

- name: AnnexLabeller
  type: Labeller
  properties:
    id: "annex_labeller"
    sequence: {ref: AlphaUpperNumericSequence}
    context: {ref: DocumentContext}
    type: "annex"
    template: {ref: AnnexLabelTemplate}
    global_template: {ref: AnnexGlobalLabelTemplate}

- name: AnnexClauseLabeller
  type: Labeller
  properties:
    id: "annex_clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "clause"
    template: {ref: AnnexClauseLabelTemplate}
    global_template: {ref: AnnexClauseGlobalLabelTemplate}

- name: FigureLabeller
  type: Labeller
  properties:
    id: "figure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "figure"
    template: {ref: FigureLabelTemplate}
    global_template: {ref: FigureGlobalLabelTemplate}

- name: NoteLabeller
  type: Labeller
  properties:
    id: "note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "note"
    template:
    - ref: NoteSingleLabelTemplate
    - ref: NoteMultipleLabelTemplate
    global_template:
    - ref: NoteSingleGlobalLabelTemplate
    - ref: NoteMultipleGlobalLabelTemplate
`
export const VOCAB_PROFILE_LML = `// Vocabulary Label Style Definition in LutaML (mn112/1 realization).
// Exercises {key} template tokens: every term word is a vocabulary key
// resolved through the host labels dictionary, falling back to the
// English default vocabulary.

// Main label style instance
LabelStyle "VocabLabelStyle" {
  name = "Vocabulary Label Style"
  definition "Reference style for {key} vocabulary resolution and host i18n."

  labellers = [
    "id:clause_labeller",
    "id:subclause_labeller",
    "id:annex_labeller",
    "id:annex_clause_labeller",
    "id:figure_labeller",
    "id:note_labeller"
  ]

  sequences = [
    ref:(DecimalNumericSequence),
    ref:(AlphaUpperNumericSequence)
  ]

  templates = [
    ref:(ClauseLabelTemplate),
    ref:(ClauseGlobalLabelTemplate),
    ref:(SubclauseLabelTemplate),
    ref:(SubclauseGlobalLabelTemplate),
    ref:(AnnexLabelTemplate),
    ref:(AnnexGlobalLabelTemplate),
    ref:(AnnexClauseLabelTemplate),
    ref:(AnnexClauseGlobalLabelTemplate),
    ref:(FigureLabelTemplate),
    ref:(FigureGlobalLabelTemplate),
    ref:(NoteSingleLabelTemplate),
    ref:(NoteMultipleLabelTemplate),
    ref:(NoteSingleGlobalLabelTemplate),
    ref:(NoteMultipleGlobalLabelTemplate)
  ]

  contexts = [
    ref:(DocumentContext),
    ref:(ClauseContext),
    ref:(SubclauseContext),
    ref:(AnnexContext),
    ref:(AnnexClauseContext)
  ]
}

LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context"
}

LabelContext "ClauseContext" {
  name = "clause"
  parent = ref:(DocumentContext)
  definition "Context for clauses within the main document"
}

LabelContext "SubclauseContext" {
  name = "subclause"
  parent = ref:(ClauseContext)
  definition "Context for subclauses within clauses"
}

LabelContext "AnnexContext" {
  name = "annex"
  parent = ref:(DocumentContext)
  definition "Context for annexes"
}

LabelContext "AnnexClauseContext" {
  name = "annex_clause"
  parent = ref:(AnnexContext)
  definition "Scopes annex clauses; binds no labeller itself"
}

LabelTemplate "ClauseLabelTemplate" {
  pattern = "{clause} %n"
}

LabelTemplate "ClauseGlobalLabelTemplate" {
  pattern = "{clause} %n"
}

LabelTemplate "SubclauseLabelTemplate" {
  pattern = "%pn.%n"
}

LabelTemplate "SubclauseGlobalLabelTemplate" {
  pattern = "%pn.%n"
}

LabelTemplate "AnnexLabelTemplate" {
  pattern = "{annex} %n"
}

LabelTemplate "AnnexGlobalLabelTemplate" {
  pattern = "{annex} %n"
}

LabelTemplate "AnnexClauseLabelTemplate" {
  pattern = "%pn.%n"
}

LabelTemplate "AnnexClauseGlobalLabelTemplate" {
  pattern = "{clause} %pn.%n"
}

LabelTemplate "FigureLabelTemplate" {
  pattern = "{figure} %n"
}

LabelTemplate "FigureGlobalLabelTemplate" {
  pattern = "{figure} %n"
}

LabelTemplate "NoteSingleLabelTemplate" {
  pattern = "{note}"
}

LabelTemplate "NoteMultipleLabelTemplate" {
  pattern = "{note} %n"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

LabelTemplate "NoteSingleGlobalLabelTemplate" {
  pattern = "%parent, {note}"
}

LabelTemplate "NoteMultipleGlobalLabelTemplate" {
  pattern = "%parent, {note} %n"
  condition = {
    type = "element_count_gt"
    threshold = 1
  }
}

Labeller "ClauseLabeller" {
  id = "clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "clause"
  template = ref:(ClauseLabelTemplate)
  global_template = ref:(ClauseGlobalLabelTemplate)
}

Labeller "SubclauseLabeller" {
  id = "subclause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  parent = ref:(ClauseLabeller)
  type = "subclause"
  template = ref:(SubclauseLabelTemplate)
  global_template = ref:(SubclauseGlobalLabelTemplate)
}

Labeller "AnnexLabeller" {
  id = "annex_labeller"
  sequence = ref:(AlphaUpperNumericSequence)
  context = ref:(DocumentContext)
  type = "annex"
  template = ref:(AnnexLabelTemplate)
  global_template = ref:(AnnexGlobalLabelTemplate)
}

Labeller "AnnexClauseLabeller" {
  id = "annex_clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "clause"
  template = ref:(AnnexClauseLabelTemplate)
  global_template = ref:(AnnexClauseGlobalLabelTemplate)
}

Labeller "FigureLabeller" {
  id = "figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "figure"
  template = ref:(FigureLabelTemplate)
  global_template = ref:(FigureGlobalLabelTemplate)
}

Labeller "NoteLabeller" {
  id = "note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  type = "note"
  template = [ref:(NoteSingleLabelTemplate), ref:(NoteMultipleLabelTemplate)]
  global_template = [ref:(NoteSingleGlobalLabelTemplate), ref:(NoteMultipleGlobalLabelTemplate)]
}
`
export const VOCAB_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "clause",
      "id": "c1",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "c1_1",
          "context": "ClauseContext"
        },
        {
          "type": "note",
          "id": "c1_n1"
        }
      ]
    },
    {
      "type": "clause",
      "id": "c2",
      "context": "ClauseContext",
      "children": [
        {
          "type": "figure",
          "id": "c2_f1"
        }
      ]
    },
    {
      "type": "annex",
      "id": "ax",
      "context": "AnnexContext",
      "children": [
        {
          "type": "clause",
          "id": "ax_intro",
          "context": "AnnexClauseContext"
        }
      ]
    }
  ]
}`

/* ------------------------------------------------------------------ */
/* Collection cross-references (kaleidl-testsuite v0.1.10): the profile */
/* pair and the tree — verbatim, never hand-edited.                     */
/* ------------------------------------------------------------------ */

export const COLLECTION_PROFILE_YAML = `# Collection cross-references (kaleidl/kaleidl-rs#103), in YAML (mn112/1).
# Equivalent realization of collection_label_style.lml (the SSOT).
schema: mn112/1
instances:
- name: CollectionLabelStyle
  type: LabelStyle
  properties:
    name: Collection Label Style
    definition: "A two-level collection: parts, per-part clauses, and citations whose labels render their targets."
    labellers:
    - id:part_labeller
    - id:clause_labeller
    - id:citation_labeller
    - id:cross_citation_labeller
    - id:forms_citation_labeller
    sequences:
    - ref: DecimalNumericSequence
    templates:
    - ref: PartLabelTemplate
    - ref: ClauseLabelTemplate
    - ref: ClauseGlobalLabelTemplate
    - ref: CitationLabelTemplate
    - ref: CrossCitationLabelTemplate
    - ref: FormsCitationLabelTemplate
    contexts:
    - ref: CollectionContext
    - ref: PartContext
- name: CollectionContext
  type: LabelContext
  properties:
    name: collection
    definition: Top-level context of the collection
- name: PartContext
  type: LabelContext
  properties:
    name: part
    parent:
      ref: CollectionContext
    definition: Context for the parts of the collection
- name: PartLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Part %n"
    definition: The part label
- name: ClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The clause label is the part number joined to the clause number
- name: ClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Clause %pn.%n"
    definition: The clause reference form carries the term word
- name: CitationLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "see %target"
    definition: A citation renders its target's reference form
- name: CrossCitationLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "see %target of %target_parent"
    definition: A cross-part citation adds the target's carrier label
- name: FormsCitationLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%target_assignment/%target_h"
    definition: The target's assignment form and hierarchical path, side by side
- name: PartLabeller
  type: Labeller
  properties:
    id: part_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: CollectionContext
    type: part
    template:
    - ref: PartLabelTemplate
    definition: Labeller for the parts of the collection
- name: ClauseLabeller
  type: Labeller
  properties:
    id: clause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: PartContext
    parent:
      ref: PartLabeller
    type: clause
    template:
    - ref: ClauseLabelTemplate
    global_template:
    - ref: ClauseGlobalLabelTemplate
    definition: Labeller for clauses within a part
- name: CitationLabeller
  type: Labeller
  properties:
    id: citation_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: PartContext
    type: citation
    template:
    - ref: CitationLabelTemplate
    definition: Labeller for a citation within a part
- name: CrossCitationLabeller
  type: Labeller
  properties:
    id: cross_citation_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: PartContext
    type: cross_citation
    template:
    - ref: CrossCitationLabelTemplate
    definition: Labeller for a citation written with its target's carrier
- name: FormsCitationLabeller
  type: Labeller
  properties:
    id: forms_citation_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: PartContext
    type: forms_citation
    template:
    - ref: FormsCitationLabelTemplate
    definition: Labeller for a citation reading the target's assignment and hierarchical forms
`

export const COLLECTION_PROFILE_LML = `// Collection cross-references (kaleidl/kaleidl-rs#103), in LML (the
// SSOT; the YAML realization derives the same instance data). A
// collection is one content tree: a part is an element that declares
// a label context, clauses number per part through a labeller whose
// parent is the part labeller, and a citation reads its target's label
// through the \`%target\` placeholders — \`%target\` is the target's
// reference form, \`%target_parent\` the global label of the target's
// carrier ("of Part 1"), \`%target_assignment\` and \`%target_h\` the
// target's other forms.

LabelStyle "CollectionLabelStyle" {
  name = "Collection Label Style"
  definition "A two-level collection: parts, per-part clauses, and citations whose labels render their targets."
  labellers = [
    "id:part_labeller",
    "id:clause_labeller",
    "id:citation_labeller",
    "id:cross_citation_labeller",
    "id:forms_citation_labeller"
  ]
  sequences = [
    DecimalNumericSequence
  ]
  templates = [
    PartLabelTemplate,
    ClauseLabelTemplate,
    ClauseGlobalLabelTemplate,
    CitationLabelTemplate,
    CrossCitationLabelTemplate,
    FormsCitationLabelTemplate
  ]
  contexts = [
    CollectionContext,
    PartContext
  ]
}

LabelContext "CollectionContext" {
  name = "collection"
  definition "Top-level context of the collection"
}

LabelContext "PartContext" {
  name = "part"
  parent = ref:(CollectionContext)
  definition "Context for the parts of the collection"
}

LabelTemplate "PartLabelTemplate" {
  pattern = "Part %n"
  definition "The part label"
}

LabelTemplate "ClauseLabelTemplate" {
  pattern = "%pn.%n"
  definition "The clause label is the part number joined to the clause number"
}

LabelTemplate "ClauseGlobalLabelTemplate" {
  pattern = "Clause %pn.%n"
  definition "The clause reference form carries the term word"
}

LabelTemplate "CitationLabelTemplate" {
  pattern = "see %target"
  definition "A citation renders its target's reference form"
}

LabelTemplate "CrossCitationLabelTemplate" {
  pattern = "see %target of %target_parent"
  definition "A cross-part citation adds the target's carrier label"
}

LabelTemplate "FormsCitationLabelTemplate" {
  pattern = "%target_assignment/%target_h"
  definition "The target's assignment form and hierarchical path, side by side"
}

Labeller "PartLabeller" {
  id = "part_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(CollectionContext)
  type = "part"
  template = ref:(PartLabelTemplate)
  definition "Labeller for the parts of the collection"
}

Labeller "ClauseLabeller" {
  id = "clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(PartContext)
  parent = ref:(PartLabeller)
  type = "clause"
  template = ref:(ClauseLabelTemplate)
  global_template = ref:(ClauseGlobalLabelTemplate)
  definition "Labeller for clauses within a part"
}

Labeller "CitationLabeller" {
  id = "citation_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(PartContext)
  type = "citation"
  template = ref:(CitationLabelTemplate)
  definition "Labeller for a citation within a part"
}

Labeller "CrossCitationLabeller" {
  id = "cross_citation_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(PartContext)
  type = "cross_citation"
  template = ref:(CrossCitationLabelTemplate)
  definition "Labeller for a citation written with its target's carrier"
}

Labeller "FormsCitationLabeller" {
  id = "forms_citation_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(PartContext)
  type = "forms_citation"
  template = ref:(FormsCitationLabelTemplate)
  definition "Labeller for a citation reading the target's assignment and hierarchical forms"
}
`

export const COLLECTION_TREE_JSON = `{
  "type": "collection",
  "id": "coll",
  "context": "CollectionContext",
  "children": [
    {
      "type": "part",
      "id": "p1",
      "context": "PartContext",
      "children": [
        {
          "type": "clause",
          "id": "p1_c1"
        },
        {
          "type": "clause",
          "id": "p1_c2",
          "children": [
            {
              "type": "citation",
              "id": "p1_cit",
              "target": "p2_c1"
            },
            {
              "type": "forms_citation",
              "id": "p1_forms",
              "target": "p2"
            }
          ]
        }
      ]
    },
    {
      "type": "part",
      "id": "p2",
      "context": "PartContext",
      "children": [
        {
          "type": "clause",
          "id": "p2_c1"
        },
        {
          "type": "clause",
          "id": "p2_c2",
          "children": [
            {
              "type": "cross_citation",
              "id": "p2_cit",
              "target": "p1_c2"
            }
          ]
        }
      ]
    }
  ]
}
`

export const IETF_RFC_CONVENTION_PROFILE_YAML = `# IETF RFC label style, in YAML (mn112/1).
# Equivalent realization of ietf_rfc_label_style.lml (the SSOT).
schema: mn112/1
instances:
- name: IETFRFCLabelStyle
  type: LabelStyle
  properties:
    name: IETF RFC Label Style
    definition: "IETF RFC numbering: decimal sections (1, 1.1, 1.1.1), lettered appendices (Appendix A, A.1), continuous figures and tables, and Section/Appendix references."
    labellers:
    - id:section_labeller
    - id:subsection_labeller
    - id:subsubsection_labeller
    - id:appendix_labeller
    - id:appendix_section_labeller
    - id:figure_labeller
    - id:table_labeller
    - id:xref_labeller
    sequences:
    - ref: DecimalNumericSequence
    - ref: AlphaUpperNumericSequence
    templates:
    - ref: SectionLabelTemplate
    - ref: SectionGlobalLabelTemplate
    - ref: SubsectionLabelTemplate
    - ref: SubsectionGlobalLabelTemplate
    - ref: SubsubsectionLabelTemplate
    - ref: SubsubsectionGlobalLabelTemplate
    - ref: AppendixLabelTemplate
    - ref: AppendixSectionLabelTemplate
    - ref: AppendixSectionGlobalLabelTemplate
    - ref: FigureLabelTemplate
    - ref: TableLabelTemplate
    - ref: XrefLabelTemplate
    contexts:
    - ref: DocumentContext
    - ref: SectionContext
    - ref: AppendixContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for an RFC
- name: SectionContext
  type: LabelContext
  properties:
    name: section
    parent:
      ref: DocumentContext
    definition: Context for the sub-levels of a numbered section
- name: AppendixContext
  type: LabelContext
  properties:
    name: appendix
    parent:
      ref: DocumentContext
    definition: Context for the sections of an appendix
- name: SectionLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: The section number
- name: SectionGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Section %n"
    definition: The section reference form
- name: SubsectionLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The subsection number under its section
- name: SubsectionGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Section %pn.%n"
    definition: The subsection reference form
- name: SubsubsectionLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The subsubsection number under its subsection
- name: SubsubsectionGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Section %pn.%n"
    definition: The subsubsection reference form
- name: AppendixLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Appendix %n"
    definition: The lettered appendix designation
- name: AppendixSectionLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The section number within its appendix
- name: AppendixSectionGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Appendix %pn.%n"
    definition: The appendix section reference form
- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %n"
    definition: The continuous figure designation
- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %n"
    definition: The continuous table designation
- name: XrefLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%target"
    definition: A cross-reference rendered as the target's reference form
- name: SectionLabeller
  type: Labeller
  properties:
    id: section_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: section
    template:
    - ref: SectionLabelTemplate
    global_template:
    - ref: SectionGlobalLabelTemplate
    definition: Labeller for top-level sections
- name: SubsectionLabeller
  type: Labeller
  properties:
    id: subsection_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: SectionContext
    parent:
      ref: SectionLabeller
    type: subsection
    template:
    - ref: SubsectionLabelTemplate
    global_template:
    - ref: SubsectionGlobalLabelTemplate
    definition: Labeller for subsections within a section
- name: SubsubsectionLabeller
  type: Labeller
  properties:
    id: subsubsection_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: SectionContext
    parent:
      ref: SubsectionLabeller
    type: subsubsection
    template:
    - ref: SubsubsectionLabelTemplate
    global_template:
    - ref: SubsubsectionGlobalLabelTemplate
    definition: Labeller for subsubsections within a subsection
- name: AppendixLabeller
  type: Labeller
  properties:
    id: appendix_labeller
    sequence:
      ref: AlphaUpperNumericSequence
    context:
      ref: DocumentContext
    type: appendix
    template:
    - ref: AppendixLabelTemplate
    definition: Labeller for lettered appendices
- name: AppendixSectionLabeller
  type: Labeller
  properties:
    id: appendix_section_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: AppendixContext
    parent:
      ref: AppendixLabeller
    type: appendix_section
    template:
    - ref: AppendixSectionLabelTemplate
    global_template:
    - ref: AppendixSectionGlobalLabelTemplate
    definition: Labeller for sections within an appendix
- name: FigureLabeller
  type: Labeller
  properties:
    id: figure_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: figure
    template:
    - ref: FigureLabelTemplate
    definition: Labeller for figures (continuous through the document)
- name: TableLabeller
  type: Labeller
  properties:
    id: table_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: table
    template:
    - ref: TableLabelTemplate
    definition: Labeller for tables (continuous through the document)
- name: XrefLabeller
  type: Labeller
  properties:
    id: xref_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: xref
    template:
    - ref: XrefLabelTemplate
    definition: Labeller for cross-references rendered from their target's reference form
`

export const IETF_RFC_CONVENTION_PROFILE_LML = `// IETF RFC label style, in LML (the SSOT; the YAML realization derives
// the same instance data). Representative starting point for IETF RFC
// numbering (RFC 7322, RFC 7991): decimal sections to three levels,
// lettered appendices with decimal sub-sections, continuous figure and
// table numbering, and "Section N"/"Appendix A" reference forms. Not a
// normative reproduction of the RFC Style Guide.

LabelStyle "IETFRFCLabelStyle" {
  name = "IETF RFC Label Style"
  definition "IETF RFC numbering: decimal sections (1, 1.1, 1.1.1), lettered appendices (Appendix A, A.1), continuous figures and tables, and Section/Appendix references."
  labellers = [
    "id:section_labeller",
    "id:subsection_labeller",
    "id:subsubsection_labeller",
    "id:appendix_labeller",
    "id:appendix_section_labeller",
    "id:figure_labeller",
    "id:table_labeller",
    "id:xref_labeller"
  ]
  sequences = [
    ref:(DecimalNumericSequence),
    ref:(AlphaUpperNumericSequence)
  ]
  templates = [
    ref:(SectionLabelTemplate),
    ref:(SectionGlobalLabelTemplate),
    ref:(SubsectionLabelTemplate),
    ref:(SubsectionGlobalLabelTemplate),
    ref:(SubsubsectionLabelTemplate),
    ref:(SubsubsectionGlobalLabelTemplate),
    ref:(AppendixLabelTemplate),
    ref:(AppendixSectionLabelTemplate),
    ref:(AppendixSectionGlobalLabelTemplate),
    ref:(FigureLabelTemplate),
    ref:(TableLabelTemplate),
    ref:(XrefLabelTemplate)
  ]
  contexts = [
    ref:(DocumentContext),
    ref:(SectionContext),
    ref:(AppendixContext)
  ]
}

// Contexts
LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context for an RFC"
}

LabelContext "SectionContext" {
  name = "section"
  parent = ref:(DocumentContext)
  definition "Context for the sub-levels of a numbered section"
}

LabelContext "AppendixContext" {
  name = "appendix"
  parent = ref:(DocumentContext)
  definition "Context for the sections of an appendix"
}

// Sections: 1, 1.1, 1.1.1
LabelTemplate "SectionLabelTemplate" {
  pattern = "%n"
  definition "The section number"
}

LabelTemplate "SectionGlobalLabelTemplate" {
  pattern = "Section %n"
  definition "The section reference form"
}

LabelTemplate "SubsectionLabelTemplate" {
  pattern = "%pn.%n"
  definition "The subsection number under its section"
}

LabelTemplate "SubsectionGlobalLabelTemplate" {
  pattern = "Section %pn.%n"
  definition "The subsection reference form"
}

LabelTemplate "SubsubsectionLabelTemplate" {
  pattern = "%pn.%n"
  definition "The subsubsection number under its subsection"
}

LabelTemplate "SubsubsectionGlobalLabelTemplate" {
  pattern = "Section %pn.%n"
  definition "The subsubsection reference form"
}

// Appendices: Appendix A, A.1 (reference Appendix A.1)
LabelTemplate "AppendixLabelTemplate" {
  pattern = "Appendix %n"
  definition "The lettered appendix designation"
}

LabelTemplate "AppendixSectionLabelTemplate" {
  pattern = "%pn.%n"
  definition "The section number within its appendix"
}

LabelTemplate "AppendixSectionGlobalLabelTemplate" {
  pattern = "Appendix %pn.%n"
  definition "The appendix section reference form"
}

// Figures, tables and cross-references
LabelTemplate "FigureLabelTemplate" {
  pattern = "Figure %n"
  definition "The continuous figure designation"
}

LabelTemplate "TableLabelTemplate" {
  pattern = "Table %n"
  definition "The continuous table designation"
}

LabelTemplate "XrefLabelTemplate" {
  pattern = "%target"
  definition "A cross-reference rendered as the target's reference form"
}

Labeller "SectionLabeller" {
  id = "section_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "section"
  template = ref:(SectionLabelTemplate)
  global_template = ref:(SectionGlobalLabelTemplate)
  definition "Labeller for top-level sections"
}

Labeller "SubsectionLabeller" {
  id = "subsection_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(SectionContext)
  parent = ref:(SectionLabeller)
  type = "subsection"
  template = ref:(SubsectionLabelTemplate)
  global_template = ref:(SubsectionGlobalLabelTemplate)
  definition "Labeller for subsections within a section"
}

Labeller "SubsubsectionLabeller" {
  id = "subsubsection_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(SectionContext)
  parent = ref:(SubsectionLabeller)
  type = "subsubsection"
  template = ref:(SubsubsectionLabelTemplate)
  global_template = ref:(SubsubsectionGlobalLabelTemplate)
  definition "Labeller for subsubsections within a subsection"
}

Labeller "AppendixLabeller" {
  id = "appendix_labeller"
  sequence = ref:(AlphaUpperNumericSequence)
  context = ref:(DocumentContext)
  type = "appendix"
  template = ref:(AppendixLabelTemplate)
  definition "Labeller for lettered appendices"
}

Labeller "AppendixSectionLabeller" {
  id = "appendix_section_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AppendixContext)
  parent = ref:(AppendixLabeller)
  type = "appendix_section"
  template = ref:(AppendixSectionLabelTemplate)
  global_template = ref:(AppendixSectionGlobalLabelTemplate)
  definition "Labeller for sections within an appendix"
}

Labeller "FigureLabeller" {
  id = "figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "figure"
  template = ref:(FigureLabelTemplate)
  definition "Labeller for figures (continuous through the document)"
}

Labeller "TableLabeller" {
  id = "table_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "table"
  template = ref:(TableLabelTemplate)
  definition "Labeller for tables (continuous through the document)"
}

Labeller "XrefLabeller" {
  id = "xref_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "xref"
  template = ref:(XrefLabelTemplate)
  definition "Labeller for cross-references rendered from their target's reference form"
}
`

export const IETF_RFC_CONVENTION_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "section",
      "id": "s1",
      "context": "SectionContext",
      "children": [
        {
          "type": "subsection",
          "id": "s1_1",
          "children": [
            {
              "type": "subsubsection",
              "id": "s1_1_1"
            }
          ]
        },
        {
          "type": "subsection",
          "id": "s1_2"
        },
        {
          "type": "figure",
          "id": "fig1"
        },
        {
          "type": "table",
          "id": "tab1"
        },
        {
          "type": "xref",
          "id": "xref1",
          "target": "s2_1"
        }
      ]
    },
    {
      "type": "section",
      "id": "s2",
      "context": "SectionContext",
      "children": [
        {
          "type": "subsection",
          "id": "s2_1"
        },
        {
          "type": "figure",
          "id": "fig2"
        }
      ]
    },
    {
      "type": "appendix",
      "id": "app_a",
      "context": "AppendixContext",
      "children": [
        {
          "type": "appendix_section",
          "id": "app_a_1",
          "children": [
            {
              "type": "figure",
              "id": "fig3"
            }
          ]
        },
        {
          "type": "appendix_section",
          "id": "app_a_2"
        }
      ]
    },
    {
      "type": "appendix",
      "id": "app_b",
      "context": "AppendixContext",
      "children": [
        {
          "type": "appendix_section",
          "id": "app_b_1"
        }
      ]
    }
  ]
}
`

export const IEEE_SA_CONVENTION_PROFILE_YAML = `# IEEE-SA label style, in YAML (mn112/1).
# Equivalent realization of ieee_sa_label_style.lml (the SSOT).
schema: mn112/1
instances:
- name: IEEESALabelStyle
  type: LabelStyle
  properties:
    name: IEEE-SA Label Style
    definition: "IEEE-SA numbering: clauses (1, 1.1, 1.1.1), lettered annexes (Annex A, A.1), figures and tables, parenthesized equations (1) with Equation (1) references, and unnumbered notes."
    labellers:
    - id:clause_labeller
    - id:subclause_labeller
    - id:subsubclause_labeller
    - id:annex_labeller
    - id:annex_clause_labeller
    - id:figure_labeller
    - id:table_labeller
    - id:equation_labeller
    - id:note_labeller
    sequences:
    - ref: DecimalNumericSequence
    - ref: AlphaUpperNumericSequence
    templates:
    - ref: ClauseLabelTemplate
    - ref: ClauseGlobalLabelTemplate
    - ref: SubclauseLabelTemplate
    - ref: SubclauseGlobalLabelTemplate
    - ref: SubsubclauseLabelTemplate
    - ref: SubsubclauseGlobalLabelTemplate
    - ref: AnnexLabelTemplate
    - ref: AnnexClauseLabelTemplate
    - ref: AnnexClauseGlobalLabelTemplate
    - ref: FigureLabelTemplate
    - ref: TableLabelTemplate
    - ref: EquationLabelTemplate
    - ref: EquationGlobalLabelTemplate
    - ref: NoteLabelTemplate
    - ref: NoteGlobalLabelTemplate
    contexts:
    - ref: DocumentContext
    - ref: ClauseContext
    - ref: AnnexContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for an IEEE-SA standard
- name: ClauseContext
  type: LabelContext
  properties:
    name: clause
    parent:
      ref: DocumentContext
    definition: Context for the sub-levels of a clause and the notes it carries
- name: AnnexContext
  type: LabelContext
  properties:
    name: annex
    parent:
      ref: DocumentContext
    definition: Context for the clauses of an annex
- name: ClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: The clause number
- name: ClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Clause %n"
    definition: The clause reference form
- name: SubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The subclause number under its clause
- name: SubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The subclause reference form
- name: SubsubclauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The subsubclause number under its subclause
- name: SubsubclauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The subsubclause reference form
- name: AnnexLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Annex %n"
    definition: The lettered annex designation
- name: AnnexClauseLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The clause number within its annex
- name: AnnexClauseGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Clause %pn.%n"
    definition: The annex clause reference form
- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %n"
    definition: The figure designation
- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %n"
    definition: The table designation
- name: EquationLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%n)"
    definition: The parenthesized equation designation
- name: EquationGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Equation (%n)"
    definition: The equation reference form
- name: NoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "NOTE"
    definition: The unnumbered note designation
- name: NoteGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%parent, NOTE"
    definition: "The note reference form: the carrier clause's reference and NOTE"
- name: ClauseLabeller
  type: Labeller
  properties:
    id: clause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: clause
    template:
    - ref: ClauseLabelTemplate
    global_template:
    - ref: ClauseGlobalLabelTemplate
    definition: Labeller for top-level clauses
- name: SubclauseLabeller
  type: Labeller
  properties:
    id: subclause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ClauseContext
    parent:
      ref: ClauseLabeller
    type: subclause
    template:
    - ref: SubclauseLabelTemplate
    global_template:
    - ref: SubclauseGlobalLabelTemplate
    definition: Labeller for subclauses within a clause
- name: SubsubclauseLabeller
  type: Labeller
  properties:
    id: subsubclause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ClauseContext
    parent:
      ref: SubclauseLabeller
    type: subsubclause
    template:
    - ref: SubsubclauseLabelTemplate
    global_template:
    - ref: SubsubclauseGlobalLabelTemplate
    definition: Labeller for subsubclauses within a subclause
- name: AnnexLabeller
  type: Labeller
  properties:
    id: annex_labeller
    sequence:
      ref: AlphaUpperNumericSequence
    context:
      ref: DocumentContext
    type: annex
    template:
    - ref: AnnexLabelTemplate
    definition: Labeller for lettered annexes
- name: AnnexClauseLabeller
  type: Labeller
  properties:
    id: annex_clause_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: AnnexContext
    parent:
      ref: AnnexLabeller
    type: clause
    template:
    - ref: AnnexClauseLabelTemplate
    global_template:
    - ref: AnnexClauseGlobalLabelTemplate
    definition: Labeller for clauses within an annex
- name: FigureLabeller
  type: Labeller
  properties:
    id: figure_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: figure
    template:
    - ref: FigureLabelTemplate
    definition: Labeller for figures
- name: TableLabeller
  type: Labeller
  properties:
    id: table_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: table
    template:
    - ref: TableLabelTemplate
    definition: Labeller for tables
- name: EquationLabeller
  type: Labeller
  properties:
    id: equation_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: equation
    template:
    - ref: EquationLabelTemplate
    global_template:
    - ref: EquationGlobalLabelTemplate
    definition: Labeller for equations
- name: NoteLabeller
  type: Labeller
  properties:
    id: note_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ClauseContext
    type: note
    template:
    - ref: NoteLabelTemplate
    global_template:
    - ref: NoteGlobalLabelTemplate
    definition: Labeller for unnumbered notes within a clause
`

export const IEEE_SA_CONVENTION_PROFILE_LML = `// IEEE-SA label style, in LML (the SSOT; the YAML realization derives
// the same instance data). Representative starting point for IEEE-SA
// standards numbering (IEEE Standards Style Manual): decimal clauses to
// three levels, lettered annexes with decimal sub-clauses, figures and
// tables, parenthesized equations with "Equation (N)" references, and
// unnumbered notes. Not a normative reproduction of the style manual.

LabelStyle "IEEESALabelStyle" {
  name = "IEEE-SA Label Style"
  definition "IEEE-SA numbering: clauses (1, 1.1, 1.1.1), lettered annexes (Annex A, A.1), figures and tables, parenthesized equations (1) with Equation (1) references, and unnumbered notes."
  labellers = [
    "id:clause_labeller",
    "id:subclause_labeller",
    "id:subsubclause_labeller",
    "id:annex_labeller",
    "id:annex_clause_labeller",
    "id:figure_labeller",
    "id:table_labeller",
    "id:equation_labeller",
    "id:note_labeller"
  ]
  sequences = [
    ref:(DecimalNumericSequence),
    ref:(AlphaUpperNumericSequence)
  ]
  templates = [
    ref:(ClauseLabelTemplate),
    ref:(ClauseGlobalLabelTemplate),
    ref:(SubclauseLabelTemplate),
    ref:(SubclauseGlobalLabelTemplate),
    ref:(SubsubclauseLabelTemplate),
    ref:(SubsubclauseGlobalLabelTemplate),
    ref:(AnnexLabelTemplate),
    ref:(AnnexClauseLabelTemplate),
    ref:(AnnexClauseGlobalLabelTemplate),
    ref:(FigureLabelTemplate),
    ref:(TableLabelTemplate),
    ref:(EquationLabelTemplate),
    ref:(EquationGlobalLabelTemplate),
    ref:(NoteLabelTemplate),
    ref:(NoteGlobalLabelTemplate)
  ]
  contexts = [
    ref:(DocumentContext),
    ref:(ClauseContext),
    ref:(AnnexContext)
  ]
}

// Contexts
LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context for an IEEE-SA standard"
}

LabelContext "ClauseContext" {
  name = "clause"
  parent = ref:(DocumentContext)
  definition "Context for the sub-levels of a clause and the notes it carries"
}

LabelContext "AnnexContext" {
  name = "annex"
  parent = ref:(DocumentContext)
  definition "Context for the clauses of an annex"
}

// Clauses: 1, 1.1, 1.1.1
LabelTemplate "ClauseLabelTemplate" {
  pattern = "%n"
  definition "The clause number"
}

LabelTemplate "ClauseGlobalLabelTemplate" {
  pattern = "Clause %n"
  definition "The clause reference form"
}

LabelTemplate "SubclauseLabelTemplate" {
  pattern = "%pn.%n"
  definition "The subclause number under its clause"
}

LabelTemplate "SubclauseGlobalLabelTemplate" {
  pattern = "%pn.%n"
  definition "The subclause reference form"
}

LabelTemplate "SubsubclauseLabelTemplate" {
  pattern = "%pn.%n"
  definition "The subsubclause number under its subclause"
}

LabelTemplate "SubsubclauseGlobalLabelTemplate" {
  pattern = "%pn.%n"
  definition "The subsubclause reference form"
}

// Annexes: Annex A, A.1
LabelTemplate "AnnexLabelTemplate" {
  pattern = "Annex %n"
  definition "The lettered annex designation"
}

LabelTemplate "AnnexClauseLabelTemplate" {
  pattern = "%pn.%n"
  definition "The clause number within its annex"
}

LabelTemplate "AnnexClauseGlobalLabelTemplate" {
  pattern = "Clause %pn.%n"
  definition "The annex clause reference form"
}

// Figures, tables, equations and notes
LabelTemplate "FigureLabelTemplate" {
  pattern = "Figure %n"
  definition "The figure designation"
}

LabelTemplate "TableLabelTemplate" {
  pattern = "Table %n"
  definition "The table designation"
}

LabelTemplate "EquationLabelTemplate" {
  pattern = "(%n)"
  definition "The parenthesized equation designation"
}

LabelTemplate "EquationGlobalLabelTemplate" {
  pattern = "Equation (%n)"
  definition "The equation reference form"
}

LabelTemplate "NoteLabelTemplate" {
  pattern = "NOTE"
  definition "The unnumbered note designation"
}

LabelTemplate "NoteGlobalLabelTemplate" {
  pattern = "%parent, NOTE"
  definition "The note reference form: the carrier clause's reference and NOTE"
}

Labeller "ClauseLabeller" {
  id = "clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "clause"
  template = ref:(ClauseLabelTemplate)
  global_template = ref:(ClauseGlobalLabelTemplate)
  definition "Labeller for top-level clauses"
}

Labeller "SubclauseLabeller" {
  id = "subclause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  parent = ref:(ClauseLabeller)
  type = "subclause"
  template = ref:(SubclauseLabelTemplate)
  global_template = ref:(SubclauseGlobalLabelTemplate)
  definition "Labeller for subclauses within a clause"
}

Labeller "SubsubclauseLabeller" {
  id = "subsubclause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  parent = ref:(SubclauseLabeller)
  type = "subsubclause"
  template = ref:(SubsubclauseLabelTemplate)
  global_template = ref:(SubsubclauseGlobalLabelTemplate)
  definition "Labeller for subsubclauses within a subclause"
}

Labeller "AnnexLabeller" {
  id = "annex_labeller"
  sequence = ref:(AlphaUpperNumericSequence)
  context = ref:(DocumentContext)
  type = "annex"
  template = ref:(AnnexLabelTemplate)
  definition "Labeller for lettered annexes"
}

Labeller "AnnexClauseLabeller" {
  id = "annex_clause_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(AnnexContext)
  parent = ref:(AnnexLabeller)
  type = "clause"
  template = ref:(AnnexClauseLabelTemplate)
  global_template = ref:(AnnexClauseGlobalLabelTemplate)
  definition "Labeller for clauses within an annex"
}

Labeller "FigureLabeller" {
  id = "figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "figure"
  template = ref:(FigureLabelTemplate)
  definition "Labeller for figures"
}

Labeller "TableLabeller" {
  id = "table_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "table"
  template = ref:(TableLabelTemplate)
  definition "Labeller for tables"
}

Labeller "EquationLabeller" {
  id = "equation_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "equation"
  template = ref:(EquationLabelTemplate)
  global_template = ref:(EquationGlobalLabelTemplate)
  definition "Labeller for equations"
}

Labeller "NoteLabeller" {
  id = "note_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ClauseContext)
  type = "note"
  template = ref:(NoteLabelTemplate)
  global_template = ref:(NoteGlobalLabelTemplate)
  definition "Labeller for unnumbered notes within a clause"
}
`

export const IEEE_SA_CONVENTION_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "clause",
      "id": "c1",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "c1_1",
          "children": [
            {
              "type": "subsubclause",
              "id": "c1_1_1"
            }
          ]
        },
        {
          "type": "subclause",
          "id": "c1_2"
        },
        {
          "type": "figure",
          "id": "fig1"
        },
        {
          "type": "table",
          "id": "tab1"
        },
        {
          "type": "equation",
          "id": "eq1"
        },
        {
          "type": "note",
          "id": "note1"
        }
      ]
    },
    {
      "type": "clause",
      "id": "c2",
      "context": "ClauseContext",
      "children": [
        {
          "type": "subclause",
          "id": "c2_1"
        },
        {
          "type": "equation",
          "id": "eq2"
        },
        {
          "type": "note",
          "id": "note2"
        }
      ]
    },
    {
      "type": "annex",
      "id": "annex_a",
      "context": "AnnexContext",
      "children": [
        {
          "type": "clause",
          "id": "ac1"
        },
        {
          "type": "figure",
          "id": "fig2"
        },
        {
          "type": "table",
          "id": "tab2"
        }
      ]
    },
    {
      "type": "annex",
      "id": "annex_b",
      "context": "AnnexContext"
    }
  ]
}
`

export const LEGAL_CONVENTION_PROFILE_YAML = `# Legal/regulatory label style, in YAML (mn112/1).
# Equivalent realization of legal_label_style.lml (the SSOT).
schema: mn112/1
instances:
- name: LegalLabelStyle
  type: LabelStyle
  properties:
    name: Legal Label Style
    definition: "Legal/regulatory numbering: Title (Roman) -> Chapter -> Part -> Section (§ N) -> (a) -> (1) -> (i), with section-style references."
    labellers:
    - id:title_labeller
    - id:chapter_labeller
    - id:part_labeller
    - id:section_labeller
    - id:subsection_labeller
    - id:paragraph_labeller
    - id:subparagraph_labeller
    - id:citation_labeller
    sequences:
    - ref: DecimalNumericSequence
    - ref: RomanUpperNumericSequence
    - ref: ParenthesizedAlphaLowerSequence
    - ref: ParenthesizedNumberSequence
    - ref: ParenthesizedRomanLowerSequence
    templates:
    - ref: TitleLabelTemplate
    - ref: ChapterLabelTemplate
    - ref: PartLabelTemplate
    - ref: SectionLabelTemplate
    - ref: SectionGlobalLabelTemplate
    - ref: EnumeratedLabelTemplate
    - ref: EnumeratedGlobalLabelTemplate
    - ref: CitationLabelTemplate
    contexts:
    - ref: DocumentContext
    - ref: TitleContext
    - ref: ChapterContext
    - ref: PartContext
    - ref: SectionContext
- name: ParenthesizedAlphaLowerSequence
  type: CharacterSequence
  properties:
    characters: ["(a)", "(b)", "(c)", "(d)", "(e)", "(f)", "(g)", "(h)", "(i)", "(j)",
      "(k)", "(l)", "(m)", "(n)", "(o)", "(p)", "(q)", "(r)", "(s)", "(t)",
      "(u)", "(v)", "(w)", "(x)", "(y)", "(z)"]
    definition: Parenthesized lowercase letters (a) through (z)
- name: ParenthesizedNumberSequence
  type: CharacterSequence
  properties:
    characters: ["(1)", "(2)", "(3)", "(4)", "(5)", "(6)", "(7)", "(8)", "(9)", "(10)",
      "(11)", "(12)", "(13)", "(14)", "(15)", "(16)", "(17)", "(18)", "(19)", "(20)"]
    definition: Parenthesized decimal numbers (1) through (20)
- name: ParenthesizedRomanLowerSequence
  type: CharacterSequence
  properties:
    characters: ["(i)", "(ii)", "(iii)", "(iv)", "(v)", "(vi)", "(vii)", "(viii)", "(ix)", "(x)",
      "(xi)", "(xii)", "(xiii)", "(xiv)", "(xv)", "(xvi)", "(xvii)", "(xviii)", "(xix)", "(xx)"]
    definition: Parenthesized lowercase Roman numerals (i) through (xx)
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for a legal instrument
- name: TitleContext
  type: LabelContext
  properties:
    name: title
    parent:
      ref: DocumentContext
    definition: Context for the chapters of a title
- name: ChapterContext
  type: LabelContext
  properties:
    name: chapter
    parent:
      ref: TitleContext
    definition: Context for the parts of a chapter
- name: PartContext
  type: LabelContext
  properties:
    name: part
    parent:
      ref: ChapterContext
    definition: Context for the sections of a part
- name: SectionContext
  type: LabelContext
  properties:
    name: section
    parent:
      ref: PartContext
    definition: Context for the enumerators of a section
- name: TitleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Title %n"
    definition: The Roman-numbered title designation
- name: ChapterLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Chapter %n"
    definition: The chapter designation
- name: PartLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Part %n"
    definition: The part designation
- name: SectionLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "§ %n"
    definition: The section designation with the section sign
- name: SectionGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "section %n"
    definition: The section reference form
- name: EnumeratedLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: The enumerator designation, carried by the sequence value
- name: EnumeratedGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "section %h"
    definition: "The enumerator reference form: section and the hierarchical path"
- name: CitationLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "see %target"
    definition: A citation rendered from its target's reference form
- name: TitleLabeller
  type: Labeller
  properties:
    id: title_labeller
    sequence:
      ref: RomanUpperNumericSequence
    context:
      ref: DocumentContext
    type: title
    template:
    - ref: TitleLabelTemplate
    definition: Labeller for Roman-numbered titles
- name: ChapterLabeller
  type: Labeller
  properties:
    id: chapter_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: TitleContext
    parent:
      ref: TitleLabeller
    type: chapter
    template:
    - ref: ChapterLabelTemplate
    definition: Labeller for chapters within a title
- name: PartLabeller
  type: Labeller
  properties:
    id: part_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ChapterContext
    parent:
      ref: ChapterLabeller
    type: part
    template:
    - ref: PartLabelTemplate
    definition: Labeller for parts within a chapter
- name: SectionLabeller
  type: Labeller
  properties:
    id: section_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: PartContext
    type: section
    template:
    - ref: SectionLabelTemplate
    global_template:
    - ref: SectionGlobalLabelTemplate
    hierarchical_separator: ""
    definition: Labeller for sections; its hierarchical path is the bare section number
- name: SubsectionLabeller
  type: Labeller
  properties:
    id: subsection_labeller
    sequence:
      ref: ParenthesizedAlphaLowerSequence
    context:
      ref: SectionContext
    parent:
      ref: SectionLabeller
    type: subsection
    template:
    - ref: EnumeratedLabelTemplate
    global_template:
    - ref: EnumeratedGlobalLabelTemplate
    hierarchical_separator: ""
    definition: Labeller for (a)-style subsections within a section
- name: ParagraphLabeller
  type: Labeller
  properties:
    id: paragraph_labeller
    sequence:
      ref: ParenthesizedNumberSequence
    context:
      ref: SectionContext
    parent:
      ref: SubsectionLabeller
    type: paragraph
    template:
    - ref: EnumeratedLabelTemplate
    global_template:
    - ref: EnumeratedGlobalLabelTemplate
    hierarchical_separator: ""
    definition: Labeller for (1)-style paragraphs within a subsection
- name: SubparagraphLabeller
  type: Labeller
  properties:
    id: subparagraph_labeller
    sequence:
      ref: ParenthesizedRomanLowerSequence
    context:
      ref: SectionContext
    parent:
      ref: ParagraphLabeller
    type: subparagraph
    template:
    - ref: EnumeratedLabelTemplate
    global_template:
    - ref: EnumeratedGlobalLabelTemplate
    definition: Labeller for (i)-style subparagraphs within a paragraph
- name: CitationLabeller
  type: Labeller
  properties:
    id: citation_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: SectionContext
    type: citation
    template:
    - ref: CitationLabelTemplate
    definition: Labeller for citations rendered from their target's reference form
`

export const LEGAL_CONVENTION_PROFILE_LML = `// Legal/regulatory label style, in LML (the SSOT; the YAML realization
// derives the same instance data). Representative starting point for
// CFR/statute-style hierarchy: Title (Roman) -> Chapter -> Part ->
// Section (§ N) -> (a) -> (1) -> (i), with references "section N",
// "section N(a)", "section N(a)(1)" and "section N(a)(1)(i)". The
// parenthetical enumerators are profile CharacterSequences whose values
// carry the parentheses, so the hierarchical path reads "1(a)(1)(i)". Not
// a normative reproduction of any jurisdiction's drafting manual.

LabelStyle "LegalLabelStyle" {
  name = "Legal Label Style"
  definition "Legal/regulatory numbering: Title (Roman) -> Chapter -> Part -> Section (§ N) -> (a) -> (1) -> (i), with section-style references."
  labellers = [
    "id:title_labeller",
    "id:chapter_labeller",
    "id:part_labeller",
    "id:section_labeller",
    "id:subsection_labeller",
    "id:paragraph_labeller",
    "id:subparagraph_labeller",
    "id:citation_labeller"
  ]
  sequences = [
    ref:(DecimalNumericSequence),
    ref:(RomanUpperNumericSequence),
    ref:(ParenthesizedAlphaLowerSequence),
    ref:(ParenthesizedNumberSequence),
    ref:(ParenthesizedRomanLowerSequence)
  ]
  templates = [
    ref:(TitleLabelTemplate),
    ref:(ChapterLabelTemplate),
    ref:(PartLabelTemplate),
    ref:(SectionLabelTemplate),
    ref:(SectionGlobalLabelTemplate),
    ref:(EnumeratedLabelTemplate),
    ref:(EnumeratedGlobalLabelTemplate),
    ref:(CitationLabelTemplate)
  ]
  contexts = [
    ref:(DocumentContext),
    ref:(TitleContext),
    ref:(ChapterContext),
    ref:(PartContext),
    ref:(SectionContext)
  ]
}

// Parenthetical enumerator sequences: the value is the bracketed
// designator itself, so the hierarchical path carries the punctuation.
CharacterSequence "ParenthesizedAlphaLowerSequence" {
  characters = [
    "(a)", "(b)", "(c)", "(d)", "(e)", "(f)", "(g)", "(h)", "(i)", "(j)",
    "(k)", "(l)", "(m)", "(n)", "(o)", "(p)", "(q)", "(r)", "(s)", "(t)",
    "(u)", "(v)", "(w)", "(x)", "(y)", "(z)"
  ]
  definition "Parenthesized lowercase letters (a) through (z)"
}

CharacterSequence "ParenthesizedNumberSequence" {
  characters = [
    "(1)", "(2)", "(3)", "(4)", "(5)", "(6)", "(7)", "(8)", "(9)", "(10)",
    "(11)", "(12)", "(13)", "(14)", "(15)", "(16)", "(17)", "(18)", "(19)", "(20)"
  ]
  definition "Parenthesized decimal numbers (1) through (20)"
}

CharacterSequence "ParenthesizedRomanLowerSequence" {
  characters = [
    "(i)", "(ii)", "(iii)", "(iv)", "(v)", "(vi)", "(vii)", "(viii)", "(ix)", "(x)",
    "(xi)", "(xii)", "(xiii)", "(xiv)", "(xv)", "(xvi)", "(xvii)", "(xviii)", "(xix)", "(xx)"
  ]
  definition "Parenthesized lowercase Roman numerals (i) through (xx)"
}

// Contexts
LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context for a legal instrument"
}

LabelContext "TitleContext" {
  name = "title"
  parent = ref:(DocumentContext)
  definition "Context for the chapters of a title"
}

LabelContext "ChapterContext" {
  name = "chapter"
  parent = ref:(TitleContext)
  definition "Context for the parts of a chapter"
}

LabelContext "PartContext" {
  name = "part"
  parent = ref:(ChapterContext)
  definition "Context for the sections of a part"
}

LabelContext "SectionContext" {
  name = "section"
  parent = ref:(PartContext)
  definition "Context for the enumerators of a section"
}

// Structural levels
LabelTemplate "TitleLabelTemplate" {
  pattern = "Title %n"
  definition "The Roman-numbered title designation"
}

LabelTemplate "ChapterLabelTemplate" {
  pattern = "Chapter %n"
  definition "The chapter designation"
}

LabelTemplate "PartLabelTemplate" {
  pattern = "Part %n"
  definition "The part designation"
}

// Sections and their enumerators
LabelTemplate "SectionLabelTemplate" {
  pattern = "§ %n"
  definition "The section designation with the section sign"
}

LabelTemplate "SectionGlobalLabelTemplate" {
  pattern = "section %n"
  definition "The section reference form"
}

LabelTemplate "EnumeratedLabelTemplate" {
  pattern = "%n"
  definition "The enumerator designation, carried by the sequence value"
}

LabelTemplate "EnumeratedGlobalLabelTemplate" {
  pattern = "section %h"
  definition "The enumerator reference form: section and the hierarchical path"
}

LabelTemplate "CitationLabelTemplate" {
  pattern = "see %target"
  definition "A citation rendered from its target's reference form"
}

Labeller "TitleLabeller" {
  id = "title_labeller"
  sequence = ref:(RomanUpperNumericSequence)
  context = ref:(DocumentContext)
  type = "title"
  template = ref:(TitleLabelTemplate)
  definition "Labeller for Roman-numbered titles"
}

Labeller "ChapterLabeller" {
  id = "chapter_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(TitleContext)
  parent = ref:(TitleLabeller)
  type = "chapter"
  template = ref:(ChapterLabelTemplate)
  definition "Labeller for chapters within a title"
}

Labeller "PartLabeller" {
  id = "part_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ChapterContext)
  parent = ref:(ChapterLabeller)
  type = "part"
  template = ref:(PartLabelTemplate)
  definition "Labeller for parts within a chapter"
}

Labeller "SectionLabeller" {
  id = "section_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(PartContext)
  type = "section"
  template = ref:(SectionLabelTemplate)
  global_template = ref:(SectionGlobalLabelTemplate)
  hierarchical_separator = ""
  definition "Labeller for sections; its hierarchical path is the bare section number"
}

Labeller "SubsectionLabeller" {
  id = "subsection_labeller"
  sequence = ref:(ParenthesizedAlphaLowerSequence)
  context = ref:(SectionContext)
  parent = ref:(SectionLabeller)
  type = "subsection"
  template = ref:(EnumeratedLabelTemplate)
  global_template = ref:(EnumeratedGlobalLabelTemplate)
  hierarchical_separator = ""
  definition "Labeller for (a)-style subsections within a section"
}

Labeller "ParagraphLabeller" {
  id = "paragraph_labeller"
  sequence = ref:(ParenthesizedNumberSequence)
  context = ref:(SectionContext)
  parent = ref:(SubsectionLabeller)
  type = "paragraph"
  template = ref:(EnumeratedLabelTemplate)
  global_template = ref:(EnumeratedGlobalLabelTemplate)
  hierarchical_separator = ""
  definition "Labeller for (1)-style paragraphs within a subsection"
}

Labeller "SubparagraphLabeller" {
  id = "subparagraph_labeller"
  sequence = ref:(ParenthesizedRomanLowerSequence)
  context = ref:(SectionContext)
  parent = ref:(ParagraphLabeller)
  type = "subparagraph"
  template = ref:(EnumeratedLabelTemplate)
  global_template = ref:(EnumeratedGlobalLabelTemplate)
  definition "Labeller for (i)-style subparagraphs within a paragraph"
}

Labeller "CitationLabeller" {
  id = "citation_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(SectionContext)
  type = "citation"
  template = ref:(CitationLabelTemplate)
  definition "Labeller for citations rendered from their target's reference form"
}
`

export const LEGAL_CONVENTION_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "title",
      "id": "t1",
      "context": "TitleContext",
      "children": [
        {
          "type": "chapter",
          "id": "ch1",
          "context": "ChapterContext",
          "children": [
            {
              "type": "part",
              "id": "pt1",
              "context": "PartContext",
              "children": [
                {
                  "type": "section",
                  "id": "s1",
                  "context": "SectionContext",
                  "children": [
                    {
                      "type": "subsection",
                      "id": "s1_a",
                      "children": [
                        {
                          "type": "paragraph",
                          "id": "s1_a_1",
                          "children": [
                            {
                              "type": "subparagraph",
                              "id": "s1_a_1_i"
                            },
                            {
                              "type": "citation",
                              "id": "s1_a_1_cite",
                              "target": "s2_a"
                            }
                          ]
                        },
                        {
                          "type": "paragraph",
                          "id": "s1_a_2"
                        }
                      ]
                    },
                    {
                      "type": "subsection",
                      "id": "s1_b"
                    }
                  ]
                },
                {
                  "type": "section",
                  "id": "s2",
                  "context": "SectionContext",
                  "children": [
                    {
                      "type": "subsection",
                      "id": "s2_a"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "type": "title",
      "id": "t2",
      "context": "TitleContext",
      "children": [
        {
          "type": "chapter",
          "id": "ch2",
          "context": "ChapterContext",
          "children": [
            {
              "type": "part",
              "id": "pt2",
              "context": "PartContext",
              "children": [
                {
                  "type": "section",
                  "id": "s3",
                  "context": "SectionContext",
                  "children": [
                    {
                      "type": "subsection",
                      "id": "s3_a"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
`

export const PATENTS_CONVENTION_PROFILE_YAML = `# Patent label style, in YAML (mn112/1).
# Equivalent realization of patents_label_style.lml (the SSOT).
schema: mn112/1
instances:
- name: PatentLabelStyle
  type: LabelStyle
  properties:
    name: Patent Label Style
    definition: "Patent application numbering: numbered claims with dependent-claim cross-references (according to %target), FIG. drawings, tables, embodiments, examples and reference signs."
    labellers:
    - id:claim_labeller
    - id:claim_reference_labeller
    - id:claim_citation_labeller
    - id:figure_labeller
    - id:table_labeller
    - id:embodiment_labeller
    - id:example_labeller
    - id:reference_sign_labeller
    sequences:
    - ref: DecimalNumericSequence
    templates:
    - ref: ClaimLabelTemplate
    - ref: ClaimReferenceLabelTemplate
    - ref: ClaimCitationLabelTemplate
    - ref: FigureLabelTemplate
    - ref: TableLabelTemplate
    - ref: EmbodimentLabelTemplate
    - ref: ExampleLabelTemplate
    - ref: ReferenceSignLabelTemplate
    contexts:
    - ref: DocumentContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for a patent application
- name: ClaimLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "claim %n"
    definition: The numbered claim designation and reference form
- name: ClaimReferenceLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "according to %target"
    definition: A dependent-claim cross-reference to its target claim
- name: ClaimCitationLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%target"
    definition: "A bare citation of another claim, rendered as the target's reference form"
- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "FIG. %n"
    definition: The patent drawing figure designation
- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %n"
    definition: The table designation
- name: EmbodimentLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Embodiment %n"
    definition: The embodiment designation
- name: ExampleLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Example %n"
    definition: The example designation
- name: ReferenceSignLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: The explicit reference sign numeral
- name: ClaimLabeller
  type: Labeller
  properties:
    id: claim_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: claim
    template:
    - ref: ClaimLabelTemplate
    definition: Labeller for the sequentially numbered claims
- name: ClaimReferenceLabeller
  type: Labeller
  properties:
    id: claim_reference_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: claim_reference
    template:
    - ref: ClaimReferenceLabelTemplate
    definition: Labeller for dependent-claim cross-references
- name: ClaimCitationLabeller
  type: Labeller
  properties:
    id: claim_citation_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: claim_citation
    template:
    - ref: ClaimCitationLabelTemplate
    definition: Labeller for a bare citation of another claim
- name: FigureLabeller
  type: Labeller
  properties:
    id: figure_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: figure
    template:
    - ref: FigureLabelTemplate
    definition: Labeller for drawing figures
- name: TableLabeller
  type: Labeller
  properties:
    id: table_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: table
    template:
    - ref: TableLabelTemplate
    definition: Labeller for tables
- name: EmbodimentLabeller
  type: Labeller
  properties:
    id: embodiment_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: embodiment
    template:
    - ref: EmbodimentLabelTemplate
    definition: Labeller for embodiments of the description
- name: ExampleLabeller
  type: Labeller
  properties:
    id: example_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: example
    template:
    - ref: ExampleLabelTemplate
    definition: Labeller for examples
- name: ReferenceSignLabeller
  type: Labeller
  properties:
    id: reference_sign_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: reference_sign
    template:
    - ref: ReferenceSignLabelTemplate
    definition: Labeller for drawing reference signs (the tree sets their explicit numerals)
`

export const PATENTS_CONVENTION_PROFILE_LML = `// Patent label style, in LML (the SSOT; the YAML realization derives the
// same instance data). Representative starting point for patent
// application numbering: sequentially numbered claims ("claim 1"),
// dependent-claim cross-references rendered from their target claim
// through %target ("according to claim 1", "claim 1"), drawing figures
// ("FIG. 1"), tables, embodiments, examples and reference signs (the
// tree supplies the explicit reference numerals). Not a normative
// reproduction of any patent office's drafting rules.

LabelStyle "PatentLabelStyle" {
  name = "Patent Label Style"
  definition "Patent application numbering: numbered claims with dependent-claim cross-references (according to %target), FIG. drawings, tables, embodiments, examples and reference signs."
  labellers = [
    "id:claim_labeller",
    "id:claim_reference_labeller",
    "id:claim_citation_labeller",
    "id:figure_labeller",
    "id:table_labeller",
    "id:embodiment_labeller",
    "id:example_labeller",
    "id:reference_sign_labeller"
  ]
  sequences = [
    ref:(DecimalNumericSequence)
  ]
  templates = [
    ref:(ClaimLabelTemplate),
    ref:(ClaimReferenceLabelTemplate),
    ref:(ClaimCitationLabelTemplate),
    ref:(FigureLabelTemplate),
    ref:(TableLabelTemplate),
    ref:(EmbodimentLabelTemplate),
    ref:(ExampleLabelTemplate),
    ref:(ReferenceSignLabelTemplate)
  ]
  contexts = [
    ref:(DocumentContext)
  ]
}

LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context for a patent application"
}

LabelTemplate "ClaimLabelTemplate" {
  pattern = "claim %n"
  definition "The numbered claim designation and reference form"
}

LabelTemplate "ClaimReferenceLabelTemplate" {
  pattern = "according to %target"
  definition "A dependent-claim cross-reference to its target claim"
}

LabelTemplate "ClaimCitationLabelTemplate" {
  pattern = "%target"
  definition "A bare citation of another claim, rendered as the target's reference form"
}

LabelTemplate "FigureLabelTemplate" {
  pattern = "FIG. %n"
  definition "The patent drawing figure designation"
}

LabelTemplate "TableLabelTemplate" {
  pattern = "Table %n"
  definition "The table designation"
}

LabelTemplate "EmbodimentLabelTemplate" {
  pattern = "Embodiment %n"
  definition "The embodiment designation"
}

LabelTemplate "ExampleLabelTemplate" {
  pattern = "Example %n"
  definition "The example designation"
}

LabelTemplate "ReferenceSignLabelTemplate" {
  pattern = "%n"
  definition "The explicit reference sign numeral"
}

Labeller "ClaimLabeller" {
  id = "claim_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "claim"
  template = ref:(ClaimLabelTemplate)
  definition "Labeller for the sequentially numbered claims"
}

Labeller "ClaimReferenceLabeller" {
  id = "claim_reference_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "claim_reference"
  template = ref:(ClaimReferenceLabelTemplate)
  definition "Labeller for dependent-claim cross-references"
}

Labeller "ClaimCitationLabeller" {
  id = "claim_citation_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "claim_citation"
  template = ref:(ClaimCitationLabelTemplate)
  definition "Labeller for a bare citation of another claim"
}

Labeller "FigureLabeller" {
  id = "figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "figure"
  template = ref:(FigureLabelTemplate)
  definition "Labeller for drawing figures"
}

Labeller "TableLabeller" {
  id = "table_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "table"
  template = ref:(TableLabelTemplate)
  definition "Labeller for tables"
}

Labeller "EmbodimentLabeller" {
  id = "embodiment_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "embodiment"
  template = ref:(EmbodimentLabelTemplate)
  definition "Labeller for embodiments of the description"
}

Labeller "ExampleLabeller" {
  id = "example_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "example"
  template = ref:(ExampleLabelTemplate)
  definition "Labeller for examples"
}

Labeller "ReferenceSignLabeller" {
  id = "reference_sign_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "reference_sign"
  template = ref:(ReferenceSignLabelTemplate)
  definition "Labeller for drawing reference signs (the tree sets their explicit numerals)"
}
`

export const PATENTS_CONVENTION_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "figure",
      "id": "fig1",
      "children": [
        {
          "type": "reference_sign",
          "id": "rs1",
          "number": "10"
        },
        {
          "type": "reference_sign",
          "id": "rs2",
          "number": "12"
        }
      ]
    },
    {
      "type": "figure",
      "id": "fig2"
    },
    {
      "type": "embodiment",
      "id": "emb1",
      "children": [
        {
          "type": "table",
          "id": "tab1"
        },
        {
          "type": "example",
          "id": "ex1"
        },
        {
          "type": "claim_citation",
          "id": "cit1",
          "target": "c1"
        }
      ]
    },
    {
      "type": "embodiment",
      "id": "emb2",
      "children": [
        {
          "type": "example",
          "id": "ex2"
        }
      ]
    },
    {
      "type": "claim",
      "id": "c1"
    },
    {
      "type": "claim",
      "id": "c2",
      "children": [
        {
          "type": "claim_reference",
          "id": "cr1",
          "target": "c1"
        }
      ]
    },
    {
      "type": "claim",
      "id": "c3",
      "children": [
        {
          "type": "claim_reference",
          "id": "cr2",
          "target": "c2"
        }
      ]
    }
  ]
}
`

export const ACADEMIC_CONVENTION_PROFILE_YAML = `# Academic article label style, in YAML (mn112/1).
# Equivalent realization of academic_label_style.lml (the SSOT).
schema: mn112/1
instances:
- name: AcademicLabelStyle
  type: LabelStyle
  properties:
    name: Academic Label Style
    definition: "Academic article numbering: sections (1, 1.1), numbered Theorem/Lemma/Definition/Proposition environments, equations (1) with Equation (1) references, figures, tables and target-rendered cross-references."
    labellers:
    - id:section_labeller
    - id:subsection_labeller
    - id:theorem_labeller
    - id:lemma_labeller
    - id:definition_labeller
    - id:proposition_labeller
    - id:equation_labeller
    - id:figure_labeller
    - id:table_labeller
    - id:crossref_labeller
    sequences:
    - ref: DecimalNumericSequence
    templates:
    - ref: SectionLabelTemplate
    - ref: SectionGlobalLabelTemplate
    - ref: SubsectionLabelTemplate
    - ref: SubsectionGlobalLabelTemplate
    - ref: TheoremLabelTemplate
    - ref: LemmaLabelTemplate
    - ref: DefinitionLabelTemplate
    - ref: PropositionLabelTemplate
    - ref: EquationLabelTemplate
    - ref: EquationGlobalLabelTemplate
    - ref: FigureLabelTemplate
    - ref: TableLabelTemplate
    - ref: CrossrefLabelTemplate
    contexts:
    - ref: DocumentContext
    - ref: SectionContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for an academic article
- name: SectionContext
  type: LabelContext
  properties:
    name: section
    parent:
      ref: DocumentContext
    definition: Context for the subsections of a section
- name: SectionLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: The section number
- name: SectionGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Section %n"
    definition: The section reference form
- name: SubsectionLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The subsection number under its section
- name: SubsectionGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Section %pn.%n"
    definition: The subsection reference form
- name: TheoremLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Theorem %n"
    definition: The theorem designation
- name: LemmaLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Lemma %n"
    definition: The lemma designation
- name: DefinitionLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Definition %n"
    definition: The definition designation
- name: PropositionLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Proposition %n"
    definition: The proposition designation
- name: EquationLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%n)"
    definition: The parenthesized equation designation
- name: EquationGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Equation (%n)"
    definition: The equation reference form
- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %n"
    definition: The figure designation
- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %n"
    definition: The table designation
- name: CrossrefLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "see %target"
    definition: A cross-reference rendered from its target's reference form
- name: SectionLabeller
  type: Labeller
  properties:
    id: section_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: section
    template:
    - ref: SectionLabelTemplate
    global_template:
    - ref: SectionGlobalLabelTemplate
    definition: Labeller for numbered sections
- name: SubsectionLabeller
  type: Labeller
  properties:
    id: subsection_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: SectionContext
    parent:
      ref: SectionLabeller
    type: subsection
    template:
    - ref: SubsectionLabelTemplate
    global_template:
    - ref: SubsectionGlobalLabelTemplate
    definition: Labeller for subsections within a section
- name: TheoremLabeller
  type: Labeller
  properties:
    id: theorem_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: theorem
    template:
    - ref: TheoremLabelTemplate
    definition: Labeller for theorems
- name: LemmaLabeller
  type: Labeller
  properties:
    id: lemma_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: lemma
    template:
    - ref: LemmaLabelTemplate
    definition: Labeller for lemmas
- name: DefinitionLabeller
  type: Labeller
  properties:
    id: definition_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: definition
    template:
    - ref: DefinitionLabelTemplate
    definition: Labeller for definitions
- name: PropositionLabeller
  type: Labeller
  properties:
    id: proposition_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: proposition
    template:
    - ref: PropositionLabelTemplate
    definition: Labeller for propositions
- name: EquationLabeller
  type: Labeller
  properties:
    id: equation_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: equation
    template:
    - ref: EquationLabelTemplate
    global_template:
    - ref: EquationGlobalLabelTemplate
    definition: Labeller for equations
- name: FigureLabeller
  type: Labeller
  properties:
    id: figure_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: figure
    template:
    - ref: FigureLabelTemplate
    definition: Labeller for figures
- name: TableLabeller
  type: Labeller
  properties:
    id: table_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: table
    template:
    - ref: TableLabelTemplate
    definition: Labeller for tables
- name: CrossrefLabeller
  type: Labeller
  properties:
    id: crossref_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: crossref
    template:
    - ref: CrossrefLabelTemplate
    definition: Labeller for cross-references rendered from their target's reference form
`

export const ACADEMIC_CONVENTION_PROFILE_LML = `// Academic article label style, in LML (the SSOT; the YAML realization
// derives the same instance data). Representative starting point for
// academic-article numbering: numbered sections and subsections,
// independently numbered theorem-like environments (Theorem, Lemma,
// Definition, Proposition), parenthesized equations with Equation (N)
// references, figures, tables and cross-references rendered from their
// target. Not a normative reproduction of any publisher's style guide.

LabelStyle "AcademicLabelStyle" {
  name = "Academic Label Style"
  definition "Academic article numbering: sections (1, 1.1), numbered Theorem/Lemma/Definition/Proposition environments, equations (1) with Equation (1) references, figures, tables and target-rendered cross-references."
  labellers = [
    "id:section_labeller",
    "id:subsection_labeller",
    "id:theorem_labeller",
    "id:lemma_labeller",
    "id:definition_labeller",
    "id:proposition_labeller",
    "id:equation_labeller",
    "id:figure_labeller",
    "id:table_labeller",
    "id:crossref_labeller"
  ]
  sequences = [
    ref:(DecimalNumericSequence)
  ]
  templates = [
    ref:(SectionLabelTemplate),
    ref:(SectionGlobalLabelTemplate),
    ref:(SubsectionLabelTemplate),
    ref:(SubsectionGlobalLabelTemplate),
    ref:(TheoremLabelTemplate),
    ref:(LemmaLabelTemplate),
    ref:(DefinitionLabelTemplate),
    ref:(PropositionLabelTemplate),
    ref:(EquationLabelTemplate),
    ref:(EquationGlobalLabelTemplate),
    ref:(FigureLabelTemplate),
    ref:(TableLabelTemplate),
    ref:(CrossrefLabelTemplate)
  ]
  contexts = [
    ref:(DocumentContext),
    ref:(SectionContext)
  ]
}

// Contexts
LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context for an academic article"
}

LabelContext "SectionContext" {
  name = "section"
  parent = ref:(DocumentContext)
  definition "Context for the subsections of a section"
}

// Sections: 1, 1.1
LabelTemplate "SectionLabelTemplate" {
  pattern = "%n"
  definition "The section number"
}

LabelTemplate "SectionGlobalLabelTemplate" {
  pattern = "Section %n"
  definition "The section reference form"
}

LabelTemplate "SubsectionLabelTemplate" {
  pattern = "%pn.%n"
  definition "The subsection number under its section"
}

LabelTemplate "SubsectionGlobalLabelTemplate" {
  pattern = "Section %pn.%n"
  definition "The subsection reference form"
}

// Numbered environments
LabelTemplate "TheoremLabelTemplate" {
  pattern = "Theorem %n"
  definition "The theorem designation"
}

LabelTemplate "LemmaLabelTemplate" {
  pattern = "Lemma %n"
  definition "The lemma designation"
}

LabelTemplate "DefinitionLabelTemplate" {
  pattern = "Definition %n"
  definition "The definition designation"
}

LabelTemplate "PropositionLabelTemplate" {
  pattern = "Proposition %n"
  definition "The proposition designation"
}

// Equations, figures, tables and cross-references
LabelTemplate "EquationLabelTemplate" {
  pattern = "(%n)"
  definition "The parenthesized equation designation"
}

LabelTemplate "EquationGlobalLabelTemplate" {
  pattern = "Equation (%n)"
  definition "The equation reference form"
}

LabelTemplate "FigureLabelTemplate" {
  pattern = "Figure %n"
  definition "The figure designation"
}

LabelTemplate "TableLabelTemplate" {
  pattern = "Table %n"
  definition "The table designation"
}

LabelTemplate "CrossrefLabelTemplate" {
  pattern = "see %target"
  definition "A cross-reference rendered from its target's reference form"
}

Labeller "SectionLabeller" {
  id = "section_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "section"
  template = ref:(SectionLabelTemplate)
  global_template = ref:(SectionGlobalLabelTemplate)
  definition "Labeller for numbered sections"
}

Labeller "SubsectionLabeller" {
  id = "subsection_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(SectionContext)
  parent = ref:(SectionLabeller)
  type = "subsection"
  template = ref:(SubsectionLabelTemplate)
  global_template = ref:(SubsectionGlobalLabelTemplate)
  definition "Labeller for subsections within a section"
}

Labeller "TheoremLabeller" {
  id = "theorem_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "theorem"
  template = ref:(TheoremLabelTemplate)
  definition "Labeller for theorems"
}

Labeller "LemmaLabeller" {
  id = "lemma_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "lemma"
  template = ref:(LemmaLabelTemplate)
  definition "Labeller for lemmas"
}

Labeller "DefinitionLabeller" {
  id = "definition_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "definition"
  template = ref:(DefinitionLabelTemplate)
  definition "Labeller for definitions"
}

Labeller "PropositionLabeller" {
  id = "proposition_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "proposition"
  template = ref:(PropositionLabelTemplate)
  definition "Labeller for propositions"
}

Labeller "EquationLabeller" {
  id = "equation_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "equation"
  template = ref:(EquationLabelTemplate)
  global_template = ref:(EquationGlobalLabelTemplate)
  definition "Labeller for equations"
}

Labeller "FigureLabeller" {
  id = "figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "figure"
  template = ref:(FigureLabelTemplate)
  definition "Labeller for figures"
}

Labeller "TableLabeller" {
  id = "table_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "table"
  template = ref:(TableLabelTemplate)
  definition "Labeller for tables"
}

Labeller "CrossrefLabeller" {
  id = "crossref_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "crossref"
  template = ref:(CrossrefLabelTemplate)
  definition "Labeller for cross-references rendered from their target's reference form"
}
`

export const ACADEMIC_CONVENTION_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "section",
      "id": "s1",
      "context": "SectionContext",
      "children": [
        {
          "type": "subsection",
          "id": "s1_1"
        },
        {
          "type": "theorem",
          "id": "th1"
        },
        {
          "type": "equation",
          "id": "eq1"
        },
        {
          "type": "figure",
          "id": "fig1"
        }
      ]
    },
    {
      "type": "section",
      "id": "s2",
      "context": "SectionContext",
      "children": [
        {
          "type": "subsection",
          "id": "s2_1"
        },
        {
          "type": "theorem",
          "id": "th2"
        },
        {
          "type": "lemma",
          "id": "lem1"
        },
        {
          "type": "definition",
          "id": "def1"
        },
        {
          "type": "proposition",
          "id": "prop1"
        },
        {
          "type": "equation",
          "id": "eq2"
        },
        {
          "type": "table",
          "id": "tab1"
        },
        {
          "type": "figure",
          "id": "fig2"
        },
        {
          "type": "crossref",
          "id": "ref1",
          "target": "th2"
        }
      ]
    }
  ]
}
`

export const BOOK_CONVENTION_PROFILE_YAML = `# Book label style, in YAML (mn112/1).
# Equivalent realization of book_label_style.lml (the SSOT).
schema: mn112/1
instances:
- name: BookLabelStyle
  type: LabelStyle
  properties:
    name: Book Label Style
    definition: "Book numbering: Roman parts (Part I), chapters (Chapter 1), chapter-scoped sections, figures and tables (Section 1.1, Figure 1.1, Table 1.1), per-chapter footnotes and numbered list items."
    labellers:
    - id:part_labeller
    - id:chapter_labeller
    - id:section_labeller
    - id:figure_labeller
    - id:table_labeller
    - id:footnote_labeller
    - id:list_item_level1_labeller
    - id:list_item_level2_labeller
    sequences:
    - ref: DecimalNumericSequence
    - ref: RomanUpperNumericSequence
    - ref: AlphaLowerNumericSequence
    templates:
    - ref: PartLabelTemplate
    - ref: ChapterLabelTemplate
    - ref: SectionLabelTemplate
    - ref: FigureLabelTemplate
    - ref: TableLabelTemplate
    - ref: FootnoteLabelTemplate
    - ref: ListItemLevel1LabelTemplate
    - ref: ListItemLevel2LabelTemplate
    contexts:
    - ref: DocumentContext
    - ref: ChapterContext
    - ref: ListContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for a book
- name: ChapterContext
  type: LabelContext
  properties:
    name: chapter
    parent:
      ref: DocumentContext
    definition: Context for the sections, figures, tables and footnotes of a chapter
- name: ListContext
  type: LabelContext
  properties:
    name: list
    parent:
      ref: DocumentContext
    definition: Context for the items of a numbered list
- name: PartLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Part %n"
    definition: The Roman-numbered part designation
- name: ChapterLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Chapter %n"
    definition: The chapter designation
- name: SectionLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Section %pn.%n"
    definition: The chapter-scoped section designation
- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %pn.%n"
    definition: The chapter-scoped figure designation
- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %pn.%n"
    definition: The chapter-scoped table designation
- name: FootnoteLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: The chapter-scoped footnote designation
- name: ListItemLevel1LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n."
    definition: The first-level numbered list item
- name: ListItemLevel2LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n."
    definition: The second-level lettered list item
- name: PartLabeller
  type: Labeller
  properties:
    id: part_labeller
    sequence:
      ref: RomanUpperNumericSequence
    context:
      ref: DocumentContext
    type: part
    template:
    - ref: PartLabelTemplate
    definition: Labeller for Roman-numbered parts
- name: ChapterLabeller
  type: Labeller
  properties:
    id: chapter_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: chapter
    template:
    - ref: ChapterLabelTemplate
    definition: Labeller for numbered chapters
- name: SectionLabeller
  type: Labeller
  properties:
    id: section_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ChapterContext
    parent:
      ref: ChapterLabeller
    type: section
    template:
    - ref: SectionLabelTemplate
    definition: Labeller for sections within a chapter
- name: FigureLabeller
  type: Labeller
  properties:
    id: figure_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ChapterContext
    parent:
      ref: ChapterLabeller
    type: figure
    template:
    - ref: FigureLabelTemplate
    definition: Labeller for figures within a chapter
- name: TableLabeller
  type: Labeller
  properties:
    id: table_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ChapterContext
    parent:
      ref: ChapterLabeller
    type: table
    template:
    - ref: TableLabelTemplate
    definition: Labeller for tables within a chapter
- name: FootnoteLabeller
  type: Labeller
  properties:
    id: footnote_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ChapterContext
    type: footnote
    template:
    - ref: FootnoteLabelTemplate
    definition: Labeller for footnotes (numbered within the chapter)
- name: ListItemLevel1Labeller
  type: Labeller
  properties:
    id: list_item_level1_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: ListContext
    type: list_item_level1
    template:
    - ref: ListItemLevel1LabelTemplate
    definition: Labeller for numbered list items
- name: ListItemLevel2Labeller
  type: Labeller
  properties:
    id: list_item_level2_labeller
    sequence:
      ref: AlphaLowerNumericSequence
    context:
      ref: ListContext
    parent:
      ref: ListItemLevel1Labeller
    type: list_item_level2
    template:
    - ref: ListItemLevel2LabelTemplate
    definition: Labeller for lettered list items within a numbered item
`

export const BOOK_CONVENTION_PROFILE_LML = `// Book label style, in LML (the SSOT; the YAML realization derives the
// same instance data). Representative starting point for book numbering:
// Roman parts (Part I), chapters (Chapter 1), chapter-scoped sections
// (Section 1.1), figures and tables numbered within the chapter
// (Figure 1.1, Table 1.1), footnotes restarting per chapter, and
// numbered list items to two levels. Not a normative reproduction of
// any publisher's house style.

LabelStyle "BookLabelStyle" {
  name = "Book Label Style"
  definition "Book numbering: Roman parts (Part I), chapters (Chapter 1), chapter-scoped sections, figures and tables (Section 1.1, Figure 1.1, Table 1.1), per-chapter footnotes and numbered list items."
  labellers = [
    "id:part_labeller",
    "id:chapter_labeller",
    "id:section_labeller",
    "id:figure_labeller",
    "id:table_labeller",
    "id:footnote_labeller",
    "id:list_item_level1_labeller",
    "id:list_item_level2_labeller"
  ]
  sequences = [
    ref:(DecimalNumericSequence),
    ref:(RomanUpperNumericSequence),
    ref:(AlphaLowerNumericSequence)
  ]
  templates = [
    ref:(PartLabelTemplate),
    ref:(ChapterLabelTemplate),
    ref:(SectionLabelTemplate),
    ref:(FigureLabelTemplate),
    ref:(TableLabelTemplate),
    ref:(FootnoteLabelTemplate),
    ref:(ListItemLevel1LabelTemplate),
    ref:(ListItemLevel2LabelTemplate)
  ]
  contexts = [
    ref:(DocumentContext),
    ref:(ChapterContext),
    ref:(ListContext)
  ]
}

// Contexts
LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context for a book"
}

LabelContext "ChapterContext" {
  name = "chapter"
  parent = ref:(DocumentContext)
  definition "Context for the sections, figures, tables and footnotes of a chapter"
}

LabelContext "ListContext" {
  name = "list"
  parent = ref:(DocumentContext)
  definition "Context for the items of a numbered list"
}

// Book structure
LabelTemplate "PartLabelTemplate" {
  pattern = "Part %n"
  definition "The Roman-numbered part designation"
}

LabelTemplate "ChapterLabelTemplate" {
  pattern = "Chapter %n"
  definition "The chapter designation"
}

LabelTemplate "SectionLabelTemplate" {
  pattern = "Section %pn.%n"
  definition "The chapter-scoped section designation"
}

LabelTemplate "FigureLabelTemplate" {
  pattern = "Figure %pn.%n"
  definition "The chapter-scoped figure designation"
}

LabelTemplate "TableLabelTemplate" {
  pattern = "Table %pn.%n"
  definition "The chapter-scoped table designation"
}

LabelTemplate "FootnoteLabelTemplate" {
  pattern = "%n"
  definition "The chapter-scoped footnote designation"
}

LabelTemplate "ListItemLevel1LabelTemplate" {
  pattern = "%n."
  definition "The first-level numbered list item"
}

LabelTemplate "ListItemLevel2LabelTemplate" {
  pattern = "%n."
  definition "The second-level lettered list item"
}

Labeller "PartLabeller" {
  id = "part_labeller"
  sequence = ref:(RomanUpperNumericSequence)
  context = ref:(DocumentContext)
  type = "part"
  template = ref:(PartLabelTemplate)
  definition "Labeller for Roman-numbered parts"
}

Labeller "ChapterLabeller" {
  id = "chapter_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "chapter"
  template = ref:(ChapterLabelTemplate)
  definition "Labeller for numbered chapters"
}

Labeller "SectionLabeller" {
  id = "section_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ChapterContext)
  parent = ref:(ChapterLabeller)
  type = "section"
  template = ref:(SectionLabelTemplate)
  definition "Labeller for sections within a chapter"
}

Labeller "FigureLabeller" {
  id = "figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ChapterContext)
  parent = ref:(ChapterLabeller)
  type = "figure"
  template = ref:(FigureLabelTemplate)
  definition "Labeller for figures within a chapter"
}

Labeller "TableLabeller" {
  id = "table_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ChapterContext)
  parent = ref:(ChapterLabeller)
  type = "table"
  template = ref:(TableLabelTemplate)
  definition "Labeller for tables within a chapter"
}

Labeller "FootnoteLabeller" {
  id = "footnote_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ChapterContext)
  type = "footnote"
  template = ref:(FootnoteLabelTemplate)
  definition "Labeller for footnotes (numbered within the chapter)"
}

Labeller "ListItemLevel1Labeller" {
  id = "list_item_level1_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(ListContext)
  type = "list_item_level1"
  template = ref:(ListItemLevel1LabelTemplate)
  definition "Labeller for numbered list items"
}

Labeller "ListItemLevel2Labeller" {
  id = "list_item_level2_labeller"
  sequence = ref:(AlphaLowerNumericSequence)
  context = ref:(ListContext)
  parent = ref:(ListItemLevel1Labeller)
  type = "list_item_level2"
  template = ref:(ListItemLevel2LabelTemplate)
  definition "Labeller for lettered list items within a numbered item"
}
`

export const BOOK_CONVENTION_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "part",
      "id": "p1",
      "children": [
        {
          "type": "chapter",
          "id": "ch1",
          "context": "ChapterContext",
          "children": [
            {
              "type": "section",
              "id": "ch1_s1",
              "children": [
                {
                  "type": "figure",
                  "id": "ch1_fig1"
                },
                {
                  "type": "table",
                  "id": "ch1_tab1"
                },
                {
                  "type": "footnote",
                  "id": "ch1_fn1"
                },
                {
                  "type": "list",
                  "id": "ch1_list",
                  "context": "ListContext",
                  "children": [
                    {
                      "type": "list_item_level1",
                      "id": "li1",
                      "children": [
                        {
                          "type": "list_item_level2",
                          "id": "li1_a"
                        }
                      ]
                    },
                    {
                      "type": "list_item_level1",
                      "id": "li2"
                    }
                  ]
                }
              ]
            },
            {
              "type": "section",
              "id": "ch1_s2",
              "children": [
                {
                  "type": "footnote",
                  "id": "ch1_fn2"
                }
              ]
            },
            {
              "type": "figure",
              "id": "ch1_fig2"
            }
          ]
        },
        {
          "type": "chapter",
          "id": "ch2",
          "context": "ChapterContext",
          "children": [
            {
              "type": "section",
              "id": "ch2_s1",
              "children": [
                {
                  "type": "footnote",
                  "id": "ch2_fn1"
                },
                {
                  "type": "table",
                  "id": "ch2_tab1"
                },
                {
                  "type": "figure",
                  "id": "ch2_fig1"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "type": "part",
      "id": "p2",
      "children": [
        {
          "type": "chapter",
          "id": "ch3",
          "context": "ChapterContext",
          "children": [
            {
              "type": "section",
              "id": "ch3_s1"
            }
          ]
        }
      ]
    }
  ]
}
`

export const MARKDOWN_DOCS_CONVENTION_PROFILE_YAML = `# Markdown / technical documentation label style, in YAML (mn112/1).
# Equivalent realization of markdown_docs_label_style.lml (the SSOT).
schema: mn112/1
instances:
- name: MarkdownDocsLabelStyle
  type: LabelStyle
  properties:
    name: Markdown Docs Label Style
    definition: "Markdown and technical documentation numbering: four heading levels (1, 1.1, 1.1.1, 1.1.1.1), figures, tables, code listings (Listing 1), equations (1) and target-rendered cross-references."
    labellers:
    - id:heading1_labeller
    - id:heading2_labeller
    - id:heading3_labeller
    - id:heading4_labeller
    - id:figure_labeller
    - id:table_labeller
    - id:listing_labeller
    - id:equation_labeller
    - id:xref_labeller
    sequences:
    - ref: DecimalNumericSequence
    templates:
    - ref: Heading1LabelTemplate
    - ref: Heading2LabelTemplate
    - ref: Heading3LabelTemplate
    - ref: Heading4LabelTemplate
    - ref: FigureLabelTemplate
    - ref: TableLabelTemplate
    - ref: ListingLabelTemplate
    - ref: EquationLabelTemplate
    - ref: EquationGlobalLabelTemplate
    - ref: XrefLabelTemplate
    contexts:
    - ref: DocumentContext
- name: DocumentContext
  type: LabelContext
  properties:
    name: document
    definition: Top-level document context for a Markdown or technical document
- name: Heading1LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%n"
    definition: The first-level heading number
- name: Heading2LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The second-level heading number
- name: Heading3LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The third-level heading number
- name: Heading4LabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
    definition: The fourth-level heading number
- name: FigureLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Figure %n"
    definition: The continuous figure designation
- name: TableLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Table %n"
    definition: The continuous table designation
- name: ListingLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Listing %n"
    definition: The continuous code listing designation
- name: EquationLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "(%n)"
    definition: The parenthesized equation designation
- name: EquationGlobalLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "Equation (%n)"
    definition: The equation reference form
- name: XrefLabelTemplate
  type: LabelTemplate
  properties:
    pattern: "%target"
    definition: A cross-reference rendered as the target's reference form
- name: Heading1Labeller
  type: Labeller
  properties:
    id: heading1_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: heading1
    template:
    - ref: Heading1LabelTemplate
    definition: Labeller for top-level headings
- name: Heading2Labeller
  type: Labeller
  properties:
    id: heading2_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    parent:
      ref: Heading1Labeller
    type: heading2
    template:
    - ref: Heading2LabelTemplate
    definition: Labeller for second-level headings
- name: Heading3Labeller
  type: Labeller
  properties:
    id: heading3_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    parent:
      ref: Heading2Labeller
    type: heading3
    template:
    - ref: Heading3LabelTemplate
    definition: Labeller for third-level headings
- name: Heading4Labeller
  type: Labeller
  properties:
    id: heading4_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    parent:
      ref: Heading3Labeller
    type: heading4
    template:
    - ref: Heading4LabelTemplate
    definition: Labeller for fourth-level headings
- name: FigureLabeller
  type: Labeller
  properties:
    id: figure_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: figure
    template:
    - ref: FigureLabelTemplate
    definition: Labeller for figures
- name: TableLabeller
  type: Labeller
  properties:
    id: table_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: table
    template:
    - ref: TableLabelTemplate
    definition: Labeller for tables
- name: ListingLabeller
  type: Labeller
  properties:
    id: listing_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: listing
    template:
    - ref: ListingLabelTemplate
    definition: Labeller for code listings
- name: EquationLabeller
  type: Labeller
  properties:
    id: equation_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: equation
    template:
    - ref: EquationLabelTemplate
    global_template:
    - ref: EquationGlobalLabelTemplate
    definition: Labeller for equations
- name: XrefLabeller
  type: Labeller
  properties:
    id: xref_labeller
    sequence:
      ref: DecimalNumericSequence
    context:
      ref: DocumentContext
    type: xref
    template:
    - ref: XrefLabelTemplate
    definition: Labeller for cross-references rendered from their target's reference form
`

export const MARKDOWN_DOCS_CONVENTION_PROFILE_LML = `// Markdown / technical documentation label style, in LML (the SSOT; the
// YAML realization derives the same instance data). Representative
// starting point for Markdown and technical docs numbering: four
// heading levels (1, 1.1, 1.1.1, 1.1.1.1), continuous figures, tables,
// code listings ("Listing 1") and parenthesized equations, and
// cross-references rendered from their target. Not a normative
// reproduction of any documentation style guide.

LabelStyle "MarkdownDocsLabelStyle" {
  name = "Markdown Docs Label Style"
  definition "Markdown and technical documentation numbering: four heading levels (1, 1.1, 1.1.1, 1.1.1.1), figures, tables, code listings (Listing 1), equations (1) and target-rendered cross-references."
  labellers = [
    "id:heading1_labeller",
    "id:heading2_labeller",
    "id:heading3_labeller",
    "id:heading4_labeller",
    "id:figure_labeller",
    "id:table_labeller",
    "id:listing_labeller",
    "id:equation_labeller",
    "id:xref_labeller"
  ]
  sequences = [
    ref:(DecimalNumericSequence)
  ]
  templates = [
    ref:(Heading1LabelTemplate),
    ref:(Heading2LabelTemplate),
    ref:(Heading3LabelTemplate),
    ref:(Heading4LabelTemplate),
    ref:(FigureLabelTemplate),
    ref:(TableLabelTemplate),
    ref:(ListingLabelTemplate),
    ref:(EquationLabelTemplate),
    ref:(EquationGlobalLabelTemplate),
    ref:(XrefLabelTemplate)
  ]
  contexts = [
    ref:(DocumentContext)
  ]
}

LabelContext "DocumentContext" {
  name = "document"
  definition "Top-level document context for a Markdown or technical document"
}

// Headings: 1, 1.1, 1.1.1, 1.1.1.1
LabelTemplate "Heading1LabelTemplate" {
  pattern = "%n"
  definition "The first-level heading number"
}

LabelTemplate "Heading2LabelTemplate" {
  pattern = "%pn.%n"
  definition "The second-level heading number"
}

LabelTemplate "Heading3LabelTemplate" {
  pattern = "%pn.%n"
  definition "The third-level heading number"
}

LabelTemplate "Heading4LabelTemplate" {
  pattern = "%pn.%n"
  definition "The fourth-level heading number"
}

// Figures, tables, listings, equations and cross-references
LabelTemplate "FigureLabelTemplate" {
  pattern = "Figure %n"
  definition "The continuous figure designation"
}

LabelTemplate "TableLabelTemplate" {
  pattern = "Table %n"
  definition "The continuous table designation"
}

LabelTemplate "ListingLabelTemplate" {
  pattern = "Listing %n"
  definition "The continuous code listing designation"
}

LabelTemplate "EquationLabelTemplate" {
  pattern = "(%n)"
  definition "The parenthesized equation designation"
}

LabelTemplate "EquationGlobalLabelTemplate" {
  pattern = "Equation (%n)"
  definition "The equation reference form"
}

LabelTemplate "XrefLabelTemplate" {
  pattern = "%target"
  definition "A cross-reference rendered as the target's reference form"
}

Labeller "Heading1Labeller" {
  id = "heading1_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "heading1"
  template = ref:(Heading1LabelTemplate)
  definition "Labeller for top-level headings"
}

Labeller "Heading2Labeller" {
  id = "heading2_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  parent = ref:(Heading1Labeller)
  type = "heading2"
  template = ref:(Heading2LabelTemplate)
  definition "Labeller for second-level headings"
}

Labeller "Heading3Labeller" {
  id = "heading3_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  parent = ref:(Heading2Labeller)
  type = "heading3"
  template = ref:(Heading3LabelTemplate)
  definition "Labeller for third-level headings"
}

Labeller "Heading4Labeller" {
  id = "heading4_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  parent = ref:(Heading3Labeller)
  type = "heading4"
  template = ref:(Heading4LabelTemplate)
  definition "Labeller for fourth-level headings"
}

Labeller "FigureLabeller" {
  id = "figure_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "figure"
  template = ref:(FigureLabelTemplate)
  definition "Labeller for figures"
}

Labeller "TableLabeller" {
  id = "table_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "table"
  template = ref:(TableLabelTemplate)
  definition "Labeller for tables"
}

Labeller "ListingLabeller" {
  id = "listing_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "listing"
  template = ref:(ListingLabelTemplate)
  definition "Labeller for code listings"
}

Labeller "EquationLabeller" {
  id = "equation_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "equation"
  template = ref:(EquationLabelTemplate)
  global_template = ref:(EquationGlobalLabelTemplate)
  definition "Labeller for equations"
}

Labeller "XrefLabeller" {
  id = "xref_labeller"
  sequence = ref:(DecimalNumericSequence)
  context = ref:(DocumentContext)
  type = "xref"
  template = ref:(XrefLabelTemplate)
  definition "Labeller for cross-references rendered from their target's reference form"
}
`

export const MARKDOWN_DOCS_CONVENTION_TREE_JSON = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "heading1",
      "id": "h1_1",
      "children": [
        {
          "type": "heading2",
          "id": "h1_1_1",
          "children": [
            {
              "type": "heading3",
              "id": "h1_1_1_1",
              "children": [
                {
                  "type": "heading4",
                  "id": "h1_1_1_1_1"
                }
              ]
            },
            {
              "type": "figure",
              "id": "fig1"
            },
            {
              "type": "table",
              "id": "tab1"
            },
            {
              "type": "listing",
              "id": "lst1"
            },
            {
              "type": "equation",
              "id": "eq1"
            },
            {
              "type": "xref",
              "id": "xref1",
              "target": "h1_2_1"
            }
          ]
        },
        {
          "type": "heading2",
          "id": "h1_1_2"
        }
      ]
    },
    {
      "type": "heading1",
      "id": "h1_2",
      "children": [
        {
          "type": "heading2",
          "id": "h1_2_1",
          "children": [
            {
              "type": "listing",
              "id": "lst2"
            },
            {
              "type": "figure",
              "id": "fig2"
            }
          ]
        },
        {
          "type": "table",
          "id": "tab2"
        }
      ]
    }
  ]
}
`
export const PRESETS: Preset[] = [
  {
    id: 'demo',
    name: 'Compact demo',
    description:
      'A miniature mn112/1 profile labels clauses, subclauses, annexes, ' +
      'figures and conditional notes; the walk resolves 9 labels.',
    profile: DEMO_PROFILE,
    profileLml: DEMO_PROFILE_LML,
    tree: DEMO_TREE,
    vocabulary: '{}',
  },
  {
    id: 'iso',
    name: 'ISO/IEC Directives Part 2',
    description:
      'The full MN 112-A worked profile labels conditional notes and ' +
      'examples, annex hierarchies, figures and tables with subfigures, ' +
      'formulas, footnotes, a numbered bibliography, Introduction 0.x ' +
      'subclauses, ordered-list ladders and notes to entry through the ' +
      'Fluent catalog; the walk resolves 40 labels.',
    profile: ISO_PROFILE_YAML,
    profileLml: ISO_PROFILE_LML,
    tree: ISO_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'fr',
    name: 'French catalog',
    description:
      'The same profile loads a French vocabulary catalog, so label words ' +
      'resolve through Fluent patterns such as "Note { $n } à ' +
      "l'article" + '" across every labeller; the walk resolves 40 labels.',
    profile: ISO_PROFILE_YAML,
    profileLml: ISO_PROFILE_LML,
    tree: ISO_TREE_JSON,
    vocabulary: FRENCH_CATALOG_JSON,
  },
  {
    id: 'gb',
    name: 'GB 2020',
    description:
      'The GB/T 1.1—2020 profile labels 附录 annex hierarchies, notes and ' +
      'examples that continue across subclauses within one clause and ' +
      'restart in the next, figures and tables numbered continuously ' +
      'through the body and re-prefixed in annexes (图A.1), formulas, ' +
      'subfigures and figure/table footnotes; the walk resolves 32 labels.',
    profile: GB_PROFILE_YAML,
    profileLml: GB_PROFILE_LML,
    tree: GB_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'jis',
    name: 'JIS 2019',
    description:
      'The JIS Z 8301:2019 profile labels 附属書 annexes, 図 and 表 numbered ' +
      'continuously across the body and re-prefixed in the annex (図A.1), ' +
      '注記 and 例 restarting per clause, formulas and document-wide ' +
      'footnotes; the walk resolves 20 labels.',
    profile: JIS_PROFILE_YAML,
    profileLml: JIS_PROFILE_LML,
    tree: JIS_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'world-numerals',
    name: 'World numerals',
    description:
      'One profile runs the amended sequence families side by side on a ' +
      'flat document — circled ① ② ③, Thai ๑ ๒ ๓, Armenian Ա Բ Գ, ' +
      'Ethiopic ፩ ፪ ፫, the Chinese ledger numerals 壹 贰 叁 and the ' +
      'right-to-left Extended Arabic-Indic ۱۲۳ among fourteen families, ' +
      'each counting three items and the composing ones adding one value ' +
      'from 11; the walk resolves 47 labels.',
    profile: WORLD_NUMERALS_PROFILE_YAML,
    profileLml: WORLD_NUMERALS_PROFILE_LML,
    tree: WORLD_NUMERALS_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'cldr-plurals',
    name: 'CLDR plurals',
    description:
      'One Russian label catalog resolves its clause noun through the CLDR ' +
      'cardinal plural categories: the Fluent selector { $n -> [one] … ' +
      'пункт [few] … пункта *[many] … пунктов } gives 1 пункт, 2 пункта, ' +
      '5 пунктов — and 21 пункт again — across 22 clauses, with the ' +
      '_locale entry selecting the rule table; the walk resolves 22 labels.',
    profile: CLDR_PLURALS_PROFILE_YAML,
    profileLml: CLDR_PLURALS_PROFILE_LML,
    tree: CLDR_PLURALS_TREE_JSON,
    vocabulary: CLDR_PLURALS_CATALOG_JSON,
  },
  {
    id: 'mixed-join',
    name: 'Mixed join',
    description:
      'The mixed ancestor join: a lettered part labeller declares ' +
      'hierarchical_separator " " and the clause template renders the %h ' +
      'hierarchical path — A, A 1, A 1.1, A 1.2, A 2, B, B 1, B 2; ' +
      'the walk resolves 8 labels.',
    profile: MIXED_JOIN_PROFILE_YAML,
    profileLml: MIXED_JOIN_PROFILE_LML,
    tree: MIXED_JOIN_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'iso-golden',
    name: 'ISO/IEC golden document',
    description:
      'The MN 112 worked golden document through the iso_iec_label_style ' +
      'profile: clauses with subclauses, figures, tables, formulas, list ' +
      'items, notes, examples and annexes, with the ISO reference rule ' +
      '(term word on first-level references only); the walk resolves 17 labels.',
    profile: ISO_IEC_PROFILE_YAML,
    profileLml: ISO_IEC_PROFILE_LML,
    tree: ISO_IEC_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'isa-syntax',
    name: 'LML isa syntax',
    description:
      'The ISO/IEC style written in the lutaml-lml form — instance "Name" ' +
      '{ isa Type; ... } bodies — over the golden tree; the walk resolves 17 ' +
      'labels — the same as the ISO/IEC golden document.',
    profile: ISA_SYNTAX_PROFILE_YAML,
    profileLml: ISA_SYNTAX_PROFILE_LML,
    tree: ISO_IEC_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'parent-separator',
    name: 'Parent separator',
    description:
      'Labeller.parent_separator joins a figure and its subfigure path ' +
      'with a hyphen — 1-1, 1-1-1, 2-2-1, A-1 — while subclauses stay 1.1 ' +
      'and annex clauses A.1; the walk resolves 17 labels.',
    profile: PARENT_SEPARATOR_PROFILE_YAML,
    profileLml: PARENT_SEPARATOR_PROFILE_LML,
    tree: PARENT_SEPARATOR_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'chinese-ledger',
    name: 'Chinese ledger numerals',
    description:
      'The financial-instrument form of the Chinese ledger numerals — 9 玖, ' +
      '10 壹拾, 11 壹拾壹, 105 壹佰零伍, 1010 壹仟零壹拾, 10000 壹万 — with ' +
      'three base_sequence labellers over the composed values; the walk ' +
      'resolves 35 labels.',
    profile: CHINESE_LEDGER_PROFILE_YAML,
    profileLml: CHINESE_LEDGER_PROFILE_LML,
    tree: CHINESE_LEDGER_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'i18n-label-style',
    name: 'i18n / l10n label style',
    description:
      'The four national-tradition character sequences (47 katakana iroha, ' +
      '46 katakana, 14 hangul, 28 Arabic abjad) plus the Fluent selector ' +
      'expressions of the host catalog — the French ordinal 1er / 2e; the ' +
      'walk resolves 156 labels.',
    profile: I18N_LABEL_STYLE_PROFILE_YAML,
    profileLml: I18N_LABEL_STYLE_PROFILE_LML,
    tree: I18N_LABEL_STYLE_TREE_JSON,
    vocabulary: I18N_LABEL_STYLE_CATALOG_JSON,
  },
  {
    id: 'mn112-sequences',
    name: 'Sequences',
    description:
      'Profile-declared NumericSequence instances, builtin registry ' +
      'sequences and the four CharacterSequence expansion rules — ' +
      'repeat_label, double_character, prepend_prefix, append_suffix; the ' +
      'walk resolves 37 labels.',
    profile: MN112_SEQUENCES_PROFILE_YAML,
    profileLml: MN112_SEQUENCES_PROFILE_LML,
    tree: MN112_SEQUENCES_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'sequence-zoo',
    name: 'Sequence zoo',
    description:
      'Eight builtin registry sequences in one document — Roman upper ' +
      'annexes, Arabic-Indic figures, Chinese tables, Korean formulas, ' +
      'Cyrillic notes, Greek examples and footnotes, Hebrew bibliography ' +
      'entries; the walk resolves 18 labels.',
    profile: SEQUENCE_ZOO_PROFILE_YAML,
    profileLml: SEQUENCE_ZOO_PROFILE_LML,
    tree: SEQUENCE_ZOO_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'vocab',
    name: 'Vocabulary',
    description:
      'Term words are {key} tokens resolved through the host labels ' +
      'dictionary, with the English default vocabulary fallback; the walk ' +
      'resolves 7 labels.',
    profile: VOCAB_PROFILE_YAML,
    profileLml: VOCAB_PROFILE_LML,
    tree: VOCAB_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'collection',
    name: 'Collection cross-references',
    description:
      'A two-part collection: each part numbers its clauses per part, and ' +
      'citations resolve the label of their target by element id — %target ' +
      'renders the reference form of the target, %target_parent the label ' +
      'of its carrier, and %target_assignment / %target_h its assignment ' +
      'and hierarchical forms; the walk resolves 9 labels.',
    profile: COLLECTION_PROFILE_YAML,
    profileLml: COLLECTION_PROFILE_LML,
    tree: COLLECTION_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'ietf-rfc',
    name: 'IETF RFC convention',
    description:
      'IETF RFC numbering: decimal sections (1, 1.1, 1.1.1), lettered ' +
      'appendices (Appendix A, A.1), continuous figures and tables, and ' +
      'Section/Appendix references; the walk resolves 16 labels.',
    profile: IETF_RFC_CONVENTION_PROFILE_YAML,
    profileLml: IETF_RFC_CONVENTION_PROFILE_LML,
    tree: IETF_RFC_CONVENTION_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'ieee-sa',
    name: 'IEEE-SA convention',
    description:
      'IEEE-SA numbering: clauses (1, 1.1, 1.1.1), lettered annexes ' +
      '(Annex A, A.1), figures and tables, parenthesized equations (1) ' +
      'with Equation (1) references, and unnumbered notes; the walk ' +
      'resolves 17 labels.',
    profile: IEEE_SA_CONVENTION_PROFILE_YAML,
    profileLml: IEEE_SA_CONVENTION_PROFILE_LML,
    tree: IEEE_SA_CONVENTION_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'legal',
    name: 'Legal convention',
    description:
      'Legal/regulatory hierarchy: Title (Roman) -> Chapter -> Part -> ' +
      'Section (§ N) -> (a) -> (1) -> (i), with section-style ' +
      'references; the walk resolves 17 labels.',
    profile: LEGAL_CONVENTION_PROFILE_YAML,
    profileLml: LEGAL_CONVENTION_PROFILE_LML,
    tree: LEGAL_CONVENTION_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'patents',
    name: 'Patents convention',
    description:
      'Patent application numbering: numbered claims (claim 1), ' +
      'dependent-claim cross-references (according to claim 1), FIG. ' +
      'drawings, tables, embodiments, examples and reference signs. the ' +
      'walk resolves 15 labels.',
    profile: PATENTS_CONVENTION_PROFILE_YAML,
    profileLml: PATENTS_CONVENTION_PROFILE_LML,
    tree: PATENTS_CONVENTION_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'academic',
    name: 'Academic convention',
    description:
      'Academic article numbering: sections (1, 1.1), numbered ' +
      'Theorem/Lemma/Definition/Proposition environments, equations (1) ' +
      'with Equation (1) references, figures, tables and ' +
      'cross-references; the walk resolves 15 labels.',
    profile: ACADEMIC_CONVENTION_PROFILE_YAML,
    profileLml: ACADEMIC_CONVENTION_PROFILE_LML,
    tree: ACADEMIC_CONVENTION_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'book',
    name: 'Book convention',
    description:
      'Book numbering: Roman parts (Part I), chapters (Chapter 1), ' +
      'chapter-scoped sections (Section 1.1), figures and tables, ' +
      'per-chapter footnotes and numbered list items; the walk resolves ' +
      '20 labels.',
    profile: BOOK_CONVENTION_PROFILE_YAML,
    profileLml: BOOK_CONVENTION_PROFILE_LML,
    tree: BOOK_CONVENTION_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'markdown-docs',
    name: 'Markdown documentation convention',
    description:
      'Markdown/technical documentation numbering: four heading levels ' +
      '(1, 1.1, 1.1.1, 1.1.1.1), figures, tables, code listings ' +
      '(Listing 1), equations (1) and cross-references; the walk ' +
      'resolves 15 labels.',
    profile: MARKDOWN_DOCS_CONVENTION_PROFILE_YAML,
    profileLml: MARKDOWN_DOCS_CONVENTION_PROFILE_LML,
    tree: MARKDOWN_DOCS_CONVENTION_TREE_JSON,
    vocabulary: '{}',
  },
]

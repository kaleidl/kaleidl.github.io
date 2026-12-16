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
 * The ISO LML preset carries the golden fixture itself
 * (kaleidl/kaleidl spec/fixtures/iso_iec_label_style.lml, byte-exact);
 * a tsx lab verifies that it labels the ISO preset's document tree with
 * the same labels as the YAML preset, through the parsanol wasm parser
 * (src/lib/lml.ts).
 */

import { DEMO_PROFILE, DEMO_TREE } from './demo'

export interface Preset {
  id: string
  name: string
  description: string
  profile: string
  tree: string
  vocabulary: string
  /** Profile syntax; defaults to YAML. The LML preset runs the wasm parser. */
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

export const PRESETS: Preset[] = [
  {
    id: 'demo',
    name: 'Compact demo',
    description:
      'A miniature mn112/1 profile labels clauses, subclauses, annexes, ' +
      'figures and conditional notes; the walk resolves nine labels.',
    profile: DEMO_PROFILE,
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
      'Fluent catalog.',
    profile: ISO_PROFILE_YAML,
    tree: ISO_TREE_JSON,
    vocabulary: '{}',
  },
  {
    id: 'iso-lml',
    name: 'ISO/IEC — LML',
    description:
      'The same ISO/IEC Directives Part 2 profile written in LML, the ' +
      'LutaML instance syntax, parsed in the browser by a WebAssembly ' +
      'parser that loads on first use. It labels the same document tree ' +
      'with the same labels as the YAML preset above.',
    profile: ISO_PROFILE_LML,
    tree: ISO_TREE_JSON,
    vocabulary: '{}',
    format: 'lml',
  },
  {
    id: 'fr',
    name: 'French catalog',
    description:
      'The same profile loads a French vocabulary catalog, so label words ' +
      'resolve through Fluent patterns such as "Note { $n } à ' +
      "l'article" + '" across every labeller.',
    profile: ISO_PROFILE_YAML,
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
      '_locale entry selecting the rule table.',
    profile: CLDR_PLURALS_PROFILE_YAML,
    tree: CLDR_PLURALS_TREE_JSON,
    vocabulary: CLDR_PLURALS_CATALOG_JSON,
  },
  {
    id: 'mixed-join',
    name: 'Mixed join',
    description:
      'The mixed ancestor join: a lettered part labeller declares ' +
      'hierarchical_separator " " and the clause template renders the %h ' +
      'hierarchical path — A, A 1, A 1.1, A 1.2, A 2, B, B 1, B 2. ' +
      'The walk resolves 8 labels.',
    profile: MIXED_JOIN_PROFILE_YAML,
    tree: MIXED_JOIN_TREE_JSON,
    vocabulary: '{}',
  },
]

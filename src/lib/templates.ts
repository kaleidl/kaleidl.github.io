/**
 * Playground starter templates: small, engine-verified profiles for
 * "New profile". Unlike the bundled presets (vendored from the
 * kaleidl-ts vectors), these are authored for the playground; the
 * preset lab (tests/playground-presets.test.mjs) verifies each one's
 * YAML and LML realizations load the same instances and label its tree
 * with the same labels.
 */
import type { Preset } from './presets'

const CLAUSE_YAML = `schema: mn112/1
instances:
- name: MyLabelStyle
  type: LabelStyle
  properties:
    name: "My label style"
    labellers: ["id:clause_labeller"]
    sequences: [{ref: DecimalNumericSequence}]
    templates: [{ref: ClauseTemplate}]
    contexts: [{ref: DocumentContext}]
- name: DocumentContext
  type: LabelContext
  properties:
    name: "document"
- name: ClauseTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause} %n"
- name: ClauseLabeller
  type: Labeller
  properties:
    id: "clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "clause"
    template: {ref: ClauseTemplate}
`

const CLAUSE_LML = `// Clause-only starter profile (LML).
instance MyLabelStyle < LabelStyle {
  name = "My label style"
  labellers = ["id:clause_labeller"]
  sequences = [DecimalNumericSequence]
  templates = [ClauseTemplate]
  contexts = [DocumentContext]
}

instance DocumentContext < LabelContext {
  name = "document"
}

instance ClauseTemplate < LabelTemplate {
  pattern = "{clause} %n"
}

instance ClauseLabeller < Labeller {
  id = "clause_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "clause"
  template = ClauseTemplate
}
`

const CLAUSE_TREE = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    { "type": "clause", "id": "c1" },
    { "type": "clause", "id": "c2" },
    { "type": "clause", "id": "c3" }
  ]
}
`

const ANNEX_YAML = `schema: mn112/1
instances:
- name: MyLabelStyle
  type: LabelStyle
  properties:
    name: "Annex label style"
    labellers: ["id:clause_labeller", "id:annex_labeller", "id:annex_clause_labeller"]
    sequences: [{ref: DecimalNumericSequence}, {ref: AlphaUpperNumericSequence}]
    templates: [{ref: ClauseTemplate}, {ref: AnnexTemplate}, {ref: AnnexClauseTemplate}]
    contexts: [{ref: DocumentContext}, {ref: AnnexContext}]
- name: DocumentContext
  type: LabelContext
  properties:
    name: "document"
- name: AnnexContext
  type: LabelContext
  properties:
    name: "annex"
    parent: {ref: DocumentContext}
- name: ClauseTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause} %n"
- name: AnnexTemplate
  type: LabelTemplate
  properties:
    pattern: "{annex} %n"
- name: AnnexClauseTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"
- name: ClauseLabeller
  type: Labeller
  properties:
    id: "clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "clause"
    template: {ref: ClauseTemplate}
- name: AnnexLabeller
  type: Labeller
  properties:
    id: "annex_labeller"
    sequence: {ref: AlphaUpperNumericSequence}
    context: {ref: DocumentContext}
    type: "annex"
    template: {ref: AnnexTemplate}
- name: AnnexClauseLabeller
  type: Labeller
  properties:
    id: "annex_clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: AnnexContext}
    parent: {ref: AnnexLabeller}
    type: "clause"
    template: {ref: AnnexClauseTemplate}
`

const ANNEX_LML = `// Annex-clause starter profile (LML).
instance MyLabelStyle < LabelStyle {
  name = "Annex label style"
  labellers = ["id:clause_labeller", "id:annex_labeller", "id:annex_clause_labeller"]
  sequences = [DecimalNumericSequence, AlphaUpperNumericSequence]
  templates = [ClauseTemplate, AnnexTemplate, AnnexClauseTemplate]
  contexts = [DocumentContext, AnnexContext]
}

instance DocumentContext < LabelContext {
  name = "document"
}

instance AnnexContext < LabelContext {
  name = "annex"
  parent = DocumentContext
}

instance ClauseTemplate < LabelTemplate {
  pattern = "{clause} %n"
}

instance AnnexTemplate < LabelTemplate {
  pattern = "{annex} %n"
}

instance AnnexClauseTemplate < LabelTemplate {
  pattern = "%pn.%n"
}

instance ClauseLabeller < Labeller {
  id = "clause_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "clause"
  template = ClauseTemplate
}

instance AnnexLabeller < Labeller {
  id = "annex_labeller"
  sequence = AlphaUpperNumericSequence
  context = DocumentContext
  type = "annex"
  template = AnnexTemplate
}

instance AnnexClauseLabeller < Labeller {
  id = "annex_clause_labeller"
  sequence = DecimalNumericSequence
  context = AnnexContext
  parent = AnnexLabeller
  type = "clause"
  template = AnnexClauseTemplate
}
`

const ANNEX_TREE = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    { "type": "clause", "id": "c1" },
    {
      "type": "annex",
      "id": "ax",
      "context": "AnnexContext",
      "children": [
        { "type": "clause", "id": "ax1" },
        { "type": "clause", "id": "ax2" }
      ]
    }
  ]
}
`

const FIGURES_YAML = `schema: mn112/1
instances:
- name: MyLabelStyle
  type: LabelStyle
  properties:
    name: "Figure and table label style"
    labellers: ["id:clause_labeller", "id:figure_labeller", "id:table_labeller"]
    sequences: [{ref: DecimalNumericSequence}]
    templates: [{ref: ClauseTemplate}, {ref: FigureTemplate}, {ref: TableTemplate}]
    contexts: [{ref: DocumentContext}]
- name: DocumentContext
  type: LabelContext
  properties:
    name: "document"
- name: ClauseTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause} %n"
- name: FigureTemplate
  type: LabelTemplate
  properties:
    pattern: "{figure} %n"
- name: TableTemplate
  type: LabelTemplate
  properties:
    pattern: "{table} %n"
- name: ClauseLabeller
  type: Labeller
  properties:
    id: "clause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "clause"
    template: {ref: ClauseTemplate}
- name: FigureLabeller
  type: Labeller
  properties:
    id: "figure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "figure"
    template: {ref: FigureTemplate}
- name: TableLabeller
  type: Labeller
  properties:
    id: "table_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "table"
    template: {ref: TableTemplate}
`

const FIGURES_LML = `// Figure and table starter profile (LML).
instance MyLabelStyle < LabelStyle {
  name = "Figure and table label style"
  labellers = ["id:clause_labeller", "id:figure_labeller", "id:table_labeller"]
  sequences = [DecimalNumericSequence]
  templates = [ClauseTemplate, FigureTemplate, TableTemplate]
  contexts = [DocumentContext]
}

instance DocumentContext < LabelContext {
  name = "document"
}

instance ClauseTemplate < LabelTemplate {
  pattern = "{clause} %n"
}

instance FigureTemplate < LabelTemplate {
  pattern = "{figure} %n"
}

instance TableTemplate < LabelTemplate {
  pattern = "{table} %n"
}

instance ClauseLabeller < Labeller {
  id = "clause_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "clause"
  template = ClauseTemplate
}

instance FigureLabeller < Labeller {
  id = "figure_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "figure"
  template = FigureTemplate
}

instance TableLabeller < Labeller {
  id = "table_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "table"
  template = TableTemplate
}
`

const FIGURES_TREE = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "clause",
      "id": "c1",
      "children": [
        { "type": "figure", "id": "f1" },
        { "type": "figure", "id": "f2" }
      ]
    },
    { "type": "table", "id": "t1" }
  ]
}
`

export const TEMPLATES: Preset[] = [
  {
    id: 'template-clause',
    name: 'Clause only',
    description: 'The smallest profile: one clause labeller counting Clause 1, Clause 2, …',
    profile: CLAUSE_YAML,
    profileLml: CLAUSE_LML,
    tree: CLAUSE_TREE,
    vocabulary: '{}',
  },
  {
    id: 'template-annex',
    name: 'Annex clauses',
    description: 'Document clauses plus an annex whose clauses read A.1, A.2, …',
    profile: ANNEX_YAML,
    profileLml: ANNEX_LML,
    tree: ANNEX_TREE,
    vocabulary: '{}',
  },
  {
    id: 'template-figures',
    name: 'Figures and tables',
    description: 'Clauses, figures and tables, each type numbered by its own labeller.',
    profile: FIGURES_YAML,
    profileLml: FIGURES_LML,
    tree: FIGURES_TREE,
    vocabulary: '{}',
  },
]

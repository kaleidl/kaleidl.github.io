/**
 * The playground's default specimen: a compact LADL profile (the
 * mn112/1 schema in miniature — clauses, subclauses, annexes, figures
 * and conditional notes) and a small document tree. Verified against
 * the vendored engine; every label below is engine output, not prose.
 */

export const DEMO_PROFILE = `schema: mn112/1
instances:
- name: DemoLabelStyle
  type: LabelStyle
  properties:
    name: "Demo Label Style"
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
    - ref: ClauseTemplate
    - ref: SubclauseTemplate
    - ref: AnnexTemplate
    - ref: AnnexClauseTemplate
    - ref: FigureTemplate
    - ref: NoteSingleTemplate
    - ref: NoteMultipleTemplate
    contexts:
    - ref: DocumentContext
    - ref: ClauseContext
    - ref: AnnexContext

- name: DocumentContext
  type: LabelContext
  properties:
    name: "document"

- name: ClauseContext
  type: LabelContext
  properties:
    name: "clause"
    parent: {ref: DocumentContext}

- name: AnnexContext
  type: LabelContext
  properties:
    name: "annex"
    parent: {ref: DocumentContext}

- name: ClauseTemplate
  type: LabelTemplate
  properties:
    pattern: "{clause} %n"

- name: SubclauseTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"

- name: AnnexTemplate
  type: LabelTemplate
  properties:
    pattern: "{annex} %n"

- name: AnnexClauseTemplate
  type: LabelTemplate
  properties:
    pattern: "%pn.%n"

- name: FigureTemplate
  type: LabelTemplate
  properties:
    pattern: "{figure} %n"

- name: NoteSingleTemplate
  type: LabelTemplate
  properties:
    pattern: "{note}"

- name: NoteMultipleTemplate
  type: LabelTemplate
  properties:
    pattern: "{note} %n"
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
    template: {ref: ClauseTemplate}

- name: SubclauseLabeller
  type: Labeller
  properties:
    id: "subclause_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    parent: {ref: ClauseLabeller}
    type: "subclause"
    template: {ref: SubclauseTemplate}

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

- name: FigureLabeller
  type: Labeller
  properties:
    id: "figure_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: DocumentContext}
    type: "figure"
    template: {ref: FigureTemplate}

- name: NoteLabeller
  type: Labeller
  properties:
    id: "note_labeller"
    sequence: {ref: DecimalNumericSequence}
    context: {ref: ClauseContext}
    type: "note"
    template:
    - ref: NoteSingleTemplate
    - ref: NoteMultipleTemplate
`

export const DEMO_PROFILE_LML = `// Compact demo profile in LML — the playground specimen.
// The same instances as DEMO_PROFILE above, in the LutaML instance syntax.

instance DemoLabelStyle < LabelStyle {
  name = "Demo Label Style"
  labellers = ["id:clause_labeller", "id:subclause_labeller", "id:annex_labeller", "id:annex_clause_labeller", "id:figure_labeller", "id:note_labeller"]
  sequences = [DecimalNumericSequence, AlphaUpperNumericSequence]
  templates = [ClauseTemplate, SubclauseTemplate, AnnexTemplate, AnnexClauseTemplate, FigureTemplate, NoteSingleTemplate, NoteMultipleTemplate]
  contexts = [DocumentContext, ClauseContext, AnnexContext]
}

instance DocumentContext < LabelContext {
  name = "document"
}

instance ClauseContext < LabelContext {
  name = "clause"
  parent = DocumentContext
}

instance AnnexContext < LabelContext {
  name = "annex"
  parent = DocumentContext
}

instance ClauseTemplate < LabelTemplate {
  pattern = "{clause} %n"
}

instance SubclauseTemplate < LabelTemplate {
  pattern = "%pn.%n"
}

instance AnnexTemplate < LabelTemplate {
  pattern = "{annex} %n"
}

instance AnnexClauseTemplate < LabelTemplate {
  pattern = "%pn.%n"
}

instance FigureTemplate < LabelTemplate {
  pattern = "{figure} %n"
}

instance NoteSingleTemplate < LabelTemplate {
  pattern = "{note}"
}

instance NoteMultipleTemplate < LabelTemplate {
  pattern = "{note} %n"
  condition = { type = "element_count_gt" threshold = 1 }
}

instance ClauseLabeller < Labeller {
  id = "clause_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "clause"
  template = ClauseTemplate
}

instance SubclauseLabeller < Labeller {
  id = "subclause_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  parent = ClauseLabeller
  type = "subclause"
  template = SubclauseTemplate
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

instance FigureLabeller < Labeller {
  id = "figure_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "figure"
  template = FigureTemplate
}

instance NoteLabeller < Labeller {
  id = "note_labeller"
  sequence = DecimalNumericSequence
  context = ClauseContext
  type = "note"
  template = [NoteSingleTemplate, NoteMultipleTemplate]
}
`

export const DEMO_TREE = `{
  "type": "document",
  "id": "doc",
  "context": "DocumentContext",
  "children": [
    {
      "type": "clause", "id": "c1", "context": "ClauseContext",
      "children": [
        { "type": "subclause", "id": "c1s1" },
        {
          "type": "subclause", "id": "c1s2",
          "children": [
            { "type": "note", "id": "c1s2n1" },
            { "type": "note", "id": "c1s2n2" }
          ]
        },
        { "type": "figure", "id": "c1f1" }
      ]
    },
    { "type": "clause", "id": "c2", "context": "ClauseContext" },
    {
      "type": "annex", "id": "ax1", "context": "AnnexContext",
      "children": [
        { "type": "clause", "id": "ax1c1" }
      ]
    }
  ]
}
`

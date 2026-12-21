/**
 * Complete LML examples for the LML quick reference. Each carries a
 * profile, a document tree and the labels the engine computes — the
 * page turns each into a playground share link with encodeShareToken.
 */

export interface LmlExample {
  id: string
  title: string
  description: string
  figure: string
  profile: string
  tree: string
  vocabulary: string
  expected: Record<string, { value: string; reference: string }>
}

const TREE_HEADERS = JSON.stringify(
  {
    type: 'document',
    id: 'doc',
    context: 'DocumentContext',
    children: [
      { type: 'clause', id: 'c1' },
      { type: 'clause', id: 'c2' },
    ],
  },
  null,
  2,
)

const TREE_VALUES = JSON.stringify(
  {
    type: 'document',
    id: 'doc',
    context: 'DocumentContext',
    children: [
      { type: 'clause', id: 'c1' },
      { type: 'clause', id: 'c2' },
      { type: 'note', id: 'n1' },
      { type: 'note', id: 'n2' },
    ],
  },
  null,
  2,
)

export const LML_EXAMPLES: LmlExample[] = [
  {
    id: 'headers',
    title: 'The instance Name < Type header',
    description:
      'The MN 112 worked-profile header: keyword, instance name, a < and the base class, then the { … } body.',
    figure: 'One LabelStyle, one context, one template and one labeller — two clauses label Clause 1 and Clause 2.',
    profile: `// The smallest complete LML profile: one clause labeller.
instance DemoStyle < LabelStyle {
  name = "Demo Style"
  labellers = [ "id:clause_labeller" ]
  sequences = [ DecimalNumericSequence ]
  templates = [ ClauseTemplate ]
  contexts = [ DocumentContext ]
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
}`,
    tree: TREE_HEADERS,
    vocabulary: '{}',
    expected: {
      c1: { value: 'Clause 1', reference: 'Clause 1' },
      c2: { value: 'Clause 2', reference: 'Clause 2' },
    },
  },
  {
    id: 'quoted-isa',
    title: 'The Type "Name" header and the isa body statement',
    description:
      'Both other header spellings: Type "Name" { … } (the spec-annex style) and instance "Name" { isa Type; … } (the lutaml-lml body form). A header < Type takes precedence; the last isa wins.',
    figure: 'The same profile and tree as the first example, in the other two header spellings — the same labels come out.',
    profile: `// The quoted-name header form and the isa body statement.
LabelStyle "DemoStyle" {
  name = "Demo Style"
  labellers = [ "id:clause_labeller" ]
  sequences = [ DecimalNumericSequence ]
  templates = [ ClauseTemplate ]
  contexts = [ DocumentContext ]
}

LabelContext "DocumentContext" {
  name = "document"
}

LabelTemplate "ClauseTemplate" {
  pattern = "{clause} %n"
}

instance "ClauseLabeller" { isa Labeller;
  id = "clause_labeller"
  sequence = DecimalNumericSequence
  context = DocumentContext
  type = "clause"
  template = ClauseTemplate
}`,
    tree: TREE_HEADERS,
    vocabulary: '{}',
    expected: {
      c1: { value: 'Clause 1', reference: 'Clause 1' },
      c2: { value: 'Clause 2', reference: 'Clause 2' },
    },
  },
  {
    id: 'values',
    title: 'Every value shape',
    description:
      'Strings, integers, bare symbols, explicit ref:(Name) references, arrays, inline blocks, and both definition shorthands — with // line comments.',
    figure: 'A sequence counting 3, 6, …; a conditional note template (one note prints NOTE, two print NOTE 1 and NOTE 2). Four labels.',
    profile: `// Attributes take five value shapes and two definition shorthands.
instance DemoStyle < LabelStyle {
  name = "Value Shapes"
  definition {
    A profile that exercises every LML value shape.
    * integers on a sequence
    * an inline block as a template condition
  }
  labellers = [ "id:clause_labeller", "id:note_labeller" ]
  sequences = [ ref:(CustomSequence), ref:(DecimalNumericSequence) ]
  templates = [ ClauseTemplate, NoteSingleTemplate, NoteMultipleTemplate ]
  contexts = [ DocumentContext ]
}

instance CustomSequence < NumericSequence {
  initial_value = 3
  increment = 3
  format = "decimal"
  definition "Counts by three from three."
}

instance DocumentContext < LabelContext {
  name = "document"
}

instance ClauseTemplate < LabelTemplate {
  pattern = "{clause} %n"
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
  sequence = CustomSequence
  context = ref:(DocumentContext)
  type = "clause"
  template = ClauseTemplate
}

instance NoteLabeller < Labeller {
  id = "note_labeller"
  sequence = DecimalNumericSequence
  context = ref:(DocumentContext)
  type = "note"
  template = [ NoteSingleTemplate, NoteMultipleTemplate ]
}`,
    tree: TREE_VALUES,
    vocabulary: '{}',
    expected: {
      c1: { value: 'Clause 3', reference: 'Clause 3' },
      c2: { value: 'Clause 6', reference: 'Clause 6' },
      n1: { value: 'NOTE 1', reference: 'NOTE 1' },
      n2: { value: 'NOTE 2', reference: 'NOTE 2' },
    },
  },
]

export interface LmlConstruct {
  construct: string
  snippet: string
  exampleId: string
  note?: string
}

export const LML_CONSTRUCTS: LmlConstruct[] = [
  {
    construct: 'instance Name < Type',
    snippet: 'instance ClauseLabeller < Labeller { … }',
    exampleId: 'headers',
    note: 'The MN 112 worked-profile header.',
  },
  {
    construct: 'Type "Name"',
    snippet: 'LabelTemplate "ClauseTemplate" { … }',
    exampleId: 'quoted-isa',
    note: 'The spec-annex style quoted-name header.',
  },
  {
    construct: 'isa Type;',
    snippet: 'instance "ClauseLabeller" { isa Labeller; … }',
    exampleId: 'quoted-isa',
    note: 'The lutaml-lml body statement; the last isa wins.',
  },
  {
    construct: 'string',
    snippet: 'pattern = "{clause} %n"',
    exampleId: 'headers',
    note: 'Double-quoted, single-line, with backslash escapes.',
  },
  {
    construct: 'integer',
    snippet: 'initial_value = 3\nincrement = 3',
    exampleId: 'values',
    note: 'Negative integers are allowed (descending increments, thresholds).',
  },
  {
    construct: 'symbol',
    snippet: 'sequence = DecimalNumericSequence\ncontext = DocumentContext',
    exampleId: 'values',
    note: 'A bare identifier is a reference to a sibling instance or a built-in sequence.',
  },
  {
    construct: 'reference',
    snippet: 'context = ref:(DocumentContext)',
    exampleId: 'values',
    note: 'The explicit spec-annex reference form; whitespace and comments may separate the tokens.',
  },
  {
    construct: 'array',
    snippet: 'template = [ NoteSingleTemplate, NoteMultipleTemplate ]',
    exampleId: 'values',
    note: 'Comma-separated strings, symbols, references and integers; a trailing comma is legal.',
  },
  {
    construct: 'inline block',
    snippet: 'condition = { type = "element_count_gt" threshold = 1 }',
    exampleId: 'values',
    note: 'A nested attribute block as a value — conditional templates.',
  },
  {
    construct: 'definition prose block',
    snippet: 'definition {\n  A profile that exercises every LML value shape.\n  * integers on a sequence\n}',
    exampleId: 'values',
    note: 'Free text with balanced braces and bullet lists.',
  },
  {
    construct: 'definition string',
    snippet: 'definition "Counts by three from three."',
    exampleId: 'values',
    note: 'The one-line shorthand (or definition = "…" as an ordinary assignment).',
  },
  {
    construct: 'comment',
    snippet: '// Attributes take five value shapes and two definition shorthands.',
    exampleId: 'values',
    note: '// to end of line, legal wherever whitespace is.',
  },
]

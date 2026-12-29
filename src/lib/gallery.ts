/**
 * The examples gallery: the three national/international standard
 * styles the playground's presets encode, with their label tables
 * computed by the vendored engine at build time.
 */
import {
  Engine,
  loadProfile,
  type Element,
  type Label,
  type ManifestEntry,
} from './kaleidl-engine'
import { PRESETS, type Preset } from './presets'

export interface GalleryStandard {
  slug: string
  presetId: string
  title: string
  standard: string
  intro: string
  highlights: string[]
}

export interface GalleryLabelRow {
  id: string
  type: string
  depth: number
  value: string
  reference: string
}

export const GALLERY: GalleryStandard[] = [
  {
    slug: 'iso',
    presetId: 'iso',
    title: 'ISO/IEC Directives, Part 2',
    standard: 'ISO/IEC Directives, Part 2 — style definition',
    intro:
      'The MN 112-A worked profile realizes the labeling scheme of the ISO/IEC Directives, Part 2: clauses, subclauses, annexes with their own clause hierarchies, figures and tables with subfigures, formulas, footnotes, a numbered bibliography, Introduction subclauses numbered 0.1, 0.2, ordered-list ladders and notes to terminological entries. The reference form follows the ISO rule: the term word appears on first-level references only — Clause 1 but bare 1.1.',
    highlights: [
      'Clause 1 … Clause n, subclauses 1.1, 1.2 …',
      'Annex A with clauses A.1, subclauses A.1.1',
      'Figure 1, Table 1, Formula (1), subfigures 1-1',
      'A lone note prints NOTE; two print NOTE 1 and NOTE 2',
      'Notes to entry always numbered: Note 1 to entry',
      'Bibliography entries numbered [1], [2]',
      'Introduction subclauses 0.1, 0.2',
    ],
  },
  {
    slug: 'gb',
    presetId: 'gb',
    title: 'GB/T 1.1—2020',
    standard: 'GB/T 1.1—2020 (China) — 附录 annexes, 图 figures, 表 tables',
    intro:
      'The GB/T 1.1—2020 profile labels the Chinese standard style: 附录 annex hierarchies with their clauses, notes and examples that continue across subclauses within one clause and restart in the next, figures and tables numbered continuously through the body and re-prefixed in annexes (图A.1, 表A.1), formulas, subfigures, footnotes and terminological entries numbered along the clause hierarchy.',
    highlights: [
      '附录A, 附录B annexes with clauses A.1, A.1.1',
      '图1, 图2 continuous through the body; 图A.1 in annexes',
      '表1, 表2 and 表A.1 in annexes',
      'Notes and examples continue across subclauses, restart per clause',
      'Formula numbering (1), (2), (A.1)',
      'Terminological entries 3.1.1, 3.1.2 along the clause hierarchy',
    ],
  },
  {
    slug: 'jis',
    presetId: 'jis',
    title: 'JIS Z 8301:2019',
    standard: 'JIS Z 8301:2019 (Japan) — 附属書 annexes, 図 figures, 表 tables',
    intro:
      'The JIS Z 8301:2019 profile labels the Japanese standard style: 附属書 annexes with their clauses, 図 and 表 numbered continuously across the body and re-prefixed in the annex (図A.1, 表A.1), 注記 notes and 例 examples restarting per clause, formulas and document-wide footnotes.',
    highlights: [
      '節 clauses with 附属書A and its clause A.1',
      '図1, 図2 continuous through the body; 図A.1 in the annex',
      '表1, 表2 and 表A.1 in the annex',
      '注記 notes and 例 examples restart per clause',
      'Formulas (1), (2), (A.1); footnotes continuous from the first clause',
    ],
  },
]

function toElement(node: any): Element {
  if (node == null || typeof node !== 'object' || Array.isArray(node)) {
    throw new Error('every document tree node must be an object carrying string "type" and "id" fields')
  }
  const element: Element = {
    type: node.type,
    id: node.id,
    context: node.context,
    children: (node.children ?? []).map(toElement),
  } as Element
  if (node.number != null) element.number = node.number
  if (node.target != null) element.target = node.target
  return element
}

/** A preset labeled by the vendored engine: the tree and the finished engine. */
function labeledPreset(preset: Preset): { tree: Element; engine: Engine } {
  const vocabulary = JSON.parse(preset.vocabulary || '{}')
  const engine = new Engine(
    loadProfile(preset.profile),
    Object.keys(vocabulary).length ? vocabulary : undefined,
  )
  const tree = toElement(JSON.parse(preset.tree))
  engine.label(tree)
  return { tree, engine }
}

/** Engine-computed labels for a preset, in depth-first tree order. */
export function labelsForPreset(preset: Preset): GalleryLabelRow[] {
  const { tree, engine } = labeledPreset(preset)
  const labels: Map<string, Label> = engine.labels as Map<string, Label>
  const rows: GalleryLabelRow[] = []
  const walk = (el: Element, depth: number) => {
    const label = labels.get(el.id)
    if (label) {
      rows.push({
        id: el.id,
        type: el.type,
        depth,
        value: label.value,
        reference: label.reference,
      })
    }
    for (const child of el.children ?? []) walk(child, depth + 1)
  }
  walk(tree, 0)
  return rows
}

export interface ManifestRow {
  id: string
  type: string
  depth: number
  entry: ManifestEntry
}

/**
 * The label manifest of a preset (kaleidl/kaleidl-rs#85): every labeled
 * element's full record — the two forms plus the provenance — in
 * document order. The same entries, in the same order, as the Rust
 * `manifest` bin, the Ruby CLI's `--format manifest`, the Python port's
 * `Result.manifest()` and the testsuite's `golden-tree-manifest.json`.
 */
export function manifestForPreset(preset: Preset): ManifestRow[] {
  const { tree, engine } = labeledPreset(preset)
  const manifest = engine.result.manifest()
  const rows: ManifestRow[] = []
  const walk = (el: Element, depth: number) => {
    if (el.id && manifest[el.id]) {
      rows.push({ id: el.id, type: el.type, depth, entry: manifest[el.id] })
    }
    for (const child of el.children ?? []) walk(child, depth + 1)
  }
  walk(tree, 0)
  return rows
}

export function galleryPreset(standard: GalleryStandard): Preset {
  const preset = PRESETS.find((p) => p.id === standard.presetId)
  if (!preset) throw new Error(`missing preset ${standard.presetId}`)
  return preset
}

/** The first `n` lines of a text, with an elision marker appended. */
export function excerpt(text: string, n: number, marker: string): string {
  const lines = text.split('\n')
  return lines.length <= n
    ? text
    : `${lines.slice(0, n).join('\n')}\n${marker}`
}

export function prettyJson(text: string, n?: number): string {
  const pretty = JSON.stringify(JSON.parse(text), null, 2)
  return n === undefined ? pretty : excerpt(pretty, n, '// …')
}

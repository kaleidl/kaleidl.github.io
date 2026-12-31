/**
 * The Metanorma flavor profile library (kaleidl/kaleidl.github.io#167):
 * the 36 real label-style profiles the Metanorma flavors ship, published
 * in the conformance suite's data/flavors.json (schema kaleidl-flavors/1),
 * copied verbatim into src/lib/flavors.json and pinned in VENDORED.json.
 * Each flavor's probe tree is vendored from the testsuite's
 * vectors/documents/flavors/ into src/lib/flavor-trees.json; the /flavors
 * showcase computes a live-labeled sample of it at build time and the
 * playground loads the flavors as a lazy preset group
 * (src/lib/flavor-presets.ts).
 */
import catalogue from './flavors.json'
import trees from './flavor-trees.json'
import { labelsForPreset, type GalleryLabelRow } from './gallery'
import { FLAVOR_PRESET_PREFIX, type Preset } from './presets'

export interface FlavorUpstream {
  repo: string
  path: string
  commit: string
  date: string
}

export interface Flavor {
  id: string
  title: string
  description: string
  upstream: FlavorUpstream
  /** The canonical home of the profile: `flavor gem`, `flavor gem data`,
   * `taste data` or `staging repo`. */
  home: string
  /** The LML realization — the single source of truth. */
  lml: string
  /** The equivalent YAML realization. */
  yaml: string
}

const CATALOGUE = catalogue as unknown as { schema: string; flavors: Flavor[] }
const PROBE_TREES = trees as unknown as Record<
  string,
  { name: string; description: string; root: unknown }
>

export const FLAVORS_SCHEMA = CATALOGUE.schema

export const FLAVORS: Flavor[] = CATALOGUE.flavors

export function flavorPresetId(flavor: Flavor): string {
  return `${FLAVOR_PRESET_PREFIX}${flavor.id}`
}

/** The flavor's probe tree (the element root the testsuite vector uses). */
export function flavorProbeTree(flavor: Flavor): string {
  const probe = PROBE_TREES[flavor.id]
  if (!probe) throw new Error(`missing probe tree for flavor ${flavor.id}`)
  return JSON.stringify(probe.root)
}

/** The preset shape before the engine-computed label count. */
function flavorBasePreset(flavor: Flavor): Preset {
  return {
    id: flavorPresetId(flavor),
    name: flavor.title,
    description: flavor.description,
    profile: flavor.yaml,
    profileLml: flavor.lml,
    tree: flavorProbeTree(flavor),
    vocabulary: '{}',
  }
}

function flavorPresetDescription(flavor: Flavor, total: number): string {
  const { repo, commit, path } = flavor.upstream
  return (
    `${flavor.title} — the Metanorma ${flavor.id} flavor profile ` +
    `(${repo}@${commit}, ${path}); the walk resolves ${total} labels.`
  )
}

/** The flavor's playground preset: both realizations and its probe tree. */
export function flavorPreset(flavor: Flavor): Preset {
  const preset = flavorBasePreset(flavor)
  const total = labelsForPreset(preset).length
  return { ...preset, description: flavorPresetDescription(flavor, total) }
}

/** The flavor's engine-computed labels, in depth-first tree order. */
export function flavorRows(flavor: Flavor): GalleryLabelRow[] {
  return labelsForPreset(flavorBasePreset(flavor))
}

/** A small live-labeled sample: the first `limit` labels of the probe
 * walk, with the total the engine computed for the whole tree. */
export function flavorSample(
  flavor: Flavor,
  limit = 8,
): { rows: GalleryLabelRow[]; total: number } {
  const rows = flavorRows(flavor)
  return { rows: rows.slice(0, limit), total: rows.length }
}

/** The upstream profile source on GitHub at the vendored commit. */
export function flavorUpstreamUrl(flavor: Flavor): string {
  const { repo, commit, path } = flavor.upstream
  return `https://github.com/${repo}/blob/${commit}/${path}`
}

/** `repo@commit` — the upstream source the profile was vendored from. */
export function flavorUpstreamLabel(flavor: Flavor): string {
  const { repo, commit } = flavor.upstream
  return `${repo}@${commit}`
}

export interface FlavorDescriptionBlock {
  kind: 'paragraph' | 'list'
  text?: string
  items?: string[]
}

/** A flavor's catalogue description is the profile's definition prose:
 * wrapped paragraphs and `* ` bullet lines. Split it into blocks so the
 * page renders paragraphs and lists rather than a run of asterisks. */
export function flavorDescriptionBlocks(description: string): FlavorDescriptionBlock[] {
  const blocks: FlavorDescriptionBlock[] = []
  let paragraph: string[] = []
  let items: string[] = []
  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ kind: 'paragraph', text: paragraph.join(' ') })
      paragraph = []
    }
  }
  const flushItems = () => {
    if (items.length) {
      blocks.push({ kind: 'list', items })
      items = []
    }
  }
  for (const raw of description.split('\n')) {
    const line = raw.trim()
    if (!line) {
      flushParagraph()
      flushItems()
      continue
    }
    if (line.startsWith('* ')) {
      flushParagraph()
      items.push(line.slice(2))
    } else {
      flushItems()
      paragraph.push(line)
    }
  }
  flushParagraph()
  flushItems()
  return blocks
}

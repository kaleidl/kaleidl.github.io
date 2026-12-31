/**
 * The convention profile library (kaleidl/kaleidl-testsuite#121): the
 * seven representative labeling conventions published in the testsuite's
 * data/conventions.json (schema kaleidl-conventions/1), copied verbatim
 * into src/lib/conventions.json and pinned in VENDORED.json. Each
 * convention is also a playground preset (src/lib/presets.ts), so its
 * labels are computed at build time by the vendored engine.
 */
import catalogue from './conventions.json'
import { labelsForPreset, type GalleryLabelRow } from './gallery'
import { PRESETS, type Preset } from './presets'

export interface Convention {
  id: string
  title: string
  description: string
  /** The LML realization — the single source of truth. */
  lml: string
  /** The equivalent YAML realization. */
  yaml: string
}

export const CONVENTIONS_SCHEMA = (catalogue as { schema: string }).schema

export const CONVENTIONS: Convention[] = (catalogue as { conventions: Convention[] }).conventions

export function conventionPreset(convention: Convention): Preset {
  const preset = PRESETS.find((candidate) => candidate.id === convention.id)
  if (!preset) throw new Error(`missing convention preset ${convention.id}`)
  return preset
}

/** The convention's engine-computed labels, in depth-first tree order. */
export function conventionRows(convention: Convention): GalleryLabelRow[] {
  return labelsForPreset(conventionPreset(convention))
}

/** A small live-labeled sample: the first `limit` labels of the convention
 * walk, with the total the engine computed for the whole tree. */
export function conventionSample(
  convention: Convention,
  limit = 8,
): { rows: GalleryLabelRow[]; total: number } {
  const rows = conventionRows(convention)
  return { rows: rows.slice(0, limit), total: rows.length }
}

/** The "start from this" commands that write the convention's profile
 * source in each runtime's CLI (LML to stdout; `--format yaml` writes the
 * YAML realization, `--out FILE` writes a file). */
export function conventionInitCommands(convention: Convention): { runtime: string; command: string }[] {
  const id = convention.id
  return [
    { runtime: 'Node', command: `npx kaleidl init ${id}` },
    { runtime: 'Ruby', command: `gem install kaleidl && kaleidl init ${id}` },
    { runtime: 'Python', command: `pip install kaleidl && kaleidl init ${id}` },
    { runtime: 'Rust', command: `cargo install kaleidl --bin kaleidl && kaleidl init ${id}` },
  ]
}

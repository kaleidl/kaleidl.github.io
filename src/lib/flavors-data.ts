/**
 * Site binding for the vendored engine's catalogue import
 * (kaleidl-ts src/flavors-data.ts): exposes the vendored
 * src/lib/flavors.json — the kaleidl-flavors/1 Metanorma flavor
 * profile catalogue, byte-identical to kaleidl-testsuite v0.1.18
 * data/flavors.json (pinned in VENDORED.json) — as the
 * FLAVORS_DATA module the engine reads.
 */
import catalogue from './flavors.json'

export interface FlavorRecord {
  id: string
  title: string
  description: string
  lml: string
  yaml: string
}

export const FLAVORS_DATA = catalogue as {
  schema: string
  flavors: FlavorRecord[]
}

/**
 * Site binding for the vendored engine's catalogue import
 * (kaleidl-ts src/conventions-data.ts): exposes the vendored
 * src/lib/conventions.json — the kaleidl-conventions/1 convention
 * profile catalogue, byte-identical to kaleidl-testsuite v0.1.13
 * data/conventions.json (pinned in VENDORED.json) — as the
 * CONVENTIONS_DATA module the engine reads.
 */
import catalogue from './conventions.json'

export interface ConventionRecord {
  id: string
  title: string
  description: string
  lml: string
  yaml: string
}

export const CONVENTIONS_DATA = catalogue as {
  schema: string
  conventions: ConventionRecord[]
}

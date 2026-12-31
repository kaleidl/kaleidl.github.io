/**
 * /ns/label-manifest.context.jsonld — the JSON-LD context document for
 * the kaleidl vocabulary namespace https://www.kaleidl.org/ns#
 * (kaleidl/kaleidl.github.io#178).
 *
 * The JSON-LD label manifest (`kaleidl-label-manifest-jsonld/1`) keeps
 * its inline `@context` (`@vocab` https://www.kaleidl.org/ns# and
 * `labels` with `@container: "@list"`); this document is what that
 * `@vocab` resolves to — the term definitions for the members and types
 * of kaleidl-testsuite schemas/label-manifest-jsonld.schema.json and
 * docs/jsonld.md (LabelManifest, ElementLabel, schema, labels, element,
 * assignment, reference, hierarchical, sequence_value, position,
 * labeller_id, anchor, with `sequence` and `labeller` as aliases of the
 * manifest's member names). Served byte-for-byte from
 * src/lib/label-manifest-context.json with the JSON-LD media type.
 */
import type { APIRoute } from 'astro'
import contextSource from '../../lib/label-manifest-context.json?raw'

export const GET: APIRoute = () =>
  new Response(contextSource, {
    headers: { 'content-type': 'application/ld+json; charset=utf-8' },
  })

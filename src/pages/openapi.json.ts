/**
 * /openapi.json — the OpenAPI 3.1 description of the kaleidl hosted API
 * Worker (kaleidl/kaleidl.github.io#173), served byte-for-byte from the
 * vendored copy at src/lib/openapi.json.
 *
 * Provenance: vendored from kaleidl/kaleidl-ts worker/openapi.json at
 * commit 98d61fba12ece9ecbaae05635f53b32f46f633fd (2027-01-01), the
 * merge of kaleidl/kaleidl-ts#176 (release 0.1.33) — the file is
 * byte-identical to the 0.1.32 snapshot (same sha256) and carries the
 * dual-era MCP endpoint: the modern 2026-07-28 revision alongside the
 * legacy initialize-based revisions, structured tool output, resources
 * and prompts (#161, #162). sha256
 * 87bbdf6278bc1b17c66effc9def1fecc304f75dfb3208444e8c22a72f8edbfad.
 * The Worker is self-hostable, or deployable to api.kaleidl.org with the
 * owner-gated deploy-worker.yml workflow — the api.kaleidl.org hostname
 * is not deployed yet. See docs/agent-surfaces.md for the refresh
 * procedure.
 */
import type { APIRoute } from 'astro'
import openapiSource from '../lib/openapi.json?raw'

export const GET: APIRoute = () =>
  new Response(openapiSource, {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })

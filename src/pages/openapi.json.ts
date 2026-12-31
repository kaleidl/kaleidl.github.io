/**
 * /openapi.json — the OpenAPI 3.1 description of the kaleidl hosted API
 * Worker (kaleidl/kaleidl.github.io#173), served byte-for-byte from the
 * vendored copy at src/lib/openapi.json.
 *
 * Provenance: vendored from kaleidl/kaleidl-ts worker/openapi.json at
 * commit 721f9d7bee4f3c2bc2721beb2d93e89341702b56 (2026-12-31), the
 * merge of kaleidl/kaleidl-ts#158 (JSON-LD manifest export) after
 * #157 (the POST /mcp Streamable HTTP endpoint). sha256
 * 31f66f21fb263383f689c8c21b54fe1d767dd5a2caa187f8a2e0c9f350d35283.
 * The Worker is self-hostable — the api.kaleidl.org hostname is not
 * deployed yet. See docs/agent-surfaces.md for the refresh procedure.
 */
import type { APIRoute } from 'astro'
import openapiSource from '../lib/openapi.json?raw'

export const GET: APIRoute = () =>
  new Response(openapiSource, {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })

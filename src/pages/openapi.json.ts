/**
 * /openapi.json — the OpenAPI 3.1 description of the kaleidl hosted API
 * Worker (kaleidl/kaleidl.github.io#173), served byte-for-byte from the
 * vendored copy at src/lib/openapi.json.
 *
 * Provenance: vendored from kaleidl/kaleidl-ts worker/openapi.json at
 * commit a056b62ceffd5f472c4205fa7238414ed66738e6 (2026-12-31), the
 * merge of kaleidl/kaleidl-ts#160 (release 0.1.31), which carries the
 * POST /mcp Streamable HTTP endpoint (#157) and the JSON-LD manifest
 * export (#158) at the same bytes as 721f9d7. sha256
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

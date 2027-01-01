/**
 * /openapi.json — the OpenAPI 3.2 description of the kaleidl hosted API
 * Worker (kaleidl/kaleidl.github.io#173), served byte-for-byte from the
 * vendored copy at src/lib/openapi.json.
 *
 * Provenance: vendored from kaleidl/kaleidl-ts worker/openapi.json at
 * commit 94aa49123a3dd6decc59ad6f873bc05bc12a6429 (2027-01-01), the
 * merge of kaleidl/kaleidl-ts#181 (release 0.1.34) — OpenAPI 3.2.1,
 * 55,814 bytes, 15 paths: the dual-era MCP endpoint (the modern
 * 2026-07-28 revision alongside the legacy initialize-based revisions,
 * structured tool output, resources and prompts, and the MCP Apps
 * extension capability capabilities.extensions["io.modelcontextprotocol/ui"];
 * #161, #162, #177), the SEP-2127 Server Card route GET /mcp/server-card
 * (#177) and the REST routes. sha256
 * 2737c48f426a543ed805f5eac0be0edabdb9268bab256dae917f72c10d2984f9.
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

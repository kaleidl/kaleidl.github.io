/**
 * /catalog/conventions.json — the kaleidl-conventions/1 convention
 * profile catalogue (kaleidl/kaleidl.github.io#173), served byte-for-byte
 * from the site's vendored src/lib/conventions.json. That file is
 * byte-identical to kaleidl/kaleidl-testsuite data/conventions.json at
 * v0.1.14 (pinned in src/lib/VENDORED.json) and carries all seven
 * convention profiles with their LML and YAML realizations.
 */
import type { APIRoute } from 'astro'
import conventionsSource from '../../lib/conventions.json?raw'

export const GET: APIRoute = () =>
  new Response(conventionsSource, {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })

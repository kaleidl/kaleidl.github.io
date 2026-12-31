/**
 * /catalog/flavors.json — the kaleidl-flavors/1 Metanorma flavor profile
 * catalogue (kaleidl/kaleidl.github.io#173), served byte-for-byte from
 * the site's vendored src/lib/flavors.json. That file is byte-identical
 * to kaleidl/kaleidl-testsuite data/flavors.json at v0.1.13 (pinned in
 * src/lib/VENDORED.json) and carries all 36 flavor profiles with their
 * LML and YAML realizations.
 */
import type { APIRoute } from 'astro'
import flavorsSource from '../../lib/flavors.json?raw'

export const GET: APIRoute = () =>
  new Response(flavorsSource, {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })

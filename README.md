# kaleidl.github.io

The site at **www.kaleidl.org** — the home of Kaleidl, the LADL (MN 112)
labeling engine.

Astro 7 + Vue 3 + Tailwind 4, deployed to GitHub Pages by
`.github/workflows/deploy.yml`. The `src/lib/kaleidl-engine.ts` file is
**vendored** from `kaleidl/kaleidl-ts@main` (`src/index.ts`, the
browser-pure core) and carries a provenance header — re-vendor from the
runtime repo, never edit it here. The playground's default profile and
tree are engine-verified output, not prose.

The `/flavors` showcase and the playground's lazy Metanorma flavor
presets read the conformance suite's Metanorma flavor catalogue —
`src/lib/flavors.json` (copied verbatim from
`kaleidl-testsuite` `data/flavors.json`, schema `kaleidl-flavors/1`)
and the probe trees in `src/lib/flavor-trees.json` (from the testsuite
`vectors/documents/flavors/`) — both pinned by sha256 in
`src/lib/VENDORED.json` and checked by `npm run check:vendored`; the
expected label maps live in
`tests/fixtures/testsuite-expected/flavors/`.

## Develop

```sh
npm install
npm run dev
```

## Deploy

Push to `main` (or dispatch the workflow). Pages serves via the
`kaleidl.github.io` → `www.kaleidl.org` CNAME; the apex and `www` DNS
records live at the domain registrar.

## Optional analytics

`/guide` and `/playground` can carry a cookie-less visit counter, off by
default. Build with `PUBLIC_CF_BEACON_TOKEN=<Cloudflare Web Analytics site
token>` to load the Cloudflare beacon on those two pages only; the footer
states that counting is on, and `src/pages/privacy.astro` describes it. No
other page loads analytics, and no build sets cookies.

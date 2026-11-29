# kaleidl.github.io

The site at **www.kaleidl.org** — the home of Kaleidl, the LADL (MN 112)
labeling engine.

Astro 7 + Vue 3 + Tailwind 4, deployed to GitHub Pages by
`.github/workflows/deploy.yml`. The `src/lib/kaleidl-engine.ts` file is
**vendored** from `kaleidl/kaleidl-ts@main` (`src/index.ts`, the
browser-pure core) and carries a provenance header — re-vendor from the
runtime repo, never edit it here. The playground's default profile and
tree are engine-verified output, not prose.

## Develop

```sh
npm install
npm run dev
```

## Deploy

Push to `main` (or dispatch the workflow). Pages serves via the
`kaleidl.github.io` → `www.kaleidl.org` CNAME; the apex and `www` DNS
records live at the domain registrar.

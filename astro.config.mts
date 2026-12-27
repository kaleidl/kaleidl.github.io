import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'

const DIGEST = '/blog/2026-12-28-kaleidl-0-1-11-to-0-1-27-digest'

/* The per-version 0.1 release notes were folded into the digest post
 * (news editorial policy: one digest per release train). Each folded URL
 * points at the digest's per-version anchor so no published URL 404s. */
const foldedReleases: Record<string, string> = {
  '/blog/2026-12-10-kaleidl-0-1-11-every-platform': `${DIGEST}/#v0-1-11`,
  '/blog/2026-12-15-kaleidl-0-1-18-every-languages-labels': `${DIGEST}/#v0-1-18`,
  '/blog/2026-12-19-kaleidl-0-1-20-hyphenated-asset-numbers': `${DIGEST}/#v0-1-20`,
  '/blog/2026-12-19-kaleidl-0-1-21-fleet-release': `${DIGEST}/#v0-1-21`,
  '/blog/2026-12-20-kaleidl-0-1-22-ladl-grammar-typed-ruby-api': `${DIGEST}/#v0-1-22`,
  '/blog/2026-12-22-kaleidl-0-1-23-lml-serializer': `${DIGEST}/#v0-1-23`,
  '/blog/2026-12-22-kaleidl-0-1-24-full-wheel-matrix': `${DIGEST}/#v0-1-24`,
  '/blog/2026-12-22-kaleidl-0-1-25-ractor-support': `${DIGEST}/#v0-1-25`,
}

export default defineConfig({
  site: 'https://www.kaleidl.org',
  integrations: [vue(), sitemap()],
  redirects: foldedReleases,
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: { plugins: [tailwindcss()] },
})

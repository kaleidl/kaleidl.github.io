/**
 * Agent-readable site surfaces (kaleidl/kaleidl.github.io#173).
 *
 * Single source of truth for the machine-readable files the site serves:
 * /llms.txt, /llms-full.txt and the Markdown twins (/<route>.md).
 *
 *  - scripts/emit-agent-surfaces.mjs renders dist/llms.txt and
 *    dist/llms-full.txt from DOC_PAGES and SITE_FACTS, and writes the
 *    twins from the built HTML;
 *  - src/layouts/Layout.astro reads markdownTwinFor() for the
 *    <link rel="alternate" type="text/markdown"> head link;
 *  - src/pages/agents.astro renders MACHINE_SURFACES;
 *  - tests/agent-surfaces.test.mjs asserts the built output against this
 *    module and the source pages for the version and count facts.
 *
 * Descriptions come from SEARCH_PAGES so llms.txt and the search index
 * share one wording per page; catalogue names and counts come from the
 * vendored JSON catalogues and builtins data themselves.
 */
import conventionsCatalogue from './conventions.json'
import flavorsCatalogue from './flavors.json'
import { BUILTINS_DATA } from './builtins-data'
import { SEARCH_PAGES } from './search-index'

export const SITE_ORIGIN = 'https://www.kaleidl.org'

export const CONVENTIONS_SCHEMA = (conventionsCatalogue as { schema: string }).schema
export const CONVENTION_COUNT = (conventionsCatalogue as { conventions: unknown[] }).conventions.length
export const FLAVORS_SCHEMA = (flavorsCatalogue as { schema: string }).schema
export const FLAVOR_COUNT = (flavorsCatalogue as { flavors: unknown[] }).flavors.length
export const BUILTIN_SEQUENCE_COUNT = Object.keys(
  (BUILTINS_DATA as { sequences: Record<string, unknown> }).sequences,
).length

/* The versions and conformance counts the site prints on /releases,
 * /conformance, /why and /reference. tests/agent-surfaces.test.mjs holds
 * these values to those page sources so llms.txt cannot drift. */
export const SITE_FACTS = {
  summary:
    'Kaleidl is the LADL (MN 112) labeling engine: one declarative profile computes every clause, annex, figure, table, note, list and equation label — assignment and reference strings, anchors and explainable manifests — identically in Ruby, Python, Rust and TypeScript.',
  versions: [
    { runtime: 'Rust core', package: 'kaleidl-rs', version: '0.1.34' },
    { runtime: 'TypeScript', package: 'kaleidl-ts', version: '0.1.35' },
    { runtime: 'Python', package: 'kaleidl-py', version: '0.1.34' },
    { runtime: 'Ruby (native runtime)', package: 'kaleidl-ruby', version: '0.1.45' },
    { runtime: 'Ruby (pure-Ruby reference)', package: 'kaleidl', version: '0.1.36' },
  ],
  testsuite: {
    tag: 'v0.1.16',
    vectorTreeSets: 68,
    expectedArtifacts: 75,
  },
  releaseVerification:
    'Every release carries signed GitHub artifact attestations — SLSA build provenance and a CycloneDX SBOM predicate (https://cyclonedx.org/bom) — for the crate, npm tarball, Python distributions and gems, alongside RubyGems Sigstore attestations, npm provenance and PyPI PEP 740 attestations; verify with gh attestation verify <artifact> --repo kaleidl/kaleidl-rs|ts|py|ruby (add --predicate-type https://cyclonedx.org/bom for the SBOM); see https://www.kaleidl.org/integrations#verify',
  license: 'MIT for the code; CC BY 4.0 for the site text',
  packages: [
    { registry: 'npm', url: 'https://www.npmjs.com/package/kaleidl' },
    { registry: 'PyPI', url: 'https://pypi.org/project/kaleidl/' },
    { registry: 'crates.io', url: 'https://crates.io/crates/kaleidl' },
    { registry: 'RubyGems', url: 'https://rubygems.org/gems/kaleidl' },
  ],
  repositories: [
    { name: 'kaleidl-rs', url: 'https://github.com/kaleidl/kaleidl-rs' },
    { name: 'kaleidl-ts', url: 'https://github.com/kaleidl/kaleidl-ts' },
    { name: 'kaleidl-py', url: 'https://github.com/kaleidl/kaleidl-py' },
    { name: 'kaleidl-ruby', url: 'https://github.com/kaleidl/kaleidl-ruby' },
    { name: 'kaleidl-testsuite', url: 'https://github.com/kaleidl/kaleidl-testsuite' },
  ],
}

export type AgentSection = 'why' | 'solutions' | 'docs' | 'agents' | 'verify' | 'reference'

export const AGENT_SECTIONS: { id: AgentSection; title: string }[] = [
  { id: 'why', title: 'Why' },
  { id: 'solutions', title: 'Solutions' },
  { id: 'docs', title: 'Docs' },
  { id: 'agents', title: 'Integrations & agents' },
  { id: 'verify', title: 'Verify' },
  { id: 'reference', title: 'Reference' },
]

export interface DocPage {
  /** Canonical HTML route, e.g. `/why`. */
  route: string
  /** The Markdown twin's route, e.g. `/why.md`. */
  markdownPath: string
  title: string
  description: string
  section: AgentSection
}

const SEARCH_BY_URL = new Map(SEARCH_PAGES.map((entry) => [entry.url, entry]))

const PAGE_DEFS: { route: string; title: string; section: AgentSection }[] = [
  { route: '/why', title: 'Why Kaleidl', section: 'why' },

  { route: '/solutions', title: 'Solutions', section: 'solutions' },
  { route: '/solutions/standards-bodies', title: 'Solutions for standards bodies', section: 'solutions' },
  { route: '/solutions/enterprise-documentation', title: 'Solutions for enterprise documentation', section: 'solutions' },
  { route: '/solutions/publishing-tooling', title: 'Solutions for publishing and tooling', section: 'solutions' },
  { route: '/solutions/ai-agents', title: 'Solutions for AI and agents', section: 'solutions' },

  { route: '/docs', title: 'Documentation hub', section: 'docs' },
  { route: '/start', title: 'Quickstart', section: 'docs' },
  { route: '/guide', title: 'The guide', section: 'docs' },
  { route: '/labels', title: 'Labels — the model', section: 'docs' },
  { route: '/labels/lml', title: 'LML quick reference', section: 'docs' },
  { route: '/labels/spec', title: 'Specification (MN 112 / LADL)', section: 'docs' },
  { route: '/labels/explained', title: 'Explainable labels', section: 'docs' },

  { route: '/agents', title: 'Agents', section: 'agents' },
  { route: '/integrations', title: 'Integrations', section: 'agents' },

  { route: '/conformance', title: 'Conformance', section: 'verify' },
  { route: '/performance', title: 'Performance', section: 'verify' },
  { route: '/releases', title: 'Releases', section: 'verify' },
  { route: '/licensing', title: 'Licensing', section: 'verify' },
  { route: '/faq', title: 'FAQ and glossary', section: 'verify' },
  { route: '/about', title: 'About', section: 'verify' },

  { route: '/reference', title: 'API reference', section: 'reference' },
  { route: '/schemas', title: 'JSON Schemas', section: 'reference' },
  { route: '/ns', title: 'The Kaleidl vocabulary', section: 'reference' },
  { route: '/examples', title: 'Examples by standard', section: 'reference' },
  { route: '/examples/conventions', title: 'Convention profiles', section: 'reference' },
  { route: '/examples/asciidoctor', title: 'Asciidoctor example', section: 'reference' },
  { route: '/flavors', title: 'Metanorma flavor profiles', section: 'reference' },
]

/** The mapped documentation routes, in llms.txt section order. */
export const DOC_PAGES: DocPage[] = PAGE_DEFS.map(({ route, title, section }) => {
  const search = SEARCH_BY_URL.get(route)
  if (!search) throw new Error(`agent-surfaces: no SEARCH_PAGES entry for ${route}`)
  return {
    route,
    markdownPath: `${route}.md`,
    title,
    description: search.description,
    section,
  }
})

const TWIN_ROUTES = new Map(DOC_PAGES.map((page) => [page.route, page.markdownPath]))

/** The machine-readable files linked from /agents and llms.txt. */
export const MACHINE_SURFACES: { href: string; label: string; note: string }[] = [
  {
    href: '/llms.txt',
    label: 'llms.txt',
    note: 'the llmstxt.org index: summary, key facts and every page grouped by task',
  },
  {
    href: '/llms-full.txt',
    label: 'llms-full.txt',
    note: 'every documentation page’s Markdown twin in one document, each preceded by its source URL',
  },
  {
    href: '/openapi.json',
    label: 'openapi.json',
    note: 'the OpenAPI 3.2 description of the Worker API (vendored from kaleidl-ts worker/openapi.json)',
  },
  {
    href: '/.well-known/api-catalog',
    label: 'api-catalog',
    note: 'the RFC 9727 API Catalog (Linkset JSON) linking the hosted API endpoint https://api.kaleidl.org to its description /openapi.json and the integrations documentation',
  },
  {
    href: '/.well-known/ai-catalog.json',
    label: 'ai-catalog.json',
    note: 'the AI Catalog 0.9 (Release Candidate for 1.0) entry for the MCP server — the SEP-2127 Server Card served by the hosted Worker at https://api.kaleidl.org/mcp/server-card, inlined as data',
  },
  {
    href: '/catalog/conventions.json',
    label: 'catalog/conventions.json',
    note: `the ${CONVENTION_COUNT} convention profile sources (${CONVENTIONS_SCHEMA}) with their LML and YAML realizations`,
  },
  {
    href: '/catalog/flavors.json',
    label: 'catalog/flavors.json',
    note: `the ${FLAVOR_COUNT} Metanorma flavor profile sources (${FLAVORS_SCHEMA}) with their LML and YAML realizations`,
  },
  {
    href: '/schemas/index.json',
    label: 'schemas/index.json',
    note: 'the kaleidl-schemas/1 catalogue of the versioned JSON Schemas (draft 2020-12) with their canonical $id URLs; each schema is served at its $id under /schemas/',
  },
  {
    href: '/ns/label-manifest.context.jsonld',
    label: 'ns/label-manifest.context.jsonld',
    note: 'the JSON-LD context document for the kaleidl vocabulary namespace https://www.kaleidl.org/ns# — the document the label manifest’s @vocab resolves to',
  },
  {
    href: '/.well-known/security.txt',
    label: 'security.txt',
    note: 'the RFC 9116 security contact: the repositories’ GitHub private vulnerability reporting URLs (no email)',
  },
]

/** `/why/`, `/why`, `/why/index.html` → `/why`; `/` stays `/`. */
export function normalizeRoute(pathname: string): string {
  const withoutQuery = pathname.split(/[?#]/)[0] ?? '/'
  let clean = withoutQuery.replace(/\/index\.html?$/, '/').replace(/\/+$/, '')
  if (clean === '') return '/'
  if (!clean.startsWith('/')) clean = `/${clean}`
  return clean
}

/** The Markdown twin route for a page path, or null when the page has none. */
export function markdownTwinFor(pathname: string): string | null {
  return TWIN_ROUTES.get(normalizeRoute(pathname)) ?? null
}

/** The dist-relative file of a page's Markdown twin: `why.md`. */
export function markdownTwinFile(page: DocPage): string {
  return page.markdownPath.replace(/^\//, '')
}

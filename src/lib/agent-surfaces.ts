/**
 * Agent-readable site surfaces (kaleidl/kaleidl.github.io#173).
 *
 * Single source of truth for the machine-readable files the site serves:
 * /llms.txt, /llms-full.txt and the Markdown twins (/<route>.md), plus
 * the discovery documents scripts/emit-agent-surfaces.mjs emits from this
 * module — /.well-known/ai-catalog.json (AI Catalog 0.9),
 * /.well-known/ard.json (ARD 1.0) and the Agent Skills discovery index
 * /.well-known/agent-skills/index.json.
 *
 *  - scripts/emit-agent-surfaces.mjs renders dist/llms.txt and
 *    dist/llms-full.txt from DOC_PAGES and SITE_FACTS, writes the twins
 *    from the built HTML, and emits the discovery documents into
 *    public/.well-known/ and dist/.well-known/;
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
    { runtime: 'Rust core', package: 'kaleidl-rs', version: '0.1.36' },
    { runtime: 'TypeScript', package: 'kaleidl-ts', version: '0.1.37' },
    { runtime: 'Python', package: 'kaleidl-py', version: '0.1.36' },
    { runtime: 'Ruby (native runtime)', package: 'kaleidl-ruby', version: '0.1.47' },
    { runtime: 'Ruby (pure-Ruby reference)', package: 'kaleidl', version: '0.1.38' },
  ],
  testsuite: {
    tag: 'v0.1.18',
    vectorTreeSets: 68,
    expectedArtifacts: 75,
  },
  releaseVerification:
    'Every release carries signed GitHub artifact attestations — SLSA build provenance and a CycloneDX SBOM predicate (https://cyclonedx.org/bom) — for the crate, npm tarball, Python distributions and gems, alongside RubyGems Sigstore attestations, npm provenance and PyPI PEP 740 attestations; every release repository also attaches a signed release manifest to each GitHub Release — SHA256SUMS and its keyless Sigstore bundle SHA256SUMS.sigstore.json from sign-release.yml — verified with cosign verify-blob and sha256sum -c SHA256SUMS (--ignore-missing for registry-published files). Verify with gh attestation verify <artifact> --repo kaleidl/kaleidl-rs|ts|py|ruby (add --predicate-type https://cyclonedx.org/bom for the SBOM); see https://www.kaleidl.org/integrations#verify',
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

/* ------------------------------------------------------------------ */
/* Agent discovery documents (#193, #198, #199)                       */
/* ------------------------------------------------------------------ */

/** The ARD 1.0 JSON-LD base context. */
export const ARD_CONTEXT = 'https://agenticresourcediscovery.org/context/v1'
export const ARD_SPEC_VERSION = '1.0'
export const AI_CATALOG_SPEC_VERSION = '0.9'

/** The exact SEP-2127 MCP Server Card kaleidl-ts 0.1.37 serves at
 * https://api.kaleidl.org/mcp/server-card — the single source of truth
 * for the Server Card inlined in both discovery documents: the AI Catalog
 * entry's `data` and the ARD entry's `data` are this object, and both
 * entry `version` values equal the card's `version`. */
export const MCP_SERVER_CARD = {
  $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  name: 'io.github.kaleidl/kaleidl',
  version: '0.1.37',
  title: 'Kaleidl',
  description: 'Validate, lint, label and explain MN 112 (LADL) profiles and document trees.',
  websiteUrl: 'https://www.kaleidl.org',
  icons: [
    {
      src: 'https://www.kaleidl.org/favicon.svg',
      sizes: ['any'],
      mimeType: 'image/svg+xml',
    },
  ],
  repository: {
    url: 'https://github.com/kaleidl/kaleidl-ts',
    source: 'github',
    id: '1474170620',
  },
  remotes: [
    {
      type: 'streamable-http',
      url: 'https://api.kaleidl.org/mcp',
      supportedProtocolVersions: [
        '2026-07-28',
        '2025-11-25',
        '2025-06-18',
        '2025-03-26',
      ],
    },
  ],
}

/** The twelve read-only MCP tools the server advertises, in tools/list
 * order — the ARD entry's `capabilities` tokens. */
export const MCP_TOOL_NAMES = [
  'validate_profile',
  'lint_profile',
  'label_document',
  'format_lml',
  'list_sequences',
  'explain_label',
  'lint_document',
  'label_report',
  'list_conventions',
  'get_convention',
  'list_flavors',
  'get_flavor',
]

/** The ARD 1.0 `representativeQueries` (2–5 sample natural-language
 * queries a user might issue that the server serves) — the discovery
 * signal a registry builds its semantic index from. */
export const ARD_REPRESENTATIVE_QUERIES = [
  'label the clauses, annexes, figures, tables and notes of a document with an MN 112 profile',
  'validate an MN 112 (LADL) labeling profile and report its errors',
  'lint a document tree for missing or duplicate element ids and dangling targets',
  'explain why an element has its label: its hierarchical path, sequence value, position and anchor',
  'format a labeling profile to canonical LML',
]

/** The one MCP server entry both discovery documents carry: the AI
 * Catalog entry, and — with the ARD JSON-LD context added — the ARD
 * entry. The inline `data` is the Server Card (no `url`, so exactly one
 * of the two value-or-reference members). */
export const MCP_CATALOG_ENTRY = {
  identifier: 'urn:air:kaleidl.org:mcp:kaleidl',
  displayName: 'Kaleidl',
  description: MCP_SERVER_CARD.description,
  type: 'application/mcp-server-card+json',
  version: MCP_SERVER_CARD.version,
  representativeQueries: ARD_REPRESENTATIVE_QUERIES,
  capabilities: MCP_TOOL_NAMES,
  data: MCP_SERVER_CARD,
}

/** The ARD 1.0 entry: the same catalogue entry under the ARD base
 * context. */
export const ARD_ENTRY = {
  '@context': ARD_CONTEXT,
  ...MCP_CATALOG_ENTRY,
}

/** `/.well-known/ai-catalog.json` — AI Catalog 0.9. */
export const AI_CATALOG_DOCUMENT = {
  specVersion: AI_CATALOG_SPEC_VERSION,
  entries: [MCP_CATALOG_ENTRY],
}

/** `/.well-known/ard.json` — ARD 1.0 (2026-12-17): the same entry set
 * plus the document's own specVersion, host and ARD JSON-LD context. */
export const ARD_DOCUMENT = {
  '@context': ARD_CONTEXT,
  specVersion: ARD_SPEC_VERSION,
  host: {
    displayName: 'Kaleidl',
    identifier: 'https://www.kaleidl.org',
    documentationUrl: 'https://www.kaleidl.org/agents',
  },
  entries: [ARD_ENTRY],
}

/** The Agent Skills well-known discovery index (Cloudflare
 * agent-skills-discovery-rfc v0.2.0) and the one skill it lists. */
export const AGENT_SKILLS_SCHEMA = 'https://schemas.agentskills.io/discovery/0.2.0/schema.json'
export const AGENT_SKILL_NAME = 'kaleidl-labeling'
export const AGENT_SKILL_URL = '/.well-known/agent-skills/kaleidl-labeling/SKILL.md'
export const AGENT_SKILL_DESCRIPTION =
  'Computes document labels, cross-reference strings, anchors and explainable label manifests from MN 112 (LADL) profiles, and validates, lints and explains profiles and document trees. Use when a task involves numbering or labeling clauses, annexes, figures, tables, notes, lists or equations; producing cross-reference strings; validating or linting an MN 112 (LADL) profile or a document tree; explaining why an element has a label; choosing a convention or Metanorma flavor profile; or generating a label manifest or anchors.'

/** The discovery index document with the skill's digest: `sha256:<hex>`
 * of the served SKILL.md bytes, computed from those bytes by
 * scripts/emit-agent-surfaces.mjs. */
export function agentSkillsIndex(digest: string) {
  return {
    $schema: AGENT_SKILLS_SCHEMA,
    skills: [
      {
        name: AGENT_SKILL_NAME,
        type: 'skill-md',
        description: AGENT_SKILL_DESCRIPTION,
        url: AGENT_SKILL_URL,
        digest,
      },
    ],
  }
}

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
    note: 'the AI Catalog 0.9 (Release Candidate for 1.0) entry for the MCP server — the SEP-2127 Server Card served by the hosted Worker at https://api.kaleidl.org/mcp/server-card, inlined as data — with 2–5 representativeQueries and the 12 MCP tool capabilities',
  },
  {
    href: '/.well-known/ard.json',
    label: 'ard.json',
    note: 'the ARD 1.0 (Agentic Resource Discovery) document: the same MCP server entry as ai-catalog.json — urn:air:kaleidl.org:mcp:kaleidl, application/mcp-server-card+json, the 0.1.37 Server Card inline as data — with 2–5 representativeQueries, the 12 MCP tool capabilities and the ARD JSON-LD context https://agenticresourcediscovery.org/context/v1; linked from every page head with rel="ard" and declared in robots.txt with Agentmap',
  },
  {
    href: '/.well-known/agent-skills/index.json',
    label: 'agent-skills/index.json',
    note: 'the Agent Skills discovery index (Cloudflare agent-skills-discovery-rfc v0.2.0, $schema https://schemas.agentskills.io/discovery/0.2.0/schema.json): the kaleidl-labeling skill-md artifact with its sha256 digest',
  },
  {
    href: '/.well-known/agent-skills/kaleidl-labeling/SKILL.md',
    label: 'kaleidl-labeling/SKILL.md',
    note: 'the kaleidl-labeling Agent Skill served at its well-known URL, byte-identical to kaleidl-ts skills/kaleidl-labeling/SKILL.md (0.1.37); the digest in the index is the sha256 of these bytes',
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

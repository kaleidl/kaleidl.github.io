/**
 * The static half of the site search index: one entry per page. Blog
 * posts are appended by the /search-index.json endpoint from their
 * frontmatter and text.
 */

export interface SearchEntry {
  title: string
  url: string
  description: string
  keywords?: string[]
  body?: string
}

export const SEARCH_PAGES: SearchEntry[] = [
  {
    title: 'Kaleidl — automatic numbering and labels',
    url: '/',
    description: 'One profile in, every label out — the LADL (MN 112) labeling engine for Ruby, Python, Rust and TypeScript.',
    keywords: ['home', 'ladl', 'mn 112', 'labeling', 'numbering', 'start'],
  },
  {
    title: 'Why Kaleidl — one profile, every label',
    url: '/why',
    description: 'The case for Kaleidl: a declarative MN 112 (LADL) profile, deterministic explainable labels, conformance-verified parity across runtimes, embedded everywhere, global by design — and a fair comparison with hand-maintained counters.',
    keywords: ['why', 'usp', 'comparison', 'declarative', 'deterministic', 'explainable', 'conformance', 'global', 'alternatives', 'one profile every label'],
  },
  {
    title: 'Solutions — by audience',
    url: '/solutions',
    description: 'Kaleidl for standards bodies, enterprise documentation, publishing and tooling, and AI and agents — pick the audience that looks like yours.',
    keywords: ['solutions', 'audience', 'use cases', 'standards bodies', 'enterprise', 'publishing', 'tooling', 'ai', 'agents'],
  },
  {
    title: 'Solutions for standards bodies',
    url: '/solutions/standards-bodies',
    description: 'For SDOs, national standards bodies and committee editors: ISO/IEC Directives Part 2 labeling validation, GB/T 1.1—2020 and JIS Z 8301:2019 profiles, the 36 Metanorma flavors, standards-as-data, multilingual labels and audit-grade manifests.',
    keywords: ['standards bodies', 'sdo', 'iso', 'iec', 'directives', 'gb', 'jis', 'smart standards', 'standards as data', 'multilingual', 'cldr', 'audit', 'metanorma'],
  },
  {
    title: 'Solutions for enterprise documentation',
    url: '/solutions/enterprise-documentation',
    description: 'For regulated documentation, policies, procedures and quality-management manuals: consistent numbering across formats and languages, offline embedding, audit-grade manifests and anchors, document lint, SARIF in CI and a self-hostable API.',
    keywords: ['enterprise', 'regulated', 'policies', 'procedures', 'quality', 'manuals', 'offline', 'air-gapped', 'audit', 'sarif', 'ci', 'c abi', 'wasm'],
  },
  {
    title: 'Solutions for publishing and tooling',
    url: '/solutions/publishing-tooling',
    description: 'For authoring platforms, CCMS, converters and tool vendors: embed the labeling engine in-process, at the edge or via CLI and C ABI; standard and custom profiles; Asciidoctor, remark and LSP; certify a port with the conformance kit.',
    keywords: ['publishing', 'tooling', 'platform', 'ccms', 'converter', 'embed', 'sdk', 'wasm', 'c abi', 'cli', 'asciidoctor', 'remark', 'lsp', 'conformance kit'],
  },
  {
    title: 'Solutions for AI and agents',
    url: '/solutions/ai-agents',
    description: 'For agent builders and RAG pipelines: deterministic labels and anchors for citations, the JSON-LD label manifest, the Agent Skill, the twelve-tool MCP server (MCP 2026-07-28 and the legacy revisions, structured output, the MCP Apps label view and extension negotiation, completions, resources and prompts), the SEP-2127 MCP Server Card with its icons, the AI Catalog and RFC 9727 API Catalog discovery documents, and the hosted /mcp route, the CLI JSON surfaces, the LSP and a self-hostable Worker API.',
    keywords: ['ai', 'agents', 'agent', 'rag', 'citations', 'anchors', 'mcp', 'mcp server', 'mcp 2026-07-28', 'mcp apps', 'extensions', 'completions', 'structured output', 'resources', 'prompts', 'server card', 'server-card', 'icons', 'ai-catalog', 'api-catalog', 'well-known', 'rfc 9727', 'json', 'jsonld', 'agent skill', 'skills', 'lsp', 'worker'],
  },
  {
    title: 'Docs — every guide in one place',
    url: '/docs',
    description: 'The task-oriented documentation hub: get started, concepts and reference, profiles and examples, build and integrate, verify and trust — including Verifying releases, signed attestations and the signed release manifest.',
    keywords: ['docs', 'documentation', 'hub', 'index', 'guide', 'quickstart', 'reference', 'examples', 'conformance', 'verifying releases', 'attestation', 'attestations', 'gh attestation verify', 'sha256sums', 'cosign', 'release manifest', 'signed release manifest'],
  },
  {
    title: 'Agents — MCP, CLI, LSP and JSON API',
    url: '/agents',
    description: 'The agent and AI-developer surface: the twelve-tool MCP server (npx -y kaleidl mcp) speaking MCP 2026-07-28 alongside the legacy revisions with structured output, the MCP Apps label view (ui://kaleidl/label-manifest.html) and extension negotiation, completions, resources and prompts, the hosted MCP route (POST /mcp, self-hostable) with the SEP-2127 Server Card at GET /mcp/server-card (version 0.1.37, icons from server.json) and its deploy workflow, the agent discovery documents (/.well-known/ai-catalog.json, /.well-known/ard.json, /.well-known/api-catalog, /.well-known/agent-skills/index.json), the Agent Skill and AGENTS.md in every repository, the WebMCP browser tools on the playground, the Worker API routes, the CLI commands for labeling, manifests and JSON-LD, the LSP and the Verifying releases commands for the signed release attestations and the signed release manifest (SHA256SUMS + SHA256SUMS.sigstore.json verified with cosign verify-blob).',
    keywords: ['agents', 'agent', 'ai', 'mcp', 'model context protocol', 'mcp 2026-07-28', 'mcp apps', 'extensions', 'io.modelcontextprotocol/ui', 'ui://kaleidl/label-manifest.html', 'server card', 'server-card', 'sep-2127', 'icons', 'ai-catalog', 'ard', 'ard 1.0', 'agentic resource discovery', 'api-catalog', 'well-known', 'rfc 9727', 'discovery', 'agent skills', 'agent-skills', 'agent-skills-discovery-rfc', 'webmcp', 'toolmanager', 'playground', 'completions', 'completion/complete', 'structured output', 'structuredcontent', 'resources', 'prompts', 'tools', 'cli', 'lsp', 'worker', 'deploy-worker', 'verify-live', 'api', 'json', 'jsonld', 'json-ld', 'manifest', 'label report', 'lint-document', 'llms.txt', 'llms-full.txt', 'markdown', 'openapi', 'openapi 3.2', 'catalog', 'catalogues', 'agent skill', 'skills', 'agents.md', 'server.json', 'skills add', 'mcp registry', 'verifying releases', 'attestation', 'attestations', 'gh attestation verify', 'sigstore', 'sbom', 'sha256sums', 'cosign', 'release manifest', 'signed release manifest'],
  },
  {
    title: 'Start — install and label a tree',
    url: '/start',
    description: 'Install kaleidl in Ruby, Python, Rust or TypeScript, load a profile and label a document tree in three steps.',
    keywords: ['install', 'quickstart', 'ruby', 'python', 'rust', 'typescript', 'gem', 'pip', 'cargo', 'npm'],
  },
  {
    title: 'The guide',
    url: '/guide',
    description: 'Nine short lessons on document labeling with Kaleidl: profiles, trees, sequences, hierarchical paths, conditional templates, LML modules and cross-references — plus anchors and document lint.',
    keywords: ['tutorial', 'learn', 'lessons', 'profile', 'labeller', 'template', 'context', 'sequence', 'modules', 'cross-references', 'target', 'anchors', 'document lint', 'label report'],
  },
  {
    title: 'Labels — the model overview',
    url: '/labels',
    description: 'How an MN 112 label is computed: the content tree, the context tree and the labeller tree.',
    keywords: ['overview', 'model', 'concepts', 'assignment', 'reference'],
  },
  {
    title: 'The specification (MN 112)',
    url: '/labels/spec',
    description: 'The full LADL specification: instance types, template patterns, conditions, the labeling algorithm, the built-in sequences and the normative grammar.',
    keywords: ['spec', 'mn 112', 'ladl', 'instance types', 'grammar', 'conformance'],
  },
  {
    title: 'LML quick reference',
    url: '/labels/lml',
    description: 'The LutaML instance syntax in one screen: headers, value shapes, definition prose and comments, with playground links.',
    keywords: ['lml', 'lutaml', 'syntax', 'reference', 'isa', 'cheat sheet'],
  },
  {
    title: 'Explainable labels — the label manifest',
    url: '/labels/explained',
    description: 'The provenance behind every label: hierarchical path, sequence value, position and assigning labeller, printed as one record per element in every runtime — and projected to JSON-LD (kaleidl-label-manifest-jsonld/1).',
    keywords: ['manifest', 'explainable', 'provenance', 'audit', 'hierarchical', 'sequence value', 'position', 'labeller id', 'jsonld', 'json-ld'],
  },
  {
    title: 'Performance',
    url: '/performance',
    description: 'Cross-runtime labeling timings: the same twenty testsuite vector documents through each runtime of the fleet.',
    keywords: ['performance', 'benchmark', 'speed', 'timing', 'runtimes'],
  },
  {
    title: 'API reference — parity matrix',
    url: '/reference',
    description: 'The public API the four runtimes share: loaders, Profile lookups, Engine, Label, Result, sequences, errors, anchors, document lint, label_report, the label manifest and its JSON-LD export (a conformance-kit runner mode and SMART Information Model 2.1 crosswalk), compiled profiles, the convention and flavor catalogues, the CLI and the container image.',
    keywords: ['api', 'parity', 'methods', 'classes', 'reference', 'anchors', 'document lint', 'label report', 'cli', 'manifest', 'jsonld', 'json-ld', 'manifest-jsonld', 'compiled profile', 'conventions', 'flavors', 'smart', 'crosswalk', 'container', 'docker', 'ghcr'],
  },
  {
    title: 'JSON Schemas — the versioned format contracts',
    url: '/schemas',
    description: 'The nine JSON Schema (draft 2020-12) contracts of the Kaleidl formats — profile, document, expected labels, manifest, JSON-LD manifest, anchors, document lint, label report and the conformance result — served at their canonical $id URLs under https://www.kaleidl.org/schemas/ with the kaleidl-schemas/1 catalogue.',
    keywords: ['schemas', 'json schema', 'draft 2020-12', 'profile', 'document', 'expected', 'manifest', 'jsonld', 'anchors', 'document lint', 'label report', 'conformance', '$id', 'catalogue', 'contract'],
  },
  {
    title: 'The Kaleidl vocabulary — JSON-LD namespace',
    url: '/ns',
    description: 'The https://www.kaleidl.org/ns# vocabulary behind the JSON-LD label manifest: the LabelManifest and ElementLabel types, the label record terms and the label-manifest.context.jsonld context document.',
    keywords: ['vocabulary', 'namespace', 'json-ld', 'jsonld', 'context', '@vocab', 'ns', 'LabelManifest', 'ElementLabel', 'rdf', 'linked data'],
  },
  {
    title: 'Examples by standard',
    url: '/examples',
    description: 'Worked labeling profiles for ISO/IEC Directives Part 2, GB/T 1.1—2020 and JIS Z 8301:2019 with engine-computed label tables — and seven convention profiles.',
    keywords: ['examples', 'iso', 'gb', 'jis', 'standards', 'profile', 'conventions'],
  },
  {
    title: 'ISO/IEC Directives, Part 2 — example',
    url: '/examples/iso',
    description: 'The ISO/IEC Directives Part 2 labeling scheme: profile, document tree and 40 engine-computed labels.',
    keywords: ['iso', 'iec', 'directives', 'clause', 'annex', 'figure', 'table', 'example'],
  },
  {
    title: 'GB/T 1.1—2020 — example',
    url: '/examples/gb',
    description: 'The GB/T 1.1—2020 Chinese standard style: 附录 annexes, 图 figures, 表 tables, 32 engine-computed labels.',
    keywords: ['gb', 'gb/t', 'china', '附录', '图', '表', 'example'],
  },
  {
    title: 'JIS Z 8301:2019 — example',
    url: '/examples/jis',
    description: 'The JIS Z 8301:2019 Japanese standard style: 附属書 annexes, 図 figures, 表 tables, 20 engine-computed labels.',
    keywords: ['jis', 'japan', '附属書', '図', '表', 'example'],
  },
  {
    title: 'Convention profiles — IETF RFC, IEEE-SA, legal, patents, academic, book, Markdown',
    url: '/examples/conventions',
    description: 'Seven representative labeling conventions with live-labeled samples and kaleidl init commands: IETF RFC, IEEE-SA, legal, patents, academic, book and Markdown documentation.',
    keywords: ['conventions', 'ietf', 'rfc', 'ieee', 'legal', 'patents', 'academic', 'book', 'markdown', 'init', 'profile list', 'examples'],
  },
  {
    title: 'Metanorma flavors — 36 real flavor profiles',
    url: '/flavors',
    description: 'The 36 real label-style profiles the Metanorma flavors ship — upstream repository, path, commit and date, home, and a live-labeled probe preview computed by the vendored Kaleidl engine.',
    keywords: ['flavors', 'metanorma', 'iso', 'iec', 'gb', 'jis', 'ieee', 'itu', 'ietf', 'bsi', 'un', 'bipm', 'oiml', 'wmo', 'iala', 'profile', 'examples'],
  },
  {
    title: 'Asciidoctor numbering — example',
    url: '/examples/asciidoctor',
    description: 'The kaleidl-ruby Asciidoctor adapter numbering a small document from an MN 112 profile: the snippet, the exact computed labels and the rendered output.',
    keywords: ['asciidoctor', 'adapter', 'extension', 'ruby', 'asciidoc', 'numbering', 'example'],
  },
  {
    title: 'Integrations — editor, Markdown, CI, MCP, bindings',
    url: '/integrations',
    description: 'Use Kaleidl in your editor (LSP, VS Code, tree-sitter), Markdown (kaleidl/remark), CI (GitHub Action, pre-commit), the twelve-tool MCP server (MCP 2026-07-28 with structured output, the MCP Apps view and extension negotiation, completions, resources and prompts) and hosted /mcp route with the SEP-2127 Server Card and its icons, the Worker deploy workflow, the CLI container image ghcr.io/kaleidl/kaleidl, Java/Go/.NET/C bindings, the hosted API worker routes (OpenAPI 3.2), the conformance kit and the Verifying releases commands for the signed release attestations and the signed release manifest (SHA256SUMS + SHA256SUMS.sigstore.json verified with cosign verify-blob).',
    keywords: ['integrations', 'lsp', 'vscode', 'tree-sitter', 'remark', 'markdown', 'github action', 'pre-commit', 'mcp', 'mcp 2026-07-28', 'mcp apps', 'extensions', 'server card', 'server-card', 'sep-2127', 'icons', 'ai-catalog', 'api-catalog', 'well-known', 'rfc 9727', 'completions', 'structured output', 'resources', 'prompts', 'label report', 'c abi', 'java', 'go', 'dotnet', 'wasi', 'worker', 'deploy-worker', 'verify-live', 'container', 'docker', 'ghcr', 'conformance kit', 'metanorma', 'asciidoctor', 'agent skill', 'verifying releases', 'attestation', 'attestations', 'gh attestation verify', 'cyclonedx', 'sbom', 'sigstore', 'pep 740', 'provenance', 'sha256sums', 'cosign', 'release manifest', 'signed release manifest'],
  },
  {
    title: 'Playground',
    url: '/playground',
    description: 'Edit a profile, a document tree and a vocabulary catalog in the browser and watch the engine compute every label.',
    keywords: ['playground', 'try', 'editor', 'lml', 'yaml', 'share'],
  },
  {
    title: 'Conformance',
    url: '/conformance',
    description: 'The 68 vector tree sets and 75 expected artifacts across six runtime rows, the conformance kit and badge, the JSON-LD label manifest runner mode, the SMART Information Model 2.1 crosswalk, what is checked, how to run it yourself, and the supply-chain provenance including the signed release attestations, the signed release manifest and the CLI container image.',
    keywords: ['conformance', 'vectors', 'tests', 'parity', 'trusted publishing', 'fuzzer', 'conformance kit', 'badge', 'kaleidl-conformant', 'flavors', 'clause-prefixed', 'jsonld', 'manifest-jsonld', 'smart', 'smart information model', 'crosswalk', 'container', 'docker', 'ghcr', 'attestation', 'attestations', 'verifying releases', 'sha256sums', 'cosign', 'release manifest', 'signed release manifest'],
  },
  {
    title: 'FAQ and glossary',
    url: '/faq',
    description: 'What LADL, LML and MN 112 are, how label words are pluralised, how validation works — and the glossary.',
    keywords: ['faq', 'questions', 'glossary', 'plural', 'cldr', 'fluent', 'validation'],
  },
  {
    title: 'Releases',
    url: '/releases',
    description: 'Release timeline of the kaleidl fleet and the registry versions — wave 13 ships the signed release manifests on every release, refreshed dependency floors, the loadLml ParseError wrapping and the ruzzy-found ParseError fixes.',
    keywords: ['releases', 'changelog', 'versions', 'timeline', 'registry', 'attestations', 'wave 13', 'sha256sums', 'sigstore', 'parseerror', 'ruzzy', 'fuzzing'],
  },
  {
    title: 'Licensing',
    url: '/licensing',
    description: 'MIT for the code, CC BY 4.0 for the site text, links to every repository LICENSE.',
    keywords: ['license', 'mit', 'cc by', 'copyright'],
  },
  {
    title: 'Privacy policy',
    url: '/privacy',
    description: 'Privacy policy for www.kaleidl.org: no tracking or advertising cookies, no sale of personal data.',
    keywords: ['privacy', 'cookies', 'tracking', 'data'],
  },
  {
    title: 'Terms of service',
    url: '/terms',
    description: 'Terms of service for www.kaleidl.org, governed by the Ribose Terms of Service.',
    keywords: ['terms', 'service', 'legal'],
  },
  {
    title: 'Blog',
    url: '/blog',
    description: 'News and updates from Kaleidl.',
    keywords: ['blog', 'news', 'posts'],
  },
  {
    title: 'About',
    url: '/about',
    description: 'What Kaleidl is, why it runs in Ruby, Python, Rust and TypeScript, and the MN 112 specification.',
    keywords: ['about', 'ribose', 'rhoella', 'project'],
  },
  {
    title: 'Kaleidl en français',
    url: '/fr/',
    description: 'La page en français : Kaleidl, le moteur de libellés LADL (MN 112), une définition pour tous les libellés.',
    keywords: ['français', 'french', 'fr', 'accueil'],
  },
  {
    title: 'Kaleidl 日本語',
    url: '/ja/',
    description: '日本語のページ：Kaleidl — 文書の番号付けとラベルを自動生成する LADL（MN 112）エンジン。1つのプロファイル、すべてのラベル。',
    keywords: ['日本語', 'japanese', 'ja', 'ホーム', 'ラベル'],
  },
  {
    title: 'Kaleidl 中文',
    url: '/zh/',
    description: '中文页面：Kaleidl —— 面向文档的 LADL（MN 112）标签引擎，一份配置，所有标签。',
    keywords: ['中文', 'chinese', 'zh', '首页', '标签'],
  },
  {
    title: 'Le guide — Kaleidl',
    url: '/fr/guide',
    description: 'Neuf leçons courtes sur les libellés de documents avec Kaleidl : profils, arbres, séquences, chemins hiérarchiques, modèles conditionnels, modules LML et renvois.',
    keywords: ['guide', 'français', 'french', 'fr', 'tutoriel', 'leçons', 'profil', 'labelliseur', 'modèle', 'contexte', 'séquence', 'renvois'],
  },
  {
    title: 'ガイド — Kaleidl',
    url: '/ja/guide',
    description: 'Kaleidl による文書のラベル付けを学ぶ9つの短いレッスン：プロファイル、コンテンツツリー、シーケンス、階層パス、条件付きテンプレート、LML モジュール、相互参照。',
    keywords: ['ガイド', '日本語', 'japanese', 'ja', 'チュートリアル', 'レッスン', 'プロファイル', 'ラベラー', 'テンプレート', 'コンテキスト', 'シーケンス', '相互参照'],
  },
  {
    title: '指南 — Kaleidl',
    url: '/zh/guide',
    description: '通过九节短课学习使用 Kaleidl 为文档添加标签：配置文件、内容树、序列、层级路径、条件模板、LML 模块和交叉引用。',
    keywords: ['指南', '中文', 'chinese', 'zh', '教程', '课程', '配置文件', '标签器', '模板', '上下文', '序列', '交叉引用'],
  },
]

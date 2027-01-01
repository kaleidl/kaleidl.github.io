/**
 * WebMCP tools for the playground (kaleidl/kaleidl.github.io#200): the
 * browser-resident labeling tools a browser agent can discover and call
 * on /playground, backed by the same engine the playground uses.
 *
 * The tools mirror the MCP server's read-only labeling surface —
 * label_document, lint_document, validate_profile, explain_label and
 * format_lml — with the same JSON Schema 2020-12 input shapes and
 * structured JSON results. Each tool calls the wasm core the playground
 * loads (src/lib/wasm-engine.ts, loaded lazily on the first tool call),
 * falling back to the vendored TypeScript port where WebAssembly is
 * unavailable — the playground's own fallback.
 *
 * Registration feature-detects the evolving WebMCP surfaces in order:
 * navigator.modelContext.registerTool, document.modelContext.registerTool,
 * window.toolManager.registerTool (the current WebMCP draft, with
 * naturalLanguageProperties), and provideContext({ tools }). Every step
 * runs inside try/catch; when no WebMCP surface is present (or
 * registration is rejected) the helper is a no-op returning a handle
 * whose unregister() does nothing, so the page behaves exactly as before.
 * The handle unregisters the tools on teardown (AbortSignal,
 * unregisterTool, or clearing the provided context).
 */
import {
  Element,
  Engine,
  ParseError,
  diagnosticFor,
  lintDocument as pureLintDocument,
  loadProfile,
  loadProfileCompiled,
  profileToCompiled,
  profileToLml,
  type DocumentFinding,
  type ManifestEntry,
  type WasmCore,
} from './kaleidl-engine'
import { loadLml } from './lml'
import { useCldrData } from 'rhoella'
import { loadWasmCore } from './wasm-engine'

export type ProfileFormat = 'lml' | 'yaml'
export type ToolInput = Record<string, unknown>

export interface ToolExecuteOptions {
  signal?: AbortSignal
}

export type JsonSchema = Record<string, unknown>

export interface WebMcpToolAnnotations {
  readOnlyHint: boolean
  idempotentHint: boolean
  openWorldHint: boolean
}

/** One model-facing tool: a fresh tool definition plus execute. */
export interface WebMcpTool {
  name: string
  title: string
  description: string
  inputSchema: JsonSchema
  outputSchema: JsonSchema
  annotations: WebMcpToolAnnotations
  execute: (input: ToolInput, options?: ToolExecuteOptions) => Promise<unknown>
}

/** The engine the tools run on once lazily loaded: the wasm core or the
 * TypeScript port. Profiles travel between methods as the compiled
 * `kaleidl-profile-compiled/1` envelope, which both engines read. */
export interface LabelingEngine {
  readonly kind: 'wasm' | 'ts'
  readonly version?: string
  compileProfile(source: string, format: ProfileFormat): Promise<string>
  manifest(
    compiled: string,
    document: Element,
    labels: Record<string, string>,
  ): Record<string, ManifestEntry>
  lintDocument(document: Element): DocumentFinding[]
}

export const JSON_SCHEMA_DIALECT = 'https://json-schema.org/draft/2020-12/schema'

/** The five tools in registration order. */
export const WEBMCP_TOOL_NAMES = [
  'label_document',
  'lint_document',
  'validate_profile',
  'explain_label',
  'format_lml',
]

const PROFILE_PROPERTIES = {
  profile: {
    type: 'string',
    description:
      'The profile source text: an LML document (default) or its YAML realization.',
  },
  format: {
    type: 'string',
    enum: ['lml', 'yaml'],
    default: 'lml',
    description: 'The profile text format: "lml" (default) or "yaml".',
  },
}

const DOCUMENT_PROPERTY = {
  type: ['object', 'string'],
  description:
    "The content tree in the testsuite vectors' JSON shape — a { root: … } " +
    'object or the bare element carrying id, type, context, definition, ' +
    'number, target and children — or that JSON as a string.',
}

const LABELS_PROPERTY = {
  type: 'object',
  additionalProperties: { type: 'string' },
  description:
    'Host label vocabulary: { key: Fluent pattern } entries merged over ' +
    'the default English vocabulary for {token} placeholders.',
}

const ERROR_RECORD_SCHEMA = {
  type: 'object',
  properties: {
    code: { type: 'string', description: 'The stable KALEIDL_* diagnostic code.' },
    message: { type: 'string', description: 'The diagnostic message.' },
  },
  required: ['code', 'message'],
  additionalProperties: false,
}

const LABEL_SCHEMA = {
  type: 'object',
  properties: {
    assignment: { type: 'string', description: 'The local label (assignment form).' },
    reference: { type: 'string', description: 'The global label (reference form).' },
  },
  required: ['assignment', 'reference'],
  additionalProperties: false,
}

const MANIFEST_ENTRY_SCHEMA = {
  type: 'object',
  properties: {
    assignment: { type: 'string', description: 'The local label (assignment form).' },
    reference: { type: 'string', description: 'The global label (reference form).' },
    hierarchical: {
      type: ['string', 'null'],
      description: 'The ancestor-chain hierarchical path.',
    },
    sequence_value: {
      type: ['string', 'null'],
      description: "The resolved sequence value at the element's position.",
    },
    position: {
      type: ['integer', 'null'],
      description: "The 1-based position in the element's context.",
    },
    labeller_id: {
      type: ['string', 'null'],
      description: 'The model id of the labeller that produced the label.',
    },
    anchor: {
      type: ['string', 'null'],
      description: "The element's anchor, or null when it has none.",
    },
  },
  required: [
    'assignment',
    'reference',
    'hierarchical',
    'sequence_value',
    'position',
    'labeller_id',
    'anchor',
  ],
  additionalProperties: false,
}

const LABEL_DOCUMENT_OUTPUT_SCHEMA = {
  $schema: JSON_SCHEMA_DIALECT,
  type: 'object',
  description:
    'The labels keyed by element id (assignment and reference) and the ' +
    'full label manifest keyed by element id, both in document order.',
  properties: {
    labels: {
      type: 'object',
      description: 'Labels keyed by element id, in document order.',
      additionalProperties: LABEL_SCHEMA,
    },
    manifest: {
      type: 'object',
      description: 'Manifest records keyed by element id, in document order.',
      additionalProperties: MANIFEST_ENTRY_SCHEMA,
    },
  },
  required: ['labels', 'manifest'],
  additionalProperties: false,
}

const LINT_DOCUMENT_OUTPUT_SCHEMA = {
  $schema: JSON_SCHEMA_DIALECT,
  type: 'object',
  description: 'The profile-free document lint findings in depth-first pre-order.',
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          code: { type: 'string', description: "The check's stable code." },
          severity: { type: 'string', enum: ['error', 'warning'] },
          element: {
            type: ['string', 'null'],
            description: 'The element id the finding is about, or null.',
          },
          message: { type: 'string' },
        },
        required: ['code', 'severity', 'element', 'message'],
        additionalProperties: false,
      },
    },
  },
  required: ['findings'],
  additionalProperties: false,
}

const VALIDATE_PROFILE_OUTPUT_SCHEMA = {
  $schema: JSON_SCHEMA_DIALECT,
  type: 'object',
  description:
    'Whether the profile loaded, how many instances it declares when it did, ' +
    'and every error it raises.',
  properties: {
    valid: { type: 'boolean', description: 'True when the profile loaded.' },
    instances: {
      type: 'integer',
      minimum: 0,
      description: 'The number of instances declared (present when valid is true).',
    },
    errors: {
      type: 'array',
      description: 'The diagnostics raised when the profile did not load.',
      items: ERROR_RECORD_SCHEMA,
    },
  },
  required: ['valid', 'errors'],
  additionalProperties: false,
}

const EXPLAIN_LABEL_OUTPUT_SCHEMA = {
  $schema: JSON_SCHEMA_DIALECT,
  type: 'object',
  description: "One element's label manifest record.",
  properties: MANIFEST_ENTRY_SCHEMA.properties,
  required: MANIFEST_ENTRY_SCHEMA.required,
  additionalProperties: false,
}

const FORMAT_LML_OUTPUT_SCHEMA = {
  $schema: JSON_SCHEMA_DIALECT,
  type: 'object',
  description: 'The canonical LML realization of the profile.',
  properties: {
    lml: { type: 'string' },
  },
  required: ['lml'],
  additionalProperties: false,
}

/** Every tool is read-only, idempotent and closed-world (no filesystem or
 * network access; inputs are source text). */
const READ_ONLY: WebMcpToolAnnotations = {
  readOnlyHint: true,
  idempotentHint: true,
  openWorldHint: false,
}

/* ------------------------------------------------------------------ */
/* Engine: the playground's wasm core, lazily loaded, TS fallback      */
/* ------------------------------------------------------------------ */

let enginePromise: Promise<LabelingEngine> | null = null

function createWasmEngine(core: WasmCore): LabelingEngine {
  return {
    kind: 'wasm',
    version: core.version,
    async compileProfile(source, format) {
      // YAML parses in-process, as the playground does; LML goes through
      // the conformance core's own grammar.
      if (format === 'yaml') return profileToCompiled(loadProfile(source))
      return core.compileProfile(source)
    },
    manifest(compiled, document, labels) {
      return core.manifest(compiled, document, labels)
    },
    lintDocument(document) {
      return core.lintDocument(document)
    },
  }
}

function createPureEngine(): LabelingEngine {
  return {
    kind: 'ts',
    async compileProfile(source, format) {
      if (format === 'yaml') return profileToCompiled(loadProfile(source))
      return profileToCompiled(await loadLml(source))
    },
    manifest(compiled, document, labels) {
      const engine = new Engine(loadProfileCompiled(compiled), labels)
      engine.label(document)
      return engine.result.manifest()
    },
    lintDocument(document) {
      return pureLintDocument(document)
    },
  }
}

/* The CLDR plural tables the playground fetches (public/rhoella-cldr/),
 * attached to the wasm core from memory when available so plural
 * selectors resolve in the core. Best effort: a profile without plural
 * selectors labels without them. */
async function attachCldr(core: WasmCore): Promise<void> {
  try {
    const base =
      (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/'
    const texts: Record<string, string> = {}
    for (const artifact of ['manifest.json', 'plural-rules.json']) {
      const response = await fetch(`${base}rhoella-cldr/${artifact}`)
      if (!response.ok) return
      texts[artifact] = await response.text()
    }
    core.loadCldrData(texts['manifest.json'], {
      'plural-rules.json': texts['plural-rules.json'],
    })
    useCldrData((artifact: string) => texts[artifact] ?? '')
  } catch {
    // Leave the loader detached; a plural selector then fails in the core
    // and the TypeScript port (with the page's own CLDR load) serves it.
  }
}

/** Lazily loads the engine the tools run on: the wasm core the playground
 * loads (src/lib/wasm-engine.ts), falling back to the TypeScript port.
 * loadWasmCore() itself fetches and instantiates the wasm on first use;
 * the playground shares the same cached promise. */
export function loadWebMcpEngine(): Promise<LabelingEngine> {
  if (!enginePromise) {
    enginePromise = (async (): Promise<LabelingEngine> => {
      try {
        const core = await loadWasmCore()
        if (core) {
          await attachCldr(core)
          return createWasmEngine(core)
        }
      } catch {
        // Fall through to the TypeScript port — the playground's fallback.
      }
      return createPureEngine()
    })().catch((error) => {
      enginePromise = null
      throw error
    })
  }
  return enginePromise
}

/* ------------------------------------------------------------------ */
/* Input parsing                                                       */
/* ------------------------------------------------------------------ */

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function buildElement(node: unknown): Element {
  if (!isObject(node) || typeof node.type !== 'string' || node.type === '') {
    throw new ParseError('a document element is a JSON object with a type')
  }
  return new Element({
    id: typeof node.id === 'string' ? node.id : undefined,
    type: node.type,
    context: typeof node.context === 'string' ? node.context : undefined,
    definition: typeof node.definition === 'string' ? node.definition : undefined,
    number: typeof node.number === 'string' ? node.number : undefined,
    target: typeof node.target === 'string' ? node.target : undefined,
    children: Array.isArray(node.children) ? node.children.map(buildElement) : [],
  })
}

function parseDocument(value: unknown): Element {
  let document = value
  if (typeof document === 'string') {
    try {
      document = JSON.parse(document)
    } catch (error) {
      throw new ParseError(
        `document is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
      )
    }
  }
  if (!isObject(document)) throw new ParseError('a document is a JSON object')
  const root = 'root' in document ? document.root : document
  return buildElement(root)
}

function requireObject(input: unknown): ToolInput {
  if (!isObject(input)) throw new Error('tool input must be a JSON object')
  return input
}

function rejectUnknownArguments(input: ToolInput, allowed: readonly string[]): void {
  for (const key of Object.keys(input)) {
    if (!allowed.includes(key)) {
      throw new Error(`unknown argument ${JSON.stringify(key)}`)
    }
  }
}

function requireString(input: ToolInput, name: string): string {
  const value = input[name]
  if (typeof value !== 'string') {
    throw new Error(`${JSON.stringify(name)} must be a string`)
  }
  return value
}

function profileFormat(input: ToolInput): ProfileFormat {
  const format = input.format
  if (format === undefined) return 'lml'
  if (format !== 'lml' && format !== 'yaml') {
    throw new Error('"format" must be "lml" or "yaml"')
  }
  return format
}

function labelsVocabulary(input: ToolInput): Record<string, string> {
  const labels = input.labels
  if (labels === undefined) return {}
  if (!isObject(labels)) throw new Error('"labels" must be an object')
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(labels)) {
    if (typeof value !== 'string') {
      throw new Error(`"labels" value for ${JSON.stringify(key)} must be a string`)
    }
    out[key] = value
  }
  return out
}

function requireDocument(input: ToolInput): Element {
  if (!('document' in input)) throw new Error('"document" is required')
  return parseDocument(input.document)
}

function errorRecord(error: unknown): { code: string; message: string } {
  // The wasm core and the parser raise bare strings; a string is a parse
  // error, as in the MCP server's error mapping.
  if (typeof error === 'string') return { code: 'KALEIDL_PARSE_ERROR', message: error }
  if (error instanceof Error) {
    const code = (error as { code?: unknown }).code
    if (typeof code === 'string' && code.startsWith('KALEIDL_')) {
      return { code, message: error.message }
    }
  }
  const diagnostic = diagnosticFor(error)
  return { code: diagnostic.code, message: diagnostic.message }
}

/* ------------------------------------------------------------------ */
/* Tool definitions                                                    */
/* ------------------------------------------------------------------ */

export interface WebMcpOptions {
  /** Override the lazy engine loader (the tests inject a stub); defaults
   * to loadWebMcpEngine(). */
  loadEngine?: () => Promise<LabelingEngine>
}

/** Creates the five WebMCP tools over a lazily loaded engine. Each call
 * returns fresh tool objects; the engine is loaded on the first tool call
 * and shared afterwards. */
export function createWebMcpTools(options: WebMcpOptions = {}): WebMcpTool[] {
  const loadEngineOnce = options.loadEngine ?? loadWebMcpEngine
  /* Lazily loaded on the first tool call and shared by the tool set; a
   * failed load is retried on the next call. */
  let engine: Promise<LabelingEngine> | null = null
  const loadEngine = (): Promise<LabelingEngine> => {
    if (!engine) {
      engine = loadEngineOnce().catch((error) => {
        engine = null
        throw error
      })
    }
    return engine
  }

  async function compileFromInput(input: ToolInput) {
    const profile = requireString(input, 'profile')
    const format = profileFormat(input)
    const engine = await loadEngine()
    const compiled = await engine.compileProfile(profile, format)
    return { engine, compiled }
  }

  return [
    {
      name: 'label_document',
      title: 'Label document',
      description:
        'Label a content tree with an MN 112 (LADL) profile: returns the labels ' +
        'keyed by element id (assignment and reference) and the full label ' +
        'manifest (hierarchical path, sequence value, position, labeller id and ' +
        'anchor) for every labeled element. Runs in the browser on the wasm core.',
      inputSchema: {
        type: 'object',
        properties: {
          ...PROFILE_PROPERTIES,
          document: DOCUMENT_PROPERTY,
          labels: LABELS_PROPERTY,
        },
        required: ['profile', 'document'],
        additionalProperties: false,
      },
      outputSchema: LABEL_DOCUMENT_OUTPUT_SCHEMA,
      annotations: READ_ONLY,
      async execute(rawInput) {
        const input = requireObject(rawInput)
        rejectUnknownArguments(input, ['profile', 'document', 'labels', 'format'])
        const document = requireDocument(input)
        const labels = labelsVocabulary(input)
        const { engine, compiled } = await compileFromInput(input)
        const manifest = engine.manifest(compiled, document, labels)
        const outLabels: Record<string, { assignment: string; reference: string }> = {}
        for (const [id, entry] of Object.entries(manifest)) {
          outLabels[id] = { assignment: entry.assignment, reference: entry.reference }
        }
        return { labels: outLabels, manifest }
      },
    },
    {
      name: 'lint_document',
      title: 'Lint document',
      description:
        'Lint a content tree without a profile: report elements without an id, ' +
        'duplicate element ids, self targets and dangling targets, in ' +
        'depth-first pre-order. Runs in the browser.',
      inputSchema: {
        type: 'object',
        properties: { document: DOCUMENT_PROPERTY },
        required: ['document'],
        additionalProperties: false,
      },
      outputSchema: LINT_DOCUMENT_OUTPUT_SCHEMA,
      annotations: READ_ONLY,
      async execute(rawInput) {
        const input = requireObject(rawInput)
        rejectUnknownArguments(input, ['document'])
        const document = requireDocument(input)
        const engine = await loadEngine()
        const findings = engine.lintDocument(document).map((finding) => ({
          code: finding.code,
          severity: finding.severity,
          element: finding.element,
          message: finding.message,
        }))
        return { findings }
      },
    },
    {
      name: 'validate_profile',
      title: 'Validate profile',
      description:
        'Load a profile from its source text (LML by default, or YAML with ' +
        'format "yaml") and report whether it is valid, how many instances it ' +
        'declares, and every error it raises. An invalid profile returns ' +
        '{ valid: false, errors }. Runs in the browser.',
      inputSchema: {
        type: 'object',
        properties: PROFILE_PROPERTIES,
        required: ['profile'],
        additionalProperties: false,
      },
      outputSchema: VALIDATE_PROFILE_OUTPUT_SCHEMA,
      annotations: READ_ONLY,
      async execute(rawInput) {
        const input = requireObject(rawInput)
        rejectUnknownArguments(input, ['profile', 'format'])
        const profile = requireString(input, 'profile')
        const format = profileFormat(input)
        const engine = await loadEngine()
        try {
          const compiled = await engine.compileProfile(profile, format)
          const instances = Object.keys(loadProfileCompiled(compiled).instances).length
          return { valid: true, instances, errors: [] }
        } catch (error) {
          return { valid: false, errors: [errorRecord(error)] }
        }
      },
    },
    {
      name: 'explain_label',
      title: 'Explain label',
      description:
        'Explain the label a profile gives one element: its manifest record — ' +
        'assignment, reference, hierarchical path, sequence value, position, ' +
        'labeller id and anchor. Runs in the browser.',
      inputSchema: {
        type: 'object',
        properties: {
          ...PROFILE_PROPERTIES,
          document: DOCUMENT_PROPERTY,
          element_id: {
            type: 'string',
            minLength: 1,
            description: 'The id of the element whose label to explain.',
          },
          labels: LABELS_PROPERTY,
        },
        required: ['profile', 'document', 'element_id'],
        additionalProperties: false,
      },
      outputSchema: EXPLAIN_LABEL_OUTPUT_SCHEMA,
      annotations: READ_ONLY,
      async execute(rawInput) {
        const input = requireObject(rawInput)
        rejectUnknownArguments(input, [
          'profile',
          'document',
          'element_id',
          'labels',
          'format',
        ])
        const elementId = requireString(input, 'element_id')
        if (elementId === '') {
          throw new Error('"element_id" must be a non-empty string')
        }
        const document = requireDocument(input)
        const labels = labelsVocabulary(input)
        const { engine, compiled } = await compileFromInput(input)
        const manifest = engine.manifest(compiled, document, labels)
        const record = manifest[elementId]
        if (record !== undefined) return record
        let present = false
        for (const element of document) {
          if (element.id === elementId) present = true
        }
        if (!present) {
          throw new Error(
            `KALEIDL_UNKNOWN_ELEMENT: no element with id ${JSON.stringify(elementId)} in the document`,
          )
        }
        throw new Error(
          `KALEIDL_NO_LABEL: element ${JSON.stringify(elementId)} has no label under this profile`,
        )
      },
    },
    {
      name: 'format_lml',
      title: 'Format LML',
      description:
        'Format a profile to its canonical LML realization (MN 112 instance ' +
        'syntax): loads the profile from LML or YAML source text and returns the ' +
        'canonical LML text. Runs in the browser.',
      inputSchema: {
        type: 'object',
        properties: PROFILE_PROPERTIES,
        required: ['profile'],
        additionalProperties: false,
      },
      outputSchema: FORMAT_LML_OUTPUT_SCHEMA,
      annotations: READ_ONLY,
      async execute(rawInput) {
        const input = requireObject(rawInput)
        rejectUnknownArguments(input, ['profile', 'format'])
        const { compiled } = await compileFromInput(input)
        return { lml: profileToLml(loadProfileCompiled(compiled)) }
      },
    },
  ]
}

/* ------------------------------------------------------------------ */
/* WebMCP registration (feature detection across the evolving APIs)    */
/* ------------------------------------------------------------------ */

export type WebMcpSurface =
  | 'navigator.modelContext'
  | 'document.modelContext'
  | 'window.toolManager'
  | 'provideContext'
  | null

export interface WebMcpRegistration {
  /** The WebMCP surface the tools were registered on, or null when none
   * was present or registration was rejected. */
  surface: WebMcpSurface
  /** The names of the tools registered (empty when nothing was registered). */
  tools: string[]
  /** Unregisters the tools; safe to call when nothing was registered and
   * idempotent. Never throws. */
  unregister(): Promise<void>
}

interface ModelContextLike {
  registerTool?: (
    tool: unknown,
    options?: { signal?: AbortSignal },
  ) => unknown
  unregisterTool?: (name: string) => unknown
  provideContext?: (context: { tools: unknown[] }) => unknown
}

interface ToolManagerLike {
  registerTool?: (tool: unknown) => unknown
  unregisterTool?: (name: string) => unknown
  provideContext?: (context: { tools: unknown[] }) => unknown
}

export interface WebMcpHost {
  navigator?: { modelContext?: ModelContextLike }
  document?: { modelContext?: ModelContextLike }
  window?: { toolManager?: ToolManagerLike }
}

export interface WebMcpRegisterOptions extends WebMcpOptions {
  /** The tools to register; defaults to createWebMcpTools(options). */
  tools?: WebMcpTool[]
  /** The WebMCP host to feature-detect on; defaults to globalThis. */
  host?: WebMcpHost
}

function defaultHost(): WebMcpHost {
  const scope = globalThis as unknown as {
    navigator?: { modelContext?: ModelContextLike }
    document?: { modelContext?: ModelContextLike }
    window?: { toolManager?: ToolManagerLike }
  }
  return {
    navigator: scope.navigator,
    document: scope.document,
    window: scope.window,
  }
}

type DetectedSurface =
  | { surface: 'navigator.modelContext'; kind: 'register'; api: ModelContextLike }
  | { surface: 'document.modelContext'; kind: 'register'; api: ModelContextLike }
  | { surface: 'window.toolManager'; kind: 'toolManager'; api: ToolManagerLike }
  | { surface: 'provideContext'; kind: 'provide'; api: ModelContextLike | ToolManagerLike }

function detectSurface(host: WebMcpHost): DetectedSurface | null {
  const navigatorContext = host.navigator?.modelContext
  if (navigatorContext && typeof navigatorContext.registerTool === 'function') {
    return { surface: 'navigator.modelContext', kind: 'register', api: navigatorContext }
  }
  const documentContext = host.document?.modelContext
  if (documentContext && typeof documentContext.registerTool === 'function') {
    return { surface: 'document.modelContext', kind: 'register', api: documentContext }
  }
  const toolManager = host.window?.toolManager
  if (toolManager && typeof toolManager.registerTool === 'function') {
    return { surface: 'window.toolManager', kind: 'toolManager', api: toolManager }
  }
  if (navigatorContext && typeof navigatorContext.provideContext === 'function') {
    return { surface: 'provideContext', kind: 'provide', api: navigatorContext }
  }
  if (documentContext && typeof documentContext.provideContext === 'function') {
    return { surface: 'provideContext', kind: 'provide', api: documentContext }
  }
  if (toolManager && typeof toolManager.provideContext === 'function') {
    return { surface: 'provideContext', kind: 'provide', api: toolManager }
  }
  return null
}

/** The flat ModelContextTool shape (navigator/document modelContext
 * registerTool and provideContext) with the MCP-style annotations. */
function flatTool(tool: WebMcpTool) {
  return {
    name: tool.name,
    title: tool.title,
    description: tool.description,
    inputSchema: tool.inputSchema,
    outputSchema: tool.outputSchema,
    annotations: { ...tool.annotations },
    execute: (input: ToolInput, options?: ToolExecuteOptions) =>
      tool.execute(input ?? {}, options),
  }
}

/** The current WebMCP draft's ToolManagerTool shape: the description and
 * schemas live under naturalLanguageProperties, annotations are the
 * effect/outputTrust/audience hints, and the AbortSignal unregisters. */
function toolManagerTool(tool: WebMcpTool, signal: AbortSignal) {
  return {
    name: tool.name,
    naturalLanguageProperties: {
      title: tool.title,
      description: tool.description,
      inputSchema: tool.inputSchema,
      outputSchema: tool.outputSchema,
      annotations: {
        effectHint: 'none',
        outputTrustHint: 'trusted',
        audienceHint: 'developer',
      },
    },
    signal,
    execute: (input: ToolInput, options?: ToolExecuteOptions) =>
      tool.execute(input ?? {}, options),
  }
}

function noopRegistration(): WebMcpRegistration {
  return {
    surface: null,
    tools: [],
    async unregister() {},
  }
}

/** Registers the WebMCP tools on whichever WebMCP surface the browser
 * exposes. Never throws: when no surface is present (or registration is
 * rejected) it returns a no-op handle. */
export async function registerWebMcpTools(
  options: WebMcpRegisterOptions = {},
): Promise<WebMcpRegistration> {
  let detected: DetectedSurface | null = null
  try {
    detected = detectSurface(options.host ?? defaultHost())
  } catch {
    return noopRegistration()
  }
  if (!detected) return noopRegistration()

  const tools = options.tools ?? createWebMcpTools(options)
  const cleanups: Array<() => unknown> = []

  const addToolCleanups = (
    api: ModelContextLike | ToolManagerLike,
    name: string,
    controller: AbortController,
    result: unknown,
  ) => {
    cleanups.push(() => controller.abort())
    const handle = result as { unregister?: unknown } | null | undefined
    if (handle && typeof handle.unregister === 'function') {
      cleanups.push(() => (handle as { unregister: () => unknown }).unregister())
    }
    if (typeof api.unregisterTool === 'function') {
      const unregisterTool = api.unregisterTool.bind(api)
      cleanups.push(() => unregisterTool(name))
    }
  }

  try {
    if (detected.kind === 'provide') {
      const api = detected.api
      const provideContext = api.provideContext!.bind(api)
      await provideContext({ tools: tools.map(flatTool) })
      cleanups.push(async () => {
        if (typeof api.unregisterTool === 'function') {
          for (const tool of tools) await api.unregisterTool(tool.name)
        } else {
          await provideContext({ tools: [] })
        }
      })
    } else if (detected.kind === 'toolManager') {
      const api = detected.api
      for (const tool of tools) {
        const controller = new AbortController()
        const result = await api.registerTool!(toolManagerTool(tool, controller.signal))
        addToolCleanups(api, tool.name, controller, result)
      }
    } else {
      const api = detected.api
      const registerTool = api.registerTool!.bind(api)
      for (const tool of tools) {
        const controller = new AbortController()
        const result = await registerTool(flatTool(tool), { signal: controller.signal })
        addToolCleanups(api, tool.name, controller, result)
      }
    }
  } catch {
    // Registration is best-effort: a WebMCP surface that rejects the
    // tools must never break the page. Undo whatever was registered.
    for (const cleanup of cleanups.slice().reverse()) {
      try {
        await cleanup()
      } catch {
        // ignore cleanup failures
      }
    }
    return noopRegistration()
  }

  let unregistered = false
  return {
    surface: detected.surface,
    tools: tools.map((tool) => tool.name),
    async unregister() {
      if (unregistered) return
      unregistered = true
      for (const cleanup of cleanups.slice().reverse()) {
        try {
          await cleanup()
        } catch {
          // ignore cleanup failures
        }
      }
    },
  }
}

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import {
  Engine,
  loadProfile,
  ResolutionError,
  SequenceExhaustedError,
  BUILTIN_SEQUENCE_SPECS,
  Formatters,
  type Element,
  type Label,
  type Profile,
} from '../lib/kaleidl-engine'
import { ensureLmlParser, loadLml } from '../lib/lml'
import { loadWasmCore } from '../lib/wasm-engine'
import type { WasmCore, WasmSession } from '../lib/kaleidl-engine'
import { profileToLml } from '../lib/lml-writer'
import { profileRecipes, type ProfileRecipe } from '../lib/profile-recipes'
import { PRESETS, FLAVOR_PRESET_PREFIX, type Preset } from '../lib/presets'
import { TEMPLATES } from '../lib/templates'
import {
  encodeShareToken,
  decodeShareToken,
  parsePlaygroundHash,
  resolvePresetId,
} from '../lib/playground-share'
import { useCldrData } from 'rhoella'
import { registerWebMcpTools } from '../lib/webmcp'

// The sealed CLDR plural tables the catalog selectors resolve through:
// the two artifacts the playground needs (the manifest seal and the
// plural rules) are served from public/rhoella-cldr/. Fetched once and
// attached through rhoella's reader — and, when the wasm core is ready,
// registered with it from memory (kaleidl/kaleidl-rs#102), so the
// conformance core resolves the plural selectors itself instead of
// falling back. A selector that needs a category before the fetch lands
// fails loudly (CldrError), never silently.
const cldrReady = ref(false)
const CLDR_ARTIFACTS = ['manifest.json', 'plural-rules.json']
let cldrTexts: Record<string, string> | null = null
function attachCldrToCore(core: WasmCore | null) {
  if (!core || !cldrTexts) return
  try {
    core.loadCldrData(cldrTexts['manifest.json'], {
      'plural-rules.json': cldrTexts['plural-rules.json'],
    })
  } catch {
    // A package predating the loader: the TS fallback serves those presets.
  }
}
async function ensureCldr() {
  if (cldrReady.value) return
  try {
    const texts: Record<string, string> = {}
    await Promise.all(
      CLDR_ARTIFACTS.map(async (artifact) => {
        const response = await fetch(`${import.meta.env.BASE_URL}rhoella-cldr/${artifact}`)
        if (!response.ok) throw new Error(`${artifact}: ${response.status}`)
        texts[artifact] = await response.text()
      }),
    )
    useCldrData((artifact: string) => texts[artifact] ?? '')
    cldrTexts = texts
    attachCldrToCore(wasmCore)
    cldrReady.value = true
  } catch {
    // Leave the loader detached: the engine raises CldrError naming the
    // missing data rather than mis-resolving a plural.
  }
}
void ensureCldr()

/* The conformance core in the browser (kaleidl/kaleidl.github.io#115):
   the kaleidl-rs engine compiled to WebAssembly, loaded on mount. When
   it is ready the label pass runs through it; the TypeScript port
   stays the fallback where WebAssembly is unavailable. */
const coreState = ref<'loading' | 'ready' | 'unavailable'>('loading')
const coreVersion = ref('')
let wasmCore: WasmCore | null = null
/* Profile text -> its compiled form, so an edit of the document tree (or a
 * re-render of the same profile) never pays the grammar again. */
const compiledProfiles = new Map<string, string>()

/* The relabel sessions (kaleidl/kaleidl-rs#91): one per profile + vocabulary,
 * each holding the document it last labeled as JSON. An edit of the tree
 * that changes one subtree is handed to the session's `relabel` — only
 * that subtree is walked again — and a new profile, vocabulary or shape
 * starts a fresh session. The TypeScript port's engine relabels the same
 * way when the wasm core is unavailable. */
interface RelabelSession {
  session: WasmSession
  treeJson: string
}
const wasmSessions = new Map<string, RelabelSession>()
const tsEngines = new Map<string, { engine: Engine; treeJson: string }>()
const SESSION_CAP = 8

/* The one subtree that changed between two trees (kaleidl/kaleidl-rs#91):
 * the child-index path of the deepest node that differs alone among its
 * siblings, or null when the trees are the same. Several changes at once
 * replace their common ancestor, which relabel handles like any subtree. */
function findEdit(
  before: any,
  after: any,
): { path: number[]; subtree: any } | null {
  if (JSON.stringify(before) === JSON.stringify(after)) return null
  const path: number[] = []
  let x = before
  let y = after
  for (;;) {
    const xc: any[] = Array.isArray(x?.children) ? x.children : []
    const yc: any[] = Array.isArray(y?.children) ? y.children : []
    if (xc.length === yc.length) {
      const changed = xc
        .map((child, index) => (JSON.stringify(child) === JSON.stringify(yc[index]) ? -1 : index))
        .filter((index) => index >= 0)
      if (changed.length === 1) {
        path.push(changed[0])
        x = xc[changed[0]]
        y = yc[changed[0]]
        continue
      }
    }
    return { path, subtree: y }
  }
}

function elementAt(tree: Element, path: number[]): Element {
  let node = tree
  for (const index of path) node = node.children[index]
  return node
}
void loadWasmCore().then((core) => {
  if (!core) {
    coreState.value = 'unavailable'
    return
  }
  wasmCore = core
  coreVersion.value = core.version
  attachCldrToCore(core)
  coreState.value = 'ready'
})
const engineBadge = computed(() =>
  coreState.value === 'ready'
    ? `wasm · core ${coreVersion.value}`
    : coreState.value === 'loading'
      ? 'ts (loading wasm core)'
      : 'ts',
)

interface Row {
  id: string
  type: string
  value: string
  reference: string
}

interface ViewRow {
  depth: number
  type: string
  id: string
  label: Label | null
}

interface Failure {
  name: string
  message: string
}

interface Result {
  rows: Row[]
  view: ViewRow[]
  failure: Failure | null
  count: number
  profileSummary: string
  /** The engine that served this walk: `wasm · core x.y.z` or `ts`. */
  engine?: string
}

type Format = 'yaml' | 'lml'
type Snapshot = { format: Format; profile: string; tree: string; vocabulary: string }

/* ------------------------------------------------------------------ */
/* State: presets, templates, the three panes, the loaded snapshot.   */
/* ------------------------------------------------------------------ */

const profileFormat = ref<Format>('yaml')
const parserState = ref<'idle' | 'loading' | 'ready'>('idle')
const converting = ref(false)

const activeId = ref<string>(PRESETS[0].id)
const templateId = ref<string | null>(null)

const profileText = ref(PRESETS[0].profile)
const treeText = ref(PRESETS[0].tree)
const vocabText = ref(PRESETS[0].vocabulary)

/* The snapshot of the realization last loaded from a preset, template or
   shared link: the Reset target and the base for the Edited marker. */
const loaded = ref<Snapshot | null>({
  format: 'yaml',
  profile: PRESETS[0].profile,
  tree: PRESETS[0].tree,
  vocabulary: PRESETS[0].vocabulary,
})

/* The "start from a template" choice. */
const selectedTemplate = ref(TEMPLATES[0].id)

/* The Metanorma flavors (kaleidl/kaleidl.github.io#167): 36 real profiles
   in both realizations. They load lazily so the initial bundle carries
   only the core presets; a #preset=metanorma-<flavor> link loads the
   group on demand. */
const flavorPresets = ref<Preset[]>([])
const flavorState = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
const allPresets = computed<Preset[]>(() => [...PRESETS, ...flavorPresets.value])
let flavorLoad: Promise<void> | null = null

function loadFlavorPresets(): Promise<void> {
  if (!flavorLoad) {
    flavorState.value = 'loading'
    flavorLoad = import('../lib/flavor-presets')
      .then((module) => {
        flavorPresets.value = module.FLAVOR_PRESETS
        flavorState.value = 'ready'
      })
      .catch(() => {
        flavorState.value = 'error'
        flavorLoad = null
      })
  }
  return flavorLoad
}

const activePreset = computed(() => allPresets.value.find((p) => p.id === activeId.value) ?? null)
const activeTemplate = computed(() =>
  templateId.value ? TEMPLATES.find((t) => t.id === templateId.value) ?? null : null,
)
const activeSource = computed<Preset | null>(() => activePreset.value ?? activeTemplate.value)

const activeDescription = computed(() => {
  if (activePreset.value) return activePreset.value.description
  if (activeTemplate.value) return activeTemplate.value.description
  return 'A custom profile — edit the panes and the preview updates live.'
})

const isEdited = computed(() => {
  const snapshot = loaded.value
  if (!snapshot) return false
  return (
    profileText.value !== snapshot.profile ||
    treeText.value !== snapshot.tree ||
    vocabText.value !== snapshot.vocabulary
  )
})
const canReset = computed(() => !!loaded.value && isEdited.value)

const notice = ref<string | null>(null)
const syntaxHint = ref<string | null>(null)
const shareStatus = ref<string | null>(null)
const copiedPane = ref<string | null>(null)
const recipeLang = ref<ProfileRecipe['id']>('ruby')
const copiedRecipe = ref(false)

function realizationOf(source: Preset, format: Format): string | null {
  return format === 'lml' ? source.profileLml ?? null : source.profile
}

function applyPreset(id: string) {
  const preset = allPresets.value.find((p) => p.id === id)
  if (!preset) return
  activeId.value = preset.id
  templateId.value = null
  const format: Format = preset.format ?? 'yaml'
  const profile = realizationOf(preset, format) ?? preset.profile
  profileFormat.value = format
  profileText.value = profile
  treeText.value = preset.tree
  vocabText.value = preset.vocabulary
  loaded.value = { format, profile, tree: preset.tree, vocabulary: preset.vocabulary }
  syntaxHint.value = null
  notice.value = null
}

function applyTemplate(id: string) {
  const template = TEMPLATES.find((t) => t.id === id)
  if (!template) return
  activeId.value = 'custom'
  templateId.value = template.id
  profileFormat.value = 'yaml'
  profileText.value = template.profile
  treeText.value = template.tree
  vocabText.value = template.vocabulary
  loaded.value = {
    format: 'yaml',
    profile: template.profile,
    tree: template.tree,
    vocabulary: template.vocabulary,
  }
  syntaxHint.value = null
  notice.value = null
}

async function choosePreset(id: string) {
  if (id === activeId.value && templateId.value === null) return
  if (isEdited.value && typeof window !== 'undefined') {
    if (!window.confirm('Discard your edits and load this preset?')) return
  }
  if (!allPresets.value.some((p) => p.id === id)) {
    await loadFlavorPresets()
    if (!allPresets.value.some((p) => p.id === id)) {
      notice.value = 'The Metanorma flavor presets could not be loaded — browse /flavors instead.'
      return
    }
  }
  applyPreset(id)
}

function resetToLoaded() {
  const snapshot = loaded.value
  if (!snapshot) return
  profileFormat.value = snapshot.format
  profileText.value = snapshot.profile
  treeText.value = snapshot.tree
  vocabText.value = snapshot.vocabulary
  syntaxHint.value = null
}

/* Picking the other realization of the same profile: only when the text is
   still the unedited realization. When it has been edited the text is not
   silently overwritten — the hint says how to switch. */
function switchFormat(next: Format) {
  if (next === profileFormat.value) return
  const source = activeSource.value
  if (source && source.profileLml) {
    const current = realizationOf(source, profileFormat.value)
    if (current !== null && profileText.value === current) {
      const target = realizationOf(source, next)
      if (target !== null) {
        profileFormat.value = next
        profileText.value = target
        if (loaded.value) {
          loaded.value = { ...loaded.value, format: next, profile: target }
        }
        syntaxHint.value = null
        return
      }
    }
    syntaxHint.value = `The profile has been edited — Reset to the preset to switch to its ${next.toUpperCase()} realization.`
    return
  }
  // Custom text (not from a template): the toggle only changes the parser.
  profileFormat.value = next
  syntaxHint.value = null
}

/* Conversion: the YAML profile to the canonical LML realization (via the
   vendored profileToLml), or an LML profile rewritten in canonical form. */
async function convertProfile() {
  if (converting.value) return
  converting.value = true
  try {
    if (profileFormat.value === 'yaml') {
      const lml = profileToLml(loadProfile(profileText.value))
      profileText.value = lml
      profileFormat.value = 'lml'
      syntaxHint.value = null
      notice.value = 'Converted the YAML profile to LML (canonical form).'
    } else {
      await ensureLmlParser()
      parserState.value = 'ready'
      const profile = await loadLml(profileText.value)
      profileText.value = profileToLml(profile)
      notice.value = 'Rewrote the LML profile in canonical form.'
    }
  } catch (e) {
    const failure = failureOf(e)
    notice.value = `Could not convert: ${failure.name}: ${failure.message}`
  } finally {
    converting.value = false
  }
}

/* ------------------------------------------------------------------ */
/* Draft autosave + share/load on mount.                              */
/* ------------------------------------------------------------------ */

const DRAFT_KEY = 'kaleidl.playground.draft'

interface Draft {
  version: 1
  activeId: string
  templateId: string | null
  format: Format
  profile: string
  tree: string
  vocabulary: string
  loaded: Snapshot | null
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function restoreDraft(draft: Draft) {
  activeId.value = isString(draft.activeId) ? resolvePresetId(draft.activeId) : 'custom'
  templateId.value = isString(draft.templateId) ? draft.templateId : null
  profileFormat.value = draft.format === 'lml' ? 'lml' : 'yaml'
  if (isString(draft.profile)) profileText.value = draft.profile
  if (isString(draft.tree)) treeText.value = draft.tree
  if (isString(draft.vocabulary)) vocabText.value = draft.vocabulary
  loaded.value =
    draft.loaded && isString(draft.loaded.profile) && isString(draft.loaded.tree) &&
    isString(draft.loaded.vocabulary)
      ? {
          format: draft.loaded.format === 'lml' ? 'lml' : 'yaml',
          profile: draft.loaded.profile,
          tree: draft.loaded.tree,
          vocabulary: draft.loaded.vocabulary,
        }
      : null
}

let saveTimer: ReturnType<typeof setTimeout> | undefined
watch(
  [activeId, templateId, profileFormat, profileText, treeText, vocabText, loaded],
  () => {
    if (typeof window === 'undefined') return
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      try {
        const draft: Draft = {
          version: 1,
          activeId: activeId.value,
          templateId: templateId.value,
          format: profileFormat.value,
          profile: profileText.value,
          tree: treeText.value,
          vocabulary: vocabText.value,
          loaded: loaded.value,
        }
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
      } catch {
        // private mode / storage full: the playground still works unsaved
      }
    }, 300)
  },
  { deep: true },
)

onMounted(async () => {
  const hash = parsePlaygroundHash(window.location.hash)
  if (hash?.kind === 'share') {
    const state = await decodeShareToken(hash.token)
    if (state) {
      activeId.value = 'custom'
      templateId.value = null
      profileFormat.value = state.format
      profileText.value = state.profile
      treeText.value = state.tree
      vocabText.value = state.vocabulary
      loaded.value = null
      notice.value = 'Loaded from a shared link.'
      return
    }
    notice.value = 'The shared link could not be read — showing the saved draft instead.'
  }
  if (hash?.kind === 'preset') {
    const presetId = resolvePresetId(hash.id)
    if (allPresets.value.some((p) => p.id === presetId)) {
      applyPreset(presetId)
      return
    }
    if (presetId.startsWith(FLAVOR_PRESET_PREFIX)) {
      await loadFlavorPresets()
      if (allPresets.value.some((p) => p.id === presetId)) {
        applyPreset(presetId)
        return
      }
    }
    if (TEMPLATES.some((t) => t.id === presetId)) {
      applyTemplate(presetId)
      return
    }
  }
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return
    const draft = JSON.parse(raw) as Draft
    if (draft && draft.version === 1 && isString(draft.profile) && isString(draft.tree)) {
      restoreDraft(draft)
      if (activeId.value.startsWith(FLAVOR_PRESET_PREFIX)) void loadFlavorPresets()
    }
  } catch {
    // leave the default preset
  }
})

/* WebMCP (kaleidl/kaleidl.github.io#200): register the five read-only
   browser tools on whichever WebMCP surface is present — the wasm core
   the playground loads serves them, lazily loaded on the first tool
   call. A browser without WebMCP sees no change; the tools unregister
   when the island unmounts. */
let webMcpTeardown: (() => Promise<void>) | null = null
let webMcpUnmounted = false
onMounted(() => {
  void registerWebMcpTools()
    .then((handle) => {
      if (webMcpUnmounted) return handle.unregister()
      webMcpTeardown = () => handle.unregister()
      return undefined
    })
    .catch(() => {
      // Registration is best-effort; the playground is unaffected.
    })
})
onUnmounted(() => {
  webMcpUnmounted = true
  void webMcpTeardown?.()
})

/* ------------------------------------------------------------------ */
/* Save & share: permalink, download, upload, copy.                   */
/* ------------------------------------------------------------------ */

function currentState() {
  return {
    format: profileFormat.value,
    profile: profileText.value,
    tree: treeText.value,
    vocabulary: vocabText.value,
  }
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

async function copyShareLink() {
  if (typeof window === 'undefined') return
  const token = await encodeShareToken(currentState())
  const url = `${window.location.origin}${window.location.pathname}#p=${token}`
  const copied = await copyToClipboard(url)
  try {
    window.history.replaceState(null, '', `#p=${token}`)
  } catch {
    // history is unavailable in some sandboxes; the copy still works
  }
  shareStatus.value = copied
    ? url.length > 32000
      ? 'Share link copied — it is long; Download profile is better for profiles this size.'
      : 'Share link copied.'
    : 'Could not reach the clipboard — the link is now in the address bar.'
  window.setTimeout(() => {
    shareStatus.value = null
  }, 6000)
}

function download(filename: string, text: string, type = 'text/plain') {
  const blob = new Blob([text], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function downloadProfile() {
  const extension = profileFormat.value === 'lml' ? 'lml' : 'yaml'
  download(`profile.${extension}`, profileText.value)
}

function downloadBundle() {
  const bundle = JSON.stringify(currentState(), null, 2) + '\n'
  download('playground.json', bundle, 'application/json')
}

async function onFilePicked(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const text = await file.text()
  input.value = ''
  const name = file.name.toLowerCase()
  if (name.endsWith('.lml') || name.endsWith('.ladl')) {
    activeId.value = 'custom'
    templateId.value = null
    loaded.value = null
    profileFormat.value = 'lml'
    profileText.value = text
    notice.value = `Loaded profile ${file.name} (LML).`
  } else if (name.endsWith('.yaml') || name.endsWith('.yml')) {
    activeId.value = 'custom'
    templateId.value = null
    loaded.value = null
    profileFormat.value = 'yaml'
    profileText.value = text
    notice.value = `Loaded profile ${file.name} (YAML).`
  } else if (name.endsWith('.json')) {
    try {
      const parsed = JSON.parse(text)
      if (parsed && typeof parsed === 'object' && typeof parsed.profile === 'string' && typeof parsed.tree === 'string') {
        activeId.value = 'custom'
        templateId.value = null
        loaded.value = null
        profileFormat.value = parsed.format === 'lml' ? 'lml' : 'yaml'
        profileText.value = parsed.profile
        treeText.value = parsed.tree
        vocabText.value =
          typeof parsed.vocabulary === 'string'
            ? parsed.vocabulary
            : parsed.vocabulary
              ? JSON.stringify(parsed.vocabulary, null, 2)
              : '{}'
        notice.value = `Loaded bundle ${file.name}.`
      } else if (parsed && typeof parsed === 'object' && typeof parsed.type === 'string' && typeof parsed.id === 'string') {
        treeText.value = text
        notice.value = `Loaded document tree ${file.name}.`
      } else {
        notice.value = `Unrecognised JSON file ${file.name}.`
      }
    } catch {
      notice.value = `Could not parse ${file.name} as JSON.`
    }
  } else {
    notice.value = `Unsupported file type: ${file.name}.`
  }
}

async function copyPane(which: 'profile' | 'tree' | 'vocabulary') {
  const text =
    which === 'profile' ? profileText.value : which === 'tree' ? treeText.value : vocabText.value
  const copied = await copyToClipboard(text)
  copiedPane.value = copied ? which : null
  if (copied && typeof window !== 'undefined') {
    window.setTimeout(() => {
      if (copiedPane.value === which) copiedPane.value = null
    }, 1500)
  }
}

const recipes = computed(() => profileRecipes(profileText.value, profileFormat.value))
const activeRecipe = computed(
  () => recipes.value.find((recipe) => recipe.id === recipeLang.value) ?? recipes.value[0],
)

async function copyRecipe() {
  if (!activeRecipe.value) return
  const copied = await copyToClipboard(activeRecipe.value.code)
  copiedRecipe.value = copied
  if (copied && typeof window !== 'undefined') {
    window.setTimeout(() => {
      copiedRecipe.value = false
    }, 1500)
  }
}

function prettyTree() {
  try {
    treeText.value = JSON.stringify(JSON.parse(treeText.value), null, 2) + '\n'
  } catch {
    // leave the text; the failure banner reports the JSON error
  }
}

/* ------------------------------------------------------------------ */
/* Editing helpers: line numbers, tab key.                            */
/* ------------------------------------------------------------------ */

const profileGutter = ref<HTMLElement | null>(null)

const profileLineNumbers = computed(() => {
  const count = profileText.value.split('\n').length
  let out = ''
  for (let i = 1; i <= count; i++) out += i === count ? String(i) : `${i}\n`
  return out
})

function syncProfileScroll(event: Event) {
  const el = event.target as HTMLTextAreaElement
  if (profileGutter.value) profileGutter.value.scrollTop = el.scrollTop
}

function onProfileKeydown(event: KeyboardEvent) {
  if (event.key !== 'Tab' || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return
  const el = event.target as HTMLTextAreaElement
  event.preventDefault()
  const start = el.selectionStart
  const end = el.selectionEnd
  profileText.value = profileText.value.slice(0, start) + '  ' + profileText.value.slice(end)
  void nextTick(() => {
    el.selectionStart = el.selectionEnd = start + 2
  })
}

/* ------------------------------------------------------------------ */
/* Engine walk (existing).                                            */
/* ------------------------------------------------------------------ */

function failureOf(e: unknown): Failure {
  if (e instanceof ResolutionError) return { name: 'ResolutionError', message: e.message }
  if (e instanceof SequenceExhaustedError) return { name: 'SequenceExhaustedError', message: e.message }
  if (typeof e === 'string') return { name: 'ParseError', message: e }
  if (e instanceof Error) return { name: e.name || 'Error', message: e.message }
  return { name: 'Error', message: String(e) }
}

function toElement(node: any, types: Map<string, string>): Element {
  if (node == null || typeof node !== 'object' || Array.isArray(node)) {
    throw new Error('every document tree node must be an object carrying string "type" and "id" fields')
  }
  if (typeof node.type !== 'string' || typeof node.id !== 'string') {
    throw new Error(
      `a document tree node needs string "type" and "id" fields: ${JSON.stringify(node)}`,
    )
  }
  types.set(node.id, node.type)
  const element: Element = {
    type: node.type,
    id: node.id,
    context: node.context,
    children: (node.children ?? []).map((child: any) => toElement(child, types)),
  }
  if (node.number != null) element.number = node.number
  if (node.target != null) element.target = node.target
  return element
}

function flattenView(
  el: Element,
  depth: number,
  labels: Map<string, Label>,
  out: ViewRow[],
): void {
  out.push({ depth, type: el.type, id: el.id, label: labels.get(el.id) ?? null })
  for (const child of el.children ?? []) flattenView(child, depth + 1, labels, out)
}

/* The shared walk: one engine, one label pass, for either profile
   syntax. Only profile *loading* differs between YAML and LML. When the
   wasm core is ready (kaleidl/kaleidl.github.io#115) the label pass runs
   through it — the kaleidl-rs engine compiled to WebAssembly, the same
   code every runtime ships — with the TypeScript port as the fallback. */
function labelWithProfile(
  profile: Profile,
  treeJson: string,
  vocabJson: string,
  profileSource?: string,
): Result {
  const rows: Row[] = []
  const view: ViewRow[] = []
  const vocabulary: Record<string, string> = {}
  const rawVocab = vocabJson.trim()
  if (rawVocab) {
    const parsed = JSON.parse(rawVocab)
    if (
      parsed == null || typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      Object.values(parsed).some((v) => typeof v !== 'string')
    ) {
      throw new Error(
        'the vocabulary pane must hold a JSON object that maps vocabulary keys to strings',
      )
    }
    Object.assign(vocabulary, parsed)
  }
  const types = new Map<string, string>()
  const parsedTree = JSON.parse(treeJson)
  const tree = toElement(parsedTree, types)
  const sessionKey = `${profileSource ?? ''}\u0000${vocabJson}`
  let labels: Map<string, Label> | null = null
  let engineUsed = 'ts'
  let relabeled = false
  if (wasmCore && profileSource !== undefined) {
    try {
      // The profile is compiled once per distinct text (kaleidl/kaleidl-rs#92):
      // every later edit of the tree — or re-render of the same profile —
      // labels from the compiled form and skips the grammar.
      let compiled = compiledProfiles.get(profileSource)
      if (compiled === undefined) {
        compiled = wasmCore.compileProfile(profileSource)
        if (compiledProfiles.size >= 64) compiledProfiles.clear()
        compiledProfiles.set(profileSource, compiled)
      }
      // A session over the same profile and vocabulary relabels the one
      // subtree that changed (kaleidl/kaleidl-rs#91); anything else labels
      // the whole tree and starts a session.
      let walk
      const held = wasmSessions.get(sessionKey)
      const edit = held && findEdit(JSON.parse(held.treeJson), parsedTree)
      if (held && edit === null) {
        walk = held.session.result()
        relabeled = true
      } else if (held && edit) {
        walk = held.session.relabel(edit.path, toElement(edit.subtree, types))
        held.treeJson = treeJson
        relabeled = true
      } else {
        const session = wasmCore.session(compiled, tree, vocabulary)
        if (wasmSessions.size >= SESSION_CAP) wasmSessions.clear()
        wasmSessions.set(sessionKey, { session, treeJson })
        walk = session.result()
      }
      labels = new Map()
      for (const label of walk) {
        if (label.contentElement) labels.set(label.contentElement, label)
      }
      engineUsed = `wasm · core ${coreVersion.value}${relabeled ? ' · relabeled' : ''}`
    } catch (e) {
      // The CLDR package is registered with the core from the site's
      // fetched tables once they land (kaleidl/kaleidl-rs#102); a plural
      // selector that needs them before that — or on a package predating
      // the loader — throws CldrError, and the walk falls back to the
      // TypeScript port, which reads the same fetched tables. Every other
      // failure is the profile's own error.
      if (!String(e).includes('CLDR')) throw e
      labels = null
    }
  }
  if (labels === null) {
    // The TypeScript port relabels the same way: the engine keeps the tree
    // it labeled, so an edit of one subtree is `relabel(path, subtree)`.
    const held = tsEngines.get(sessionKey)
    const edit = held && findEdit(JSON.parse(held.treeJson), parsedTree)
    let engine: Engine
    if (held && edit === null) {
      engine = held.engine
      relabeled = true
    } else if (held && edit) {
      held.engine.relabel(edit.path, elementAt(tree, edit.path))
      held.treeJson = treeJson
      engine = held.engine
      relabeled = true
    } else {
      engine = new Engine(
        profile,
        Object.keys(vocabulary).length ? vocabulary : undefined,
      )
      engine.label(tree)
      if (tsEngines.size >= SESSION_CAP) tsEngines.clear()
      tsEngines.set(sessionKey, { engine, treeJson })
    }
    labels = engine.labels as Map<string, Label>
  }
  for (const [id, label] of labels) {
    rows.push({ id, type: types.get(id) ?? '', value: label.value, reference: label.reference })
  }
  flattenView(tree, 0, labels, view)
  const order = [
    'LabelStyle', 'LabelContext', 'Labeller', 'LabelTemplate',
    'NumericSequence', 'CharacterSequence', 'ContentElement', 'Label',
  ]
  const counts = new Map<string, number>()
  for (const instance of Object.values(profile.instances)) {
    counts.set(instance.type, (counts.get(instance.type) ?? 0) + 1)
  }
  const parts = [...counts.entries()]
    .sort((a, b) => {
      const ia = order.indexOf(a[0])
      const ib = order.indexOf(b[0])
      if (ia !== -1 || ib !== -1) return (ia === -1 ? order.length : ia) - (ib === -1 ? order.length : ib)
      return a[0].localeCompare(b[0])
    })
    .map(([type, n]) => `${n} ${type}${n === 1 ? '' : 's'}`)
  const total = Object.keys(profile.instances).length
  const profileSummary = `${total} instance${total === 1 ? '' : 's'} — ${parts.join(', ')}`
  return { rows, view, failure: null, count: rows.length, profileSummary, engine: engineUsed }
}

/* YAML profiles parse in-process, synchronously. */
const result = computed<Result>(() => {
  // Re-evaluate when the CLDR data lands so a plural selector that failed
  // before the fetch resolves once the tables are attached, and when the
  // wasm core finishes loading so the walk re-runs through it.
  void cldrReady.value
  void coreState.value
  try {
    return labelWithProfile(
      loadProfile(profileText.value),
      treeText.value,
      vocabText.value,
      profileText.value,
    )
  } catch (e) {
    return { rows: [], view: [], failure: failureOf(e), count: 0, profileSummary: '' }
  }
})

/* LML profiles parse through the wasm parser. It lazy-loads on the
   first LML activation; afterwards every edit re-parses on the loaded
   runtime. Errors — parser load or LML parse — surface through the
   same failure display as the YAML path. */
const lmlResult = ref<Result>({ rows: [], view: [], failure: null, count: 0, profileSummary: '' })

let lmlRun = 0
watch([profileFormat, profileText, treeText, vocabText, coreState], async ([format]) => {
  if (format !== 'lml') return
  const run = ++lmlRun
  if (parserState.value !== 'ready') parserState.value = 'loading'
  try {
    await ensureLmlParser()
    parserState.value = 'ready'
    const profile = await loadLml(profileText.value)
    if (run === lmlRun) {
      lmlResult.value = labelWithProfile(
        profile,
        treeText.value,
        vocabText.value,
        profileText.value,
      )
    }
  } catch (e) {
    if (parserState.value !== 'ready') parserState.value = 'idle'
    if (run === lmlRun) {
      lmlResult.value = { rows: [], view: [], failure: failureOf(e), count: 0, profileSummary: '' }
    }
  }
})

const display = computed<Result>(() =>
  profileFormat.value === 'lml' ? lmlResult.value : result.value,
)

const statusText = computed(() => {
  if (display.value.failure) {
    return `${display.value.failure.name}: ${display.value.failure.message}`
  }
  const n = display.value.count
  return `Live · ${n} label${n === 1 ? '' : 's'} resolved`
})

/* Facet palette: structure in cyan, annex and bibliography furniture in
   amber, floats (figures, tables, formulas) in magenta, notes and
   examples in soft chalk. */
const TYPE_CLASS: Record<string, string> = {
  clause: 'text-facet-cyan',
  subclause: 'text-facet-cyan',
  introduction: 'text-facet-cyan',
  list: 'text-facet-cyan',
  list_item_unordered: 'text-facet-cyan',
  list_item_ordered_level1: 'text-facet-cyan',
  list_item_ordered_level2: 'text-facet-cyan',
  list_item_ordered_level3: 'text-facet-cyan',
  list_item_ordered_level4: 'text-facet-cyan',
  footnote: 'text-facet-cyan',
  annex: 'text-facet-amber',
  bibliography: 'text-facet-amber',
  bibliography_item: 'text-facet-amber',
  figure: 'text-facet-magenta',
  subfigure: 'text-facet-magenta',
  table: 'text-facet-magenta',
  formula: 'text-facet-magenta',
  note: 'text-chalk-soft',
  example: 'text-chalk-soft',
}

const colorOfType = (type: string) => TYPE_CLASS[type] ?? 'text-chalk'

/* Sequence explorer: positions 1..12 of every built-in sequence, drawn
   live from BUILTIN_SEQUENCE_SPECS through Formatters.format (numeric
   formats) and the engine's character arrays (character sequences,
   including the prepend-prefix expansion past the base alphabet). */
function sequenceAt(spec: { type: string; properties: Record<string, any> }, n: number): string {
  if (spec.type === 'NumericSequence') return Formatters.format(spec.properties.format, n)
  const chars: string[] = spec.properties.characters ?? []
  const pos = n - 1
  if (pos < chars.length) return chars[pos]
  const size = chars.length
  const cycle = Math.floor(pos / size)
  const raw: unknown = spec.properties.expansion_prefix
  const list = typeof raw === 'string' ? [raw] : Array.isArray(raw) ? raw : chars
  const prefixes = list.filter((p: string) => p)
  return prefixes[(cycle - 1) % prefixes.length] + chars[pos % size]
}

const SEQUENCE_ROWS = Object.entries(BUILTIN_SEQUENCE_SPECS).map(([name, spec]) => ({
  name,
  note:
    spec.type === 'NumericSequence'
      ? `labeling format ${spec.properties.format}`
      : `${(spec.properties.characters ?? []).length} characters, ${spec.properties.expansion_rule ?? 'none'}`,
  values: Array.from({ length: 12 }, (_, i) => sequenceAt(spec, i + 1)),
}))
</script>

<template>
  <div>
    <!-- Preset switcher -->
    <div class="flex flex-wrap items-center gap-2" role="group" aria-label="Preset">
      <button
        v-for="preset in PRESETS"
        :key="preset.id"
        type="button"
        @click="choosePreset(preset.id)"
        class="px-3.5 py-1.5 rounded-md border text-sm font-mono transition-colors"
        :class="preset.id === activeId
          ? 'border-facet-cyan text-facet-cyan bg-bench-panel'
          : 'border-rule text-chalk-soft hover:text-chalk hover:border-chalk-soft'"
        :aria-pressed="preset.id === activeId"
      >
        {{ preset.name }}
      </button>
    </div>
    <p class="mt-3 text-sm text-chalk-soft leading-relaxed max-w-3xl">
      {{ activeDescription }}
    </p>

    <!-- Metanorma flavor presets (lazy group) -->
    <div class="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Metanorma flavors">
      <span class="font-mono text-xs uppercase tracking-widest text-chalk-soft">Metanorma flavors</span>
      <button
        v-if="flavorState === 'idle' || flavorState === 'error'"
        type="button"
        @click="loadFlavorPresets"
        class="px-2.5 py-1 rounded-md border border-rule text-xs font-mono text-chalk-soft hover:text-chalk hover:border-chalk-soft transition-colors"
      >
        {{ flavorState === 'error' ? 'Retry loading the 36 flavor presets' : 'Load 36 flavor presets' }}
      </button>
      <span
        v-else-if="flavorState === 'loading'"
        class="text-xs font-mono text-chalk-soft"
        role="status"
        aria-live="polite"
      >Loading flavor presets…</span>
      <template v-else>
        <button
          v-for="preset in flavorPresets"
          :key="preset.id"
          type="button"
          @click="choosePreset(preset.id)"
          class="px-2.5 py-1 rounded-md border text-xs font-mono transition-colors"
          :class="preset.id === activeId
            ? 'border-facet-cyan text-facet-cyan bg-bench-panel'
            : 'border-rule text-chalk-soft hover:text-chalk hover:border-chalk-soft'"
          :aria-pressed="preset.id === activeId"
          :title="preset.description"
        >
          {{ preset.name }}
        </button>
      </template>
      <a href="/flavors" class="text-xs font-mono text-facet-cyan hover:underline">Flavors showcase →</a>
    </div>

    <!-- New profile from a template -->
    <div class="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="New profile">
      <span class="font-mono text-xs uppercase tracking-widest text-chalk-soft">New profile</span>
      <button
        v-for="template in TEMPLATES"
        :key="template.id"
        type="button"
        @click="applyTemplate(template.id)"
        class="px-2.5 py-1 rounded-md border border-rule text-xs font-mono text-chalk-soft hover:text-chalk hover:border-chalk-soft transition-colors"
        :class="template.id === templateId ? 'border-facet-cyan text-facet-cyan' : ''"
        :aria-pressed="template.id === templateId"
        :title="template.description"
      >
        {{ template.name }}
      </button>
    </div>

    <!-- Toolbar -->
    <div class="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Save and share">
      <button
        type="button"
        @click="copyShareLink"
        class="px-2.5 py-1 rounded-md border border-rule text-xs font-mono text-chalk-soft hover:text-chalk hover:border-chalk-soft transition-colors"
      >Copy share link</button>
      <button
        type="button"
        @click="downloadProfile"
        class="px-2.5 py-1 rounded-md border border-rule text-xs font-mono text-chalk-soft hover:text-chalk hover:border-chalk-soft transition-colors"
      >Download profile</button>
      <button
        type="button"
        @click="downloadBundle"
        class="px-2.5 py-1 rounded-md border border-rule text-xs font-mono text-chalk-soft hover:text-chalk hover:border-chalk-soft transition-colors"
      >Download bundle</button>
      <label
        class="px-2.5 py-1 rounded-md border border-rule text-xs font-mono text-chalk-soft hover:text-chalk hover:border-chalk-soft transition-colors cursor-pointer"
      >
        Load file…
        <input
          type="file"
          class="sr-only"
          accept=".yaml,.yml,.lml,.ladl,.json"
          @change="onFilePicked"
        />
      </label>
      <button
        v-if="canReset"
        type="button"
        @click="resetToLoaded"
        class="px-2.5 py-1 rounded-md border border-facet-amber text-xs font-mono text-facet-amber hover:bg-bench-panel transition-colors"
      >Reset to {{ activePreset ? 'preset' : 'template' }}</button>
    </div>
    <p
      v-if="notice"
      class="mt-2 text-xs text-facet-cyan leading-relaxed"
      role="status"
      aria-live="polite"
    >{{ notice }}</p>
    <p
      v-if="shareStatus"
      class="mt-2 text-xs text-chalk-soft leading-relaxed"
      role="status"
      aria-live="polite"
    >{{ shareStatus }}</p>

    <div class="mt-6 grid gap-5 lg:grid-cols-2">
      <!-- Editing panes -->
      <div class="space-y-5">
        <div class="block">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label
              for="profile-input"
              class="font-mono text-xs uppercase tracking-widest text-chalk-soft"
            >Profile — LADL, mn112/1</label>
            <span class="flex items-center gap-2">
              <span
                v-if="isEdited"
                class="font-mono text-[10px] uppercase tracking-widest text-facet-amber"
              >edited</span>
              <button
                type="button"
                @click="copyPane('profile')"
                class="px-2 py-0.5 rounded border border-rule font-mono text-[10px] text-chalk-soft hover:text-chalk hover:border-chalk-soft transition-colors"
              >{{ copiedPane === 'profile' ? 'copied' : 'copy' }}</button>
              <button
                type="button"
                @click="convertProfile"
                :disabled="converting"
                :title="profileFormat === 'yaml'
                  ? 'Convert this YAML profile to the canonical LML realization'
                  : 'Rewrite this LML profile in canonical form'"
                class="px-2 py-0.5 rounded border border-rule font-mono text-[10px] text-chalk-soft hover:text-chalk hover:border-chalk-soft transition-colors disabled:opacity-50"
              >{{ converting ? 'converting…' : profileFormat === 'yaml' ? 'convert → LML' : 'canonicalize' }}</button>
              <span
                class="flex items-center rounded-md border border-rule overflow-hidden"
                role="group"
                aria-label="Profile syntax"
              >
                <button
                  type="button"
                  @click="switchFormat('yaml')"
                  class="px-2.5 py-1 font-mono text-xs transition-colors"
                  :class="profileFormat === 'yaml'
                    ? 'text-facet-cyan bg-bench-panel'
                    : 'text-chalk-soft hover:text-chalk'"
                  :aria-pressed="profileFormat === 'yaml'"
                >YAML</button>
                <button
                  type="button"
                  @click="switchFormat('lml')"
                  title="LML parses through the WebAssembly parser, lazy-loaded (~1 MB) on first use"
                  class="px-2.5 py-1 font-mono text-xs transition-colors border-l border-rule"
                  :class="profileFormat === 'lml'
                    ? 'text-facet-cyan bg-bench-panel'
                    : 'text-chalk-soft hover:text-chalk'"
                  :aria-pressed="profileFormat === 'lml'"
                >LML</button>
              </span>
              <span
                v-if="profileFormat === 'lml' && parserState !== 'ready'"
                class="font-mono text-[10px] text-facet-amber animate-pulse"
              >loading parser…</span>
            </span>
          </div>
          <p
            v-if="syntaxHint"
            class="mt-1 text-xs text-facet-amber leading-relaxed"
            role="status"
            aria-live="polite"
          >{{ syntaxHint }}</p>
          <div class="code-pane mt-2 flex rounded-md overflow-hidden focus-within:border-facet-cyan">
            <pre
              ref="profileGutter"
              aria-hidden="true"
              class="select-none pointer-events-none text-right text-chalk-soft py-4 pl-3 pr-2 m-0 overflow-hidden"
            >{{ profileLineNumbers }}</pre>
            <textarea
              id="profile-input"
              v-model="profileText"
              spellcheck="false"
              rows="16"
              wrap="off"
              @keydown="onProfileKeydown"
              @scroll="syncProfileScroll"
              class="flex-1 min-w-0 bg-transparent p-4 text-chalk resize-y outline-none"
            ></textarea>
          </div>
        </div>
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label
              for="tree-input"
              class="font-mono text-xs uppercase tracking-widest text-chalk-soft"
            >Document tree</label>
            <span class="flex items-center gap-2">
              <button
                type="button"
                @click="copyPane('tree')"
                class="px-2 py-0.5 rounded border border-rule font-mono text-[10px] text-chalk-soft hover:text-chalk hover:border-chalk-soft transition-colors"
              >{{ copiedPane === 'tree' ? 'copied' : 'copy' }}</button>
              <button
                type="button"
                @click="prettyTree"
                class="px-2 py-0.5 rounded border border-rule font-mono text-[10px] text-chalk-soft hover:text-chalk hover:border-chalk-soft transition-colors"
              >pretty-print</button>
            </span>
          </div>
          <textarea
            id="tree-input"
            v-model="treeText"
            spellcheck="false"
            rows="13"
            class="code-pane mt-2 w-full rounded-md p-4 text-chalk resize-y outline-none focus:border-facet-cyan"
          ></textarea>
          <p
            v-if="!display.failure && display.count === 0"
            class="mt-2 text-xs text-facet-amber leading-relaxed"
          >
            No labels resolved. Every element needs a
            <code class="font-mono">context</code> — declared on itself or
            inherited from an ancestor — that one of the profile's labellers
            serves.
          </p>
        </div>
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label
              for="vocab-input"
              class="font-mono text-xs uppercase tracking-widest text-chalk-soft"
            >
              Vocabulary catalog — <span class="normal-case tracking-normal">engine labels argument</span>
            </label>
            <button
              type="button"
              @click="copyPane('vocabulary')"
              class="px-2 py-0.5 rounded border border-rule font-mono text-[10px] text-chalk-soft hover:text-chalk hover:border-chalk-soft transition-colors"
            >{{ copiedPane === 'vocabulary' ? 'copied' : 'copy' }}</button>
          </div>
          <textarea
            id="vocab-input"
            v-model="vocabText"
            spellcheck="false"
            rows="9"
            class="code-pane mt-2 w-full rounded-md p-4 text-chalk resize-y outline-none focus:border-facet-cyan"
          ></textarea>
          <p class="mt-2 text-xs text-chalk-soft leading-relaxed px-1">
            The catalog maps vocabulary keys to strings and is passed to the
            engine as its labels argument. Fluent patterns such as
            <code class="font-mono">"Note { $n } to entry"</code> resolve their
            placeables during rendering; an empty catalog falls back to the
            English default vocabulary.
          </p>
        </div>
      </div>

      <!-- Results -->
      <div class="space-y-5">
        <p class="sr-only" role="status" aria-live="polite">{{ statusText }}</p>
        <div v-if="display.failure" class="code-pane rounded-md p-4" role="alert">
          <span class="font-mono text-xs uppercase tracking-widest text-chalk-soft">{{ display.failure.name }}</span>
          <p class="mt-1.5 text-facet-magenta leading-relaxed">{{ display.failure.message }}</p>
        </div>
        <p
          v-else-if="profileFormat === 'lml' && parserState !== 'ready'"
          class="text-sm text-chalk-soft leading-relaxed px-1 py-6 font-mono"
        >
          Loading the LML parser — the WebAssembly module fetches on first
          use and is cached for the session.
        </p>
        <template v-else>
          <p v-if="display.profileSummary" class="font-mono text-xs text-chalk-soft leading-relaxed px-1">
            {{ display.profileSummary }}
          </p>
          <div>
            <div class="flex items-baseline justify-between px-1">
              <span class="font-mono text-xs uppercase tracking-widest text-chalk-soft">Labels</span>
              <span class="flex items-baseline gap-3">
                <span
                  class="font-mono text-[10px] uppercase tracking-widest"
                  :class="display.engine?.startsWith('wasm') ? 'text-facet-cyan' : 'text-chalk-soft'"
                  data-engine-badge
                >engine: {{ display.engine || engineBadge }}</span>
                <span class="font-mono text-xs text-chalk-soft">{{ display.count }} resolved</span>
              </span>
            </div>
            <div v-if="display.rows.length" class="mt-2 border border-rule rounded-md overflow-hidden">
              <table class="w-full text-sm">
                <thead>
                  <tr class="bg-bench-panel text-left font-mono text-xs uppercase tracking-widest text-chalk-soft">
                    <th class="px-4 py-2.5 font-normal">element</th>
                    <th class="px-4 py-2.5 font-normal">label</th>
                    <th class="px-4 py-2.5 font-normal">reference</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="row in display.rows"
                    :key="row.id"
                    class="border-t border-rule-soft hover:bg-bench-panel/60 transition-colors"
                  >
                    <td class="px-4 py-2 font-mono text-xs text-chalk-soft align-top whitespace-nowrap">
                      {{ row.id }}
                      <span class="block text-chalk-soft">{{ row.type }}</span>
                    </td>
                    <td class="px-4 py-2 font-mono align-top" :class="colorOfType(row.type)">{{ row.value }}</td>
                    <td class="px-4 py-2 font-mono text-xs text-chalk align-top">{{ row.reference }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p v-else class="mt-2 text-chalk-soft text-sm px-1 py-6">
              The walk completed without a single label. See the hint under the
              document tree pane.
            </p>
          </div>
          <div v-if="display.view.length">
            <span class="font-mono text-xs uppercase tracking-widest text-chalk-soft px-1">Document view</span>
            <div class="code-pane mt-2 rounded-md px-3 py-3">
              <div
                v-for="node in display.view"
                :key="node.id"
                class="whitespace-nowrap leading-relaxed"
                :style="{ paddingLeft: node.depth * 14 + 'px' }"
              >
                <span v-if="node.label" class="font-mono text-xs">
                  <span :class="colorOfType(node.type)">{{ node.type }}</span>
                  <span class="text-chalk-soft"> · </span>
                  <span :class="colorOfType(node.type)">{{ node.label.value }}</span>
                  <span class="text-chalk-soft"> #{{ node.id }}</span>
                </span>
                <span v-else class="font-mono text-xs text-chalk-soft italic">
                  {{ node.type }} — unlabeled #{{ node.id }}
                </span>
              </div>
            </div>
          </div>
        </template>
        <p class="text-xs text-chalk-soft leading-relaxed px-1">
          Rendered live by the conformance core itself — the kaleidl-rs
          engine compiled to WebAssembly (the badge above names its
          version), the same code behind every runtime — with the
          <span class="font-mono">kaleidl-ts</span> TypeScript port as the
          fallback where WebAssembly is unavailable; the two produce the
          same labels. The label column carries the element's local value;
          the reference column carries the global cross-reference form.
        </p>
        <details class="rounded-md border border-rule bg-bench-panel p-4">
          <summary class="font-mono text-xs uppercase tracking-widest text-chalk-soft cursor-pointer">Use this profile</summary>
          <p class="mt-2 text-xs text-chalk-soft leading-relaxed">
            The current profile pane written into a starter program for your
            language — copy it, then replace the document tree with your own.
          </p>
          <div class="mt-3 flex flex-wrap gap-1" role="group" aria-label="Snippet language">
            <button
              v-for="recipe in recipes"
              :key="recipe.id"
              type="button"
              :aria-pressed="recipeLang === recipe.id"
              class="px-2.5 py-1 rounded border font-mono text-xs transition-colors"
              :class="recipeLang === recipe.id
                ? 'border-facet-cyan text-facet-cyan bg-bench-deep'
                : 'border-rule text-chalk-soft hover:text-chalk'"
              @click="recipeLang = recipe.id"
            >{{ recipe.label }}</button>
          </div>
          <div class="code-pane rounded-md p-4 overflow-x-auto mt-2">
            <pre class="whitespace-pre">{{ activeRecipe?.code }}</pre>
          </div>
          <div class="mt-2 flex flex-wrap items-start justify-between gap-2">
            <p class="text-xs text-chalk-soft leading-relaxed max-w-md">{{ activeRecipe?.note }}</p>
            <button
              type="button"
              @click="copyRecipe"
              class="px-2 py-0.5 rounded border border-rule font-mono text-[10px] text-chalk-soft hover:text-chalk hover:border-chalk-soft transition-colors"
            >{{ copiedRecipe ? 'copied' : 'copy snippet' }}</button>
          </div>
        </details>
      </div>
    </div>

    <!-- Sequence explorer -->
    <div class="mt-12">
      <h2 class="display text-lg">Sequence explorer</h2>
      <p class="mt-2 max-w-3xl text-sm text-chalk-soft leading-relaxed">
        Every LADL-compliant runtime carries thirty-four built-in sequences —
        the fifteen the published MN 112 enumerates, the fifteen its
        amendments added, and the four national-standards character sequences.
        The chips list positions 1 through 12 of each
        sequence, rendered by the engine's formatters from the built-in
        specifications, so the actual values stand next to their names.
      </p>
      <div class="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
        <div
          v-for="row in SEQUENCE_ROWS"
          :key="row.name"
          class="flex flex-wrap items-baseline gap-x-2 gap-y-1.5 border-b border-rule-soft pb-2.5"
        >
          <span class="font-mono text-xs text-facet-cyan w-full sm:w-56 shrink-0">{{ row.name }}</span>
          <span class="font-mono text-[10px] text-chalk-soft sm:w-44 shrink-0">{{ row.note }}</span>
          <span
            v-for="(value, i) in row.values"
            :key="i"
            class="font-mono text-xs px-1.5 py-0.5 rounded border border-rule text-chalk bg-bench-deep"
            :title="String(i + 1)"
          >{{ value }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

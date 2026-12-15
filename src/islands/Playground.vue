<script setup lang="ts">
import { ref, computed, watch } from 'vue'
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
import { PRESETS } from '../lib/presets'
import { useCldrData } from 'rhoella'

// The sealed CLDR plural tables the catalog selectors resolve through:
// the two artifacts the playground needs (the manifest seal and the
// plural rules) are served from public/rhoella-cldr/. Fetched once and
// attached through rhoella's reader; a selector that needs a category
// before the fetch lands fails loudly (CldrError), never silently.
const cldrReady = ref(false)
const CLDR_ARTIFACTS = ['manifest.json', 'plural-rules.json']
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
    cldrReady.value = true
  } catch {
    // Leave the loader detached: the engine raises CldrError naming the
    // missing data rather than mis-resolving a plural.
  }
}
void ensureCldr()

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
}

/* Profile syntax: YAML parses in-process; LML goes through the
   WebAssembly parser, which lazy-loads on first LML activation. */
const profileFormat = ref<'yaml' | 'lml'>('yaml')
const parserState = ref<'idle' | 'loading' | 'ready'>('idle')

const activeId = ref(PRESETS[0].id)

const profileText = ref(PRESETS[0].profile)
const treeText = ref(PRESETS[0].tree)
const vocabText = ref(PRESETS[0].vocabulary)

function applyPreset(id: string) {
  const preset = PRESETS.find((p) => p.id === id)
  if (!preset) return
  activeId.value = preset.id
  profileText.value = preset.profile
  treeText.value = preset.tree
  vocabText.value = preset.vocabulary
  profileFormat.value = preset.format ?? 'yaml'
}

const activePreset = computed(
  () => PRESETS.find((p) => p.id === activeId.value) ?? PRESETS[0],
)

function failureOf(e: unknown): Failure {
  if (e instanceof ResolutionError) return { name: 'ResolutionError', message: e.message }
  if (e instanceof SequenceExhaustedError) return { name: 'SequenceExhaustedError', message: e.message }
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
  return {
    type: node.type,
    id: node.id,
    context: node.context,
    children: (node.children ?? []).map((child: any) => toElement(child, types)),
  }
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
   syntax. Only profile *loading* differs between YAML and LML. */
function labelWithProfile(profile: Profile, treeJson: string, vocabJson: string): Result {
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
  const tree = toElement(JSON.parse(treeJson), types)
  const engine = new Engine(
    profile,
    Object.keys(vocabulary).length ? vocabulary : undefined,
  )
  engine.label(tree)
  for (const [id, label] of engine.labels) {
    rows.push({ id, type: types.get(id) ?? '', value: label.value, reference: label.reference })
  }
  flattenView(tree, 0, engine.labels, view)
  return { rows, view, failure: null, count: rows.length }
}

/* YAML profiles parse in-process, synchronously. */
const result = computed<Result>(() => {
  // Re-evaluate when the CLDR data lands so a plural selector that failed
  // before the fetch resolves once the tables are attached.
  void cldrReady.value
  try {
    return labelWithProfile(loadProfile(profileText.value), treeText.value, vocabText.value)
  } catch (e) {
    return { rows: [], view: [], failure: failureOf(e), count: 0 }
  }
})

/* LML profiles parse through the wasm parser. It lazy-loads on the
   first LML activation; afterwards every edit re-parses on the loaded
   runtime. Errors — parser load or LML parse — surface through the
   same failure display as the YAML path. */
const lmlResult = ref<Result>({ rows: [], view: [], failure: null, count: 0 })

let lmlRun = 0
watch([profileFormat, profileText, treeText, vocabText], async ([format]) => {
  if (format !== 'lml') return
  const run = ++lmlRun
  if (parserState.value !== 'ready') parserState.value = 'loading'
  try {
    await ensureLmlParser()
    parserState.value = 'ready'
    const profile = await loadLml(profileText.value)
    if (run === lmlRun) {
      lmlResult.value = labelWithProfile(profile, treeText.value, vocabText.value)
    }
  } catch (e) {
    if (parserState.value !== 'ready') parserState.value = 'idle'
    if (run === lmlRun) {
      lmlResult.value = { rows: [], view: [], failure: failureOf(e), count: 0 }
    }
  }
})

const display = computed<Result>(() =>
  profileFormat.value === 'lml' ? lmlResult.value : result.value,
)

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
        @click="applyPreset(preset.id)"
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
      {{ activePreset.description }}
    </p>

    <div class="mt-6 grid gap-5 lg:grid-cols-2">
      <!-- Editing panes -->
      <div class="space-y-5">
        <div class="block">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-mono text-xs uppercase tracking-widest text-chalk-soft">Profile — LADL, mn112/1</span>
            <span class="flex items-center gap-2">
              <span
                class="flex items-center rounded-md border border-rule overflow-hidden"
                role="group"
                aria-label="Profile syntax"
              >
                <button
                  type="button"
                  @click="profileFormat = 'yaml'"
                  class="px-2.5 py-1 font-mono text-xs transition-colors"
                  :class="profileFormat === 'yaml'
                    ? 'text-facet-cyan bg-bench-panel'
                    : 'text-chalk-soft hover:text-chalk'"
                  :aria-pressed="profileFormat === 'yaml'"
                >YAML</button>
                <button
                  type="button"
                  @click="profileFormat = 'lml'"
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
          <textarea
            v-model="profileText"
            spellcheck="false"
            rows="16"
            class="code-pane mt-2 w-full rounded-md p-4 text-chalk resize-y outline-none focus:border-facet-cyan"
          ></textarea>
        </div>
        <div>
          <label class="block">
            <span class="font-mono text-xs uppercase tracking-widest text-chalk-soft">Document tree</span>
            <textarea
              v-model="treeText"
              spellcheck="false"
              rows="13"
              class="code-pane mt-2 w-full rounded-md p-4 text-chalk resize-y outline-none focus:border-facet-cyan"
            ></textarea>
          </label>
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
        <label class="block">
          <span class="font-mono text-xs uppercase tracking-widest text-chalk-soft">
            Vocabulary catalog — <span class="normal-case tracking-normal">engine labels argument</span>
          </span>
          <textarea
            v-model="vocabText"
            spellcheck="false"
            rows="9"
            class="code-pane mt-2 w-full rounded-md p-4 text-chalk resize-y outline-none focus:border-facet-cyan"
          ></textarea>
        </label>
        <p class="text-xs text-chalk-soft leading-relaxed px-1">
          The catalog maps vocabulary keys to strings and is passed to the
          engine as its labels argument. Fluent patterns such as
          <code class="font-mono">"Note { $n } to entry"</code> resolve their
          placeables during rendering; an empty catalog falls back to the
          English default vocabulary.
        </p>
      </div>

      <!-- Results -->
      <div class="space-y-5">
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
          <div>
            <div class="flex items-baseline justify-between px-1">
              <span class="font-mono text-xs uppercase tracking-widest text-chalk-soft">Labels</span>
              <span class="font-mono text-xs text-chalk-soft">{{ display.count }} resolved</span>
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
                      <span class="block text-chalk-soft/50">{{ row.type }}</span>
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
                  <span class="text-chalk-soft/60"> · </span>
                  <span :class="colorOfType(node.type)">{{ node.label.value }}</span>
                  <span class="text-chalk-soft/40"> #{{ node.id }}</span>
                </span>
                <span v-else class="font-mono text-xs text-chalk-soft/40 italic">
                  {{ node.type }} — unlabeled #{{ node.id }}
                </span>
              </div>
            </div>
          </div>
        </template>
        <p class="text-xs text-chalk-soft leading-relaxed px-1">
          Rendered live by the same engine that ships to
          <span class="font-mono">kaleidl-ts</span> — the TypeScript port of the
          Ruby reference. The label column carries the element's local value;
          the reference column carries the global cross-reference form.
        </p>
      </div>
    </div>

    <!-- Sequence explorer -->
    <div class="mt-12">
      <h2 class="display text-lg">Sequence explorer</h2>
      <p class="mt-2 max-w-3xl text-sm text-chalk-soft leading-relaxed">
        Every LADL-compliant runtime carries thirty-four built-in sequences —
        the fifteen the published MN 112 enumerates and the fourteen its
        amendments added. The chips list positions 1 through 12 of each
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
          <span class="font-mono text-[10px] text-chalk-soft/70 sm:w-44 shrink-0">{{ row.note }}</span>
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

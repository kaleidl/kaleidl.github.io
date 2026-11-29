<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Engine,
  loadProfile,
  type Element,
  type Profile,
} from '../lib/kaleidl-engine'
import { DEMO_PROFILE, DEMO_TREE } from '../lib/demo'

const profileText = ref(DEMO_PROFILE)
const treeText = ref(DEMO_TREE)

interface Row {
  id: string
  type: string
  value: string
  reference: string
}

const rows = ref<Row[]>([])
const error = ref('')

function build(node: any): Element {
  return {
    type: node.type,
    id: node.id,
    context: node.context,
    children: (node.children ?? []).map(build),
  }
}

const result = computed(() => {
  error.value = ''
  const out: Row[] = []
  try {
    const profile: Profile = loadProfile(profileText.value)
    const tree = build(JSON.parse(treeText.value))
    const engine = new Engine(profile)
    engine.label(tree)
    for (const [id, label] of engine.labels) {
      out.push({ id, type: '', value: label.value, reference: label.reference })
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  }
  return out
})

const colorFor = (value: string) => {
  if (/^Annex /.test(value)) return 'text-facet-amber'
  if (/^Figure /.test(value) || /^Table /.test(value)) return 'text-facet-magenta'
  if (/^NOTE/.test(value) || /^Note/.test(value)) return 'text-chalk-soft'
  return 'text-facet-cyan'
}
</script>

<template>
  <div class="grid gap-5 lg:grid-cols-2">
    <div class="space-y-5">
      <label class="block">
        <span class="font-mono text-xs uppercase tracking-widest text-chalk-soft">Profile — LADL, mn112/1</span>
        <textarea
          v-model="profileText"
          spellcheck="false"
          rows="18"
          class="code-pane mt-2 w-full rounded-md p-4 text-chalk resize-y outline-none focus:border-facet-cyan"
        ></textarea>
      </label>
      <label class="block">
        <span class="font-mono text-xs uppercase tracking-widest text-chalk-soft">Document tree</span>
        <textarea
          v-model="treeText"
          spellcheck="false"
          rows="14"
          class="code-pane mt-2 w-full rounded-md p-4 text-chalk resize-y outline-none focus:border-facet-cyan"
        ></textarea>
      </label>
    </div>
    <div>
      <div v-if="error" class="code-pane rounded-md p-4 text-facet-magenta" role="alert">
        {{ error }}
      </div>
      <div v-else-if="result.length" class="border border-rule rounded-md overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-bench-panel text-left font-mono text-xs uppercase tracking-widest text-chalk-soft">
              <th class="px-4 py-3 font-normal">element</th>
              <th class="px-4 py-3 font-normal">label</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in result"
              :key="row.id"
              class="border-t border-rule-soft hover:bg-bench-panel/60 transition-colors"
            >
              <td class="px-4 py-2.5 font-mono text-xs text-chalk-soft">{{ row.id }}</td>
              <td class="px-4 py-2.5 font-mono" :class="colorFor(row.value)">{{ row.value }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="text-chalk-soft text-sm px-1 py-8">
        No labels resolved. Every element needs a <code class="font-mono">context</code> —
        declared on itself or inherited from an ancestor — that one of the profile's
        labellers serves.
      </p>
      <p class="mt-4 text-xs text-chalk-soft leading-relaxed px-1">
        Rendered live by the same engine that ships to
        <span class="font-mono">kaleidl-ts@0.1.1</span> — the TypeScript port of the
        Ruby reference. Edits re-run the whole labeling walk, client-side.
      </p>
    </div>
  </div>
</template>

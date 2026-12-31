/**
 * The playground's Metanorma flavor preset group
 * (kaleidl/kaleidl.github.io#167): the 36 flavors of src/lib/flavors.json
 * as playground presets. The group is heavier than the core presets (36
 * profiles in both realizations), so Playground.vue imports this module
 * lazily — the initial bundle never carries the flavor profiles.
 */
import { FLAVORS, flavorPreset } from './flavors'
import type { Preset } from './presets'

export const FLAVOR_PRESETS: Preset[] = FLAVORS.map(flavorPreset)

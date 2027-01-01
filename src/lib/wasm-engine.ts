/**
 * The conformance core in the browser (kaleidl/kaleidl.github.io#115):
 * loads the vendored `kaleidl-wasm` package — the kaleidl-rs core
 * compiled to WebAssembly (wasm-bindgen `--target web`) — and hands the
 * playground a `WasmCore` (kaleidl-ts' wrapper over the package: the
 * same `Result` and `Label` records the pure engine produces).
 *
 * Loaded on first use, once per session. Returns null where WebAssembly
 * is unavailable or the module fails to load: the playground then runs
 * the TypeScript port, the fallback the two share their labels with.
 */
import { WasmCore } from './kaleidl-engine'
import init, * as pkg from './wasm/kaleidl_wasm.js'

let pending: Promise<WasmCore | null> | null = null

export function loadWasmCore(): Promise<WasmCore | null> {
  if (pending) return pending
  pending = (async () => {
    if (typeof WebAssembly === 'undefined') return null
    try {
      const wasm = {
        init,
        manifest: pkg.manifest,
        manifest_compiled: pkg.manifest_compiled,
        compile_profile: pkg.compile_profile,
        lint_document_json: pkg.lint_document_json,
        label_report_json: pkg.label_report_json,
        load_cldr_data_text: pkg.load_cldr_data_text,
        set_cldr_artifact: pkg.set_cldr_artifact,
        Session: pkg.Session,
        version: pkg.version,
      }
      return await WasmCore.load(wasm)
    } catch {
      return null
    }
  })()
  return pending
}

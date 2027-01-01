/* tslint:disable */
/* eslint-disable */

/**
 * A stateful labeling session (kaleidl/kaleidl-rs#91): labels a
 * document once from a compiled profile, then [`Session::relabel`]
 * splices a replacement subtree in — the core's `Session` (an `Engine`
 * whose tree stays alive), so the browser relabels a changed subtree
 * without re-walking the whole document.
 */
export class Session {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * The manifest JSON of the document as last labeled or relabeled.
     */
    manifest(): string;
    /**
     * The JSON-LD label manifest of the document as last labeled or
     * relabeled (kaleidl/kaleidl-rs#161): the shape [`manifest_jsonld`]
     * returns.
     */
    manifest_jsonld(): string;
    /**
     * Labels the document from a compiled profile (see
     * [`compile_profile`]); [`Session::relabel`] then edits that
     * labeling.
     */
    constructor(compiled: string, document_json: string, labels_json?: string | null);
    /**
     * Relabels the subtree at `path` (a child-index path from the tree
     * root) with the new subtree JSON; returns the manifest JSON of
     * the edited document (the shape [`manifest`] returns). Equal to a
     * full [`manifest`] of the edited tree; the edit is remembered for
     * the next relabel.
     */
    relabel(path: Uint32Array | number[], subtree_json: string): string;
}

/**
 * A compiled profile for the browser (kaleidl/kaleidl-rs#86,
 * kaleidl/kaleidl-rs#92): the cache form of the profile source — the
 * grammar is skipped on every later [`label_compiled`] /
 * [`manifest_compiled`] call.
 */
export function compile_profile(profile_source: string): string;

/**
 * A compiled profile from LML modules held in memory
 * (kaleidl/kaleidl-rs#154): [`compile_profile`] for an entry source
 * whose `import "path"` directives resolve against `files_json`, a
 * JSON object mapping POSIX-style paths relative to `base_path` to LML
 * source text (e.g. `{"base.lml": "…", "sub/x.lml": "…"}`). `base_path`
 * is the virtual directory of the entry source (`"."` when the keys
 * are relative to the entry file's directory). Imports resolve relative
 * to the importing file's directory, depth-first in file order,
 * normalized lexically; a diamond loads once, a cycle is an error, and
 * an `override` replaces the same-named instance in place. Returns the
 * same `kaleidl-profile-compiled/1` envelope [`compile_profile`]
 * returns, so [`label_compiled`], [`manifest_compiled`], `Session`
 * and [`label_report_json`] work on it unchanged.
 */
export function compile_profile_with_imports(profile_source: string, base_path: string, files_json: string): string;

/**
 * Labels the document tree with the profile: the profile source (LML,
 * the YAML realization or a compiled profile envelope), the document
 * JSON (`{ "root": element }` or a bare element), and an optional host
 * label catalog JSON.
 */
export function label(profile: string, document_json: string, labels_json?: string | null): string;

/**
 * [`label`] from a compiled profile (see [`compile_profile`]).
 */
export function label_compiled(compiled: string, document_json: string, labels_json?: string | null): string;

/**
 * Error-tolerant labeling (kaleidl/kaleidl-rs#148): the
 * `Engine::label_report` outcome `{ "labels", "anchors", "errors" }` —
 * the labels and anchors of the elements that rendered, keyed by
 * element id in document order, and the errors in document/plan order —
 * the exact shape of `vectors/expected/label-report.json`; same inputs
 * as [`label`], accepting a compiled profile envelope (including one
 * compiled with [`compile_profile_with_imports`]) beside the LML and
 * YAML sources (kaleidl/kaleidl-rs#154).
 */
export function label_report_json(profile_source: string, document_json: string, labels_json?: string | null): string;

/**
 * Lints a content tree without a profile (kaleidl/kaleidl-rs#148): the
 * `lint_document` findings array — `{code, severity, element, message}`
 * — in depth-first pre-order and the core's per-element rule order, the
 * exact shape and order of the testsuite's
 * `vectors/expected/document-lint.json`. The document is the same
 * `{ "root": element }` (or bare element) JSON [`label`] takes.
 */
export function lint_document_json(document_json: string): string;

/**
 * Installs the rhoella-cldr package's manifest for the in-memory source
 * (kaleidl/kaleidl-rs#102): a host without a filesystem — the browser —
 * fetches the artifacts it needs and registers each with
 * [`set_cldr_artifact`], keyed by its manifest path. Every read stays
 * checksum-verified against the manifest, exactly like the directory
 * source the native runtimes read (`RHOELLA_CLDR_DATA`). The whole
 * package is 84 MB of JSON, so it is not embedded in the binary: the
 * core ships the loader, the host ships the bytes.
 */
export function load_cldr_data_text(manifest: string): void;

/**
 * The label manifest of a labeled document — every labeled element's
 * full record (`assignment`, `reference`, `hierarchical`,
 * `sequence_value`, `position`, `labeller_id`, `anchor`) keyed by
 * element id, in document order (kaleidl/kaleidl-rs#85, #136); same
 * inputs as [`label`] (including a compiled profile envelope).
 */
export function manifest(profile: string, document_json: string, labels_json?: string | null): string;

/**
 * [`manifest`] from a compiled profile (see [`compile_profile`]).
 */
export function manifest_compiled(compiled: string, document_json: string, labels_json?: string | null): string;

/**
 * The JSON-LD label manifest of a labeled document
 * (kaleidl/kaleidl-rs#161): the `kaleidl-label-manifest-jsonld/1`
 * envelope — `@context`, `@type: LabelManifest`, `schema`, `labels` —
 * whose `ElementLabel` entries are the manifest's records in document
 * order, pretty-printed with a trailing newline; same inputs as
 * [`manifest`] (including a compiled profile envelope).
 */
export function manifest_jsonld(profile: string, document_json: string, labels_json?: string | null): string;

/**
 * [`manifest_jsonld`] from a compiled profile (see
 * [`compile_profile`]).
 */
export function manifest_jsonld_compiled(compiled: string, document_json: string, labels_json?: string | null): string;

/**
 * The canonical LML realization of a profile (LML, the YAML realization
 * or a compiled profile envelope).
 */
export function profile_to_lml(profile_source: string): string;

/**
 * Registers one artifact's JSON text for the in-memory CLDR source
 * (see [`load_cldr_data_text`]) — `"plural-rules.json"`,
 * `"units/en.json"`, … — seal-verified on first read.
 */
export function set_cldr_artifact(path: string, text: string): void;

/**
 * The core version.
 */
export function version(): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_session_free: (a: number, b: number) => void;
    readonly compile_profile: (a: number, b: number, c: number) => void;
    readonly compile_profile_with_imports: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly label: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly label_compiled: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly label_report_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly lint_document_json: (a: number, b: number, c: number) => void;
    readonly load_cldr_data_text: (a: number, b: number, c: number) => void;
    readonly manifest: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly manifest_compiled: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly manifest_jsonld: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly manifest_jsonld_compiled: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly profile_to_lml: (a: number, b: number, c: number) => void;
    readonly session_manifest: (a: number, b: number) => void;
    readonly session_manifest_jsonld: (a: number, b: number) => void;
    readonly session_new: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly session_relabel: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly set_cldr_artifact: (a: number, b: number, c: number, d: number) => void;
    readonly version: (a: number) => void;
    readonly parsanol_c_last_error: () => number;
    readonly parsanol_c_last_failure: () => number;
    readonly parsanol_c_parse: (a: bigint, b: number, c: number, d: number) => number;
    readonly parsanol_c_parse_len: (a: bigint, b: number, c: number, d: number, e: number) => number;
    readonly parsanol_c_register: (a: number) => bigint;
    readonly parsanol_c_release: (a: bigint) => void;
    readonly parsanol_c_vm_session_new: (a: number) => bigint;
    readonly parsanol_c_vm_session_parse: (a: bigint, b: number, c: number, d: bigint, e: bigint, f: bigint, g: number, h: number) => number;
    readonly parsanol_c_vm_session_release: (a: bigint) => number;
    readonly parsanol_c_vm_session_stats: (a: bigint, b: number, c: number) => number;
    readonly parsanol_grammar_atom_count: (a: number) => number;
    readonly parsanol_grammar_free: (a: number) => void;
    readonly parsanol_grammar_new: (a: number) => number;
    readonly parsanol_grammar_new_with_error: (a: number, b: number) => number;
    readonly parsanol_grammar_root: (a: number) => number;
    readonly parsanol_jsonschema_to_parg: (a: number) => number;
    readonly parsanol_mask_accepting: (a: number) => number;
    readonly parsanol_mask_advance_forced_into: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => number;
    readonly parsanol_mask_advance_into: (a: number, b: number, c: number, d: number, e: number, f: number) => number;
    readonly parsanol_mask_free: (a: number) => void;
    readonly parsanol_mask_open: (a: number, b: number, c: number) => number;
    readonly parsanol_mask_step: (a: number, b: number, c: number, d: number, e: number) => number;
    readonly parsanol_mask_step_into: (a: number, b: number, c: number, d: number, e: number, f: number) => number;
    readonly parsanol_mask_update: (a: number, b: number, c: number, d: number, e: number, f: number) => number;
    readonly parsanol_parg_apply_bindings: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_artifact_envelope_json: (a: number) => number;
    readonly parsanol_parg_artifact_free: (a: number) => void;
    readonly parsanol_parg_artifact_load: (a: number, b: number) => number;
    readonly parsanol_parg_artifact_parse_and_bind: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_artifact_parse_recovering: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_artifact_parse_with_compatibility: (a: number, b: number, c: number, d: number) => number;
    readonly parsanol_parg_artifact_prepare: (a: number, b: number) => number;
    readonly parsanol_parg_artifact_small_envelope_json: (a: number) => number;
    readonly parsanol_parg_binary_free: (a: number, b: number) => void;
    readonly parsanol_parg_canonical_json: (a: number) => number;
    readonly parsanol_parg_canonical_sha256: (a: number) => number;
    readonly parsanol_parg_error: (a: number, b: number) => number;
    readonly parsanol_parg_error_prepared: (a: number, b: number) => number;
    readonly parsanol_parg_export: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_export_text: (a: number, b: number) => number;
    readonly parsanol_parg_free: (a: number) => void;
    readonly parsanol_parg_generate: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_grammar_free: (a: number) => void;
    readonly parsanol_parg_grammar_prepare: (a: number) => number;
    readonly parsanol_parg_pack: (a: number, b: number) => number;
    readonly parsanol_parg_parse: (a: number, b: number) => number;
    readonly parsanol_parg_parse_and_bind: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_parse_binary: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_parse_prepared: (a: number, b: number) => number;
    readonly parsanol_parg_parse_prepared_binary: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_parse_recovering: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_parse_with_compatibility: (a: number, b: number, c: number, d: number) => number;
    readonly parsanol_parg_parse_with_reporter: (a: number, b: number, c: number, d: number, e: number) => number;
    readonly parsanol_parg_render_templates: (a: number, b: number) => number;
    readonly parsanol_parse: (a: number, b: number, c: number) => number;
    readonly parsanol_parse_end_pos: (a: number, b: number) => number;
    readonly parsanol_parse_simple: (a: number, b: number) => number;
    readonly parsanol_regex_to_parg: (a: number) => number;
    readonly parsanol_result_ast_json: (a: number) => number;
    readonly parsanol_result_end_pos: (a: number) => number;
    readonly parsanol_result_error: (a: number) => number;
    readonly parsanol_result_free: (a: number) => void;
    readonly parsanol_result_success: (a: number) => number;
    readonly parsanol_string_free: (a: number) => void;
    readonly parsanol_version: () => number;
    readonly parsanol_parg_pack_free: (a: number, b: number) => void;
    readonly parsanol_c_shutdown_parser_worker: () => void;
    readonly __wbindgen_export: (a: number) => void;
    readonly __wbindgen_export2: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
    readonly __wbindgen_export3: (a: number, b: number) => number;
    readonly __wbindgen_export4: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_export5: (a: number, b: number, c: number) => void;
    readonly __wbindgen_export6: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* The playground's wasm core (kaleidl/kaleidl.github.io#115): the vendored
   kaleidl-wasm package — the kaleidl-rs core compiled to WebAssembly —
   labels every preset identically to the TypeScript port, the fallback the
   playground runs where WebAssembly is unavailable. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const jiti = createJiti(fileURLToPath(import.meta.url));

const { WasmCore } = await jiti.import(path.join(ROOT, "src", "lib", "wasm-core.ts"));
const { PRESETS } = await jiti.import(path.join(ROOT, "src", "lib", "presets.ts"));
const { labelsForPreset } = await jiti.import(path.join(ROOT, "src", "lib", "gallery.ts"));
const { Engine, loadProfile, profileToCompiled, loadProfileCompiled } = await jiti.import(
  path.join(ROOT, "src", "lib", "kaleidl-engine.ts"),
);

const PKG_JS = path.join(ROOT, "src", "lib", "wasm", "kaleidl_wasm.js");
const PKG_WASM = path.join(ROOT, "src", "lib", "wasm", "kaleidl_wasm_bg.wasm");

function toElement(node) {
  return {
    type: node.type,
    id: node.id,
    context: node.context ?? null,
    definition: node.definition ?? null,
    number: node.number ?? null,
    children: (node.children ?? []).map(toElement),
  };
}

let corePromise = null;
async function loadCore() {
  if (!corePromise) {
    corePromise = (async () => {
      const pkg = await import(PKG_JS);
      const bytes = fs.readFileSync(PKG_WASM);
      const response = new Response(bytes, { headers: { "Content-Type": "application/wasm" } });
      return WasmCore.load(
        {
          init: pkg.default,
          manifest: pkg.manifest,
          manifest_compiled: pkg.manifest_compiled,
          compile_profile: pkg.compile_profile,
          version: pkg.version,
        },
        { module_or_path: response },
      );
    })();
  }
  return corePromise;
}

describe("the playground's wasm core", () => {
  it("reports the core version", async () => {
    const core = await loadCore();
    assert.match(core.version, /^\d+\.\d+\.\d+/);
  });

  it("labels the ISO/IEC golden preset identically to the TypeScript engine", async () => {
    const core = await loadCore();
    const preset = PRESETS.find((p) => p.id === "iso-golden");
    const tree = toElement(JSON.parse(preset.tree));
    const result = core.label(preset.profile, tree, {});
    const pure = labelsForPreset(preset);
    const got = [...result].map((label) => ({
      id: label.contentElement,
      value: label.value,
      reference: label.reference,
    }));
    assert.deepEqual(
      got,
      pure.map((row) => ({ id: row.id, value: row.value, reference: row.reference })),
    );
  });

  /* The two presets whose catalogs reach CLDR plural categories: the
     wasm core carries no CLDR data (rhoella reads it from a directory,
     which a browser does not have), so it throws CldrError and the
     playground falls back to the TypeScript port, which reads the site's
     fetched tables. Documented gap, asserted below. */
  const CLDR_SELECTOR_PRESETS = new Set(["cldr-plurals", "i18n-sota"]);

  for (const preset of PRESETS) {
    if (CLDR_SELECTOR_PRESETS.has(preset.id)) {
      it(`${preset.id}: the wasm core reports the missing CLDR data (the TS fallback serves it)`, async () => {
        const core = await loadCore();
        const tree = toElement(JSON.parse(preset.tree));
        const vocabulary = JSON.parse(preset.vocabulary || "{}");
        assert.throws(() => core.label(preset.profile, tree, vocabulary), /CLDR data/);
      });
      continue;
    }
    it(`${preset.id}: the wasm core and the TypeScript engine label the preset identically`, async () => {
      const core = await loadCore();
      const tree = toElement(JSON.parse(preset.tree));
      const vocabulary = JSON.parse(preset.vocabulary || "{}");
      const wasmResult = core.label(preset.profile, tree, vocabulary);
      const pureResult = new Engine(loadProfile(preset.profile), vocabulary).label(tree).result;
      assert.deepEqual([...wasmResult], [...pureResult]);
    });
  }

  it("compiles a profile once — the bytes equal the pure engine's — and labels from the compiled form identically", async () => {
    const core = await loadCore();
    const preset = PRESETS.find((p) => p.id === "iso-golden");
    const tree = toElement(JSON.parse(preset.tree));
    const compiled = core.compileProfile(preset.profile);
    assert.equal(compiled, profileToCompiled(loadProfile(preset.profile)));
    assert.deepEqual(loadProfileCompiled(compiled).instances, loadProfile(preset.profile).instances);
    const fromSource = core.label(preset.profile, tree, {});
    const fromCompiled = core.label(compiled, tree, {});
    assert.deepEqual([...fromCompiled], [...fromSource]);
    assert.equal(core.manifestJson(compiled, tree, {}), core.manifestJson(preset.profile, tree, {}));
  });

  it("carries the full label record and the core's manifest bytes", async () => {
    const core = await loadCore();
    const preset = PRESETS.find((p) => p.id === "iso-golden");
    const tree = toElement(JSON.parse(preset.tree));
    const result = core.label(preset.profile, tree, {});
    const manifest = result.manifest();
    assert.deepEqual(manifest.scope, {
      assignment: "1",
      reference: "Clause 1",
      hierarchical: "1",
      sequence_value: "1",
      position: 1,
      labeller_id: "clause_labeller",
    });
    assert.equal(result.manifestJson(), core.manifestJson(preset.profile, tree, {}));
  });
});

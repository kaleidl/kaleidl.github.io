import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { useCldrData } from "rhoella";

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
const { FLAVORS, flavorPresetId } = await jiti.import(path.join(ROOT, "src", "lib", "flavors.ts"));
const { FLAVOR_PRESETS } = await jiti.import(path.join(ROOT, "src", "lib", "flavor-presets.ts"));

const PKG_JS = path.join(ROOT, "src", "lib", "wasm", "kaleidl_wasm.js");
const PKG_WASM = path.join(ROOT, "src", "lib", "wasm", "kaleidl_wasm_bg.wasm");

function toElement(node) {
  return {
    type: node.type,
    id: node.id,
    context: node.context ?? null,
    definition: node.definition ?? null,
    number: node.number ?? null,
    target: node.target ?? null,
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
          Session: pkg.Session,
          load_cldr_data_text: pkg.load_cldr_data_text,
          set_cldr_artifact: pkg.set_cldr_artifact,
          version: pkg.version,
        },
        { module_or_path: response },
      );
    })();
  }
  return corePromise;
}

/* The two CLDR artifacts the playground fetches (public/rhoella-cldr/),
   attached to the TypeScript port's rhoella reader as the playground does
   and registered with the wasm core from memory (kaleidl/kaleidl-rs#102),
   so the plural-selector presets run through both engines. */
let cldrInstalled = false;
function installCldr(core) {
  if (cldrInstalled) return;
  cldrInstalled = true;
  const read = (name) => fs.readFileSync(path.join(ROOT, "public", "rhoella-cldr", name), "utf8");
  const texts = { "manifest.json": read("manifest.json"), "plural-rules.json": read("plural-rules.json") };
  useCldrData((artifact) => texts[artifact] ?? "");
  core.loadCldrData(texts["manifest.json"], { "plural-rules.json": texts["plural-rules.json"] });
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

  /* The two presets whose catalogs reach CLDR plural categories: before
     the package is registered the wasm core throws CldrError (the
     playground falls back to the TypeScript port); once the two artifacts
     the site fetches are installed from memory (kaleidl/kaleidl-rs#102),
     the conformance core labels them itself, identically to the port. */
  const CLDR_SELECTOR_PRESETS = new Set(["cldr-plurals", "i18n-sota"]);

  it("before the CLDR package is installed the core reports the missing data", async () => {
    const core = await loadCore();
    const preset = PRESETS.find((p) => CLDR_SELECTOR_PRESETS.has(p.id));
    const tree = toElement(JSON.parse(preset.tree));
    const vocabulary = JSON.parse(preset.vocabulary || "{}");
    assert.throws(() => core.label(preset.profile, tree, vocabulary), /CLDR data/);
    installCldr(core);
  });

  for (const preset of PRESETS) {
    if (CLDR_SELECTOR_PRESETS.has(preset.id)) {
      it(`${preset.id}: the wasm core and the TypeScript engine label the preset identically through the installed CLDR package`, async () => {
        const core = await loadCore();
        installCldr(core);
        const tree = toElement(JSON.parse(preset.tree));
        const vocabulary = JSON.parse(preset.vocabulary || "{}");
        const wasmResult = core.label(preset.profile, tree, vocabulary);
        const pureResult = new Engine(loadProfile(preset.profile), vocabulary).label(tree).result;
        assert.deepEqual([...wasmResult], [...pureResult]);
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
      anchor: null,
    });
    assert.equal(result.manifestJson(), core.manifestJson(preset.profile, tree, {}));
  });
  // The playground's relabel path (kaleidl/kaleidl-rs#91): a session over
  // a preset labels the tree once; replacing one subtree relabels to the
  // full wasm label of the edited tree, and a second relabel on the same
  // session stays equal too.
  it("relabels a replaced subtree to the full labeling through a session", async () => {
    const core = await loadCore();
    const presets = PRESETS.filter((p) => !CLDR_SELECTOR_PRESETS.has(p.id)).slice(0, 4);
    for (const preset of presets) {
      const vocabulary = JSON.parse(preset.vocabulary || "{}");
      const session = core.session(preset.profile, toElement(JSON.parse(preset.tree)), vocabulary);
      const full = () => [...core.label(preset.profile, session.document, vocabulary)];
      assert.deepEqual([...session.result()], full(), preset.id);
      const root = session.document;
      const path = root.children.length ? [0] : [];
      const node = root.children.length ? root.children[0] : root;
      const edited = { ...node, children: [...node.children] };
      edited.children.push({
        type: node.type,
        id: `${node.id}-added`,
        context: node.context ?? null,
        definition: null,
        number: null,
        children: [],
      });
      const relabeled = session.relabel(path, edited);
      assert.deepEqual([...relabeled], full(), `${preset.id} relabeled`);
      const twice = { ...edited, children: edited.children.slice(0, -1) };
      assert.deepEqual([...session.relabel(path, twice)], full(), `${preset.id} relabeled twice`);
    }
  });
});

/* The Metanorma flavor presets through the wasm core
   (kaleidl/kaleidl.github.io#167): the playground loads them as a lazy
   preset group; every flavor's probe tree labels to the testsuite's
   expected labels map through the conformance core. */
describe("the playground's wasm core: Metanorma flavor presets", () => {
  const FLAVOR_DIR = path.join(HERE, "fixtures", "testsuite-expected", "flavors");
  for (const flavor of FLAVORS) {
    it(`${flavorPresetId(flavor)}: the wasm core labels the probe tree to the expected map`, async () => {
      const core = await loadCore();
      const preset = FLAVOR_PRESETS.find((p) => p.id === flavorPresetId(flavor));
      assert.ok(preset, `missing preset ${flavorPresetId(flavor)}`);
      const tree = toElement(JSON.parse(preset.tree));
      const expected = JSON.parse(
        fs.readFileSync(path.join(FLAVOR_DIR, `${flavor.id}-labels.json`), "utf8"),
      );
      const result = core.label(preset.profile, tree, {});
      const got = Object.fromEntries(
        [...result].map((label) => [
          label.contentElement,
          { assignment: label.value, reference: label.reference },
        ]),
      );
      assert.deepEqual(got, expected, `${flavor.id}: wasm labels differ from the expected map`);
    });
  }
});

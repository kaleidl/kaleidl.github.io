import { before, describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { createRequire } from "node:module";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { useCldrData } from "rhoella";

/* The playground presets are vendored from the kaleidl-ts vectors. This
   lab checks the invariants the page relies on:
   - every preset carries both realizations (YAML and LML);
   - both realizations load to the same profile instance data;
   - both label the preset tree with the same labels and the same count. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const jiti = createJiti(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const EXPECTED_LABEL_COUNTS = {
  demo: 9,
  iso: 40,
  fr: 40,
  gb: 32,
  jis: 20,
  "world-numerals": 47,
  "cldr-plurals": 22,
  "mixed-join": 8,
  "iso-golden": 17,
  "isa-syntax": 17,
  "parent-separator": 17,
  "chinese-ledger": 35,
  "i18n-sota": 156,
  "mn112-sequences": 37,
  "sequence-zoo": 18,
  vocab: 7,
};

let PRESETS;
let TEMPLATES;
let loadProfile;
let Engine;
let profileFromLmlTree;
let runtime;

function toElement(node) {
  if (node == null || typeof node !== "object" || Array.isArray(node)) {
    throw new Error("every document tree node must be an object");
  }
  return {
    type: node.type,
    id: node.id,
    context: node.context,
    children: (node.children ?? []).map(toElement),
  };
}

function labelMap(profile, preset) {
  const vocabulary = JSON.parse(preset.vocabulary || "{}");
  const engine = new Engine(
    profile,
    Object.keys(vocabulary).length ? vocabulary : undefined,
  );
  engine.label(toElement(JSON.parse(preset.tree)));
  const out = {};
  for (const [id, label] of engine.labels) {
    out[id] = { value: label.value, reference: label.reference };
  }
  return out;
}

function lmlProfile(preset) {
  return profileFromLmlTree(runtime.parseShape(preset.profileLml, "main"));
}

/* The realization-equivalence projection: a bare {ref:} in a
   collection-typed property is the singleton collection, and a
   property equal to its model default is unset. */
const MODEL_DEFAULTS = {
  direction: "ltr",
  char_direction: "ltr",
  initial_value: 1,
  increment: 1,
};

function normalizeProperties(properties) {
  const out = {};
  for (const [key, value] of Object.entries(properties ?? {})) {
    let normalized =
      value && typeof value === "object" && !Array.isArray(value) && "ref" in value
        ? [value]
        : value;
    if (key in MODEL_DEFAULTS && JSON.stringify(MODEL_DEFAULTS[key]) === JSON.stringify(normalized)) {
      continue;
    }
    out[key] = normalized;
  }
  return out;
}

function instanceRecord(instance) {
  return {
    name: instance.name,
    type: instance.type,
    properties: normalizeProperties(instance.properties),
  };
}

before(async () => {
  // The CLDR plural tables the catalog selectors resolve through, as the
  // playground loads them from public/rhoella-cldr/.
  const cldr = {};
  for (const name of ["manifest.json", "plural-rules.json"]) {
    cldr[name] = fs.readFileSync(path.join(ROOT, "public", "rhoella-cldr", name), "utf8");
  }
  useCldrData((artifact) => cldr[artifact] ?? "");

  ({ PRESETS } = await jiti.import(path.join(ROOT, "src", "lib", "presets.ts")));
  ({ TEMPLATES } = await jiti.import(path.join(ROOT, "src", "lib", "templates.ts")));
  ({ loadProfile, Engine } = await jiti.import(path.join(ROOT, "src", "lib", "kaleidl-engine.ts")));
  ({ profileFromLmlTree } = await jiti.import(path.join(ROOT, "src", "lib", "lml.ts")));
  const { LML_ARTIFACT } = await jiti.import(path.join(ROOT, "src", "lib", "lml-artifact.ts"));
  const { initialize, PargRuntime } = await import("parsanol/browser");
  await initialize(fs.readFileSync(require.resolve("parsanol/wasm")));
  runtime = new PargRuntime(LML_ARTIFACT);
});

describe("playground presets: dual realizations", () => {
  it("every preset carries both the YAML and the LML realization", () => {
    assert.ok(PRESETS.length >= 16);
    for (const preset of PRESETS) {
      assert.ok(preset.profile && preset.profile.length > 0, `${preset.id}: profile`);
      assert.ok(preset.profileLml && preset.profileLml.length > 0, `${preset.id}: profileLml`);
    }
  });

  it("every preset is in the expected label-count table", () => {
    assert.deepEqual(
      PRESETS.map((p) => p.id).sort(),
      Object.keys(EXPECTED_LABEL_COUNTS).sort(),
    );
  });

  it("every preset description quotes its actual label count", () => {
    for (const preset of PRESETS) {
      const match = preset.description.match(/the walk resolves (\d+) labels/);
      assert.ok(match, `${preset.id}: description must quote its label count`);
      assert.equal(
        Number(match[1]),
        EXPECTED_LABEL_COUNTS[preset.id],
        `${preset.id}: the count quoted in the description must equal the engine's count`,
      );
    }
  });

  for (const id of Object.keys(EXPECTED_LABEL_COUNTS)) {
    it(`${id}: YAML and LML load the same profile and label the tree identically`, () => {
      const preset = PRESETS.find((p) => p.id === id);
      assert.ok(preset, `unknown preset ${id}`);

      const yaml = loadProfile(preset.profile);
      const lml = lmlProfile(preset);

      const keys = (profile) => Object.keys(profile.instances).sort();
      assert.deepEqual(keys(lml), keys(yaml), `${id}: instance names`);
      for (const key of keys(yaml)) {
        assert.deepEqual(
          JSON.parse(JSON.stringify(instanceRecord(lml.instances[key]))),
          JSON.parse(JSON.stringify(instanceRecord(yaml.instances[key]))),
          `${id}: instance ${key} differs between YAML and LML`,
        );
      }

      const fromYaml = labelMap(yaml, preset);
      const fromLml = labelMap(lml, preset);
      assert.deepEqual(fromLml, fromYaml, `${id}: labels differ between YAML and LML`);
      assert.equal(
        Object.keys(fromYaml).length,
        EXPECTED_LABEL_COUNTS[id],
        `${id}: label count`,
      );
    });
  }
});

describe("playground starter templates", () => {
  const EXPECTED_TEMPLATE_LABELS = {
    "template-clause": 3,
    "template-annex": 4,
    "template-figures": 4,
  };

  it("every template carries both realizations", () => {
    assert.deepEqual(
      TEMPLATES.map((t) => t.id).sort(),
      Object.keys(EXPECTED_TEMPLATE_LABELS).sort(),
    );
    for (const template of TEMPLATES) {
      assert.ok(template.profile.length > 0, `${template.id}: profile`);
      assert.ok(template.profileLml.length > 0, `${template.id}: profileLml`);
    }
  });

  for (const id of Object.keys(EXPECTED_TEMPLATE_LABELS)) {
    it(`${id}: YAML and LML label the template tree identically`, () => {
      const template = TEMPLATES.find((t) => t.id === id);
      const fromYaml = labelMap(loadProfile(template.profile), template);
      const fromLml = labelMap(lmlProfile(template), template);
      assert.deepEqual(fromLml, fromYaml, `${id}: labels differ`);
      assert.equal(Object.keys(fromYaml).length, EXPECTED_TEMPLATE_LABELS[id], `${id}: count`);
    });
  }
});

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

// The Metanorma flavor catalogue and its preset namespace, read at
// collection time so the per-flavor tests are declared from the catalogue.
const { FLAVORS, flavorPresetId } = await jiti.import(path.join(ROOT, "src", "lib", "flavors.ts"));
const { FLAVOR_PRESET_PREFIX } = await jiti.import(path.join(ROOT, "src", "lib", "presets.ts"));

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
  "i18n-label-style": 156,
  "mn112-sequences": 37,
  "sequence-zoo": 18,
  vocab: 7,
  collection: 9,
  "ietf-rfc": 16,
  "ieee-sa": 17,
  legal: 17,
  patents: 15,
  academic: 15,
  book: 20,
  "markdown-docs": 15,
};

/* Preset → testsuite expected-label vector (tests/fixtures/testsuite-expected,
   vendored from kaleidl-testsuite v0.1.17). `demo` is a site-only miniature
   with no testsuite tree. */
const EXPECTED_VECTORS = {
  iso: "mn112a-tree-labels.json",
  fr: "mn112a-tree-labels-fr.json",
  gb: "gb-tree-labels.json",
  jis: "jis-tree-labels.json",
  "world-numerals": "numerals-2-tree-labels.json",
  "cldr-plurals": "cldr-plurals-tree-labels.json",
  "mixed-join": "mixed-join-tree-labels.json",
  "iso-golden": "golden-tree-labels.json",
  "isa-syntax": "golden-tree-labels.json",
  "parent-separator": "parent-separator-tree-labels.json",
  "chinese-ledger": "ledger-financial-tree-labels.json",
  "i18n-label-style": "i18n-sota-tree-labels.json",
  "mn112-sequences": "sequences-tree-labels.json",
  "sequence-zoo": "zoo-tree-labels.json",
  vocab: "vocab-tree-labels.json",
  collection: "collection-tree-labels.json",
  "ietf-rfc": "conventions/ietf-rfc-labels.json",
  "ieee-sa": "conventions/ieee-sa-labels.json",
  legal: "conventions/legal-labels.json",
  patents: "conventions/patents-labels.json",
  academic: "conventions/academic-labels.json",
  book: "conventions/book-labels.json",
  "markdown-docs": "conventions/markdown-docs-labels.json",
};

const VECTOR_DIR = path.join(HERE, "fixtures", "testsuite-expected");

function expectedVector(file) {
  return JSON.parse(fs.readFileSync(path.join(VECTOR_DIR, file), "utf8"));
}

let PRESETS;
let TEMPLATES;
let FLAVOR_PRESETS;
let loadProfile;
let Engine;
let profileFromLmlTree;
let runtime;

function toElement(node) {
  if (node == null || typeof node !== "object" || Array.isArray(node)) {
    throw new Error("every document tree node must be an object");
  }
  const element = {
    type: node.type,
    id: node.id,
    context: node.context,
    children: (node.children ?? []).map(toElement),
  };
  if (node.number != null) element.number = node.number;
  if (node.target != null) element.target = node.target;
  return element;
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

function goldenMap(profile, preset) {
  const out = {};
  for (const [id, label] of Object.entries(labelMap(profile, preset))) {
    out[id] = { assignment: label.value, reference: label.reference };
  }
  return out;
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
  ({ FLAVOR_PRESETS } = await jiti.import(path.join(ROOT, "src", "lib", "flavor-presets.ts")));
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

  it("a tree node carrying an explicit number labels with that number", () => {
    const demo = PRESETS.find((p) => p.id === "demo");
    const preset = {
      ...demo,
      tree: JSON.stringify({
        type: "document",
        id: "doc",
        context: "DocumentContext",
        children: [
          {
            type: "clause",
            id: "c1",
            children: [{ type: "clause", id: "c1a", number: "2bis" }],
          },
        ],
      }),
    };
    const labels = labelMap(loadProfile(demo.profile), preset);
    assert.equal(labels.c1a.value, "Clause 2bis");
    assert.equal(labels.c1a.reference, "Clause 2bis");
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

describe("playground presets: testsuite golden labels", () => {
  it("every vector-backed preset has its expected map on disk", () => {
    for (const [id, file] of Object.entries(EXPECTED_VECTORS)) {
      assert.ok(PRESETS.some((p) => p.id === id), `unknown preset ${id}`);
      assert.ok(fs.existsSync(path.join(VECTOR_DIR, file)), `missing vector ${file}`);
    }
  });

  for (const [id, file] of Object.entries(EXPECTED_VECTORS)) {
    it(`${id}: YAML and LML engine output equals ${file}`, () => {
      const preset = PRESETS.find((p) => p.id === id);
      const expected = expectedVector(file);
      assert.deepEqual(
        goldenMap(loadProfile(preset.profile), preset),
        expected,
        `${id}: YAML labels differ from ${file}`,
      );
      assert.deepEqual(
        goldenMap(lmlProfile(preset), preset),
        expected,
        `${id}: LML labels differ from ${file}`,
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

/* The convention profile library: the seven presets carry the catalogue's
   profile sources verbatim (src/lib/conventions.json, the testsuite's
   data/conventions.json), and each vector-backed preset is exercised above
   against its expected labels map. */
describe("playground presets: convention profile library", () => {
  it("the catalogue's seven conventions are presets with the same profile sources", () => {
    const catalogue = JSON.parse(
      fs.readFileSync(path.join(ROOT, "src", "lib", "conventions.json"), "utf8"),
    );
    assert.equal(catalogue.schema, "kaleidl-conventions/1");
    assert.deepEqual(
      catalogue.conventions.map((c) => c.id),
      ["ietf-rfc", "ieee-sa", "legal", "patents", "academic", "book", "markdown-docs"],
    );
    for (const convention of catalogue.conventions) {
      const preset = PRESETS.find((p) => p.id === convention.id);
      assert.ok(preset, `missing preset ${convention.id}`);
      assert.equal(preset.profile, convention.yaml, `${convention.id}: YAML source`);
      assert.equal(preset.profileLml, convention.lml, `${convention.id}: LML source`);
      assert.ok(preset.name.startsWith(convention.title), `${convention.id}: name`);
    }
  });
});

/* The Metanorma flavor preset group (kaleidl/kaleidl.github.io#167): the
   playground loads the 36 flavors of src/lib/flavors.json lazily as
   presets with namespaced ids; every preset carries both realizations of
   the catalogue's profile and labels its probe tree to the testsuite's
   expected map through both the YAML and the LML realization. */
describe("playground presets: Metanorma flavors", () => {
  const FLAVOR_DIR = path.join(HERE, "fixtures", "testsuite-expected", "flavors");

  it("the catalogue's 36 flavors are namespaced lazy presets distinct from the core presets", () => {
    assert.equal(FLAVOR_PRESETS.length, 36);
    assert.equal(FLAVORS.length, 36);
    const coreIds = new Set(PRESETS.map((p) => p.id));
    assert.deepEqual(
      FLAVOR_PRESETS.map((p) => p.id),
      FLAVORS.map(flavorPresetId),
    );
    for (const flavor of FLAVORS) {
      assert.ok(flavorPresetId(flavor).startsWith(FLAVOR_PRESET_PREFIX), `${flavor.id}: namespaced id`);
    }
    assert.equal(new Set(FLAVOR_PRESETS.map((p) => p.id)).size, 36, "flavor preset ids are unique");
    for (const preset of FLAVOR_PRESETS) {
      assert.ok(!coreIds.has(preset.id), `${preset.id}: a flavor preset must not shadow a core preset`);
      assert.ok(preset.profile.length > 0, `${preset.id}: profile`);
      assert.ok(preset.profileLml && preset.profileLml.length > 0, `${preset.id}: profileLml`);
      assert.equal(preset.vocabulary, "{}", `${preset.id}: vocabulary`);
    }
  });

  for (const flavor of FLAVORS) {
    it(`${flavorPresetId(flavor)}: both realizations label the probe tree to the expected map`, () => {
      const preset = FLAVOR_PRESETS.find((p) => p.id === flavorPresetId(flavor));
      assert.ok(preset, `missing preset ${flavorPresetId(flavor)}`);
      assert.equal(preset.profile, flavor.yaml, `${flavor.id}: YAML source`);
      assert.equal(preset.profileLml, flavor.lml, `${flavor.id}: LML source`);
      assert.equal(preset.name, flavor.title, `${flavor.id}: name`);

      const expected = JSON.parse(
        fs.readFileSync(path.join(FLAVOR_DIR, `${flavor.id}-labels.json`), "utf8"),
      );
      const count = preset.description.match(/the walk resolves (\d+) labels/);
      assert.ok(count, `${flavor.id}: description quotes its label count`);
      assert.equal(
        Number(count[1]),
        Object.keys(expected).length,
        `${flavor.id}: the quoted count is the expected map's count`,
      );

      const fromYaml = goldenMap(loadProfile(preset.profile), preset);
      assert.deepEqual(fromYaml, expected, `${flavor.id}: YAML labels differ from the expected map`);
      const fromLml = goldenMap(lmlProfile(preset), preset);
      assert.deepEqual(fromLml, expected, `${flavor.id}: LML labels differ from the expected map`);
    });
  }
});

import { before, describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { createRequire } from "node:module";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { useCldrData } from "rhoella";

/* The site content pages ship engine-verified examples: the LML quick
   reference's complete profiles and the examples gallery's label tables.
   This lab parses every LML example through the sealed wasm grammar and
   asserts the engine output matches the labels the page prints. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const jiti = createJiti(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const { LML_EXAMPLES } = await jiti.import(path.join(ROOT, "src", "lib", "lml-examples.ts"));
const { PRESETS } = await jiti.import(path.join(ROOT, "src", "lib", "presets.ts"));
const { GALLERY, labelsForPreset, manifestForPreset, galleryPreset } = await jiti.import(
  path.join(ROOT, "src", "lib", "gallery.ts"),
);
const { loadProfile, Engine } = await jiti.import(path.join(ROOT, "src", "lib", "kaleidl-engine.ts"));
const { profileFromLmlTree } = await jiti.import(path.join(ROOT, "src", "lib", "lml.ts"));
const { encodeShareToken, decodeShareToken } = await jiti.import(
  path.join(ROOT, "src", "lib", "playground-share.ts"),
);
const { LML_ARTIFACT } = await jiti.import(path.join(ROOT, "src", "lib", "lml-artifact.ts"));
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

function labelMap(profile, treeJson, vocabulary, EngineCtor) {
  const vocab = JSON.parse(vocabulary || "{}");
  const engine = new EngineCtor(
    profile,
    Object.keys(vocab).length ? vocab : undefined,
  );
  engine.label(toElement(JSON.parse(treeJson)));
  const out = {};
  for (const [id, label] of engine.labels) {
    out[id] = { value: label.value, reference: label.reference };
  }
  return out;
}

before(async () => {
  const cldr = {};
  for (const name of ["manifest.json", "plural-rules.json"]) {
    cldr[name] = fs.readFileSync(path.join(ROOT, "public", "rhoella-cldr", name), "utf8");
  }
  useCldrData((artifact) => cldr[artifact] ?? "");

  const { initialize, PargRuntime } = await import("parsanol/browser");
  await initialize(fs.readFileSync(require.resolve("parsanol/wasm")));
  runtime = new PargRuntime(LML_ARTIFACT);
});

describe("LML quick reference examples", () => {
  for (const example of LML_EXAMPLES) {
    it(`${example.id}: parses through the sealed grammar and labels as printed`, () => {
      const profile = profileFromLmlTree(runtime.parseShape(example.profile, "main"));
      const labels = labelMap(profile, example.tree, example.vocabulary, Engine);
      assert.deepEqual(labels, example.expected, `${example.id}: labels`);
    });

    it(`${example.id}: the playground share token round-trips`, async () => {
      const state = {
        format: "lml",
        profile: example.profile,
        tree: example.tree,
        vocabulary: example.vocabulary,
      };
      const token = await encodeShareToken(state);
      assert.deepEqual(await decodeShareToken(token), state, `${example.id}: token`);
    });
  }
});

describe("examples gallery", () => {
  const EXPECTED = { iso: 40, gb: 32, jis: 20 };

  it("covers ISO/IEC, GB and JIS", () => {
    assert.deepEqual(GALLERY.map((s) => s.slug).sort(), ["gb", "iso", "jis"]);
  });

  for (const standard of GALLERY) {
    it(`${standard.slug}: the engine computes the expected label table`, () => {
      const rows = labelsForPreset(galleryPreset(standard));
      assert.equal(rows.length, EXPECTED[standard.slug], `${standard.slug}: label count`);
      for (const row of rows) {
        assert.ok(row.value && row.reference, `${standard.slug}: ${row.id} has value and reference`);
      }
    });
  }
});

/* The explainable-labels page (kaleidl/kaleidl-rs#85) prints the engine's
   own manifest of the ISO/IEC golden document. The record is pinned to the
   testsuite's vectors/expected/golden-tree-manifest.json: the same entries,
   in the same document order, as every runtime prints. */
describe("explainable labels — the label manifest", () => {
  const MEMBERS = [
    "assignment",
    "reference",
    "hierarchical",
    "sequence_value",
    "position",
    "labeller_id",
    "anchor",
  ];

  for (const standard of GALLERY) {
    it(`${standard.slug}: every labeled element carries its full record, in document order`, () => {
      const preset = galleryPreset(standard);
      const labels = labelsForPreset(preset);
      const manifest = manifestForPreset(preset);
      assert.deepEqual(
        manifest.map((row) => row.id),
        labels.map((row) => row.id),
        `${standard.slug}: the manifest covers the label table, in its order`,
      );
      for (const row of manifest) {
        assert.deepEqual(Object.keys(row.entry), MEMBERS, `${standard.slug}: ${row.id} members`);
        const label = labels.find((candidate) => candidate.id === row.id);
        assert.equal(row.entry.assignment, label.value, `${standard.slug}: ${row.id} assignment`);
        assert.equal(row.entry.reference, label.reference, `${standard.slug}: ${row.id} reference`);
      }
    });
  }

  it("the ISO/IEC golden document's manifest matches the testsuite vector", () => {
    const preset = PRESETS.find((candidate) => candidate.id === "iso-golden");
    const manifest = manifestForPreset(preset);
    // vectors/expected/golden-tree-manifest.json key order.
    assert.deepEqual(
      manifest.map((row) => row.id),
      [
        "scope", "general", "requirements", "fig_arch", "tab_params", "form_load",
        "list_config", "li_a", "note_single", "compliance", "example_1", "annex_a",
        "annex_a_intro", "fig_a1", "fig_a1_a", "tab_a1", "annex_b",
      ],
    );
    const byId = Object.fromEntries(manifest.map((row) => [row.id, row.entry]));
    assert.deepEqual(byId.scope, {
      assignment: "1",
      reference: "Clause 1",
      hierarchical: "1",
      sequence_value: "1",
      position: 1,
      labeller_id: "clause_labeller",
      anchor: null,
    });
    assert.deepEqual(byId.fig_a1_a, {
      assignment: "Figure A.1 a)",
      reference: "Figure A.1 a)",
      hierarchical: "A.1.a",
      sequence_value: "a",
      position: 1,
      labeller_id: "subfigure_labeller",
      anchor: null,
    });
    assert.deepEqual(byId.note_single, {
      assignment: "NOTE",
      reference: "Clause 2, NOTE",
      hierarchical: "1",
      sequence_value: "1",
      position: 1,
      labeller_id: "note_labeller",
      anchor: null,
    });
  });
});

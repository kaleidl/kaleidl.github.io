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
const { GALLERY, labelsForPreset, galleryPreset } = await jiti.import(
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
  return {
    type: node.type,
    id: node.id,
    context: node.context,
    children: (node.children ?? []).map(toElement),
  };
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

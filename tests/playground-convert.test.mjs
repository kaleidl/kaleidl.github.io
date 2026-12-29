import { before, describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { createRequire } from "node:module";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { useCldrData } from "rhoella";

/* The playground's Convert action uses the vendored LML writer
   (src/lib/lml-writer.ts, from kaleidl-ts): profileToLml writes a loaded
   profile to canonical LML. This lab converts every preset in both
   directions and checks the labels survive. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const jiti = createJiti(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const { PRESETS } = await jiti.import(path.join(ROOT, "src", "lib", "presets.ts"));
const { loadProfile, Engine } = await jiti.import(path.join(ROOT, "src", "lib", "kaleidl-engine.ts"));
const { profileFromLmlTree } = await jiti.import(path.join(ROOT, "src", "lib", "lml.ts"));
const { profileToLml } = await jiti.import(path.join(ROOT, "src", "lib", "lml-writer.ts"));
const { LML_ARTIFACT } = await jiti.import(path.join(ROOT, "src", "lib", "lml-artifact.ts"));
let runtime;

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

function records(profile) {
  const out = {};
  for (const name of Object.keys(profile.instances).sort()) {
    const instance = profile.instances[name];
    out[name] = JSON.parse(JSON.stringify({
      name: instance.name,
      type: instance.type,
      properties: instance.properties,
    }));
  }
  return out;
}

function labelMap(profile, preset) {
  const vocabulary = JSON.parse(preset.vocabulary || "{}");
  const engine = new Engine(profile, Object.keys(vocabulary).length ? vocabulary : undefined);
  engine.label(toElement(JSON.parse(preset.tree)));
  const out = {};
  for (const [id, label] of engine.labels) {
    out[id] = { value: label.value, reference: label.reference };
  }
  return out;
}

function parseLml(text) {
  return profileFromLmlTree(runtime.parseShape(text, "main"));
}

describe("playground Convert to LML", () => {
  for (const preset of PRESETS) {
    it(`${preset.id}: YAML -> LML keeps the profile data and labels`, () => {
      const yaml = loadProfile(preset.profile);
      const lml = profileToLml(yaml);
      const reparsed = parseLml(lml);
      assert.deepEqual(records(reparsed), records(yaml), `${preset.id}: instance data`);
      assert.deepEqual(labelMap(reparsed, preset), labelMap(yaml, preset), `${preset.id}: labels`);
      assert.equal(profileToLml(reparsed), lml, `${preset.id}: deterministic output`);
    });

    it(`${preset.id}: LML canonicalizes to the same profile and labels`, () => {
      const source = parseLml(preset.profileLml);
      const text = profileToLml(source);
      const reparsed = parseLml(text);
      assert.deepEqual(records(reparsed), records(source), `${preset.id}: instance data`);
      assert.equal(profileToLml(reparsed), text, `${preset.id}: idempotent`);
      assert.deepEqual(labelMap(reparsed, preset), labelMap(source, preset), `${preset.id}: labels`);
    });
  }
  // A document of blank lines — the canonical LML the writer produces for
  // the empty profile — is the empty profile, as the reference reads it
  // (kaleidl/kaleidl-rs#113; the vendored mapper mirrors the fix).
  it("a document of blank lines is the empty profile and round-trips", () => {
    for (const text of ["", "\n", "  \n\n"]) {
      const profile = profileFromLmlTree(runtime.parseShape(text, "main"));
      assert.equal(Object.keys(profile.instances).length, 0, JSON.stringify(text));
    }
    const empty = profileFromLmlTree(runtime.parseShape("", "main"));
    const rendered = profileToLml(empty);
    assert.equal(rendered, "\n");
    assert.equal(
      Object.keys(profileFromLmlTree(runtime.parseShape(rendered, "main")).instances).length,
      0,
    );
  });
});

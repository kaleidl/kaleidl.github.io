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
const {
  loadProfile,
  Engine,
  CONVENTIONS_SCHEMA,
  conventions,
  convention,
  FLAVORS_SCHEMA: ENGINE_FLAVORS_SCHEMA,
  flavors,
  flavor,
} = await jiti.import(path.join(ROOT, "src", "lib", "kaleidl-engine.ts"));
const { CONVENTIONS } = await jiti.import(path.join(ROOT, "src", "lib", "conventions.ts"));
const { profileFromLmlTree } = await jiti.import(path.join(ROOT, "src", "lib", "lml.ts"));
const { encodeShareToken, decodeShareToken } = await jiti.import(
  path.join(ROOT, "src", "lib", "playground-share.ts"),
);
const { LML_ARTIFACT } = await jiti.import(path.join(ROOT, "src", "lib", "lml-artifact.ts"));
const { FLAVORS, FLAVORS_SCHEMA, flavorDescriptionBlocks, flavorSample, flavorRows } = await jiti.import(
  path.join(ROOT, "src", "lib", "flavors.ts"),
);
const { SEARCH_PAGES } = await jiti.import(path.join(ROOT, "src", "lib", "search-index.ts"));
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

/* The Metanorma flavor showcase (kaleidl/kaleidl.github.io#167): the 36
   real flavor profiles of the testsuite's data/flavors.json (schema
   kaleidl-flavors/1) are each previewed by the vendored engine over the
   testsuite's probe tree (src/lib/flavor-trees.json). The engine's walk is
   held value-for-value to the testsuite's expected labels map, and the
   /flavors preview rows are the first 8 entries of that walk. */
describe("Metanorma flavors showcase", () => {
  const FLAVOR_DIR = path.join(HERE, "fixtures", "testsuite-expected", "flavors");
  const EXPECTED_HOMES = new Set(["flavor gem", "flavor gem data", "taste data", "staging repo"]);

  function expectedMap(id) {
    return JSON.parse(fs.readFileSync(path.join(FLAVOR_DIR, `${id}-labels.json`), "utf8"));
  }

  it("the catalogue is kaleidl-flavors/1 with the 36 flavors in stable id order", () => {
    assert.equal(FLAVORS_SCHEMA, "kaleidl-flavors/1");
    assert.equal(FLAVORS.length, 36);
    const ids = FLAVORS.map((flavor) => flavor.id);
    assert.equal(new Set(ids).size, 36, "flavor ids are unique");
    assert.deepEqual(ids, [...ids].sort(), "the flavors are in stable id order");
    for (const flavor of FLAVORS) {
      assert.ok(flavor.title && flavor.title.length > 0, `${flavor.id}: title`);
      assert.ok(flavor.description.length > 0, `${flavor.id}: description`);
      const blocks = flavorDescriptionBlocks(flavor.description);
      assert.ok(blocks.length > 0, `${flavor.id}: description blocks`);
      for (const block of blocks) {
        if (block.kind === "paragraph") {
          assert.ok(block.text.length > 0, `${flavor.id}: paragraph text`);
          assert.ok(!block.text.startsWith("* "), `${flavor.id}: bullets are list blocks`);
        } else {
          assert.ok(block.items.length > 0, `${flavor.id}: list items`);
          for (const item of block.items) {
            assert.ok(item.length > 0 && !item.startsWith("* "), `${flavor.id}: list item`);
          }
        }
      }
      assert.ok(EXPECTED_HOMES.has(flavor.home), `${flavor.id}: home ${flavor.home}`);
      const { repo, path: upstreamPath, commit, date } = flavor.upstream;
      assert.ok(repo, `${flavor.id}: upstream repo`);
      assert.ok(upstreamPath, `${flavor.id}: upstream path`);
      assert.ok(commit, `${flavor.id}: upstream commit`);
      assert.match(date, /^\d{4}-\d{2}-\d{2}$/, `${flavor.id}: upstream date`);
      assert.ok(flavor.lml.length > 0, `${flavor.id}: LML source`);
      assert.ok(flavor.yaml.length > 0, `${flavor.id}: YAML source`);
      assert.ok(
        fs.existsSync(path.join(FLAVOR_DIR, `${flavor.id}-labels.json`)),
        `${flavor.id}: expected labels map`,
      );
    }
  });

  for (const flavor of FLAVORS) {
    it(`${flavor.id}: the engine walk and live preview match the testsuite expected labels`, () => {
      const expected = expectedMap(flavor.id);
      const entries = Object.entries(expected);

      const rows = flavorRows(flavor);
      assert.deepEqual(
        rows.map((row) => [row.id, row.value, row.reference]),
        entries.map(([id, label]) => [id, label.assignment, label.reference]),
        `${flavor.id}: the full walk`,
      );

      const sample = flavorSample(flavor);
      assert.equal(sample.total, entries.length, `${flavor.id}: total label count`);
      assert.equal(sample.rows.length, Math.min(8, entries.length), `${flavor.id}: sample size`);
      assert.deepEqual(
        sample.rows.map((row) => [row.id, row.value, row.reference]),
        entries.slice(0, sample.rows.length).map(([id, label]) => [id, label.assignment, label.reference]),
        `${flavor.id}: the preview rows`,
      );
    });
  }

  it("the /flavors page, the site nav and the search index carry the showcase", () => {
    const page = fs.readFileSync(path.join(ROOT, "src", "pages", "flavors.astro"), "utf8");
    assert.match(page, /FLAVORS\.map/, "the page lists every catalogue flavor");
    assert.match(page, /flavorSample/, "the page prints the engine-computed preview");
    assert.match(page, /\/playground#preset=\$\{presetId\}/, "the page links each flavor preset");

    const layout = fs.readFileSync(path.join(ROOT, "src", "layouts", "Layout.astro"), "utf8");
    assert.match(
      layout,
      /\{ href: '\/flavors', label: 'Flavors' \}/,
      "the footer Docs group lists /flavors (the 2027 nav moved it out of the top bar)",
    );

    const entry = SEARCH_PAGES.find((candidate) => candidate.url === "/flavors");
    assert.ok(entry, "the search index lists /flavors");
    assert.ok(entry.title && entry.description, "/flavors search entry has a title and description");

    const playground = fs.readFileSync(path.join(ROOT, "src", "islands", "Playground.vue"), "utf8");
    assert.match(
      playground,
      /import\('\.\.\/lib\/flavor-presets'\)/,
      "the playground loads the flavor preset group lazily",
    );
    assert.match(playground, /FLAVOR_PRESET_PREFIX/, "flavor preset links resolve by their namespace");
  });
});

/* The vendored engine's catalogue accessors (kaleidl-ts 0.1.33): the
   convention and Metanorma flavor libraries over CONVENTIONS_DATA /
   FLAVORS_DATA — the site bindings over the pinned testsuite catalogues. */
describe("the vendored engine's convention and flavor catalogues", () => {
  it("exposes the kaleidl-conventions/1 catalogue as frozen records", () => {
    assert.equal(CONVENTIONS_SCHEMA, "kaleidl-conventions/1");
    const entries = conventions();
    assert.equal(entries.length, 7);
    assert.deepEqual(entries.map((entry) => entry.id), CONVENTIONS.map((entry) => entry.id));
    assert.ok(Object.isFrozen(entries) && Object.isFrozen(entries[0]));
    for (const record of entries) {
      const source = CONVENTIONS.find((entry) => entry.id === record.id);
      assert.deepEqual({ ...record }, {
        id: source.id,
        title: source.title,
        description: source.description,
        lml: source.lml,
        yaml: source.yaml,
      });
    }
    assert.equal(convention("ietf-rfc").id, "ietf-rfc");
    assert.equal(convention("no-such-convention"), undefined);
  });

  it("exposes the kaleidl-flavors/1 catalogue as frozen records", () => {
    assert.equal(ENGINE_FLAVORS_SCHEMA, "kaleidl-flavors/1");
    assert.equal(FLAVORS_SCHEMA, ENGINE_FLAVORS_SCHEMA);
    const entries = flavors();
    assert.equal(entries.length, 36);
    assert.deepEqual(entries.map((entry) => entry.id), FLAVORS.map((entry) => entry.id));
    assert.ok(Object.isFrozen(entries) && Object.isFrozen(entries[0]));
    for (const record of entries) {
      const source = FLAVORS.find((entry) => entry.id === record.id);
      assert.deepEqual({ ...record }, {
        id: source.id,
        title: source.title,
        description: source.description,
        lml: source.lml,
        yaml: source.yaml,
      });
    }
    assert.equal(flavor("iso").id, "iso");
    assert.equal(flavor("no-such-flavor"), undefined);
  });
});

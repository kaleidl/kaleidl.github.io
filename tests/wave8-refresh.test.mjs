import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* Wave-8 site refresh (kaleidl/kaleidl.github.io#189): the re-vendored
   engine and wasm package (kaleidl-ts 0.1.33, npm kaleidl@0.1.33 built
   from kaleidl-rs 9ba2802a), the testsuite v0.1.16 snapshot pins, the
   version strings, and the wave-8 features documented on the relevant
   pages, their Markdown twins and llms.txt. Built-output assertions run
   against dist/ (CI builds before npm test) and are skipped gracefully
   when it is absent; the source-level assertions always run. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const DIST = path.join(ROOT, "dist");
const distBuilt = fs.existsSync(DIST);
const jiti = createJiti(fileURLToPath(import.meta.url));
const { SITE_FACTS } = await jiti.import(path.join(ROOT, "src", "lib", "agent-surfaces.ts"));

const TS_COMMIT = "98d61fba12ece9ecbaae05635f53b32f46f633fd";
const TESTSUITE_COMMIT = "71079025d30ee3bfa28bdb2fc2e5e62a2aa3842c";
const RS_COMMIT = "9ba2802a32880919380605632b077cf537b419df";

const vendored = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "lib", "VENDORED.json"), "utf8"),
);

function sha256(relativePath) {
  return createHash("sha256")
    .update(fs.readFileSync(path.join(ROOT, relativePath)))
    .digest("hex");
}

function sourcePage(name) {
  return fs.readFileSync(path.join(ROOT, "src", "pages", name), "utf8");
}

function builtPage(route) {
  return fs.readFileSync(
    path.join(DIST, route.replace(/^\//, ""), "index.html"),
    "utf8",
  );
}

function builtTwin(route) {
  return fs.readFileSync(
    path.join(DIST, `${route.replace(/^\//, "")}.md`),
    "utf8",
  );
}

describe("wave-8 provenance pins", () => {
  it("VENDORED.json pins kaleidl-ts 0.1.33 and kaleidl-testsuite v0.1.16", () => {
    assert.equal(vendored.commit, TS_COMMIT);
    assert.equal(vendored.testsuite.commit, TESTSUITE_COMMIT);
    assert.ok(vendored.testsuite.note.includes("v0.1.16"), "testsuite note names v0.1.16");
    assert.ok(
      vendored.testsuite.note.includes("SMART Information Model 2.1"),
      "testsuite note names the SMART IM 2.1 crosswalk",
    );
    for (const entry of vendored.built.filter((item) =>
      ["conventions.json", "flavors.json", "flavor-trees.json"].some((name) =>
        item.local.endsWith(name),
      ),
    )) {
      assert.ok(
        entry.source.includes(`kaleidl-testsuite v0.1.16 (${TESTSUITE_COMMIT})`),
        `${entry.local}: source names v0.1.16`,
      );
    }
  });

  it("the vendored engine provenance headers pin the 0.1.33 commit", () => {
    for (const file of [
      "src/lib/kaleidl-engine.ts",
      "src/lib/lml.ts",
      "src/lib/lml-writer.ts",
      "src/lib/wasm-core.ts",
      "src/lib/lint.ts",
    ]) {
      const text = fs.readFileSync(path.join(ROOT, file), "utf8");
      assert.ok(
        text.includes(`kaleidl/kaleidl-ts@${TS_COMMIT}`),
        `${file}: provenance header pins ${TS_COMMIT}`,
      );
      assert.ok(
        !text.includes("f7f134824bc0b65e7e152cb0dc483ab9a7bd091d"),
        `${file}: no stale 0.1.32 commit`,
      );
    }
  });

  it("the wasm package is npm kaleidl@0.1.33 built from kaleidl-rs 9ba2802a, pinned by sha256 and sizes", () => {
    const expected = {
      "src/lib/wasm/kaleidl_wasm.js":
        "d555e38f87ffc592c0e0be5b7aa12938f9b2dfd6610753b49942b2ee6ac34f11",
      "src/lib/wasm/kaleidl_wasm_bg.wasm":
        "17db4ce326bdd88bbbdd01cca02cdb5cf4a8e2d3651ade8d430433c26180bcda",
      "src/lib/wasm/kaleidl_wasm.d.ts":
        "6dfd4b2c67d2b2881f69089118253391acceed2bc51823f2d833cadc89fb29b5",
      "src/lib/wasm/kaleidl_wasm_bg.wasm.d.ts":
        "ca546e37aa171a5db6dc522f36649e3125dd894b7a97026d2e903b57bcadbf76",
    };
    for (const [local, sha] of Object.entries(expected)) {
      const entry = vendored.built.find((item) => item.local === local);
      assert.ok(entry, `${local}: listed under built`);
      assert.equal(entry.sha256, sha, `${local}: VENDORED.json sha256`);
      assert.equal(sha256(local), sha, `${local}: local bytes hash to the pin`);
      assert.ok(entry.source.includes("npm kaleidl@0.1.33 wasm/"), `${local}: npm 0.1.33`);
      assert.ok(entry.source.includes(`kaleidl-rs@${RS_COMMIT.slice(0, 8)}`), `${local}: core 9ba2802a`);
      assert.ok(!entry.source.includes("0.1.32"), `${local}: no stale 0.1.32 in source note`);
      assert.ok(!entry.source.includes("f946b959"), `${local}: no stale f946b959 in source note`);
    }
    const wasm = vendored.built.find(
      (item) => item.local === "src/lib/wasm/kaleidl_wasm_bg.wasm",
    );
    assert.ok(
      wasm.source.includes("3,067,338 bytes raw / 1,171,656 bytes gzip -9"),
      "the wasm size note records 3,067,338 bytes raw / 1,171,656 bytes gzip -9",
    );
    assert.ok(
      wasm.source.includes("the previous 2,848,031-byte asset was 1,081,950 gzip -9"),
      "the wasm size note records the previous size",
    );
    assert.equal(fs.statSync(path.join(ROOT, "src/lib/wasm/kaleidl_wasm_bg.wasm")).size, 3067338);
  });

  it("every built pin in VENDORED.json matches the local bytes", () => {
    for (const entry of vendored.built) {
      assert.equal(sha256(entry.local), entry.sha256, `${entry.local}: sha256`);
    }
    for (const entry of vendored.testsuite.files) {
      assert.equal(sha256(entry.local), entry.sha256, `${entry.local}: sha256`);
    }
  });

  it("SITE_FACTS carries the wave-8 versions and the unchanged counts", () => {
    const versions = Object.fromEntries(
      SITE_FACTS.versions.map((entry) => [entry.package, entry.version]),
    );
    assert.deepEqual(versions, {
      "kaleidl-rs": "0.1.33",
      "kaleidl-ts": "0.1.33",
      "kaleidl-py": "0.1.33",
      "kaleidl-ruby": "0.1.44",
      kaleidl: "0.1.35",
    });
    assert.equal(SITE_FACTS.testsuite.tag, "v0.1.16");
    assert.equal(SITE_FACTS.testsuite.vectorTreeSets, 68);
    assert.equal(SITE_FACTS.testsuite.expectedArtifacts, 75);
  });
});

describe("wave-8 features in the page sources", () => {
  it("/agents documents MCP Apps, completions, the deploy workflow and the MCP Registry 0.1.33", () => {
    const agents = sourcePage("agents.astro");
    for (const token of [
      "ui://kaleidl/label-manifest.html",
      "text/html;profile=mcp-app",
      "_meta.ui.resourceUri",
      "completion/complete",
      "completions",
      "deploy-worker.yml",
      "verify-live.sh",
      "0.1.33",
      "io.github.kaleidl/kaleidl",
    ]) {
      assert.ok(agents.includes(token), `/agents source names ${token}`);
    }
    assert.ok(
      !agents.includes("io.github.kaleidl/kaleidl</code> (0.1.32)"),
      "/agents no longer says the registry listing is 0.1.32",
    );
  });

  it("/integrations documents MCP Apps, completions, the deploy workflow and the container image", () => {
    const integrations = sourcePage("integrations.astro");
    for (const token of [
      "ui://kaleidl/label-manifest.html",
      "text/html;profile=mcp-app",
      "completion/complete",
      "deploy-worker.yml",
      "verify-live.sh",
      "ghcr.io/kaleidl/kaleidl:0.1.33",
      "linux/amd64",
      "linux/arm64",
      "mode=max",
      "SPDX SBOM",
      "kaleidl-version: \"0.1.33\"",
      "rev: v0.1.33",
    ]) {
      assert.ok(integrations.includes(token), `/integrations source names ${token}`);
    }
  });

  it("/conformance and /reference document the SMART Information Model 2.1 crosswalk and the container image", () => {
    for (const [page, name] of [
      ["conformance.astro", "/conformance"],
      ["reference.astro", "/reference"],
    ]) {
      const source = sourcePage(page);
      assert.ok(
        source.includes("SMART Information Model 2.1"),
        `${name}: names the SMART Information Model 2.1 crosswalk`,
      );
      assert.ok(
        source.includes("kaleidl-testsuite/blob/v0.1.16/docs/smart-information-model.md"),
        `${name}: links the crosswalk at v0.1.16`,
      );
      assert.ok(source.includes("CC BY-SA 4.0"), `${name}: carries the CC BY-SA 4.0 attribution`);
    }
    const conformance = sourcePage("conformance.astro");
    assert.ok(conformance.includes("ghcr.io/kaleidl/kaleidl:0.1.33"), "/conformance names the container image");
    const reference = sourcePage("reference.astro");
    assert.ok(reference.includes("ghcr.io/kaleidl/kaleidl:0.1.33"), "/reference names the container image");
    assert.ok(
      reference.includes("docker run --rm ghcr.io/kaleidl/kaleidl:0.1.33"),
      "/reference shows the docker run command",
    );
  });

  it("/docs carries the SMART crosswalk link and the container image", () => {
    const docs = sourcePage("docs.astro");
    assert.ok(docs.includes("SMART Information Model 2.1"), "/docs names the SMART crosswalk");
    assert.ok(docs.includes("ghcr.io/kaleidl/kaleidl:0.1.33"), "/docs names the container image");
  });

  it("/releases adds the wave-8 entry and the current-version table", () => {
    const releases = sourcePage("releases.astro");
    assert.ok(
      releases.includes(
        "versions: 'kaleidl-rs · kaleidl-py · kaleidl-ts 0.1.33 · kaleidl-ruby 0.1.44 · pure-Ruby 0.1.35 · kaleidl-testsuite v0.1.16'",
      ),
      "the wave-8 entry names the released versions",
    );
    assert.ok(releases.includes("Wave 8:"), "the wave-8 entry has its title");
    assert.ok(releases.includes("currently 0.1.33 for"), "the current-version prose is refreshed");
    assert.ok(releases.includes("Pure-Ruby reference: kaleidl 0.1.35 · Vectors: kaleidl-testsuite v0.1.16"), "the foot line is refreshed");
    assert.ok(releases.includes("ghcr.io/kaleidl/kaleidl:0.1.33"), "the entry names the container image");
    assert.ok(releases.includes("SMART Information Model 2.1"), "the entry names the SMART IM 2.1 crosswalk");
    assert.ok(releases.includes("MCP Apps"), "the entry names MCP Apps");
    assert.ok(releases.includes("completions"), "the entry names MCP completions");
    assert.ok(releases.includes("deploy-worker.yml"), "the entry names the deploy workflow");
  });

  it("the home page structured data and snapshots name the wave-8 versions", () => {
    const index = sourcePage("index.astro");
    for (const token of [
      "version: '0.1.44'",
      "version: '0.1.33'",
      "testsuite v0.1.16",
    ]) {
      assert.ok(index.includes(token), `/ names ${token}`);
    }
    assert.ok(!index.includes("version: '0.1.43'"), "/ has no stale 0.1.43");
    assert.ok(!index.includes("version: '0.1.32'"), "/ has no stale 0.1.32");
  });
});

describe("wave-8 features in the built output", () => {
  it("the HTML pages carry the wave-8 surfaces", () => {
    if (!distBuilt) return;
    const agents = builtPage("/agents");
    for (const token of [
      "ui://kaleidl/label-manifest.html",
      "text/html;profile=mcp-app",
      "completion/complete",
      "deploy-worker.yml",
      "verify-live.sh",
      "0.1.33",
    ]) {
      assert.ok(agents.includes(token), "built /agents names " + token);
    }
    const integrations = builtPage("/integrations");
    for (const token of [
      "ui://kaleidl/label-manifest.html",
      "completion/complete",
      "deploy-worker.yml",
      "verify-live.sh",
      "ghcr.io/kaleidl/kaleidl:0.1.33",
    ]) {
      assert.ok(integrations.includes(token), "built /integrations names " + token);
    }
    const conformance = builtPage("/conformance");
    for (const token of [
      "SMART Information Model 2.1",
      "smart-information-model.md",
      "ghcr.io/kaleidl/kaleidl:0.1.33",
      "v0.1.16",
    ]) {
      assert.ok(conformance.includes(token), "built /conformance names " + token);
    }
    const reference = builtPage("/reference");
    for (const token of [
      "SMART Information Model 2.1",
      "ghcr.io/kaleidl/kaleidl:0.1.33",
      "0.1.33",
      "0.1.44",
      "0.1.35",
    ]) {
      assert.ok(reference.includes(token), "built /reference names " + token);
    }
    const docs = builtPage("/docs");
    assert.ok(docs.includes("ghcr.io/kaleidl/kaleidl:0.1.33"), "built /docs names the container image");
    assert.ok(docs.includes("SMART Information Model 2.1"), "built /docs names the SMART crosswalk");
    const releases = builtPage("/releases");
    for (const token of [
      "Wave 8:",
      "0.1.33",
      "0.1.44",
      "0.1.35",
      "v0.1.16",
      "ghcr.io/kaleidl/kaleidl:0.1.33",
      "SMART Information Model 2.1",
    ]) {
      assert.ok(releases.includes(token), "built /releases names " + token);
    }
    assert.ok(!releases.includes("currently 0.1.32"), "built /releases has no stale current version");
  });

  it("the Markdown twins carry the wave-8 features", () => {
    if (!distBuilt) return;
    const agents = builtTwin("/agents");
    for (const token of [
      "ui://kaleidl/label-manifest.html",
      "text/html;profile=mcp-app",
      "completion/complete",
      "deploy-worker.yml",
      "verify-live.sh",
    ]) {
      assert.ok(agents.includes(token), "/agents.md names " + token);
    }
    const integrations = builtTwin("/integrations");
    for (const token of [
      "ui://kaleidl/label-manifest.html",
      "completion/complete",
      "deploy-worker.yml",
      "verify-live.sh",
      "ghcr.io/kaleidl/kaleidl:0.1.33",
    ]) {
      assert.ok(integrations.includes(token), "/integrations.md names " + token);
    }
    const conformance = builtTwin("/conformance");
    for (const token of ["SMART Information Model 2.1", "ghcr.io/kaleidl/kaleidl:0.1.33"]) {
      assert.ok(conformance.includes(token), "/conformance.md names " + token);
    }
    const reference = builtTwin("/reference");
    for (const token of ["SMART Information Model 2.1", "ghcr.io/kaleidl/kaleidl:0.1.33"]) {
      assert.ok(reference.includes(token), "/reference.md names " + token);
    }
    const docs = builtTwin("/docs");
    assert.ok(docs.includes("ghcr.io/kaleidl/kaleidl:0.1.33"), "/docs.md names the container image");
    assert.ok(docs.includes("SMART Information Model 2.1"), "/docs.md names the SMART crosswalk");
  });

  it("llms.txt and llms-full.txt carry the wave-8 versions and features", () => {
    if (!distBuilt) return;
    const llms = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
    for (const token of [
      "kaleidl-rs 0.1.33",
      "kaleidl-ts 0.1.33",
      "kaleidl-py 0.1.33",
      "kaleidl-ruby 0.1.44",
      "kaleidl 0.1.35",
      "kaleidl-testsuite v0.1.16",
      "68 vector tree sets and 75 expected artifacts",
    ]) {
      assert.ok(llms.includes(token), "llms.txt names " + token);
    }
    const full = fs.readFileSync(path.join(DIST, "llms-full.txt"), "utf8");
    for (const token of [
      "ui://kaleidl/label-manifest.html",
      "completion/complete",
      "deploy-worker.yml",
      "ghcr.io/kaleidl/kaleidl:0.1.33",
      "SMART Information Model 2.1",
    ]) {
      assert.ok(full.includes(token), "llms-full.txt names " + token);
    }
  });
});

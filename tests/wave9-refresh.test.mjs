import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* Wave-9 site refresh (kaleidl/kaleidl.github.io#194): the re-vendored
   engine and wasm package (kaleidl-ts 0.1.34, npm kaleidl@0.1.34 built
   from kaleidl-rs 9ba2802a), the re-vendored OpenAPI 3.2.1 Worker
   description, the testsuite v0.1.16 snapshot pins, the version strings,
   and the wave-9 features documented on the relevant pages, their
   Markdown twins and llms.txt (retaining the wave-8 feature assertions).
   The discovery documents are covered by tests/well-known.test.mjs.
   Built-output assertions run against dist/ (CI builds before npm test)
   and are skipped gracefully when it is absent; the source-level
   assertions always run. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const DIST = path.join(ROOT, "dist");
const distBuilt = fs.existsSync(DIST);
const jiti = createJiti(fileURLToPath(import.meta.url));
const { SITE_FACTS } = await jiti.import(path.join(ROOT, "src", "lib", "agent-surfaces.ts"));

const TS_COMMIT = "94aa49123a3dd6decc59ad6f873bc05bc12a6429";
const OLD_TS_COMMIT = "98d61fba12ece9ecbaae05635f53b32f46f633fd";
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

describe("wave-9 provenance pins", () => {
  it("VENDORED.json pins kaleidl-ts 0.1.34 and kaleidl-testsuite v0.1.16", () => {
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

  it("the vendored engine provenance headers pin the 0.1.34 commit", () => {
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
        !text.includes(OLD_TS_COMMIT),
        `${file}: no stale ${OLD_TS_COMMIT.slice(0, 8)} commit`,
      );
      assert.ok(
        !text.includes("f7f134824bc0b65e7e152cb0dc483ab9a7bd091d"),
        `${file}: no stale 0.1.32 commit`,
      );
    }
  });

  it("the wasm package is npm kaleidl@0.1.34 built from kaleidl-rs 9ba2802a, pinned by sha256 and sizes", () => {
    const expected = {
      "src/lib/wasm/kaleidl_wasm.js":
        "d555e38f87ffc592c0e0be5b7aa12938f9b2dfd6610753b49942b2ee6ac34f11",
      "src/lib/wasm/kaleidl_wasm_bg.wasm":
        "ea3137964bf2540383e1e3b5853f424d4297f5cee02c373f41c9303fe6e769dd",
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
      assert.ok(entry.source.includes("npm kaleidl@0.1.34 wasm/"), `${local}: npm 0.1.34`);
      assert.ok(entry.source.includes(`kaleidl-rs@${RS_COMMIT.slice(0, 8)}`), `${local}: core 9ba2802a`);
      assert.ok(!entry.source.includes("0.1.33"), `${local}: no stale 0.1.33 in source note`);
      assert.ok(!entry.source.includes("0.1.32"), `${local}: no stale 0.1.32 in source note`);
      assert.ok(!entry.source.includes("f946b959"), `${local}: no stale f946b959 in source note`);
    }
    const wasm = vendored.built.find(
      (item) => item.local === "src/lib/wasm/kaleidl_wasm_bg.wasm",
    );
    assert.ok(
      wasm.source.includes("3,067,196 bytes raw / 1,171,594 bytes gzip -9"),
      "the wasm size note records 3,067,196 bytes raw / 1,171,594 bytes gzip -9",
    );
    assert.ok(
      wasm.source.includes("the previous 3,067,338-byte asset was 1,171,656 gzip -9"),
      "the wasm size note records the previous size",
    );
    assert.equal(fs.statSync(path.join(ROOT, "src/lib/wasm/kaleidl_wasm_bg.wasm")).size, 3067196);
  });

  it("the vendored openapi.json is the kaleidl-ts 0.1.34 Worker description (OpenAPI 3.2.1, 55,814 bytes)", () => {
    const bytes = fs.readFileSync(path.join(ROOT, "src", "lib", "openapi.json"));
    assert.equal(bytes.length, 55814, "55,814 bytes");
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      "2737c48f426a543ed805f5eac0be0edabdb9268bab256dae917f72c10d2984f9",
      "the vendored bytes match the sha256 named in src/pages/openapi.json.ts and docs/agent-surfaces.md",
    );
    const doc = JSON.parse(bytes.toString("utf8"));
    assert.equal(doc.openapi, "3.2.1");
    assert.equal(Object.keys(doc.paths).length, 15);
    assert.ok(doc.paths["/mcp/server-card"], "/mcp/server-card");
    const provenance = sourcePage("openapi.json.ts");
    assert.ok(provenance.includes(`commit ${TS_COMMIT}`), "openapi.json.ts pins the 0.1.34 commit");
    assert.ok(provenance.includes("2737c48f426a543ed805f5eac0be0edabdb9268bab256dae917f72c10d2984f9"), "openapi.json.ts pins the sha256");
    assert.ok(provenance.includes("OpenAPI 3.2"), "openapi.json.ts says OpenAPI 3.2");
    assert.ok(!provenance.includes("OpenAPI 3.1"), "openapi.json.ts has no OpenAPI 3.1");
  });

  it("every built pin in VENDORED.json matches the local bytes", () => {
    for (const entry of vendored.built) {
      assert.equal(sha256(entry.local), entry.sha256, `${entry.local}: sha256`);
    }
    for (const entry of vendored.testsuite.files) {
      assert.equal(sha256(entry.local), entry.sha256, `${entry.local}: sha256`);
    }
  });

  it("SITE_FACTS carries the wave-9 versions and the unchanged counts", () => {
    const versions = Object.fromEntries(
      SITE_FACTS.versions.map((entry) => [entry.package, entry.version]),
    );
    assert.deepEqual(versions, {
      "kaleidl-rs": "0.1.33",
      "kaleidl-ts": "0.1.34",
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
  it("/agents documents MCP Apps, completions, the deploy workflow and the MCP Registry 0.1.34", () => {
    const agents = sourcePage("agents.astro");
    for (const token of [
      "ui://kaleidl/label-manifest.html",
      "text/html;profile=mcp-app",
      "_meta.ui.resourceUri",
      "completion/complete",
      "completions",
      "deploy-worker.yml",
      "verify-live.sh",
      "0.1.34",
      "io.github.kaleidl/kaleidl",
    ]) {
      assert.ok(agents.includes(token), `/agents source names ${token}`);
    }
    assert.ok(
      !agents.includes("io.github.kaleidl/kaleidl</code> (0.1.32)"),
      "/agents no longer says the registry listing is 0.1.32",
    );
    assert.ok(
      !agents.includes("io.github.kaleidl/kaleidl</code> (0.1.33)"),
      "/agents no longer says the registry listing is 0.1.33",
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
      "kaleidl-version: \"0.1.34\"",
      "rev: v0.1.34",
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

  it("the home page structured data and snapshots name the wave-9 versions", () => {
    const index = sourcePage("index.astro");
    for (const token of [
      "version: '0.1.44'",
      "version: '0.1.33'",
      "version: '0.1.34'",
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

  it("llms.txt and llms-full.txt carry the wave-9 versions and the retained wave-8 features", () => {
    if (!distBuilt) return;
    const llms = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
    for (const token of [
      "kaleidl-rs 0.1.33",
      "kaleidl-ts 0.1.34",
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

describe("wave-9 features in the page sources", () => {
  it("/agents documents MCP Apps extension negotiation, the SEP-2127 Server Card, the registry remote and OpenAPI 3.2", () => {
    const agents = sourcePage("agents.astro");
    for (const token of [
      "io.modelcontextprotocol/ui",
      "capabilities.extensions",
      "server/discover",
      "SEP-2127",
      "GET /mcp/server-card",
      "/mcp/server-card",
      "application/mcp-server-card+json",
      "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
      "https://api.kaleidl.org/mcp/server-card",
      "supportedProtocolVersions",
      "\"2026-07-28\", \"2025-11-25\", \"2025-06-18\", \"2025-03-26\"",
      "If-None-Match",
      "304 Not Modified",
      "Cache-Control: public, max-age=3600",
      "streamable-http",
      "remotes",
      "0.1.34",
      "OpenAPI 3.2",
      "io.github.kaleidl/kaleidl",
      "ai-catalog.json",
      "api-catalog",
      "RFC 9727",
      "security.txt",
      "llms.txt",
    ]) {
      assert.ok(agents.includes(token), `/agents source names ${token}`);
    }
    assert.ok(!agents.includes("OpenAPI 3.1"), "/agents has no OpenAPI 3.1");
  });

  it("/integrations documents MCP Apps extension negotiation, the SEP-2127 Server Card, the registry remote and OpenAPI 3.2", () => {
    const integrations = sourcePage("integrations.astro");
    for (const token of [
      "io.modelcontextprotocol/ui",
      "capabilities.extensions",
      "SEP-2127",
      "GET /mcp/server-card",
      "application/mcp-server-card+json",
      "supportedProtocolVersions",
      "Access-Control-Expose-Headers: ETag",
      "If-None-Match",
      "304 Not Modified",
      "streamable-http",
      "remotes",
      "0.1.34",
      "OpenAPI 3.2",
      "ai-catalog.json",
      "api-catalog",
      "RFC 9727",
    ]) {
      assert.ok(integrations.includes(token), `/integrations source names ${token}`);
    }
    assert.ok(!integrations.includes("OpenAPI 3.1"), "/integrations has no OpenAPI 3.1");
  });

  it("the solutions pages, search index and agent surfaces carry the wave-9 wording", () => {
    for (const page of ["solutions/ai-agents.astro", "solutions/enterprise-documentation.astro"]) {
      const source = sourcePage(page);
      assert.ok(source.includes("OpenAPI 3.2"), `${page}: OpenAPI 3.2`);
      assert.ok(!source.includes("OpenAPI 3.1"), `${page}: no OpenAPI 3.1`);
    }
    const aiAgents = sourcePage("solutions/ai-agents.astro");
    assert.ok(aiAgents.includes("GET /mcp/server-card"), "solutions/ai-agents names the Server Card route");
    const surfaces = fs.readFileSync(path.join(ROOT, "src", "lib", "agent-surfaces.ts"), "utf8");
    assert.ok(surfaces.includes("OpenAPI 3.2"), "agent-surfaces.ts note says OpenAPI 3.2");
    assert.ok(!surfaces.includes("OpenAPI 3.1"), "agent-surfaces.ts note has no OpenAPI 3.1");
    assert.ok(surfaces.includes("ai-catalog.json"), "agent-surfaces.ts lists the AI Catalog");
    assert.ok(surfaces.includes("api-catalog"), "agent-surfaces.ts lists the API Catalog");
    assert.ok(surfaces.includes("RFC 9727"), "agent-surfaces.ts names RFC 9727");
    const search = fs.readFileSync(path.join(ROOT, "src", "lib", "search-index.ts"), "utf8");
    for (const keyword of ["ai-catalog", "api-catalog", "server-card", "well-known", "rfc 9727"]) {
      assert.ok(search.includes(`'${keyword}'`), `search-index.ts carries the keyword ${keyword}`);
    }
    const emit = fs.readFileSync(path.join(ROOT, "scripts", "emit-agent-surfaces.mjs"), "utf8");
    assert.ok(emit.includes("OpenAPI 3.2"), "emit-agent-surfaces.mjs says OpenAPI 3.2");
    assert.ok(!emit.includes("OpenAPI 3.1"), "emit-agent-surfaces.mjs has no OpenAPI 3.1");
    assert.ok(emit.includes("/.well-known/api-catalog"), "llms.txt lists the API Catalog");
    assert.ok(emit.includes("/.well-known/ai-catalog.json"), "llms.txt lists the AI Catalog");
  });

  it("/releases adds the wave-9 entry, the version table and the current-version prose", () => {
    const releases = sourcePage("releases.astro");
    for (const token of [
      "versions: 'kaleidl-rs · kaleidl-py 0.1.33 · kaleidl-ts 0.1.34 · kaleidl-ruby 0.1.44 · pure-Ruby 0.1.35 · kaleidl-testsuite v0.1.16'",
      "Wave 9:",
      "SEP-2127",
      "MCP Server Card",
      "extension negotiation",
      "OpenAPI 3.2.1",
      "3.2.1",
      "2737c48f426a543ed805f5eac0be0edabdb9268bab256dae917f72c10d2984f9",
      "io.modelcontextprotocol/ui",
      "supportedProtocolVersions",
      "1474170620",
      "0.1.34 for TypeScript",
      "ai-catalog.json",
      "api-catalog",
      "AI Catalog 0.9",
      "3,067,196 bytes raw / 1,171,594 bytes",
      "CodeQL",
      "SHA-pinned",
      "version: '0.1.34'",
    ]) {
      assert.ok(releases.includes(token), `/releases names ${token}`);
    }
    assert.ok(releases.includes("SMART Information Model 2.1"), "the wave-8 entry is retained");
    assert.ok(releases.includes("currently 0.1.33 for"), "the current-version prose names 0.1.33 for rs/py");
  });

  it("/reference, /conformance, /index and /docs carry the wave-9 versions and notes", () => {
    const reference = sourcePage("reference.astro");
    for (const token of [
      "kaleidl-ts 0.1.34",
      "['TypeScript', 'kaleidl-ts', '0.1.34'",
      "Wave-9 MCP Server Card, extension negotiation, OpenAPI 3.2 and agent discovery",
      "GET /mcp/server-card",
      "io.modelcontextprotocol/ui",
    ]) {
      assert.ok(reference.includes(token), `/reference names ${token}`);
    }
    const conformance = sourcePage("conformance.astro");
    assert.ok(
      conformance.includes("{ name: 'TypeScript', repo: 'kaleidl-ts', version: '0.1.34'"),
      "/conformance names kaleidl-ts 0.1.34",
    );
    assert.ok(
      conformance.includes("{ name: 'Rust core', repo: 'kaleidl-rs', version: '0.1.33'"),
      "/conformance keeps kaleidl-rs 0.1.33",
    );
    const docs = fs.readFileSync(path.join(ROOT, "docs", "agent-surfaces.md"), "utf8");
    for (const token of [
      "OpenAPI version: 3.2.1",
      "2737c48f426a543ed805f5eac0be0edabdb9268bab256dae917f72c10d2984f9",
      "94aa49123a3dd6decc59ad6f873bc05bc12a6429",
      "/mcp/server-card",
      "Discovery well-known documents",
      "RFC 9727",
      "application/octet-stream",
      "AI Catalog v0.9",
      "Release Candidate",
    ]) {
      assert.ok(docs.includes(token), `docs/agent-surfaces.md names ${token}`);
    }
    assert.ok(!docs.includes("OpenAPI version: 3.1"), "docs/agent-surfaces.md has no OpenAPI 3.1 version");
  });
});

describe("wave-9 features in the built output", () => {
  it("the HTML pages carry the wave-9 surfaces", () => {
    if (!distBuilt) return;
    const agents = builtPage("/agents");
    for (const token of [
      "io.modelcontextprotocol/ui",
      "SEP-2127",
      "/mcp/server-card",
      "application/mcp-server-card+json",
      "supportedProtocolVersions",
      "OpenAPI 3.2",
      "0.1.34",
      "/.well-known/ai-catalog.json",
      "/.well-known/api-catalog",
      "Discovery",
      "id=\"discovery\"",
    ]) {
      assert.ok(agents.includes(token), "built /agents names " + token);
    }
    assert.ok(!agents.includes("OpenAPI 3.1"), "built /agents has no OpenAPI 3.1");
    const integrations = builtPage("/integrations");
    for (const token of [
      "io.modelcontextprotocol/ui",
      "SEP-2127",
      "GET /mcp/server-card",
      "OpenAPI 3.2",
      "0.1.34",
      "/.well-known/ai-catalog.json",
      "/.well-known/api-catalog",
    ]) {
      assert.ok(integrations.includes(token), "built /integrations names " + token);
    }
    assert.ok(!integrations.includes("OpenAPI 3.1"), "built /integrations has no OpenAPI 3.1");
    const releases = builtPage("/releases");
    for (const token of [
      "Wave 9:",
      "0.1.34",
      "SEP-2127",
      "OpenAPI 3.2.1",
      "ai-catalog.json",
      "api-catalog",
    ]) {
      assert.ok(releases.includes(token), "built /releases names " + token);
    }
    const reference = builtPage("/reference");
    for (const token of ["0.1.34", "kaleidl-ts 0.1.34", "GET /mcp/server-card"]) {
      assert.ok(reference.includes(token), "built /reference names " + token);
    }
    const conformance = builtPage("/conformance");
    assert.ok(conformance.includes("0.1.34"), "built /conformance names 0.1.34");
    const index = builtPage("/");
    assert.ok(index.includes("0.1.34"), "built / names 0.1.34");
  });

  it("the Markdown twins carry the wave-9 features", () => {
    if (!distBuilt) return;
    const agents = builtTwin("/agents");
    for (const token of [
      "io.modelcontextprotocol/ui",
      "SEP-2127",
      "GET /mcp/server-card",
      "supportedProtocolVersions",
      "/.well-known/ai-catalog.json",
      "/.well-known/api-catalog",
      "Discovery",
      "OpenAPI 3.2",
    ]) {
      assert.ok(agents.includes(token), "/agents.md names " + token);
    }
    const integrations = builtTwin("/integrations");
    for (const token of [
      "io.modelcontextprotocol/ui",
      "SEP-2127",
      "GET /mcp/server-card",
      "/.well-known/ai-catalog.json",
      "/.well-known/api-catalog",
      "OpenAPI 3.2",
    ]) {
      assert.ok(integrations.includes(token), "/integrations.md names " + token);
    }
    const releases = builtTwin("/releases");
    for (const token of ["Wave 9:", "SEP-2127", "OpenAPI 3.2.1", "ai-catalog.json"]) {
      assert.ok(releases.includes(token), "/releases.md names " + token);
    }
    const reference = builtTwin("/reference");
    assert.ok(reference.includes("kaleidl-ts 0.1.34"), "/reference.md names kaleidl-ts 0.1.34");
  });

  it("llms.txt and llms-full.txt list the discovery documents and carry the wave-9 versions", () => {
    if (!distBuilt) return;
    const llms = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
    for (const token of [
      "kaleidl-ts 0.1.34",
      "](/.well-known/api-catalog)",
      "](/.well-known/ai-catalog.json)",
      "OpenAPI 3.2",
    ]) {
      assert.ok(llms.includes(token), "llms.txt names " + token);
    }
    assert.ok(!llms.includes("OpenAPI 3.1"), "llms.txt has no OpenAPI 3.1");
    const full = fs.readFileSync(path.join(DIST, "llms-full.txt"), "utf8");
    for (const token of [
      "io.modelcontextprotocol/ui",
      "SEP-2127",
      "/mcp/server-card",
      "/.well-known/api-catalog",
      "/.well-known/ai-catalog.json",
      "OpenAPI 3.2",
    ]) {
      assert.ok(full.includes(token), "llms-full.txt names " + token);
    }
  });
});

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* Wave-10 site refresh (kaleidl/kaleidl.github.io#196): the re-vendored
   engine and wasm package (kaleidl-ts 0.1.35, npm kaleidl@0.1.35 built
   from kaleidl-rs b93663f9), the re-vendored OpenAPI 3.2.1 Worker
   description with the ServerCard icons property, the signed release
   attestations documented in the Verifying releases section, the MCP
   icons on the Server Card and server.json, the testsuite v0.1.16
   snapshot pins, the version strings, and the wave-10 features documented
   on the relevant pages, their Markdown twins and llms.txt (retaining
   the wave-8 and wave-9 feature assertions). The discovery documents are
   covered by tests/well-known.test.mjs; the wasm core is held to the TS
   engine by tests/wasm-core.test.mjs. Built-output assertions run against
   dist/ (CI builds before npm test) and are skipped gracefully when it is
   absent; the source-level assertions always run. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const DIST = path.join(ROOT, "dist");
const distBuilt = fs.existsSync(DIST);
const jiti = createJiti(fileURLToPath(import.meta.url));
const { SITE_FACTS } = await jiti.import(path.join(ROOT, "src", "lib", "agent-surfaces.ts"));

const TS_COMMIT = "10e6d81378945943a521dbf3b79d1237179f271f";
const OLD_TS_COMMIT = "94aa49123a3dd6decc59ad6f873bc05bc12a6429";
const TESTSUITE_COMMIT = "71079025d30ee3bfa28bdb2fc2e5e62a2aa3842c";
const RS_COMMIT = "b93663f9276337ed9e05f81cb5341c7284f0bd96";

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

describe("wave-10 provenance pins", () => {
  it("VENDORED.json pins kaleidl-ts 0.1.35 and kaleidl-testsuite v0.1.16", () => {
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

  it("the vendored engine provenance headers pin the 0.1.35 commit", () => {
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
        !text.includes("98d61fba12ece9ecbaae05635f53b32f46f633fd"),
        `${file}: no stale 0.1.33 commit`,
      );
      assert.ok(
        !text.includes("f7f134824bc0b65e7e152cb0dc483ab9a7bd091d"),
        `${file}: no stale 0.1.32 commit`,
      );
    }
  });

  it("the wasm package is npm kaleidl@0.1.35 built from kaleidl-rs b93663f9, pinned by sha256 and sizes", () => {
    const expected = {
      "src/lib/wasm/kaleidl_wasm.js":
        "d555e38f87ffc592c0e0be5b7aa12938f9b2dfd6610753b49942b2ee6ac34f11",
      "src/lib/wasm/kaleidl_wasm_bg.wasm":
        "938b0cfd721904f71b61dfae8ab9191aab0b7180c6eadde51fb9fdf5bf1cecdb",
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
      assert.ok(entry.source.includes("npm kaleidl@0.1.35 wasm/"), `${local}: npm 0.1.35`);
      assert.ok(entry.source.includes(`kaleidl-rs@${RS_COMMIT.slice(0, 8)}`), `${local}: core b93663f9`);
      assert.ok(!entry.source.includes("0.1.34"), `${local}: no stale 0.1.34 in source note`);
      assert.ok(!entry.source.includes("0.1.33"), `${local}: no stale 0.1.33 in source note`);
      assert.ok(!entry.source.includes("9ba2802a"), `${local}: no stale 9ba2802a in source note`);
    }
    const wasm = vendored.built.find(
      (item) => item.local === "src/lib/wasm/kaleidl_wasm_bg.wasm",
    );
    assert.ok(
      wasm.source.includes("3,086,215 bytes raw / 1,179,483 bytes gzip -9"),
      "the wasm size note records 3,086,215 bytes raw / 1,179,483 bytes gzip -9",
    );
    assert.ok(
      wasm.source.includes("the previous 3,067,196-byte asset was 1,171,594 gzip -9"),
      "the wasm size note records the previous size",
    );
    assert.equal(fs.statSync(path.join(ROOT, "src/lib/wasm/kaleidl_wasm_bg.wasm")).size, 3086215);
  });

  it("the vendored openapi.json is the kaleidl-ts 0.1.35 Worker description (OpenAPI 3.2.1, 56,396 bytes, ServerCard icons)", () => {
    const bytes = fs.readFileSync(path.join(ROOT, "src", "lib", "openapi.json"));
    assert.equal(bytes.length, 56396, "56,396 bytes");
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      "fedde3fc7060a89c47afb6a8c6bb1f6df401bcba7559d3042c32d9b39c5dda6b",
      "the vendored bytes match the sha256 named in src/pages/openapi.json.ts and docs/agent-surfaces.md",
    );
    const doc = JSON.parse(bytes.toString("utf8"));
    assert.equal(doc.openapi, "3.2.1");
    assert.equal(Object.keys(doc.paths).length, 15);
    assert.ok(doc.paths["/mcp/server-card"], "/mcp/server-card");
    const icons = doc.components.schemas.ServerCard.properties.icons;
    assert.ok(icons, "the ServerCard schema declares icons");
    assert.equal(icons.type, "array");
    assert.equal(icons.items.type, "object");
    assert.deepEqual(icons.items.required, ["src"]);
    for (const property of ["src", "sizes", "mimeType", "theme"]) {
      assert.ok(icons.items.properties[property], `the icons item declares ${property}`);
    }
    const provenance = sourcePage("openapi.json.ts");
    assert.ok(provenance.includes(`commit ${TS_COMMIT}`), "openapi.json.ts pins the 0.1.35 commit");
    assert.ok(provenance.includes("fedde3fc7060a89c47afb6a8c6bb1f6df401bcba7559d3042c32d9b39c5dda6b"), "openapi.json.ts pins the sha256");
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

  it("SITE_FACTS carries the wave-10 versions and the unchanged counts", () => {
    const versions = Object.fromEntries(
      SITE_FACTS.versions.map((entry) => [entry.package, entry.version]),
    );
    assert.deepEqual(versions, {
      "kaleidl-rs": "0.1.34",
      "kaleidl-ts": "0.1.35",
      "kaleidl-py": "0.1.34",
      "kaleidl-ruby": "0.1.45",
      kaleidl: "0.1.36",
    });
    assert.equal(SITE_FACTS.testsuite.tag, "v0.1.16");
    assert.equal(SITE_FACTS.testsuite.vectorTreeSets, 68);
    assert.equal(SITE_FACTS.testsuite.expectedArtifacts, 75);
    assert.ok(
      SITE_FACTS.releaseVerification.includes("gh attestation verify"),
      "releaseVerification names gh attestation verify",
    );
    // Compare whole whitespace/punctuation-separated tokens (exact match)
    // rather than a URL substring test, which CodeQL flags as an
    // incomplete URL sanitization heuristic.
    const predicateTokens = SITE_FACTS.releaseVerification
      .split(/[\s()]+/)
      .filter((token) => token.length > 0);
    assert.ok(
      predicateTokens.some((token) => token === "https://cyclonedx.org/bom"),
      "releaseVerification names the CycloneDX SBOM predicate",
    );
  });
});

describe("wave-10 features in the page sources", () => {
  it("/integrations adds the Verifying releases section with every attestation command", () => {
    const integrations = sourcePage("integrations.astro");
    for (const token of [
      "Verifying releases",
      "id=\"verify\"",
      "gh attestation verify",
      "--predicate-type https://cyclonedx.org/bom",
      "https://cyclonedx.org/bom",
      "https://rubygems.org/api/v1/attestations/kaleidl-0.1.45.json",
      "npm view kaleidl@0.1.35 dist.attestations",
      "https://pypi.org/integrity/kaleidl/0.1.34/<filename>/provenance",
      "PEP 740",
      "Sigstore",
      "actions/attest@v4",
      "SLSA build provenance",
      "CycloneDX SBOM",
      "kaleidl-rs#175",
      "kaleidl-ts#182",
      "kaleidl-py#141",
      "kaleidl-ruby#178",
      "favicon.svg",
      "image/svg+xml",
      "ghcr.io/kaleidl/kaleidl:0.1.34",
      "sha256:4408865751c4dffcaf2bda792f2ecc5de5c5a72c87254989860d3026ba2f4fa3",
      "kaleidl-version: \"0.1.35\"",
      "rev: v0.1.35",
      "0.1.35",
    ]) {
      assert.ok(integrations.includes(token), `/integrations source names ${token}`);
    }
    assert.ok(
      !integrations.includes("ghcr.io/kaleidl/kaleidl:0.1.33"),
      "/integrations no longer names the 0.1.33 container image",
    );
  });

  it("/agents documents MCP icons, the 0.1.35 Server Card and Verifying releases", () => {
    const agents = sourcePage("agents.astro");
    for (const token of [
      "icons",
      "https://www.kaleidl.org/favicon.svg",
      "image/svg+xml",
      "sizes: [\"any\"]",
      "0.1.35",
      "Verifying releases",
      "/integrations#verify",
      "gh attestation verify",
      "ServerCard",
      "io.github.kaleidl/kaleidl",
      "server.json",
    ]) {
      assert.ok(agents.includes(token), `/agents source names ${token}`);
    }
    assert.ok(
      !agents.includes("(0.1.34)"),
      "/agents no longer names 0.1.34 as the current release",
    );
  });

  it("/docs adds the Verifying releases snapshot", () => {
    const docs = sourcePage("docs.astro");
    for (const token of [
      "Verifying releases",
      "/integrations#verify",
      "gh attestation verify",
      "https://cyclonedx.org/bom",
      "https://rubygems.org/api/v1/attestations/kaleidl-",
      "npm view kaleidl@",
      "PyPI Integrity API",
      "PEP 740",
      "ghcr.io/kaleidl/kaleidl:0.1.34",
      "signed release attestations",
    ]) {
      assert.ok(docs.includes(token), `/docs source names ${token}`);
    }
  });

  it("/conformance documents the signed attestations, the 0.1.34 container image and the new versions", () => {
    const conformance = sourcePage("conformance.astro");
    for (const token of [
      "Verify a release",
      "gh attestation verify",
      "--predicate-type https://cyclonedx.org/bom",
      "https://cyclonedx.org/bom",
      "https://rubygems.org/api/v1/attestations/kaleidl-",
      "npm view kaleidl@",
      "PEP 740",
      "ghcr.io/kaleidl/kaleidl:0.1.34",
      "sha256:4408865751c4dffcaf2bda792f2ecc5de5c5a72c87254989860d3026ba2f4fa3",
      "{ name: 'Rust core', repo: 'kaleidl-rs', version: '0.1.34'",
      "{ name: 'Python', repo: 'kaleidl-py', version: '0.1.34'",
      "{ name: 'TypeScript', repo: 'kaleidl-ts', version: '0.1.35'",
      "{ name: 'Native Ruby', repo: 'kaleidl-ruby', version: '0.1.45'",
      "{ name: 'Pure-Ruby reference', repo: 'kaleidl', version: '0.1.36'",
      "/integrations#verify",
    ]) {
      assert.ok(conformance.includes(token), `/conformance names ${token}`);
    }
    assert.ok(
      !conformance.includes("ghcr.io/kaleidl/kaleidl:0.1.33"),
      "/conformance no longer names the 0.1.33 container image",
    );
  });

  it("/releases adds the wave-10 entry, the version table and the current-version prose", () => {
    const releases = sourcePage("releases.astro");
    for (const token of [
      "versions: 'kaleidl-rs · kaleidl-py 0.1.34 · kaleidl-ts 0.1.35 · kaleidl-ruby 0.1.45 · pure-Ruby 0.1.36 · kaleidl-testsuite v0.1.16'",
      "Wave 10:",
      "signed release attestations",
      "MCP icons",
      "dependency floors",
      "actions/attest@v4",
      "https://cyclonedx.org/bom",
      "gh attestation verify",
      "https://rubygems.org/api/v1/attestations/kaleidl-0.1.45.json",
      "favicon.svg",
      "image/svg+xml",
      "fedde3fc7060a89c47afb6a8c6bb1f6df401bcba7559d3042c32d9b39c5dda6b",
      "b93663f9",
      "10e6d813",
      "8587f1c4",
      "776d128c",
      "8592ab63",
      "1ecf14b33a896109b75e45e50825d9f760d1433f",
      "3,086,215 bytes raw / 1,179,483 bytes",
      "rhoella",
      "0.3.81",
      "1.8.44",
      "js-yaml",
      "5.6.2",
      "1.8.430",
      "0.2.57",
      "magnus",
      "0.10.0",
      "0.3.107",
      "0.12.82",
      "0.1.35 for TypeScript",
      "currently 0.1.34 for",
      "Pure-Ruby reference: kaleidl 0.1.36",
      "ghcr.io/kaleidl/kaleidl:0.1.34",
      "sha256:4408865751c4dffcaf2bda792f2ecc5de5c5a72c87254989860d3026ba2f4fa3",
      "Verifying releases",
      "io.github.kaleidl/kaleidl",
      "version: '0.1.35'",
    ]) {
      assert.ok(releases.includes(token), `/releases names ${token}`);
    }
    assert.ok(releases.includes("SMART Information Model 2.1"), "the wave-8 entry is retained");
    assert.ok(releases.includes("Wave 9:"), "the wave-9 entry is retained");
    assert.ok(!releases.includes("currently 0.1.33"), "no stale current-version prose");
  });

  it("/reference, /index, /solutions and the search index carry the wave-10 versions and notes", () => {
    const reference = sourcePage("reference.astro");
    for (const token of [
      "kaleidl-ts 0.1.35",
      "kaleidl-py 0.1.34",
      "kaleidl-rs 0.1.34",
      "kaleidl-ruby 0.1.45",
      "['Reference implementation', 'kaleidl', '0.1.36'",
      "['Rust', 'kaleidl-rs', '0.1.34'",
      "['Python', 'kaleidl-py', '0.1.34'",
      "['TypeScript', 'kaleidl-ts', '0.1.35'",
      "['Native Ruby', 'kaleidl-ruby', '0.1.45'",
      "Wave-10 signed release attestations",
      "actions/attest@v4",
      "ghcr.io/kaleidl/kaleidl:0.1.34",
      "Native Ruby runtime — kaleidl-ruby 0.1.45",
    ]) {
      assert.ok(reference.includes(token), `/reference names ${token}`);
    }
    const index = sourcePage("index.astro");
    for (const token of [
      "version: '0.1.45'",
      "version: '0.1.34'",
      "version: '0.1.35'",
      "testsuite v0.1.16",
    ]) {
      assert.ok(index.includes(token), `/ names ${token}`);
    }
    assert.ok(!index.includes("version: '0.1.44'"), "/ has no stale 0.1.44");
    assert.ok(!index.includes("version: '0.1.33'"), "/ has no stale 0.1.33");
    const aiAgents = sourcePage("solutions/ai-agents.astro");
    assert.ok(aiAgents.includes("0.1.35"), "solutions/ai-agents names the 0.1.35 Server Card");
    assert.ok(aiAgents.includes("<code class=\"font-mono text-xs text-facet-amber\">icons</code>"), "solutions/ai-agents names the Server Card icons");
    const search = fs.readFileSync(path.join(ROOT, "src", "lib", "search-index.ts"), "utf8");
    for (const keyword of [
      "'verifying releases'",
      "'attestation'",
      "'attestations'",
      "'gh attestation verify'",
      "'icons'",
      "'sigstore'",
      "'sbom'",
    ]) {
      assert.ok(search.includes(keyword), `search-index.ts carries ${keyword}`);
    }
    assert.ok(search.includes("wave 10"), "search-index.ts names wave 10");
    const emit = fs.readFileSync(path.join(ROOT, "scripts", "emit-agent-surfaces.mjs"), "utf8");
    assert.ok(emit.includes("SITE_FACTS.releaseVerification"), "llms.txt carries the release verification fact");
  });

  it("/reference, /conformance and docs/agent-surfaces.md keep the wave-9 wording", () => {
    const reference = sourcePage("reference.astro");
    for (const token of [
      "Wave-9 MCP Server Card, extension negotiation, OpenAPI 3.2 and agent discovery",
      "GET /mcp/server-card",
      "io.modelcontextprotocol/ui",
    ]) {
      assert.ok(reference.includes(token), `/reference names ${token}`);
    }
    const conformance = sourcePage("conformance.astro");
    assert.ok(
      conformance.includes("SMART Information Model 2.1"),
      "/conformance names the SMART IM 2.1 crosswalk",
    );
    assert.ok(
      conformance.includes("kaleidl-testsuite/blob/v0.1.16/docs/smart-information-model.md"),
      "/conformance links the crosswalk at v0.1.16",
    );
    assert.ok(conformance.includes("CC BY-SA 4.0"), "/conformance carries the CC BY-SA 4.0 attribution");
    const docs = fs.readFileSync(path.join(ROOT, "docs", "agent-surfaces.md"), "utf8");
    for (const token of [
      "OpenAPI version: 3.2.1",
      "56,396 bytes",
      "fedde3fc7060a89c47afb6a8c6bb1f6df401bcba7559d3042c32d9b39c5dda6b",
      "10e6d81378945943a521dbf3b79d1237179f271f",
      "/mcp/server-card",
      "ServerCard",
      "icons",
      "0.1.35",
      "Discovery well-known documents",
      "RFC 9727",
      "application/octet-stream",
      "AI Catalog v0.9",
      "Release Candidate",
    ]) {
      assert.ok(docs.includes(token), `docs/agent-surfaces.md names ${token}`);
    }
    assert.ok(!docs.includes("OpenAPI version: 3.1"), "docs/agent-surfaces.md has no OpenAPI 3.1 version");
    for (const [page, name] of [
      ["conformance.astro", "/conformance"],
      ["reference.astro", "/reference"],
    ]) {
      const source = sourcePage(page);
      assert.ok(source.includes("CC BY-SA 4.0"), `${name}: carries the CC BY-SA 4.0 attribution`);
    }
  });
});

describe("wave-10 features in the built output", () => {
  it("the HTML pages carry the wave-10 surfaces", () => {
    if (!distBuilt) return;
    const agents = builtPage("/agents");
    for (const token of [
      "favicon.svg",
      "image/svg+xml",
      "0.1.35",
      "Verifying releases",
      "/integrations#verify",
      "gh attestation verify",
      "Server Card",
      "icons",
    ]) {
      assert.ok(agents.includes(token), "built /agents names " + token);
    }
    const integrations = builtPage("/integrations");
    for (const token of [
      "Verifying releases",
      "gh attestation verify",
      "cyclonedx.org/bom",
      "rubygems.org/api/v1/attestations/kaleidl-0.1.45.json",
      "npm view kaleidl@0.1.35 dist.attestations",
      "pypi.org/integrity/kaleidl/0.1.34/",
      "PEP 740",
      "Sigstore",
      "actions/attest",
      "favicon.svg",
      "0.1.35",
      "ghcr.io/kaleidl/kaleidl:0.1.34",
      "4408865751c4dffcaf2bda792f2ecc5de5c5a72c87254989860d3026ba2f4fa3",
    ]) {
      assert.ok(integrations.includes(token), "built /integrations names " + token);
    }
    const docs = builtPage("/docs");
    for (const token of [
      "Verifying releases",
      "/integrations#verify",
      "gh attestation verify",
      "PyPI Integrity API",
      "PEP 740",
      "ghcr.io/kaleidl/kaleidl:0.1.34",
    ]) {
      assert.ok(docs.includes(token), "built /docs names " + token);
    }
    const conformance = builtPage("/conformance");
    for (const token of [
      "Verify a release",
      "gh attestation verify",
      "cyclonedx.org/bom",
      "PEP 740",
      "0.1.34",
      "0.1.35",
      "0.1.45",
      "0.1.36",
      "ghcr.io/kaleidl/kaleidl:0.1.34",
      "4408865751c4dffcaf2bda792f2ecc5de5c5a72c87254989860d3026ba2f4fa3",
    ]) {
      assert.ok(conformance.includes(token), "built /conformance names " + token);
    }
    const reference = builtPage("/reference");
    for (const token of ["kaleidl-ts 0.1.35", "kaleidl-ruby 0.1.45", "Wave-10", "ghcr.io/kaleidl/kaleidl:0.1.34"]) {
      assert.ok(reference.includes(token), "built /reference names " + token);
    }
    const releases = builtPage("/releases");
    for (const token of [
      "Wave 10:",
      "Wave 9:",
      "signed release attestations",
      "0.1.34",
      "0.1.35",
      "0.1.45",
      "0.1.36",
      "v0.1.16",
      "3,086,215 bytes",
      "ghcr.io/kaleidl/kaleidl:0.1.34",
      "Verifying releases",
    ]) {
      assert.ok(releases.includes(token), "built /releases names " + token);
    }
    assert.ok(!releases.includes("currently 0.1.33"), "built /releases has no stale current version");
    const index = builtPage("/");
    assert.ok(index.includes("0.1.35"), "built / names 0.1.35");
    assert.ok(index.includes("0.1.45"), "built / names 0.1.45");
  });

  it("the Markdown twins carry the wave-10 features", () => {
    if (!distBuilt) return;
    const agents = builtTwin("/agents");
    for (const token of ["favicon.svg", "Verifying releases", "/integrations#verify", "0.1.35", "icons"]) {
      assert.ok(agents.includes(token), "/agents.md names " + token);
    }
    const integrations = builtTwin("/integrations");
    for (const token of [
      "Verifying releases",
      "gh attestation verify",
      "cyclonedx.org/bom",
      "rubygems.org/api/v1/attestations/kaleidl-0.1.45.json",
      "PEP 740",
      "ghcr.io/kaleidl/kaleidl:0.1.34",
    ]) {
      assert.ok(integrations.includes(token), "/integrations.md names " + token);
    }
    const docs = builtTwin("/docs");
    for (const token of ["Verifying releases", "gh attestation verify", "/integrations#verify"]) {
      assert.ok(docs.includes(token), "/docs.md names " + token);
    }
    const releases = builtTwin("/releases");
    for (const token of ["Wave 10:", "signed release attestations", "Verifying releases", "0.1.35"]) {
      assert.ok(releases.includes(token), "/releases.md names " + token);
    }
  });

  it("llms.txt and llms-full.txt carry the wave-10 versions, the release verification fact and the retained features", () => {
    if (!distBuilt) return;
    const llms = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
    for (const token of [
      "kaleidl-rs 0.1.34",
      "kaleidl-ts 0.1.35",
      "kaleidl-py 0.1.34",
      "kaleidl-ruby 0.1.45",
      "kaleidl 0.1.36",
      "kaleidl-testsuite v0.1.16",
      "68 vector tree sets and 75 expected artifacts",
      "Release verification:",
      "gh attestation verify",
      "cyclonedx.org/bom",
      "Verifying releases",
      "OpenAPI 3.2",
    ]) {
      assert.ok(llms.includes(token), "llms.txt names " + token);
    }
    assert.ok(!llms.includes("kaleidl-ts 0.1.34"), "llms.txt has no stale kaleidl-ts version");
    const full = fs.readFileSync(path.join(DIST, "llms-full.txt"), "utf8");
    for (const token of [
      "Verifying releases",
      "gh attestation verify",
      "favicon.svg",
      "Wave 10:",
      "signed release attestations",
      "ghcr.io/kaleidl/kaleidl:0.1.34",
      "SMART Information Model 2.1",
      "io.modelcontextprotocol/ui",
      "SEP-2127",
    ]) {
      assert.ok(full.includes(token), "llms-full.txt names " + token);
    }
  });
});

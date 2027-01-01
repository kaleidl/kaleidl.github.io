import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* Wave-11 site refresh (kaleidl/kaleidl.github.io#202): the re-vendored
   engine and wasm package (kaleidl-ts 0.1.36, npm kaleidl@0.1.36 built
   from kaleidl-rs 0.1.35), the testsuite v0.1.17 schema pins (the new
   compiled-profile schema, the tenth in schemas/index.json), the
   wave-11 versions across the pages, the Wave 11 release entry (safe
   YAML backend, release tags and GitHub Releases, prebuilt binaries and
   assets, engineering gates, the compiled-profile schema, GitHub security
   settings and the site's ARD 1.0 / Agent Skills / WebMCP surfaces), and
   the retained wave-8/9/10 features. The discovery documents are covered
   by tests/well-known.test.mjs; the wasm core is held to the TS engine
   by tests/wasm-core.test.mjs. Built-output assertions run against dist/
   (CI builds before npm test) and are skipped gracefully when it is
   absent; the source-level assertions always run. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const DIST = path.join(ROOT, "dist");
const distBuilt = fs.existsSync(DIST);
const jiti = createJiti(fileURLToPath(import.meta.url));
const { SITE_FACTS } = await jiti.import(path.join(ROOT, "src", "lib", "agent-surfaces.ts"));

const TS_COMMIT = "9016d3479cdf0c34e2073743daae35b9e306135c";
const OLD_TS_COMMIT = "10e6d81378945943a521dbf3b79d1237179f271f";
const TESTSUITE_COMMIT = "d397400dc8cb826defbd694dbdb937ba47abaafb";
const OLD_TESTSUITE_COMMIT = "71079025d30ee3bfa28bdb2fc2e5e62a2aa3842c";
const RS_COMMIT = "13a0c1d5eb70121ddaf3c31117e58758318be6c2";
const OLD_RS_COMMIT = "b93663f9276337ed9e05f81cb5341c7284f0bd96";
const PURE_COMMIT = "5e3972f217a44eedbadd9e2d007c9c2f7566423b";
const NPM_SHASUM = "8a32c4961c923bae9fa94d58a20231e9bbbced42";
const CONTAINER_DIGEST =
  "sha256:2d001fdd735957794cd78ab180445ae5cdc73a9074265d337291a9f033bb5b07";
const OLD_CONTAINER_DIGEST =
  "sha256:4408865751c4dffcaf2bda792f2ecc5de5c5a72c87254989860d3026ba2f4fa3";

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

describe("wave-11 provenance pins", () => {
  it("VENDORED.json pins kaleidl-ts 0.1.36 and kaleidl-testsuite v0.1.17", () => {
    assert.equal(vendored.commit, TS_COMMIT);
    assert.equal(vendored.testsuite.commit, TESTSUITE_COMMIT);
    assert.ok(vendored.testsuite.note.includes("v0.1.17"), "testsuite note names v0.1.17");
    assert.ok(
      vendored.testsuite.note.includes("compiled-profile.schema.json"),
      "testsuite note names the compiled-profile schema",
    );
    assert.ok(
      vendored.testsuite.note.includes("tenth schema"),
      "testsuite note names the tenth schema",
    );
    for (const entry of vendored.built.filter((item) =>
      ["conventions.json", "flavors.json", "flavor-trees.json"].some((name) =>
        item.local.endsWith(name),
      ),
    )) {
      assert.ok(
        entry.source.includes(`kaleidl-testsuite v0.1.17 (${TESTSUITE_COMMIT})`),
        `${entry.local}: source names v0.1.17`,
      );
      assert.ok(
        !entry.source.includes(OLD_TESTSUITE_COMMIT),
        `${entry.local}: no stale v0.1.16 commit`,
      );
    }
    const compiled = vendored.testsuite.files.find(
      (entry) => entry.source === "schemas/compiled-profile.schema.json",
    );
    assert.ok(compiled, "compiled-profile.schema.json is pinned");
    assert.equal(
      compiled.sha256,
      "e510bc855220f3b596567ddc951f8dd857bc485f2d5c4099f0c2cebc767ffe19",
      "compiled-profile schema sha256",
    );
    const index = vendored.testsuite.files.find(
      (entry) => entry.source === "schemas/index.json",
    );
    assert.equal(
      index.sha256,
      "66b71bb4ae6c2f2d6f191383cb263cd871922de02658b61fe1a3b1fbd1bc9cda",
      "index.json sha256",
    );
    assert.equal(vendored.testsuite.files.length, 11, "10 schemas + index.json");
  });

  it("the vendored engine provenance headers pin the 0.1.36 commit", () => {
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
        !text.includes("94aa49123a3dd6decc59ad6f873bc05bc12a6429"),
        `${file}: no stale 0.1.34 commit`,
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

  it("the wasm package is npm kaleidl@0.1.36 built from kaleidl-rs 13a0c1d5, pinned by sha256 and sizes", () => {
    const expected = {
      "src/lib/wasm/kaleidl_wasm.js":
        "d555e38f87ffc592c0e0be5b7aa12938f9b2dfd6610753b49942b2ee6ac34f11",
      "src/lib/wasm/kaleidl_wasm_bg.wasm":
        "bfe37a6414df660726502357178fd2addb9982c61bc840a79664c97693466590",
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
      assert.ok(entry.source.includes("npm kaleidl@0.1.36 wasm/"), `${local}: npm 0.1.36`);
      assert.ok(
        entry.source.includes(`kaleidl-rs@${RS_COMMIT.slice(0, 8)}`),
        `${local}: core 13a0c1d5`,
      );
      for (const stale of ["0.1.35 wasm", "0.1.34 wasm", "0.1.33 wasm", OLD_RS_COMMIT.slice(0, 8), "9ba2802a"]) {
        assert.ok(!entry.source.includes(stale), `${local}: no stale ${stale} in source note`);
      }
    }
    const wasm = vendored.built.find(
      (item) => item.local === "src/lib/wasm/kaleidl_wasm_bg.wasm",
    );
    assert.ok(
      wasm.source.includes("3,091,508 bytes raw / 1,182,294 bytes gzip -9"),
      "the wasm size note records 3,091,508 bytes raw / 1,182,294 bytes gzip -9",
    );
    assert.ok(
      wasm.source.includes("the previous 3,086,215-byte asset was 1,179,483 gzip -9"),
      "the wasm size note records the previous size",
    );
    assert.equal(fs.statSync(path.join(ROOT, "src/lib/wasm/kaleidl_wasm_bg.wasm")).size, 3091508);
  });

  it("the vendored openapi.json is the kaleidl-ts 0.1.35 Worker description, unchanged in 0.1.36 (OpenAPI 3.2.1, 56,396 bytes, ServerCard icons)", () => {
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
    assert.ok(provenance.includes(`commit ${OLD_TS_COMMIT}`), "openapi.json.ts pins the 0.1.35 commit");
    assert.ok(provenance.includes("fedde3fc7060a89c47afb6a8c6bb1f6df401bcba7559d3042c32d9b39c5dda6b"), "openapi.json.ts pins the sha256");
    assert.ok(provenance.includes("OpenAPI 3.2"), "openapi.json.ts says OpenAPI 3.2");
    assert.ok(!provenance.includes("OpenAPI 3.1"), "openapi.json.ts has no OpenAPI 3.1");
    const docs = fs.readFileSync(path.join(ROOT, "docs", "agent-surfaces.md"), "utf8");
    assert.ok(docs.includes("Unchanged at kaleidl-ts 0.1.36"), "docs note the OpenAPI file is unchanged in 0.1.36");
  });

  it("every built pin in VENDORED.json matches the local bytes", () => {
    for (const entry of vendored.built) {
      assert.equal(sha256(entry.local), entry.sha256, `${entry.local}: sha256`);
    }
    for (const entry of vendored.testsuite.files) {
      assert.equal(sha256(entry.local), entry.sha256, `${entry.local}: sha256`);
    }
  });

  it("SITE_FACTS carries the wave-11 versions and the unchanged counts", () => {
    const versions = Object.fromEntries(
      SITE_FACTS.versions.map((entry) => [entry.package, entry.version]),
    );
    assert.deepEqual(versions, {
      "kaleidl-rs": "0.1.35",
      "kaleidl-ts": "0.1.36",
      "kaleidl-py": "0.1.35",
      "kaleidl-ruby": "0.1.46",
      kaleidl: "0.1.37",
    });
    assert.equal(SITE_FACTS.testsuite.tag, "v0.1.17");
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

describe("wave-11 features in the page sources", () => {
  it("/integrations carries the wave-11 versions, container digest, attestation commands and discovery surfaces", () => {
    const integrations = sourcePage("integrations.astro");
    for (const token of [
      "Verifying releases",
      "id=\"verify\"",
      "gh attestation verify",
      "--predicate-type https://cyclonedx.org/bom",
      "https://cyclonedx.org/bom",
      "https://rubygems.org/api/v1/attestations/kaleidl-0.1.46.json",
      "npm view kaleidl@0.1.36 dist.attestations",
      "https://pypi.org/integrity/kaleidl/0.1.35/<filename>/provenance",
      "kaleidl-0.1.36.tgz",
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
      "ghcr.io/kaleidl/kaleidl:0.1.35",
      CONTAINER_DIGEST,
      "kaleidl-version: \"0.1.36\"",
      "rev: v0.1.36",
      "kaleidl-ts 0.1.36",
      "WasmCore</code> wrappers (kaleidl-ts 0.1.36)",
      "version</code> 0.1.36",
      "io.github.kaleidl/kaleidl</code> (0.1.36)",
      "0.1.36",
      "ARD 1.0",
      "kaleidl-labeling",
      "WebMCP",
    ]) {
      assert.ok(integrations.includes(token), `/integrations source names ${token}`);
    }
    assert.ok(
      !integrations.includes("ghcr.io/kaleidl/kaleidl:0.1.34"),
      "/integrations no longer names the 0.1.34 container image",
    );
    assert.ok(
      !integrations.includes(OLD_CONTAINER_DIGEST),
      "/integrations no longer carries the 0.1.34 image digest",
    );
    assert.ok(
      !integrations.includes("npm view kaleidl@0.1.35"),
      "/integrations no longer names npm 0.1.35",
    );
  });

  it("/agents documents the 0.1.36 Server Card, release tags and the wave-11 surfaces", () => {
    const agents = sourcePage("agents.astro");
    for (const token of [
      "icons",
      "https://www.kaleidl.org/favicon.svg",
      "image/svg+xml",
      "sizes: [\"any\"]",
      "0.1.36",
      "inlines the 0.1.36 MCP Server Card",
      "the 0.1.36 Server Card inline",
      "kaleidl-testsuite v0.1.17",
      "release tags and GitHub Releases",
      "kaleidl-ts#185",
      "Verifying releases",
      "/integrations#verify",
      "gh attestation verify",
      "ServerCard",
      "io.github.kaleidl/kaleidl",
      "server.json",
      "ARD 1.0",
      "Agent Skills",
      "WebMCP",
      "label_document",
    ]) {
      assert.ok(agents.includes(token), `/agents source names ${token}`);
    }
    assert.ok(
      !agents.includes("(0.1.35)"),
      "/agents no longer names 0.1.35 as the current release",
    );
  });

  it("/docs adds the Verifying releases snapshot and the wave-11 snapshot", () => {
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
      "ghcr.io/kaleidl/kaleidl:0.1.35",
      "signed release attestations",
      "wave-11 snapshot",
      "yaml_serde",
      "libyaml-rs",
      "RUSTSEC-2024-0449",
      "kaleidl-profile-compiled/1",
      "v0.1.17",
      "ARD 1.0",
      "agent-skills/index.json",
      "WebMCP",
    ]) {
      assert.ok(docs.includes(token), `/docs source names ${token}`);
    }
    assert.ok(!docs.includes("ghcr.io/kaleidl/kaleidl:0.1.34"), "/docs no longer names the 0.1.34 image");
  });

  it("/conformance documents the wave-11 versions, the 0.1.35 container image and the compiled-profile schema", () => {
    const conformance = sourcePage("conformance.astro");
    for (const token of [
      "Verify a release",
      "gh attestation verify",
      "--predicate-type https://cyclonedx.org/bom",
      "https://cyclonedx.org/bom",
      "https://rubygems.org/api/v1/attestations/kaleidl-",
      "npm view kaleidl@",
      "PEP 740",
      "ghcr.io/kaleidl/kaleidl:0.1.35",
      CONTAINER_DIGEST,
      "{ name: 'Rust core', repo: 'kaleidl-rs', version: '0.1.35'",
      "{ name: 'Python', repo: 'kaleidl-py', version: '0.1.35'",
      "{ name: 'TypeScript', repo: 'kaleidl-ts', version: '0.1.36'",
      "{ name: 'Native Ruby', repo: 'kaleidl-ruby', version: '0.1.46'",
      "{ name: 'Pure-Ruby reference', repo: 'kaleidl', version: '0.1.37'",
      "snapshot v0.1.17",
      "kaleidl-testsuite v0.1.17",
      "compiled-profile.schema.json",
      "kaleidl-profile-compiled/1",
      "kaleidl/kaleidl-testsuite#178",
      "compiled-profile",
      "/integrations#verify",
    ]) {
      assert.ok(conformance.includes(token), `/conformance names ${token}`);
    }
    assert.ok(
      !conformance.includes("ghcr.io/kaleidl/kaleidl:0.1.34"),
      "/conformance no longer names the 0.1.34 container image",
    );
  });

  it("/releases adds the wave-11 entry, the version table and the current-version prose", () => {
    const releases = sourcePage("releases.astro");
    for (const token of [
      "date: '2027-01-02'",
      "versions: 'kaleidl-rs 0.1.35 · kaleidl-py 0.1.35 · kaleidl-ts 0.1.36 · kaleidl-ruby 0.1.46 · pure-Ruby 0.1.37 · kaleidl-testsuite v0.1.17'",
      "Wave 11:",
      "safe YAML backend",
      "yaml_serde",
      "libyaml-rs",
      "RUSTSEC-2024-0449",
      "serde_yaml_ng",
      "unsafe-libyaml",
      "cargo-binstall",
      "version_lockstep.rs",
      "c-abi/Cargo.toml moves to 0.1.35",
      "cargo install kaleidl",
      "optional tools feature",
      "forbid(unsafe_code)",
      "MSRV 1.86",
      "cargo-semver-checks",
      "docs.rs",
      "PEP 639",
      "unsafe-libyaml",
      "rb/polynomial-redos",
      "compiled-profile.schema.json",
      "tenth schema",
      "extract_published",
      "--features tools",
      "api-parity",
      "secret scanning",
      "push protection",
      "Dependabot alerts",
      "Dependabot security updates",
      "CodeQL",
      "ARD 1.0",
      "/.well-known/ard.json",
      "Agent Skills",
      "agent-skills/index.json",
      "WebMCP",
      "label_document",
      "format_lml",
      "9016d347",
      "13a0c1d5",
      "d397400d",
      "5e3972f2",
      "8a32c4961c923bae9fa94d58a20231e9bbbced42",
      "3,091,508 bytes raw / 1,182,294 bytes",
      CONTAINER_DIGEST,
      "0.1.36 for TypeScript",
      "currently 0.1.35 for",
      "Pure-Ruby reference: kaleidl 0.1.37",
      "kaleidl-testsuite v0.1.17",
      "ghcr.io/kaleidl/kaleidl:0.1.35",
      "Verifying releases",
      "io.github.kaleidl/kaleidl",
      "version: '0.1.36'",
      "version: '0.1.35'",
      "version: '0.1.46'",
    ]) {
      assert.ok(releases.includes(token), `/releases names ${token}`);
    }
    assert.ok(releases.includes("SMART Information Model 2.1"), "the wave-8 entry is retained");
    assert.ok(releases.includes("Wave 9:"), "the wave-9 entry is retained");
    assert.ok(releases.includes("Wave 10:"), "the wave-10 entry is retained");
    assert.ok(!releases.includes("currently 0.1.34"), "no stale current-version prose");
    assert.ok(!releases.includes("currently 0.1.33"), "no stale current-version prose");
  });

  it("/reference, /index, /solutions, /schemas and the search index carry the wave-11 versions and notes", () => {
    const reference = sourcePage("reference.astro");
    for (const token of [
      "kaleidl-ts 0.1.36",
      "kaleidl-py 0.1.35",
      "kaleidl-rs 0.1.35",
      "kaleidl-ruby 0.1.46",
      "['Reference implementation', 'kaleidl', '0.1.37'",
      "['Rust', 'kaleidl-rs', '0.1.35'",
      "['Python', 'kaleidl-py', '0.1.35'",
      "['TypeScript', 'kaleidl-ts', '0.1.36'",
      "['Native Ruby', 'kaleidl-ruby', '0.1.46'",
      "Wave-11 engineering, release and agent-discovery work",
      "13a0c1d5",
      "9016d347",
      "d397400d",
      "5e3972f2",
      "yaml_serde",
      "rb/polynomial-redos",
      "ghcr.io/kaleidl/kaleidl:0.1.35",
      CONTAINER_DIGEST,
      "Native Ruby runtime — kaleidl-ruby 0.1.46",
      "At 0.1.46 the",
      "Vectors: kaleidl-testsuite v0.1.17",
      "compiled-profile",
    ]) {
      assert.ok(reference.includes(token), `/reference names ${token}`);
    }
    const index = sourcePage("index.astro");
    for (const token of [
      "version: '0.1.46'",
      "version: '0.1.35'",
      "version: '0.1.36'",
      "testsuite v0.1.17",
    ]) {
      assert.ok(index.includes(token), `/ names ${token}`);
    }
    assert.ok(!index.includes("version: '0.1.45'"), "/ has no stale 0.1.45");
    assert.ok(!index.includes("version: '0.1.34'"), "/ has no stale 0.1.34");
    assert.ok(!index.includes("version: '0.1.37'"), "/ JSON-LD carries no pure-Ruby version");
    const aiAgents = sourcePage("solutions/ai-agents.astro");
    assert.ok(aiAgents.includes("0.1.36"), "solutions/ai-agents names the 0.1.36 Server Card");
    assert.ok(aiAgents.includes("<code class=\"font-mono text-xs text-facet-amber\">icons</code>"), "solutions/ai-agents names the Server Card icons");
    const schemas = sourcePage("schemas.astro");
    for (const token of [
      "ten versioned JSON Schemas",
      "ten JSON Schema (draft 2020-12) contracts",
      "compiled profile",
      "kaleidl-profile-compiled/1",
    ]) {
      assert.ok(schemas.includes(token), `/schemas source names ${token}`);
    }
    assert.ok(!schemas.includes("nine versioned JSON Schemas"), "/schemas no longer says nine schemas");
    const search = fs.readFileSync(path.join(ROOT, "src", "lib", "search-index.ts"), "utf8");
    for (const keyword of [
      "'verifying releases'",
      "'attestation'",
      "'attestations'",
      "'gh attestation verify'",
      "'icons'",
      "'sigstore'",
      "'sbom'",
      "'wave 11'",
      "'yaml_serde'",
      "'webmcp'",
    ]) {
      assert.ok(search.includes(keyword), `search-index.ts carries ${keyword}`);
    }
    assert.ok(search.includes("wave 11"), "search-index.ts names wave 11");
    assert.ok(!search.includes("wave 10"), "search-index.ts no longer names wave 10");
    const emit = fs.readFileSync(path.join(ROOT, "scripts", "emit-agent-surfaces.mjs"), "utf8");
    assert.ok(emit.includes("SITE_FACTS.releaseVerification"), "llms.txt carries the release verification fact");
  });

  it("/reference, /conformance and docs/agent-surfaces.md keep the wave-9 wording and the new pins", () => {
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
      "Unchanged at kaleidl-ts 0.1.36",
      "/mcp/server-card",
      "ServerCard",
      "icons",
      "0.1.36",
      "Discovery well-known documents",
      "RFC 9727",
      "application/octet-stream",
      "AI Catalog v0.9",
      "Release Candidate",
      "v0.1.17",
      "d397400dc8cb826defbd694dbdb937ba47abaafb",
      "compiled-profile.schema.json",
      "kaleidl-profile-compiled/1",
      "9016d3479cdf0c34e2073743daae35b9e306135c",
      "df6c1241568405567d80348d2a9da5e2d83fe3c50fffb586d8894367e1311ae8",
      "12,654",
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

describe("wave-11 features in the built output", () => {
  it("the HTML pages carry the wave-11 surfaces", () => {
    if (!distBuilt) return;
    const agents = builtPage("/agents");
    for (const token of [
      "favicon.svg",
      "image/svg+xml",
      "0.1.36",
      "Verifying releases",
      "/integrations#verify",
      "gh attestation verify",
      "Server Card",
      "icons",
      "ARD 1.0",
      "Agent Skills",
      "WebMCP",
    ]) {
      assert.ok(agents.includes(token), "built /agents names " + token);
    }
    const integrations = builtPage("/integrations");
    for (const token of [
      "Verifying releases",
      "gh attestation verify",
      "cyclonedx.org/bom",
      "rubygems.org/api/v1/attestations/kaleidl-0.1.46.json",
      "npm view kaleidl@0.1.36 dist.attestations",
      "pypi.org/integrity/kaleidl/0.1.35/",
      "PEP 740",
      "Sigstore",
      "actions/attest",
      "favicon.svg",
      "0.1.36",
      "ghcr.io/kaleidl/kaleidl:0.1.35",
      "2d001fdd735957794cd78ab180445ae5cdc73a9074265d337291a9f033bb5b07",
      "ARD 1.0",
      "WebMCP",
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
      "ghcr.io/kaleidl/kaleidl:0.1.35",
      "yaml_serde",
      "RUSTSEC-2024-0449",
      "compiled-profile",
      "ARD 1.0",
      "Agent Skills",
      "WebMCP",
    ]) {
      assert.ok(docs.includes(token), "built /docs names " + token);
    }
    const conformance = builtPage("/conformance");
    for (const token of [
      "Verify a release",
      "gh attestation verify",
      "cyclonedx.org/bom",
      "PEP 740",
      "0.1.35",
      "0.1.36",
      "0.1.46",
      "0.1.37",
      "ghcr.io/kaleidl/kaleidl:0.1.35",
      "2d001fdd735957794cd78ab180445ae5cdc73a9074265d337291a9f033bb5b07",
      "compiled-profile.schema.json",
      "v0.1.17",
    ]) {
      assert.ok(conformance.includes(token), "built /conformance names " + token);
    }
    const reference = builtPage("/reference");
    for (const token of [
      "kaleidl-ts 0.1.36",
      "kaleidl-ruby 0.1.46",
      "Wave-11",
      "ghcr.io/kaleidl/kaleidl:0.1.35",
      "2d001fdd735957794cd78ab180445ae5cdc73a9074265d337291a9f033bb5b07",
    ]) {
      assert.ok(reference.includes(token), "built /reference names " + token);
    }
    const releases = builtPage("/releases");
    for (const token of [
      "Wave 11:",
      "Wave 10:",
      "Wave 9:",
      "safe YAML backend",
      "yaml_serde",
      "RUSTSEC-2024-0449",
      "compiled-profile",
      "ARD 1.0",
      "Agent Skills",
      "WebMCP",
      "0.1.35",
      "0.1.36",
      "0.1.46",
      "0.1.37",
      "v0.1.17",
      "3,091,508 bytes",
      "ghcr.io/kaleidl/kaleidl:0.1.35",
      "Verifying releases",
    ]) {
      assert.ok(releases.includes(token), "built /releases names " + token);
    }
    assert.ok(!releases.includes("currently 0.1.34"), "built /releases has no stale current version");
    const index = builtPage("/");
    for (const token of ["0.1.36", "0.1.46", "v0.1.17"]) {
      assert.ok(index.includes(token), "built / names " + token);
    }
    const schemas = builtPage("/schemas");
    for (const token of [
      "Compiled profile",
      "kaleidl-profile-compiled/1",
      "href=\"/schemas/compiled-profile.schema.json\"",
    ]) {
      assert.ok(schemas.includes(token), "built /schemas names " + token);
    }
  });

  it("the Markdown twins carry the wave-11 features", () => {
    if (!distBuilt) return;
    const agents = builtTwin("/agents");
    for (const token of [
      "favicon.svg",
      "Verifying releases",
      "/integrations#verify",
      "0.1.36",
      "icons",
      "ARD 1.0",
      "Agent Skills",
      "WebMCP",
    ]) {
      assert.ok(agents.includes(token), "/agents.md names " + token);
    }
    const integrations = builtTwin("/integrations");
    for (const token of [
      "Verifying releases",
      "gh attestation verify",
      "cyclonedx.org/bom",
      "rubygems.org/api/v1/attestations/kaleidl-0.1.46.json",
      "PEP 740",
      "ghcr.io/kaleidl/kaleidl:0.1.35",
      "ARD 1.0",
      "WebMCP",
    ]) {
      assert.ok(integrations.includes(token), "/integrations.md names " + token);
    }
    const docs = builtTwin("/docs");
    for (const token of [
      "Verifying releases",
      "gh attestation verify",
      "/integrations#verify",
      "yaml_serde",
      "compiled-profile",
    ]) {
      assert.ok(docs.includes(token), "/docs.md names " + token);
    }
    const releases = builtTwin("/releases");
    for (const token of [
      "Wave 11:",
      "Wave 10:",
      "yaml_serde",
      "compiled-profile",
      "Verifying releases",
      "0.1.36",
      "v0.1.17",
    ]) {
      assert.ok(releases.includes(token), "/releases.md names " + token);
    }
  });

  it("llms.txt and llms-full.txt carry the wave-11 versions, the release verification fact and the retained features", () => {
    if (!distBuilt) return;
    const llms = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
    for (const token of [
      "kaleidl-rs 0.1.35",
      "kaleidl-ts 0.1.36",
      "kaleidl-py 0.1.35",
      "kaleidl-ruby 0.1.46",
      "kaleidl 0.1.37",
      "kaleidl-testsuite v0.1.17",
      "68 vector tree sets and 75 expected artifacts",
      "Release verification:",
      "gh attestation verify",
      "cyclonedx.org/bom",
      "Verifying releases",
      "OpenAPI 3.2",
      "ARD 1.0",
      "agent-skills-discovery-rfc",
      "WebMCP",
    ]) {
      assert.ok(llms.includes(token), "llms.txt names " + token);
    }
    assert.ok(!llms.includes("kaleidl-ts 0.1.35"), "llms.txt has no stale kaleidl-ts version");
    assert.ok(!llms.includes("kaleidl-testsuite v0.1.16"), "llms.txt has no stale testsuite snapshot");
    const full = fs.readFileSync(path.join(DIST, "llms-full.txt"), "utf8");
    for (const token of [
      "Verifying releases",
      "gh attestation verify",
      "favicon.svg",
      "Wave 11:",
      "Wave 10:",
      "yaml_serde",
      "RUSTSEC-2024-0449",
      "compiled-profile",
      "ghcr.io/kaleidl/kaleidl:0.1.35",
      "SMART Information Model 2.1",
      "io.modelcontextprotocol/ui",
      "SEP-2127",
      "ARD 1.0",
      "Agent Skills",
      "WebMCP",
    ]) {
      assert.ok(full.includes(token), "llms-full.txt names " + token);
    }
  });
});

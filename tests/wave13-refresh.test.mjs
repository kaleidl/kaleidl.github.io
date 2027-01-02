import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* Wave-13 site refresh (kaleidl/kaleidl.github.io#212): the re-vendored
   engine and wasm package (kaleidl-ts 0.1.37, npm kaleidl@0.1.37 built
   from kaleidl-rs 0.1.36), the Agent Skill at 0.1.37, the testsuite pin
   to v0.1.18 (vectors/data/schemas unchanged from v0.1.17), the wave-13
   versions across the pages, the Wave 13 release entry (signed release
   manifests on every release, refreshed dependency floors, the loadLml
   ParseError wrapping and the ruzzy-found ParseError fixes, the Atheris
   fuzz target), the container image 0.1.36 with its digest, and the
   retained wave-8/9/10/11/12 features. The discovery documents are
   covered by tests/well-known.test.mjs; the wasm core is held to the TS
   engine by tests/wasm-core.test.mjs. Built-output assertions run
   against dist/ (CI builds before npm test) and are skipped gracefully
   when it is absent; the source-level assertions always run. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const DIST = path.join(ROOT, "dist");
const distBuilt = fs.existsSync(DIST);
const jiti = createJiti(fileURLToPath(import.meta.url));
const { SITE_FACTS } = await jiti.import(path.join(ROOT, "src", "lib", "agent-surfaces.ts"));

const TS_COMMIT = "9142a71ade9bddcba32ac8416fba3267aa276828";
const OLD_TS_COMMIT = "9016d3479cdf0c34e2073743daae35b9e306135c";
const TESTSUITE_COMMIT = "7e07763d0b0400a862dc03daf66f40b43925b755";
const OLD_TESTSUITE_COMMIT = "d397400dc8cb826defbd694dbdb937ba47abaafb";
const RS_COMMIT = "fd7cdce005e20d4dfd75ae355006bbe8c5763dae";
const OLD_RS_COMMIT = "13a0c1d5eb70121ddaf3c31117e58758318be6c2";
const PURE_COMMIT = "c233d18eeed78a29dbeff10a2f79fab0690560f2";
const NPM_SHASUM = "6f6895e8e7add0010977bc92a4309b9705b0abea";
const CONTAINER_DIGEST =
  "sha256:6ff574800f98c993ef6c1d09926509c0c360f84c1c5ec4c6f39eb116ae216c7b";
const OLD_CONTAINER_DIGEST =
  "sha256:2d001fdd735957794cd78ab180445ae5cdc73a9074265d337291a9f033bb5b07";
const SKILL_DIGEST =
  "4c00352873292f030b1190dd0b986601d8be35b68b0e5e26aab0b8fd2cd063bf";
const OLD_SKILL_DIGEST =
  "df6c1241568405567d80348d2a9da5e2d83fe3c50fffb586d8894367e1311ae8";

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

describe("wave-13 provenance pins", () => {
  it("VENDORED.json pins kaleidl-ts 0.1.37 and kaleidl-testsuite v0.1.18", () => {
    assert.equal(vendored.commit, TS_COMMIT);
    assert.equal(vendored.testsuite.commit, TESTSUITE_COMMIT);
    assert.ok(vendored.testsuite.note.includes("v0.1.18"), "testsuite note names v0.1.18");
    assert.ok(
      vendored.testsuite.note.includes("signed snapshot releases"),
      "testsuite note names the signed snapshot releases",
    );
    assert.ok(
      vendored.testsuite.note.includes("Atheris"),
      "testsuite note names the Atheris fuzz target",
    );
    assert.ok(
      vendored.testsuite.note.includes("api-parity"),
      "testsuite note names the api-parity refresh",
    );
    for (const entry of vendored.built.filter((item) =>
      ["conventions.json", "flavors.json", "flavor-trees.json"].some((name) =>
        item.local.endsWith(name),
      ),
    )) {
      assert.ok(
        entry.source.includes(`kaleidl-testsuite v0.1.18 (${TESTSUITE_COMMIT})`),
        `${entry.local}: source names v0.1.18`,
      );
      assert.ok(
        !entry.source.includes(OLD_TESTSUITE_COMMIT),
        `${entry.local}: no stale v0.1.17 commit`,
      );
    }
    const compiled = vendored.testsuite.files.find(
      (entry) => entry.source === "schemas/compiled-profile.schema.json",
    );
    assert.ok(compiled, "compiled-profile.schema.json is pinned");
    assert.equal(
      compiled.sha256,
      "e510bc855220f3b596567ddc951f8dd857bc485f2d5c4099f0c2cebc767ffe19",
      "compiled-profile schema sha256 unchanged",
    );
    const index = vendored.testsuite.files.find(
      (entry) => entry.source === "schemas/index.json",
    );
    assert.equal(
      index.sha256,
      "66b71bb4ae6c2f2d6f191383cb263cd871922de02658b61fe1a3b1fbd1bc9cda",
      "index.json sha256 unchanged",
    );
    assert.equal(vendored.testsuite.files.length, 11, "10 schemas + index.json");
  });

  it("the vendored engine provenance headers pin the 0.1.37 commit", () => {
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

  it("the wasm package is npm kaleidl@0.1.37 built from kaleidl-rs fd7cdce0, pinned by sha256 and sizes", () => {
    const expected = {
      "src/lib/wasm/kaleidl_wasm.js":
        "d555e38f87ffc592c0e0be5b7aa12938f9b2dfd6610753b49942b2ee6ac34f11",
      "src/lib/wasm/kaleidl_wasm_bg.wasm":
        "1ba0efaeb8a929ccd8bfecfd17d5f9d0de44c587f570bca2940c2a490feab4d7",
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
      assert.ok(entry.source.includes("npm kaleidl@0.1.37 wasm/"), `${local}: npm 0.1.37`);
      assert.ok(
        entry.source.includes(`kaleidl-rs@${RS_COMMIT.slice(0, 8)}`),
        `${local}: core fd7cdce0`,
      );
      for (const stale of ["0.1.36 wasm", "0.1.35 wasm", "0.1.34 wasm", "0.1.33 wasm", OLD_RS_COMMIT.slice(0, 8), "9ba2802a"]) {
        assert.ok(!entry.source.includes(stale), `${local}: no stale ${stale} in source note`);
      }
    }
    const wasm = vendored.built.find(
      (item) => item.local === "src/lib/wasm/kaleidl_wasm_bg.wasm",
    );
    assert.ok(
      wasm.source.includes("3,091,099 bytes raw / 1,181,478 bytes gzip -9"),
      "the wasm size note records 3,091,099 bytes raw / 1,181,478 bytes gzip -9",
    );
    assert.ok(
      wasm.source.includes("the previous 3,091,508-byte asset was 1,182,294 gzip -9"),
      "the wasm size note records the previous size",
    );
    assert.equal(fs.statSync(path.join(ROOT, "src/lib/wasm/kaleidl_wasm_bg.wasm")).size, 3091099);
  });

  it("the vendored openapi.json is the kaleidl-ts 0.1.35 Worker description, unchanged in 0.1.36 and 0.1.37 (OpenAPI 3.2.1, 56,396 bytes, ServerCard icons)", () => {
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
    assert.ok(provenance.includes("commit 10e6d81378945943a521dbf3b79d1237179f271f"), "openapi.json.ts pins the 0.1.35 commit");
    assert.ok(provenance.includes("fedde3fc7060a89c47afb6a8c6bb1f6df401bcba7559d3042c32d9b39c5dda6b"), "openapi.json.ts pins the sha256");
    assert.ok(provenance.includes("OpenAPI 3.2"), "openapi.json.ts says OpenAPI 3.2");
    assert.ok(!provenance.includes("OpenAPI 3.1"), "openapi.json.ts has no OpenAPI 3.1");
    const docs = fs.readFileSync(path.join(ROOT, "docs", "agent-surfaces.md"), "utf8");
    assert.ok(docs.includes("Unchanged at kaleidl-ts 0.1.36"), "docs note the OpenAPI file is unchanged in 0.1.36");
    assert.ok(docs.includes("and 0.1.37 (`9142a71ade9bddcba32ac8416fba3267aa276828`)"), "docs note the OpenAPI file is unchanged in 0.1.37");
  });

  it("every built pin in VENDORED.json matches the local bytes", () => {
    for (const entry of vendored.built) {
      assert.equal(sha256(entry.local), entry.sha256, `${entry.local}: sha256`);
    }
    for (const entry of vendored.testsuite.files) {
      assert.equal(sha256(entry.local), entry.sha256, `${entry.local}: sha256`);
    }
  });

  it("the Agent Skill SKILL.md is 0.1.37 and the well-known index carries its digest", () => {
    const skillPath = "public/.well-known/agent-skills/kaleidl-labeling/SKILL.md";
    const skill = fs.readFileSync(path.join(ROOT, skillPath), "utf8");
    assert.ok(skill.includes('version: "0.1.37"'), "SKILL.md metadata.version is 0.1.37");
    assert.ok(!skill.includes('version: "0.1.36"'), "SKILL.md has no stale 0.1.36 version");
    assert.equal(sha256(skillPath), SKILL_DIGEST, "SKILL.md sha256 is the 0.1.37 digest");
    const index = JSON.parse(
      fs.readFileSync(
        path.join(ROOT, "public/.well-known/agent-skills/index.json"),
        "utf8",
      ),
    );
    assert.equal(index.skills[0].digest, `sha256:${SKILL_DIGEST}`);
    assert.ok(
      !JSON.stringify(index).includes(OLD_SKILL_DIGEST),
      "index.json has no stale 0.1.36 digest",
    );
    const skillEntry = vendored.files.find((entry) =>
      entry.local.endsWith("kaleidl-labeling/SKILL.md"),
    );
    assert.ok(skillEntry, "SKILL.md is listed under files in VENDORED.json");
  });

  it("SITE_FACTS carries the wave-13 versions and the unchanged counts", () => {
    const versions = Object.fromEntries(
      SITE_FACTS.versions.map((entry) => [entry.package, entry.version]),
    );
    assert.deepEqual(versions, {
      "kaleidl-rs": "0.1.36",
      "kaleidl-ts": "0.1.37",
      "kaleidl-py": "0.1.36",
      "kaleidl-ruby": "0.1.47",
      kaleidl: "0.1.38",
    });
    assert.equal(SITE_FACTS.testsuite.tag, "v0.1.18");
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

describe("wave-13 features in the page sources", () => {
  it("/integrations carries the wave-13 versions, container digest, attestation commands and discovery surfaces", () => {
    const integrations = sourcePage("integrations.astro");
    for (const token of [
      "Verifying releases",
      "id=\"verify\"",
      "gh attestation verify",
      "--predicate-type https://cyclonedx.org/bom",
      "https://cyclonedx.org/bom",
      "https://rubygems.org/api/v1/attestations/kaleidl-0.1.47.json",
      "npm view kaleidl@0.1.37 dist.attestations",
      "https://pypi.org/integrity/kaleidl/0.1.36/<filename>/provenance",
      "kaleidl-0.1.37.tgz",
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
      "ghcr.io/kaleidl/kaleidl:0.1.36",
      CONTAINER_DIGEST,
      "kaleidl-version: \"0.1.37\"",
      "rev: v0.1.37",
      "kaleidl-ts 0.1.37",
      "WasmCore</code> wrappers (kaleidl-ts 0.1.37)",
      "version</code> 0.1.37",
      "io.github.kaleidl/kaleidl</code> (0.1.37)",
      "0.1.37",
      "ARD 1.0",
      "kaleidl-labeling",
      "WebMCP",
    ]) {
      assert.ok(integrations.includes(token), `/integrations source names ${token}`);
    }
    assert.ok(
      !integrations.includes("ghcr.io/kaleidl/kaleidl:0.1.35"),
      "/integrations no longer names the 0.1.35 container image",
    );
    assert.ok(
      !integrations.includes(OLD_CONTAINER_DIGEST),
      "/integrations no longer carries the 0.1.35 image digest",
    );
    assert.ok(
      !integrations.includes("npm view kaleidl@0.1.36"),
      "/integrations no longer names npm 0.1.36",
    );
  });

  it("/agents documents the 0.1.37 Server Card, release tags and ParseError wrapping", () => {
    const agents = sourcePage("agents.astro");
    for (const token of [
      "icons",
      "https://www.kaleidl.org/favicon.svg",
      "image/svg+xml",
      "sizes: [\"any\"]",
      "0.1.37",
      "inlines the 0.1.37 MCP Server Card",
      "the 0.1.37 Server Card inline",
      "kaleidl-testsuite v0.1.18",
      "release tags and GitHub Releases",
      "kaleidl-ts#185",
      "kaleidl-ts#191",
      "ParseError",
      "loadLml",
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
      !agents.includes("(0.1.36)"),
      "/agents no longer names 0.1.36 as the current release",
    );
  });

  it("/docs adds the Verifying releases snapshot and the wave-13 snapshot", () => {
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
      "ghcr.io/kaleidl/kaleidl:0.1.36",
      "signed release attestations",
      "wave-11 snapshot",
      "wave-13 snapshot",
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "loadLml",
      "ParseError",
      "Kaleidl::ParseError",
      "Atheris",
      "yaml_serde",
      "libyaml-rs",
      "RUSTSEC-2024-0449",
      "kaleidl-profile-compiled/1",
      "v0.1.18",
      "ARD 1.0",
      "agent-skills/index.json",
      "WebMCP",
    ]) {
      assert.ok(docs.includes(token), `/docs source names ${token}`);
    }
    assert.ok(!docs.includes("ghcr.io/kaleidl/kaleidl:0.1.35"), "/docs no longer names the 0.1.35 image");
  });

  it("/conformance documents the wave-13 versions, the 0.1.36 container image and the compiled-profile schema", () => {
    const conformance = sourcePage("conformance.astro");
    for (const token of [
      "Verify a release",
      "gh attestation verify",
      "--predicate-type https://cyclonedx.org/bom",
      "https://cyclonedx.org/bom",
      "https://rubygems.org/api/v1/attestations/kaleidl-",
      "npm view kaleidl@",
      "PEP 740",
      "ghcr.io/kaleidl/kaleidl:0.1.36",
      CONTAINER_DIGEST,
      "{ name: 'Rust core', repo: 'kaleidl-rs', version: '0.1.36'",
      "{ name: 'Python', repo: 'kaleidl-py', version: '0.1.36'",
      "{ name: 'TypeScript', repo: 'kaleidl-ts', version: '0.1.37'",
      "{ name: 'Native Ruby', repo: 'kaleidl-ruby', version: '0.1.47'",
      "{ name: 'Pure-Ruby reference', repo: 'kaleidl', version: '0.1.38'",
      "snapshot v0.1.18",
      "kaleidl-testsuite v0.1.18",
      "Atheris",
      "SHA256SUMS.sigstore.json",
      "compiled-profile.schema.json",
      "kaleidl-profile-compiled/1",
      "kaleidl/kaleidl-testsuite#178",
      "compiled-profile",
      "/integrations#verify",
    ]) {
      assert.ok(conformance.includes(token), `/conformance names ${token}`);
    }
    assert.ok(
      !conformance.includes("ghcr.io/kaleidl/kaleidl:0.1.35"),
      "/conformance no longer names the 0.1.35 container image",
    );
  });

  it("/releases adds the wave-13 entry, the version table and the current-version prose", () => {
    const releases = sourcePage("releases.astro");
    for (const token of [
      "date: '2027-01-02'",
      "versions: 'kaleidl-rs 0.1.36 · kaleidl-py 0.1.36 · kaleidl-ts 0.1.37 · kaleidl-ruby 0.1.47 · pure-Ruby 0.1.38 · kaleidl-testsuite v0.1.18'",
      "Wave 13:",
      "Wave 12:",
      "Wave 11:",
      "signed release manifests",
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "fd7cdce0",
      "9142a71a",
      "128b7c16",
      "cf5aec27",
      "c233d18e",
      "7e07763d",
      "loadLml",
      "ParseError",
      "Kaleidl::ParseError",
      "ruzzy",
      "Atheris",
      "rhoella 0.3.83",
      "parsanol 1.8.45",
      "js-yaml ^5.7.0",
      "parsanol ^1.8.450",
      "precono ^0.1.6",
      "rhoella-cldr ^0.2.58",
      "rhoella >=0.3.80",
      "rhoella ~> 0.3.109",
      "lutaml ~> 0.12.85",
      "kaleidl/kaleidl-rs#193",
      "kaleidl/kaleidl-rs#195",
      "PR #196",
      "kaleidl/kaleidl-ts#191",
      "kaleidl/kaleidl-ts#195",
      "kaleidl/kaleidl-ts#197",
      "PR #198",
      "kaleidl/kaleidl-py#155",
      "PR #156",
      "kaleidl/kaleidl-ruby#191",
      "PR #192",
      "kaleidl/kaleidl#155",
      "kaleidl/kaleidl#157",
      "PR #158",
      "kaleidl/kaleidl-testsuite#185",
      "kaleidl/kaleidl-testsuite#186",
      "kaleidl/kaleidl-testsuite#187",
      "kaleidl/kaleidl-testsuite#190",
      "PR #191",
      "kaleidl/kaleidl.github.io#212",
      NPM_SHASUM,
      "3,091,099 bytes raw / 1,181,478 bytes",
      CONTAINER_DIGEST,
      "ghcr.io/kaleidl/kaleidl:0.1.36",
      "0.1.37 for TypeScript",
      "currently 0.1.36 for",
      "Pure-Ruby reference: kaleidl 0.1.38",
      "kaleidl-testsuite v0.1.18",
      "Verifying releases",
      "io.github.kaleidl/kaleidl",
      "version: '0.1.37'",
      "version: '0.1.36'",
      "version: '0.1.47'",
      "compiled-profile",
      "ARD 1.0",
      "Agent Skills",
      "WebMCP",
    ]) {
      assert.ok(releases.includes(token), `/releases names ${token}`);
    }
    assert.ok(releases.includes("SMART Information Model 2.1"), "the wave-8 entry is retained");
    assert.ok(releases.includes("Wave 9:"), "the wave-9 entry is retained");
    assert.ok(releases.includes("Wave 10:"), "the wave-10 entry is retained");
    assert.ok(!releases.includes("currently 0.1.35"), "no stale current-version prose");
    assert.ok(!releases.includes("currently 0.1.34"), "no stale current-version prose");
  });

  it("/reference, /index, /solutions, /schemas and the search index carry the wave-13 versions and notes", () => {
    const reference = sourcePage("reference.astro");
    for (const token of [
      "kaleidl-ts 0.1.37",
      "kaleidl-py 0.1.36",
      "kaleidl-rs 0.1.36",
      "kaleidl-ruby 0.1.47",
      "['Reference implementation', 'kaleidl', '0.1.38'",
      "['Rust', 'kaleidl-rs', '0.1.36'",
      "['Python', 'kaleidl-py', '0.1.36'",
      "['TypeScript', 'kaleidl-ts', '0.1.37'",
      "['Native Ruby', 'kaleidl-ruby', '0.1.47'",
      "Wave-13 engineering, dependency and fuzzing work",
      "fd7cdce0",
      "9142a71a",
      "7e07763d",
      "c233d18e",
      "loadLml",
      "ParseError",
      "Atheris",
      "ghcr.io/kaleidl/kaleidl:0.1.36",
      CONTAINER_DIGEST,
      "Native Ruby runtime — kaleidl-ruby 0.1.47",
      "At 0.1.47 the",
      "Vectors: kaleidl-testsuite v0.1.18",
      "compiled-profile",
    ]) {
      assert.ok(reference.includes(token), `/reference names ${token}`);
    }
    const index = sourcePage("index.astro");
    for (const token of [
      "version: '0.1.47'",
      "version: '0.1.36'",
      "version: '0.1.37'",
      "testsuite v0.1.18",
    ]) {
      assert.ok(index.includes(token), `/ names ${token}`);
    }
    assert.ok(!index.includes("version: '0.1.46'"), "/ has no stale 0.1.46");
    assert.ok(!index.includes("version: '0.1.35'"), "/ has no stale 0.1.35");
    assert.ok(!index.includes("version: '0.1.38'"), "/ JSON-LD carries no pure-Ruby version");
    const aiAgents = sourcePage("solutions/ai-agents.astro");
    assert.ok(aiAgents.includes("0.1.37"), "solutions/ai-agents names the 0.1.37 Server Card");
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
      "'wave 13'",
      "'sha256sums'",
      "'parseerror'",
      "'ruzzy'",
      "'webmcp'",
    ]) {
      assert.ok(search.includes(keyword), `search-index.ts carries ${keyword}`);
    }
    assert.ok(search.includes("wave 13"), "search-index.ts names wave 13");
    assert.ok(!search.includes("wave 11"), "search-index.ts no longer names wave 11");
    assert.ok(!search.includes("wave 10"), "search-index.ts no longer names wave 10");
    assert.ok(search.includes("version 0.1.37"), "search-index.ts names the 0.1.37 Server Card");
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
      "0.1.37",
      "9142a71ade9bddcba32ac8416fba3267aa276828",
      "/mcp/server-card",
      "ServerCard",
      "icons",
      "Discovery well-known documents",
      "RFC 9727",
      "application/octet-stream",
      "AI Catalog v0.9",
      "Release Candidate",
      "v0.1.18",
      "7e07763d0b0400a862dc03daf66f40b43925b755",
      "compiled-profile.schema.json",
      "kaleidl-profile-compiled/1",
      "4c00352873292f030b1190dd0b986601d8be35b68b0e5e26aab0b8fd2cd063bf",
      "12,654",
    ]) {
      assert.ok(docs.includes(token), `docs/agent-surfaces.md names ${token}`);
    }
    assert.ok(!docs.includes("OpenAPI version: 3.1"), "docs/agent-surfaces.md has no OpenAPI 3.1 version");
    assert.ok(!docs.includes(OLD_SKILL_DIGEST), "docs/agent-surfaces.md has no stale 0.1.36 SKILL digest");
    for (const [page, name] of [
      ["conformance.astro", "/conformance"],
      ["reference.astro", "/reference"],
    ]) {
      const source = sourcePage(page);
      assert.ok(source.includes("CC BY-SA 4.0"), `${name}: carries the CC BY-SA 4.0 attribution`);
    }
  });
});

describe("wave-13 features in the built output", () => {
  it("the HTML pages carry the wave-13 surfaces", () => {
    if (!distBuilt) return;
    const agents = builtPage("/agents");
    for (const token of [
      "favicon.svg",
      "image/svg+xml",
      "0.1.37",
      "Verifying releases",
      "/integrations#verify",
      "gh attestation verify",
      "ParseError",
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
      "rubygems.org/api/v1/attestations/kaleidl-0.1.47.json",
      "npm view kaleidl@0.1.37 dist.attestations",
      "pypi.org/integrity/kaleidl/0.1.36/",
      "PEP 740",
      "Sigstore",
      "actions/attest",
      "favicon.svg",
      "0.1.37",
      "ghcr.io/kaleidl/kaleidl:0.1.36",
      "6ff574800f98c993ef6c1d09926509c0c360f84c1c5ec4c6f39eb116ae216c7b",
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
      "ghcr.io/kaleidl/kaleidl:0.1.36",
      "wave-13 snapshot",
      "SHA256SUMS",
      "ParseError",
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
      "0.1.36",
      "0.1.37",
      "0.1.47",
      "0.1.38",
      "ghcr.io/kaleidl/kaleidl:0.1.36",
      "6ff574800f98c993ef6c1d09926509c0c360f84c1c5ec4c6f39eb116ae216c7b",
      "compiled-profile.schema.json",
      "v0.1.18",
    ]) {
      assert.ok(conformance.includes(token), "built /conformance names " + token);
    }
    const reference = builtPage("/reference");
    for (const token of [
      "kaleidl-ts 0.1.37",
      "kaleidl-ruby 0.1.47",
      "Wave-13",
      "ghcr.io/kaleidl/kaleidl:0.1.36",
      "6ff574800f98c993ef6c1d09926509c0c360f84c1c5ec4c6f39eb116ae216c7b",
    ]) {
      assert.ok(reference.includes(token), "built /reference names " + token);
    }
    const releases = builtPage("/releases");
    for (const token of [
      "Wave 13:",
      "Wave 12:",
      "Wave 11:",
      "Wave 10:",
      "Wave 9:",
      "signed release manifest",
      "SHA256SUMS",
      "ParseError",
      "ruzzy",
      "Atheris",
      "compiled-profile",
      "ARD 1.0",
      "Agent Skills",
      "WebMCP",
      "0.1.36",
      "0.1.37",
      "0.1.47",
      "0.1.38",
      "v0.1.18",
      "3,091,099 bytes",
      "ghcr.io/kaleidl/kaleidl:0.1.36",
      "Verifying releases",
    ]) {
      assert.ok(releases.includes(token), "built /releases names " + token);
    }
    assert.ok(!releases.includes("currently 0.1.35"), "built /releases has no stale current version");
    assert.ok(!releases.includes("currently 0.1.34"), "built /releases has no stale current version");
    const index = builtPage("/");
    for (const token of ["0.1.37", "0.1.47", "v0.1.18"]) {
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

  it("the Markdown twins carry the wave-13 features", () => {
    if (!distBuilt) return;
    const agents = builtTwin("/agents");
    for (const token of [
      "favicon.svg",
      "Verifying releases",
      "/integrations#verify",
      "0.1.37",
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
      "rubygems.org/api/v1/attestations/kaleidl-0.1.47.json",
      "PEP 740",
      "ghcr.io/kaleidl/kaleidl:0.1.36",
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
      "ParseError",
      "yaml_serde",
      "compiled-profile",
    ]) {
      assert.ok(docs.includes(token), "/docs.md names " + token);
    }
    const releases = builtTwin("/releases");
    for (const token of [
      "Wave 13:",
      "Wave 12:",
      "Wave 11:",
      "signed release manifest",
      "ParseError",
      "compiled-profile",
      "Verifying releases",
      "0.1.37",
      "v0.1.18",
    ]) {
      assert.ok(releases.includes(token), "/releases.md names " + token);
    }
  });

  it("llms.txt and llms-full.txt carry the wave-13 versions, the release verification fact and the retained features", () => {
    if (!distBuilt) return;
    const llms = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
    for (const token of [
      "kaleidl-rs 0.1.36",
      "kaleidl-ts 0.1.37",
      "kaleidl-py 0.1.36",
      "kaleidl-ruby 0.1.47",
      "kaleidl 0.1.38",
      "kaleidl-testsuite v0.1.18",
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
    assert.ok(!llms.includes("kaleidl-ts 0.1.36"), "llms.txt has no stale kaleidl-ts version");
    assert.ok(!llms.includes("kaleidl-testsuite v0.1.17"), "llms.txt has no stale testsuite snapshot");
    const full = fs.readFileSync(path.join(DIST, "llms-full.txt"), "utf8");
    for (const token of [
      "Verifying releases",
      "gh attestation verify",
      "favicon.svg",
      "Wave 13:",
      "Wave 12:",
      "Wave 11:",
      "ParseError",
      "RUSTSEC-2024-0449",
      "compiled-profile",
      "ghcr.io/kaleidl/kaleidl:0.1.36",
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

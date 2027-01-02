import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* Wave-12 release-manifest verification docs (kaleidl/kaleidl.github.io#206):
   every release repository attaches SHA256SUMS and its keyless Sigstore
   signature bundle SHA256SUMS.sigstore.json to each GitHub Release. The
   /integrations#verify section, /docs, /agents and /conformance carry the
   download, cosign verify-blob and sha256sum steps and the per-repository
   manifest contents; SITE_FACTS.releaseVerification and the search index
   keep the /llms.txt fact and discovery in step. Built-output assertions
   run against dist/ (CI builds before npm test) and are skipped gracefully
   when it is absent; the source-level assertions always run. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const DIST = path.join(ROOT, "dist");
const distBuilt = fs.existsSync(DIST);
const jiti = createJiti(fileURLToPath(import.meta.url));
const { SITE_FACTS } = await jiti.import(path.join(ROOT, "src", "lib", "agent-surfaces.ts"));
const { SEARCH_PAGES } = await jiti.import(path.join(ROOT, "src", "lib", "search-index.ts"));

const REPOS = [
  "kaleidl/kaleidl-rs",
  "kaleidl/kaleidl-ts",
  "kaleidl/kaleidl-py",
  "kaleidl/kaleidl-ruby",
  "kaleidl/kaleidl",
  "kaleidl/kaleidl-testsuite",
];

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
  return fs.readFileSync(path.join(DIST, `${route.replace(/^\//, "")}.md`), "utf8");
}

describe("wave-12 release manifest in the page sources", () => {
  it("/integrations#verify carries the cosign command block, the per-repo manifest contents and the keyless workflow", () => {
    const integrations = sourcePage("integrations.astro");
    for (const token of [
      "Verifying releases",
      'id="verify"',
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "gh release download <tag> --repo kaleidl/<repo> --pattern SHA256SUMS --pattern 'SHA256SUMS.sigstore.json'",
      "cosign verify-blob --bundle SHA256SUMS.sigstore.json",
      "--certificate-identity-regexp '^https://github.com/kaleidl/<repo>/'",
      "--certificate-oidc-issuer https://token.actions.githubusercontent.com",
      "sha256sum -c SHA256SUMS",
      "sha256sum -c SHA256SUMS --ignore-missing",
      "sign-release.yml",
      "id-token: write",
      "keyless",
      "Fulcio",
      "Rekor",
      "Actions identity",
      "dist.integrity",
      "PyPI distribution",
      "RubyGems.org gem digests",
      "kaleidl-&lt;version&gt;.crate",
      "kaleidl-&lt;version&gt;.tgz",
      "kaleidl-&lt;version&gt;[-&lt;platform&gt;].gem",
      "kaleidl-&lt;version&gt;.tar.gz",
      "kaleidl-testsuite-&lt;version&gt;.tar.gz",
      "CLI, WASI",
      "C ABI archives",
      "pure-Ruby",
    ]) {
      assert.ok(integrations.includes(token), `/integrations source names ${token}`);
    }
    for (const repo of REPOS) {
      assert.ok(integrations.includes(repo), `/integrations names ${repo}`);
    }
    // The existing attestation path stays documented alongside the manifest.
    for (const token of [
      "gh attestation verify",
      "--predicate-type https://cyclonedx.org/bom",
      "Sigstore",
      "RubyGems 4.1",
      "npm provenance",
      "PEP 740",
    ]) {
      assert.ok(integrations.includes(token), `/integrations keeps ${token}`);
    }
  });

  it("/docs, /agents and /conformance refresh their verification copy to the signed release manifest", () => {
    const docs = sourcePage("docs.astro");
    for (const token of [
      "Verifying releases",
      "/integrations#verify",
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "cosign verify-blob",
      "sha256sum -c SHA256SUMS",
      "--ignore-missing",
      "signed release manifest",
      "keyless Sigstore",
    ]) {
      assert.ok(docs.includes(token), `/docs source names ${token}`);
    }
    const agents = sourcePage("agents.astro");
    for (const token of [
      "Verifying releases",
      "/integrations#verify",
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "cosign verify-blob",
      "sha256sum -c SHA256SUMS",
      "signed release manifest",
      "gh attestation verify",
    ]) {
      assert.ok(agents.includes(token), `/agents source names ${token}`);
    }
    const conformance = sourcePage("conformance.astro");
    for (const token of [
      "Verify a release",
      "signed release manifest",
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "cosign verify-blob",
      "--certificate-identity-regexp",
      "--certificate-oidc-issuer https://token.actions.githubusercontent.com",
      "sha256sum -c SHA256SUMS --ignore-missing",
      "gh release download &lt;tag&gt; --repo kaleidl/kaleidl-&lt;repo&gt;",
      "sign-release.yml",
      "keyless",
    ]) {
      assert.ok(conformance.includes(token), `/conformance source names ${token}`);
    }
    for (const repo of [
      "kaleidl-rs",
      "kaleidl-ts",
      "kaleidl-py",
      "kaleidl-ruby",
      "pure-Ruby reference",
      "kaleidl-testsuite",
    ]) {
      assert.ok(conformance.includes(repo), `/conformance names ${repo}`);
    }
  });

  it("SITE_FACTS.releaseVerification and the search index carry the signed release manifest", () => {
    const fact = SITE_FACTS.releaseVerification;
    for (const token of [
      "gh attestation verify",
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "cosign verify-blob",
      "sha256sum -c SHA256SUMS",
      "--ignore-missing",
      "sign-release.yml",
      "https://www.kaleidl.org/integrations#verify",
    ]) {
      assert.ok(fact.includes(token), `releaseVerification names ${token}`);
    }
    // Compare whole whitespace/punctuation-separated tokens (exact match)
    // rather than a URL substring test, which CodeQL flags as an
    // incomplete URL sanitization heuristic.
    const predicateTokens = fact.split(/[\s()]+/).filter((token) => token.length > 0);
    assert.ok(
      predicateTokens.some((token) => token === "https://cyclonedx.org/bom"),
      "releaseVerification keeps the CycloneDX SBOM predicate",
    );

    for (const url of ["/docs", "/agents", "/integrations", "/conformance"]) {
      const entry = SEARCH_PAGES.find((candidate) => candidate.url === url);
      assert.ok(entry, `SEARCH_PAGES lists ${url}`);
      for (const keyword of ["sha256sums", "cosign", "release manifest", "signed release manifest"]) {
        assert.ok(
          entry.keywords.includes(keyword),
          `${url}: search keywords include ${keyword}`,
        );
      }
      assert.ok(
        entry.description.includes("release manifest"),
        `${url}: search description names the release manifest`,
      );
    }
  });
});

describe("wave-12 release manifest in the built output", () => {
  it("the HTML pages carry the SHA256SUMS + cosign verification path", () => {
    if (!distBuilt) return;
    const integrations = builtPage("/integrations");
    for (const token of [
      "Verifying releases",
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "cosign verify-blob",
      "--certificate-identity-regexp",
      "https://token.actions.githubusercontent.com",
      "sha256sum -c SHA256SUMS",
      "--ignore-missing",
      "gh release download &lt;tag&gt; --repo kaleidl/&lt;repo&gt;",
      "sign-release.yml",
      "id-token: write",
      "Fulcio",
      "Rekor",
      "kaleidl-&lt;version&gt;.crate",
      "kaleidl-&lt;version&gt;.tgz",
      "dist.integrity",
      "kaleidl-&lt;version&gt;[-&lt;platform&gt;].gem",
      "kaleidl-&lt;version&gt;.tar.gz",
      "kaleidl-testsuite-&lt;version&gt;.tar.gz",
      "gh attestation verify",
    ]) {
      assert.ok(integrations.includes(token), "built /integrations names " + token);
    }
    for (const repo of REPOS) {
      assert.ok(integrations.includes(repo), `built /integrations names ${repo}`);
    }
    const docs = builtPage("/docs");
    for (const token of [
      "Verifying releases",
      "/integrations#verify",
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "cosign verify-blob",
      "sha256sum -c SHA256SUMS",
      "signed release manifest",
    ]) {
      assert.ok(docs.includes(token), "built /docs names " + token);
    }
    const agents = builtPage("/agents");
    for (const token of [
      "Verifying releases",
      "/integrations#verify",
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "cosign verify-blob",
      "signed release manifest",
    ]) {
      assert.ok(agents.includes(token), "built /agents names " + token);
    }
    const conformance = builtPage("/conformance");
    for (const token of [
      "Verify a release",
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "cosign verify-blob",
      "--certificate-identity-regexp",
      "sha256sum -c SHA256SUMS --ignore-missing",
      "sign-release.yml",
      "signed release manifest",
    ]) {
      assert.ok(conformance.includes(token), "built /conformance names " + token);
    }
  });

  it("the Markdown twins, llms.txt and llms-full.txt carry the manifest verification path", () => {
    if (!distBuilt) return;
    const integrationsTwin = builtTwin("/integrations");
    for (const token of [
      "Verifying releases",
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "cosign verify-blob",
      "--certificate-identity-regexp",
      "https://token.actions.githubusercontent.com",
      "sha256sum -c SHA256SUMS",
      "sign-release.yml",
      "Fulcio",
      "Rekor",
      "dist.integrity",
    ]) {
      assert.ok(integrationsTwin.includes(token), "/integrations.md names " + token);
    }
    const docsTwin = builtTwin("/docs");
    for (const token of ["SHA256SUMS", "SHA256SUMS.sigstore.json", "cosign verify-blob"]) {
      assert.ok(docsTwin.includes(token), "/docs.md names " + token);
    }
    const agentsTwin = builtTwin("/agents");
    for (const token of ["SHA256SUMS", "SHA256SUMS.sigstore.json", "cosign verify-blob"]) {
      assert.ok(agentsTwin.includes(token), "/agents.md names " + token);
    }
    const conformanceTwin = builtTwin("/conformance");
    for (const token of ["SHA256SUMS", "SHA256SUMS.sigstore.json", "cosign verify-blob"]) {
      assert.ok(conformanceTwin.includes(token), "/conformance.md names " + token);
    }
    const llms = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
    for (const token of [
      "Release verification:",
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "cosign verify-blob",
      "sha256sum -c SHA256SUMS",
      "sign-release.yml",
      "gh attestation verify",
    ]) {
      assert.ok(llms.includes(token), "llms.txt names " + token);
    }
    const full = fs.readFileSync(path.join(DIST, "llms-full.txt"), "utf8");
    for (const token of ["SHA256SUMS", "SHA256SUMS.sigstore.json", "cosign verify-blob"]) {
      assert.ok(full.includes(token), "llms-full.txt names " + token);
    }
  });
});

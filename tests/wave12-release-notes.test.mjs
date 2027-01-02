import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

/* Wave-12 release notes (kaleidl/kaleidl.github.io#210): the /releases
   page carries the Wave 12 entry — signed release manifests across the
   six release repositories, least-privilege token permissions and the
   Scorecard Packaging fix, the fuzzing targets (Atheris, fast-check,
   ClusterFuzzLite + ruzzy) and the wave-12 site docs. Built-output
   assertions run against dist/ (CI builds before npm test) and are
   skipped gracefully when it is absent; the source-level assertions
   always run. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const DIST = path.join(ROOT, "dist");
const distBuilt = fs.existsSync(DIST);

function sourcePage(name) {
  return fs.readFileSync(path.join(ROOT, "src", "pages", name), "utf8");
}

function builtPage(route) {
  return fs.readFileSync(
    path.join(DIST, route.replace(/^\//, ""), "index.html"),
    "utf8",
  );
}

const TITLE =
  "Wave 12: signed release manifests, least-privilege tokens and fuzzing across the fleet";

const TOKENS = [
  "SHA256SUMS",
  "SHA256SUMS.sigstore.json",
  "cosign sign-blob",
  "cosign verify-blob",
  "id-token: write",
  "Fulcio",
  "Rekor",
  "sign-release.yml",
  "crates.io checksum",
  "dist.integrity",
  "PyPI JSON API",
  "RubyGems versions API",
  "git archive source snapshot",
  "kaleidl-testsuite-<version>.tar.gz",
  "OpenSSF Scorecard",
  "registry-url",
  "Atheris",
  "fast-check",
  "ClusterFuzzLite",
  "ruzzy",
  "Kaleidl::ParseError",
  "parsePlaygroundHash",
  "ParseError",
  "kaleidl/kaleidl-rs#193",
  "kaleidl/kaleidl-ts#189",
  "kaleidl/kaleidl-ts#190",
  "kaleidl/kaleidl-ts#191",
  "kaleidl/kaleidl-py#150",
  "kaleidl/kaleidl-py#151",
  "kaleidl/kaleidl-ruby#185",
  "kaleidl/kaleidl-ruby#186",
  "kaleidl/kaleidl-ruby#187",
  "kaleidl/kaleidl#151",
  "kaleidl/kaleidl#152",
  "kaleidl/kaleidl#153",
  "kaleidl/kaleidl-testsuite#185",
  "kaleidl/kaleidl-testsuite#186",
  "kaleidl/kaleidl-testsuite#187",
  "PR #194",
  "PR #193",
  "PR #192",
  "PR #188",
  "PR #189",
  "PR #190",
  "PR #152",
  "PR #154",
  "PR #153",
  "PR #155",
  "PR #208",
  "PR #209",
];

describe("wave-12 release entry on /releases", () => {
  it("the source carries the Wave 12 entry ahead of Wave 11", () => {
    const releases = sourcePage("releases.astro");
    assert.ok(releases.includes(TITLE), "releases.astro carries the Wave 12 title");
    const wave12 = releases.indexOf(TITLE);
    const wave11 = releases.indexOf("Wave 11:");
    assert.ok(wave11 > wave12, "the Wave 12 entry precedes the Wave 11 entry");
    // The entry sits in the same window as the Wave 11 entry.
    const body = releases.slice(wave12, wave11);
    assert.ok(body.includes("date: '2027-01-02'"), "the Wave 12 entry is dated 2027-01-02");
    for (const token of TOKENS) {
      assert.ok(body.includes(token), `the Wave 12 entry names ${token}`);
    }
    // The versions do not change in wave 12.
    assert.ok(
      body.includes(
        "kaleidl-rs 0.1.35 · kaleidl-py 0.1.35 · kaleidl-ts 0.1.36 · kaleidl-ruby 0.1.46 · pure-Ruby 0.1.37 · kaleidl-testsuite v0.1.17",
      ),
      "the Wave 12 entry carries the wave-11 version line",
    );
  });

  it("the built /releases page carries the Wave 12 entry", () => {
    if (!distBuilt) return;
    const page = builtPage("/releases");
    assert.ok(page.includes(TITLE), "built /releases carries the Wave 12 title");
    for (const token of ["SHA256SUMS", "SHA256SUMS.sigstore.json", "Atheris", "fast-check", "ClusterFuzzLite"]) {
      assert.ok(page.includes(token), `built /releases names ${token}`);
    }
  });
});

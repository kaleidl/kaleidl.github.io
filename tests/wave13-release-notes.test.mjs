import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

/* Wave-13 release notes (kaleidl/kaleidl.github.io#212): the /releases
   page carries the Wave 13 entry — signed release manifests on every
   release, refreshed dependency floors, the loadLml ParseError wrapping
   and the ruzzy-found ParseError fixes, the Atheris fuzz target and the
   pins. Built-output assertions run against dist/ (CI builds before
   npm test) and are skipped gracefully when it is absent; the
   source-level assertions always run. */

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
  "Wave 13: signed release manifests on every release, refreshed dependency floors, ParseError wrapping and fuzzing fixes";

const TOKENS = [
  "SHA256SUMS",
  "SHA256SUMS.sigstore.json",
  "sign-release.yml",
  "keyless Sigstore",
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
  "6f6895e8e7add0010977bc92a4309b9705b0abea",
  "3,091,099 bytes raw / 1,181,478 bytes",
  "ghcr.io/kaleidl/kaleidl:0.1.36",
  "sha256:6ff574800f98c993ef6c1d09926509c0c360f84c1c5ec4c6f39eb116ae216c7b",
  "68 vector tree sets",
  "75 expected artifacts",
];

describe("wave-13 release entry on /releases", () => {
  it("the source carries the Wave 13 entry ahead of Wave 12", () => {
    const releases = sourcePage("releases.astro");
    assert.ok(releases.includes(TITLE), "releases.astro carries the Wave 13 title");
    const wave13 = releases.indexOf(TITLE);
    const wave12 = releases.indexOf("Wave 12:");
    assert.ok(wave12 > wave13, "the Wave 13 entry precedes the Wave 12 entry");
    // The entry sits in its own object ahead of the Wave 12 entry.
    const body = releases.slice(
      releases.lastIndexOf("{", wave13),
      releases.lastIndexOf("{", wave12),
    );
    assert.ok(body.includes("date: '2027-01-02'"), "the Wave 13 entry is dated 2027-01-02");
    for (const token of TOKENS) {
      assert.ok(body.includes(token), `the Wave 13 entry names ${token}`);
    }
    assert.ok(
      body.includes(
        "kaleidl-rs 0.1.36 · kaleidl-py 0.1.36 · kaleidl-ts 0.1.37 · kaleidl-ruby 0.1.47 · pure-Ruby 0.1.38 · kaleidl-testsuite v0.1.18",
      ),
      "the Wave 13 entry carries the wave-13 version line",
    );
  });

  it("the built /releases page carries the Wave 13 entry", () => {
    if (!distBuilt) return;
    const page = builtPage("/releases");
    assert.ok(page.includes(TITLE), "built /releases carries the Wave 13 title");
    for (const token of [
      "SHA256SUMS",
      "SHA256SUMS.sigstore.json",
      "loadLml",
      "ParseError",
      "ruzzy",
      "Atheris",
      "0.1.38",
      "v0.1.18",
    ]) {
      assert.ok(page.includes(token), `built /releases names ${token}`);
    }
  });
});

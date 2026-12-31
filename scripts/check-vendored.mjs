#!/usr/bin/env node
/* Vendored provenance: verifies the site's vendored copies byte-for-byte
   against the upstream commits pinned in src/lib/VENDORED.json:
   kaleidl-ts for the engine modules and LML helpers (`files`), and
   kaleidl-testsuite for the public JSON Schemas (`testsuite`, the
   canonical $ids served at https://www.kaleidl.org/schemas/<file>). The
   failure mode this exists for is drift: a stale vendored engine that
   ships wrong labels from the playground (see the parent_separator
   incident), or a schema copy that no longer matches the pinned
   testsuite commit. CI checks out both repositories and runs this after
   every PR; locally it defaults to the ../kaleidl-ts and
   ../kaleidl-testsuite sibling checkouts. Built artifacts that cannot
   be reproduced byte-for-byte (the kaleidl-wasm package,
   kaleidl/kaleidl-rs wasm/) are pinned by sha256 instead and listed
   under `built`; the site tests hold them to the TS engine. */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = path.resolve(import.meta.dirname ?? ".", "..");
const manifest = JSON.parse(
  readFileSync(path.join(ROOT, "src", "lib", "VENDORED.json"), "utf8"),
);

const sourceDir =
  process.env.KALEIDL_TS_DIR ?? path.join(ROOT, "..", "kaleidl-ts");
const testsuiteDir =
  process.env.KALEIDL_TESTSUITE_DIR ?? path.join(ROOT, "..", "kaleidl-testsuite");

function upstream(file, commit, dir = sourceDir) {
  return execFileSync(
    "git",
    ["-C", dir, "show", `${commit}:${file}`],
    { encoding: "utf8" },
  );
}

function upstreamBytes(file, commit, dir = sourceDir) {
  return execFileSync("git", ["-C", dir, "show", `${commit}:${file}`]);
}

function headerCommit(text) {
  return text.match(/Vendored from kaleidl\/kaleidl-ts@([0-9a-f]{40})/)?.[1];
}

/* Drop the site's provenance comment block (the first /** ... **\/) so
   the comparison sees the vendored body. */
function stripHeader(text) {
  return text.replace(/^\/\*\*[\s\S]*?\*\/\n/, "");
}

/* The comparison window (the whole body, or a region of it when the
   file also carries site-local glue) — applied to both sides. */
function window(text, entry) {
  if (!entry.region) return text;
  const start = text.indexOf(entry.region[0]);
  const end = text.indexOf(entry.region[1]) + entry.region[1].length;
  return text.slice(start, end);
}

/* The site-side adaptations: the provenance header prepended to a
   vendored copy and import specifiers rewritten to the site's module
   layout — stripped before the comparison. */
function localize(text, entry) {
  let out = entry.strip === "header" ? stripHeader(text) : text;
  for (const [from, to] of entry.replace ?? []) {
    out = out.split(from).join(to);
  }
  return window(out, entry);
}

let failures = 0;
for (const entry of manifest.files) {
  const commit = entry.commit ?? manifest.commit;
  const localText = readFileSync(path.join(ROOT, entry.local), "utf8");

  const pinned = headerCommit(localText);
  if (pinned && pinned !== commit) {
    console.error(
      `FAIL ${entry.local}: provenance header pins ${pinned}, ` +
        `VENDORED.json pins ${commit}`,
    );
    failures += 1;
    continue;
  }

  const local = localize(localText, entry);

  let expected;
  try {
    expected = window(upstream(entry.source, commit), entry);
  } catch {
    console.error(
      `FAIL ${entry.local}: ${manifest.repo} does not carry ` +
        `${entry.source} at ${commit} in ${sourceDir} ` +
        `(fetch first: git -C ${sourceDir} fetch origin)`,
    );
    failures += 1;
    continue;
  }

  if (local === expected) {
    console.log(`ok   ${entry.local} == ${manifest.repo} ${commit} ${entry.source}`);
  } else {
    console.error(
      `FAIL ${entry.local} differs from ${manifest.repo} ${commit} ` +
        `${entry.source} — re-vendor, never hand-edit`,
    );
    failures += 1;
  }
}

for (const note of manifest.generated ?? []) {
  console.log(`note ${note}`);
}

/* The testsuite-pinned copies (public/schemas/): the local bytes hash to
   the recorded sha256 and equal the pinned commit's blob byte-for-byte. */
if (manifest.testsuite) {
  const { repo, commit, files } = manifest.testsuite;
  for (const entry of files ?? []) {
    const localBytes = readFileSync(path.join(ROOT, entry.local));
    const sha = createHash("sha256").update(localBytes).digest("hex");
    if (sha !== entry.sha256) {
      console.error(
        `FAIL ${entry.local}: sha256 ${sha} differs from VENDORED.json ` +
          `${entry.sha256} (${repo} ${commit} ${entry.source}) — re-vendor, never hand-edit`,
      );
      failures += 1;
      continue;
    }
    let expected;
    try {
      expected = upstreamBytes(entry.source, commit, testsuiteDir);
    } catch {
      console.error(
        `FAIL ${entry.local}: ${repo} does not carry ${entry.source} at ` +
          `${commit} in ${testsuiteDir} (fetch first: git -C ${testsuiteDir} ` +
          `fetch origin; or set KALEIDL_TESTSUITE_DIR)`,
      );
      failures += 1;
      continue;
    }
    if (localBytes.equals(expected)) {
      console.log(
        `ok   ${entry.local} == ${repo} ${commit} ${entry.source} ` +
          `sha256 ${sha.slice(0, 16)}…`,
      );
    } else {
      console.error(
        `FAIL ${entry.local} differs from ${repo} ${commit} ${entry.source} — ` +
          "re-vendor, never hand-edit",
      );
      failures += 1;
    }
  }
}

/* Built artifacts pinned by sha256: the local bytes hash to the recorded
   value. */
for (const entry of manifest.built ?? []) {
  const sha = createHash("sha256")
    .update(readFileSync(path.join(ROOT, entry.local)))
    .digest("hex");
  if (sha === entry.sha256) {
    console.log(`ok   ${entry.local} sha256 ${sha.slice(0, 16)}… — ${entry.source}`);
  } else {
    console.error(
      `FAIL ${entry.local}: sha256 ${sha} differs from VENDORED.json ` +
        `${entry.sha256} (${entry.source}) — re-vendor, never hand-edit`,
    );
    failures += 1;
  }
}

if (failures > 0) {
  console.error(`${failures} vendored file(s) drifted`);
  process.exitCode = 1;
}

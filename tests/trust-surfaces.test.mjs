import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

/* Trust and standards surfaces (kaleidl/kaleidl.github.io#178): the
   canonical JSON Schemas vendored from kaleidl-testsuite and served at
   https://www.kaleidl.org/schemas/<file>, the /schemas page, the
   JSON-LD vocabulary namespace and its context document at
   /ns/label-manifest.context.jsonld, /ns, the RFC 9116 security.txt,
   and their discovery through llms.txt / llms-full.txt / the sitemap.
   Built-page assertions run against dist/ (CI builds before npm test)
   and are skipped gracefully when it is absent; the source-level
   assertions always run. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const DIST = path.join(ROOT, "dist");
const distBuilt = fs.existsSync(DIST);

const SCHEMAS_DIR = path.join(ROOT, "public", "schemas");
const catalogue = JSON.parse(fs.readFileSync(path.join(SCHEMAS_DIR, "index.json"), "utf8"));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "lib", "VENDORED.json"), "utf8"));
const contextBytes = fs.readFileSync(path.join(ROOT, "src", "lib", "label-manifest-context.json"));
const contextDoc = JSON.parse(contextBytes.toString("utf8"));
const context = contextDoc["@context"];
const securityTxt = fs.readFileSync(path.join(ROOT, "public", ".well-known", "security.txt"), "utf8");

const NAMESPACE = "https://www.kaleidl.org/ns#";
const CONTEXT_PATH = "/ns/label-manifest.context.jsonld";
const CONTEXT_URL = "https://www.kaleidl.org/ns/label-manifest.context.jsonld";

const SCHEMA_NAMES = [
  "profile",
  "compiled-profile",
  "document",
  "expected",
  "manifest",
  "label-manifest-jsonld",
  "anchors",
  "document-lint",
  "label-report",
  "conformance",
];

/* The terms named in the JSON-LD manifest schema and docs/jsonld.md:
   the types, the members the manifest emits, and the short aliases the
   context document accepts. */
const CONTEXT_TERMS = {
  LabelManifest: `${NAMESPACE}LabelManifest`,
  ElementLabel: `${NAMESPACE}ElementLabel`,
  schema: `${NAMESPACE}schema`,
  labels: `${NAMESPACE}labels`,
  element: `${NAMESPACE}element`,
  assignment: `${NAMESPACE}assignment`,
  reference: `${NAMESPACE}reference`,
  hierarchical: `${NAMESPACE}hierarchical`,
  sequence_value: `${NAMESPACE}sequence_value`,
  sequence: `${NAMESPACE}sequence_value`,
  position: `${NAMESPACE}position`,
  labeller_id: `${NAMESPACE}labeller_id`,
  labeller: `${NAMESPACE}labeller_id`,
  anchor: `${NAMESPACE}anchor`,
};

function builtPage(route) {
  const clean = route.replace(/^\/+/, "");
  const candidates =
    clean === ""
      ? ["index.html"]
      : [`${clean}/index.html`, `${clean}.html`, clean];
  for (const candidate of candidates) {
    const file = path.join(DIST, candidate);
    if (fs.existsSync(file) && fs.statSync(file).isFile()) return file;
  }
  return null;
}

function readBuilt(route) {
  const file = builtPage(route);
  assert.ok(file, `built page for ${route} under dist/`);
  return fs.readFileSync(file, "utf8");
}

function distFile(urlPath) {
  return path.join(DIST, urlPath.replace(/^\/+/, ""));
}

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function parseSecurityTxt(text) {
  const fields = new Map();
  for (const raw of text.split(/\r?\n/)) {
    if (!raw || raw.startsWith("#")) continue;
    const match = raw.match(/^([A-Za-z-]+):\s*(.*)$/);
    if (!match) continue;
    const name = match[1].toLowerCase();
    if (!fields.has(name)) fields.set(name, []);
    fields.get(name).push(match[2].trim());
  }
  return fields;
}

/* Expand a term definition's @id by the context's own prefix map. */
function expandIri(raw) {
  assert.equal(typeof raw, "string", "term @id is a string");
  const colon = raw.indexOf(":");
  const prefix = colon > 0 ? raw.slice(0, colon) : "";
  const base = context[prefix];
  if (prefix && typeof base === "string") return `${base}${raw.slice(colon + 1)}`;
  return raw;
}

describe("the canonical JSON Schemas", () => {
  it("the vendored catalogue is kaleidl-schemas/1 with the ten schemas in fixed order", () => {
    assert.equal(catalogue.schema, "kaleidl-schemas/1");
    assert.ok(Array.isArray(catalogue.schemas), "schemas array");
    assert.equal(catalogue.schemas.length, 10);
    assert.deepEqual(
      catalogue.schemas.map((entry) => entry.name),
      SCHEMA_NAMES,
    );
    for (const entry of catalogue.schemas) {
      assert.equal(entry.file, `${entry.name}.schema.json`);
      assert.equal(entry.id, `https://www.kaleidl.org/schemas/${entry.file}`);
      assert.ok(entry.title && entry.description, `${entry.name}: title and description`);
      assert.ok(
        Array.isArray(entry.applies_to) && entry.applies_to.length > 0,
        `${entry.name}: applies_to globs`,
      );
    }
  });

  it("every schema file carries its canonical $id, the draft 2020-12 $schema and the catalogue's title/description", () => {
    for (const entry of catalogue.schemas) {
      const file = path.join(SCHEMAS_DIR, entry.file);
      assert.ok(fs.existsSync(file), `${entry.file} exists under public/schemas/`);
      const schema = JSON.parse(fs.readFileSync(file, "utf8"));
      assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema", `${entry.file}: $schema`);
      assert.equal(schema.$id, entry.id, `${entry.file}: $id`);
      assert.equal(new URL(schema.$id).pathname, `/schemas/${entry.file}`, `${entry.file}: $id path`);
      assert.equal(schema.title, entry.title, `${entry.file}: title matches the catalogue`);
      assert.equal(schema.description, entry.description, `${entry.file}: description matches the catalogue`);
    }
    const files = fs.readdirSync(SCHEMAS_DIR).sort();
    assert.deepEqual(
      files,
      [...catalogue.schemas.map((entry) => entry.file), "index.json"].sort(),
      "public/schemas/ carries exactly the catalogue's schemas plus index.json",
    );
  });

  it("VENDORED.json pins the testsuite commit and a sha256 for every vendored schema file", () => {
    const testsuite = manifest.testsuite;
    assert.ok(testsuite, "VENDORED.json has a testsuite section");
    assert.equal(testsuite.repo, "kaleidl/kaleidl-testsuite");
    assert.match(testsuite.commit, /^[0-9a-f]{40}$/, "a full 40-char commit SHA");
    assert.ok(Array.isArray(testsuite.files) && testsuite.files.length > 0, "files list");
    const expectedSources = [
      ...catalogue.schemas.map((entry) => `schemas/${entry.file}`),
      "schemas/index.json",
    ];
    assert.deepEqual(
      testsuite.files.map((entry) => entry.source).sort(),
      expectedSources.sort(),
      "every schema and index.json is pinned",
    );
    for (const entry of testsuite.files) {
      assert.equal(entry.local, `public/${entry.source}`, `${entry.source}: local path`);
      const local = path.join(ROOT, entry.local);
      assert.ok(fs.existsSync(local), `${entry.local} exists`);
      assert.equal(sha256(fs.readFileSync(local)), entry.sha256, `${entry.local}: sha256`);
      assert.match(entry.sha256, /^[0-9a-f]{64}$/, `${entry.local}: a sha256 hex digest`);
    }
  });

  it("the build serves every schema at its $id path and index.json byte-for-byte", () => {
    if (!distBuilt) return;
    const distIndex = distFile("/schemas/index.json");
    assert.ok(fs.existsSync(distIndex), "dist/schemas/index.json exists");
    assert.ok(
      fs.readFileSync(distIndex).equals(fs.readFileSync(path.join(SCHEMAS_DIR, "index.json"))),
      "dist/schemas/index.json equals the vendored catalogue",
    );
    for (const entry of catalogue.schemas) {
      const url = new URL(entry.id);
      assert.equal(url.origin, "https://www.kaleidl.org");
      const served = distFile(url.pathname);
      assert.ok(fs.existsSync(served), `${entry.id} resolves to dist${url.pathname}`);
      assert.ok(
        fs.readFileSync(served).equals(fs.readFileSync(path.join(SCHEMAS_DIR, entry.file))),
        `dist${url.pathname} equals the vendored ${entry.file}`,
      );
      const servedSchema = JSON.parse(fs.readFileSync(served, "utf8"));
      assert.equal(servedSchema.$id, entry.id, `${entry.file}: served $id`);
    }
  });
});

describe("the /schemas page", () => {
  it("lists every schema with its $id, what it validates and a JSON link", () => {
    if (!distBuilt) return;
    const html = readBuilt("/schemas");
    assert.match(html, /<h1\b[^>]*>/, "the page has an h1");
    assert.ok(html.includes("kaleidl-schemas/1"), "names the catalogue format");
    assert.ok(html.includes('href="/schemas/index.json"'), "links the catalogue");
    assert.ok(html.includes('href="/ns"'), "links the vocabulary page");
    for (const entry of catalogue.schemas) {
      assert.ok(html.includes(entry.title), `${entry.name}: title rendered`);
      assert.ok(html.includes(entry.id), `${entry.name}: $id rendered`);
      assert.ok(html.includes(`href="/schemas/${entry.file}"`), `${entry.name}: JSON link`);
      assert.ok(html.includes(entry.applies_to[0]), `${entry.name}: applies_to rendered`);
    }
  });

  it("is linked from /reference, /conformance, /docs and /labels/explained", () => {
    const sources = [
      "src/pages/reference.astro",
      "src/pages/conformance.astro",
      "src/pages/docs.astro",
      "src/pages/labels/explained.astro",
    ];
    for (const source of sources) {
      const text = fs.readFileSync(path.join(ROOT, source), "utf8");
      assert.match(text, /['"]\/schemas['"]/, `${source} links /schemas`);
    }
    if (!distBuilt) return;
    for (const route of ["/reference", "/conformance", "/docs", "/labels/explained"]) {
      const html = readBuilt(route);
      assert.ok(html.includes('href="/schemas"'), `${route} links /schemas`);
    }
  });
});

describe("the JSON-LD vocabulary and context document", () => {
  it("the context document is valid JSON-LD covering the manifest terms under https://www.kaleidl.org/ns#", () => {
    assert.equal(typeof context, "object");
    assert.equal(context["@vocab"], NAMESPACE);
    assert.equal(context.kaleidl, NAMESPACE);
    for (const [term, iri] of Object.entries(CONTEXT_TERMS)) {
      assert.ok(term in context, `context defines ${term}`);
      const def = context[term];
      const raw = typeof def === "string" ? def : def["@id"];
      assert.equal(expandIri(raw), iri, `${term} expands to ${iri}`);
    }
    assert.equal(context.labels["@container"], "@list", "labels is an ordered @list");
    assert.equal(context.position["@type"], "xsd:integer", "position is an xsd:integer");
  });

  it("the context document is served at /ns/label-manifest.context.jsonld with the JSON-LD media type", () => {
    const endpoint = fs.readFileSync(
      path.join(ROOT, "src", "pages", "ns", "label-manifest.context.jsonld.ts"),
      "utf8",
    );
    assert.ok(endpoint.includes("application/ld+json"), "the endpoint sets the JSON-LD content type");
    if (!distBuilt) return;
    const served = distFile(CONTEXT_PATH);
    assert.ok(fs.existsSync(served), `dist${CONTEXT_PATH} exists`);
    assert.ok(fs.readFileSync(served).equals(contextBytes), "served byte-for-byte from src/lib");
    const parsed = JSON.parse(fs.readFileSync(served, "utf8"));
    assert.equal(parsed["@context"]["@vocab"], NAMESPACE);
    assert.equal(new URL(CONTEXT_URL).pathname, CONTEXT_PATH);
  });

  it("the /ns page describes the namespace, lists every term and links the context", () => {
    assert.ok(fs.existsSync(path.join(ROOT, "src", "pages", "ns.astro")), "src/pages/ns.astro exists");
    if (distBuilt) {
      const html = readBuilt("/ns");
      assert.ok(html.includes(NAMESPACE), "names the namespace");
      assert.ok(html.includes(`href="${CONTEXT_PATH}"`), "links the context document");
      assert.ok(html.includes("application/ld+json"), "names the media type");
      assert.ok(html.includes('href="/schemas"'), "links /schemas");
      assert.ok(html.includes('href="/labels/explained"'), "links explainable labels");
      for (const [term, iri] of Object.entries(CONTEXT_TERMS)) {
        assert.ok(html.includes(`id="${term}"`), `${term} row is dereferenceable`);
        assert.ok(html.includes(iri), `${term} IRI rendered`);
      }
    }
  });
});

describe("RFC 9116 security.txt", () => {
  it("public/.well-known/security.txt carries the required fields and the repositories' advisories URLs", () => {
    const fields = parseSecurityTxt(securityTxt);
    const contacts = fields.get("contact") ?? [];
    assert.ok(contacts.length >= 1, "at least one Contact");
    for (const contact of contacts) {
      assert.match(
        contact,
        /^https:\/\/github\.com\/kaleidl\/[a-z0-9-]+\/security\/advisories\/new$/,
        `Contact ${contact} is a GitHub private vulnerability reporting URL`,
      );
    }
    for (const repo of ["kaleidl-rs", "kaleidl-ts", "kaleidl-py", "kaleidl"]) {
      assert.ok(
        contacts.includes(`https://github.com/kaleidl/${repo}/security/advisories/new`),
        `Contact names ${repo}'s advisory form (from its SECURITY.md)`,
      );
    }
    assert.ok(!securityTxt.includes("mailto:"), "no mailto: contact");
    assert.ok(!/@/.test(securityTxt), "no email address is invented");

    const expires = fields.get("expires");
    assert.ok(expires && expires.length === 1, "exactly one Expires");
    const expiresAt = Date.parse(expires[0]);
    assert.ok(Number.isFinite(expiresAt), "Expires parses as an RFC 3339 timestamp");
    const now = Date.now();
    assert.ok(expiresAt > now, "Expires is in the future");
    assert.ok(
      expiresAt - now <= 366 * 24 * 60 * 60 * 1000,
      "Expires is at most one year out (RFC 9116 §2.5.5)",
    );

    assert.deepEqual(fields.get("preferred-languages"), ["en"], "Preferred-Languages: en");
    assert.deepEqual(
      fields.get("canonical"),
      ["https://www.kaleidl.org/.well-known/security.txt"],
      "Canonical points at the served file",
    );
    assert.match(fields.get("policy")?.[0] ?? "", /^https:\/\//, "Policy is an https URL");
  });

  it("the Pages artifact upload keeps hidden files (.well-known/security.txt)", () => {
    // actions/upload-pages-artifact excludes dot paths unless
    // include-hidden-files is true, and .well-known/security.txt is
    // served from the Pages artifact.
    const deploy = fs.readFileSync(path.join(ROOT, ".github", "workflows", "deploy.yml"), "utf8");
    const upload = deploy.match(/- uses: actions\/upload-pages-artifact@[^\n]*\n[\s\S]*?path: dist([\s\S]*?)\n\n/);
    assert.ok(upload, "deploy.yml uploads dist/ as the Pages artifact");
    assert.match(upload[0], /include-hidden-files:\s*true/, "include-hidden-files: true");
  });

  it("the build copies security.txt to dist/.well-known/security.txt", () => {
    if (!distBuilt) return;
    const served = distFile("/.well-known/security.txt");
    assert.ok(fs.existsSync(served), "dist/.well-known/security.txt exists");
    assert.equal(fs.readFileSync(served, "utf8"), securityTxt, "copied byte-for-byte");
  });
});

describe("discovery", () => {
  it("llms.txt and llms-full.txt list /schemas, /ns, the schemas index, the context and security.txt", () => {
    if (!distBuilt) return;
    const llms = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
    for (const link of [
      "](/schemas)",
      "](/schemas.md)",
      "](/ns)",
      "](/ns.md)",
      "](/schemas/index.json)",
      `](${CONTEXT_PATH})`,
      "](/.well-known/security.txt)",
    ]) {
      assert.ok(llms.includes(link), `llms.txt links ${link}`);
    }
    const full = fs.readFileSync(path.join(DIST, "llms-full.txt"), "utf8");
    assert.ok(full.includes("Source: https://www.kaleidl.org/schemas"), "llms-full.txt carries /schemas");
    assert.ok(full.includes("Source: https://www.kaleidl.org/ns"), "llms-full.txt carries /ns");
    assert.ok(full.includes(CONTEXT_PATH), "llms-full.txt carries the context URL");
    assert.ok(full.includes("/schemas/index.json"), "llms-full.txt carries the schemas index");
  });

  it("the Markdown twins /schemas.md and /ns.md are generated", () => {
    if (!distBuilt) return;
    for (const twin of ["schemas.md", "ns.md"]) {
      const file = path.join(DIST, twin);
      assert.ok(fs.existsSync(file), `dist/${twin} exists`);
      assert.match(fs.readFileSync(file, "utf8"), /^# \S/, `dist/${twin} begins with a heading`);
    }
    assert.ok(
      fs.readFileSync(path.join(DIST, "schemas.md"), "utf8").includes("/schemas/index.json"),
      "/schemas.md carries the catalogue link",
    );
    assert.ok(
      fs.readFileSync(path.join(DIST, "ns.md"), "utf8").includes(CONTEXT_PATH),
      "/ns.md carries the context document link",
    );
  });

  it("the sitemap includes /schemas and /ns", () => {
    if (!distBuilt) return;
    const sitemap = fs
      .readdirSync(DIST)
      .filter((name) => /^sitemap.*\.xml$/.test(name))
      .map((name) => fs.readFileSync(path.join(DIST, name), "utf8"))
      .join("\n");
    assert.match(sitemap, /<loc>https:\/\/www\.kaleidl\.org\/schemas\/?<\/loc>/, "sitemap lists /schemas");
    assert.match(sitemap, /<loc>https:\/\/www\.kaleidl\.org\/ns\/?<\/loc>/, "sitemap lists /ns");
  });
});

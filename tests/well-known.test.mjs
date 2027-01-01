import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* Agent discovery well-known documents (kaleidl/kaleidl.github.io#193):
   /.well-known/api-catalog (RFC 9727 Linkset JSON) and
   /.well-known/ai-catalog.json (AI Catalog 0.9 with the SEP-2127 MCP
   Server Card inlined). The source files are static under
   public/.well-known/; astro build copies them to dist/.well-known/.
   Built-output assertions run against dist/ (CI builds before npm test)
   and are skipped gracefully when it is absent; the source-level
   assertions always run. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const DIST = path.join(ROOT, "dist");
const distBuilt = fs.existsSync(DIST);
const jiti = createJiti(fileURLToPath(import.meta.url));
const { MACHINE_SURFACES } = await jiti.import(
  path.join(ROOT, "src", "lib", "agent-surfaces.ts"),
);

const API_CATALOG = path.join(ROOT, "public", ".well-known", "api-catalog");
const AI_CATALOG = path.join(ROOT, "public", ".well-known", "ai-catalog.json");

const SERVER_CARD_SCHEMA =
  "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json";

/* The exact SEP-2127 MCP Server Card kaleidl-ts 0.1.35 serves at
   https://api.kaleidl.org/mcp/server-card (kaleidl-ts docs/mcp.md,
   Server Card section; worker/src/server-card.ts). The AI Catalog's
   inline `data` member must equal this card, and the entry `version`
   must equal the card's `version` (AI Catalog v0.9 multi-version rule). */
const EXPECTED_SERVER_CARD = {
  $schema: SERVER_CARD_SCHEMA,
  name: "io.github.kaleidl/kaleidl",
  version: "0.1.35",
  title: "Kaleidl",
  description: "Validate, lint, label and explain MN 112 (LADL) profiles and document trees.",
  websiteUrl: "https://www.kaleidl.org",
  icons: [
    {
      src: "https://www.kaleidl.org/favicon.svg",
      sizes: ["any"],
      mimeType: "image/svg+xml",
    },
  ],
  repository: {
    url: "https://github.com/kaleidl/kaleidl-ts",
    source: "github",
    id: "1474170620",
  },
  remotes: [
    {
      type: "streamable-http",
      url: "https://api.kaleidl.org/mcp",
      supportedProtocolVersions: [
        "2026-07-28",
        "2025-11-25",
        "2025-06-18",
        "2025-03-26",
      ],
    },
  ],
};

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

describe("RFC 9727 /.well-known/api-catalog", () => {
  it("public/.well-known/api-catalog is Linkset JSON anchored at the hosted API endpoint", () => {
    const doc = readJson(API_CATALOG);
    assert.ok(Array.isArray(doc.linkset), "linkset array");
    assert.equal(doc.linkset.length, 1, "one link target");
    const entry = doc.linkset[0];
    assert.equal(entry.anchor, "https://api.kaleidl.org", "anchor is the API endpoint");
    assert.ok(Array.isArray(entry["service-desc"]), "service-desc array");
    assert.deepEqual(entry["service-desc"], [
      { href: "https://www.kaleidl.org/openapi.json", type: "application/json" },
    ]);
    assert.ok(Array.isArray(entry["service-doc"]), "service-doc array");
    assert.deepEqual(entry["service-doc"], [
      { href: "https://www.kaleidl.org/integrations/", type: "text/html" },
    ]);
  });

  it("the api-catalog file has no extension (extensionless well-known URI)", () => {
    assert.equal(path.basename(API_CATALOG), "api-catalog");
    assert.ok(fs.statSync(API_CATALOG).isFile());
  });
});

describe("AI Catalog 0.9 /.well-known/ai-catalog.json", () => {
  it("public/.well-known/ai-catalog.json declares specVersion 0.9 with one MCP Server Card entry", () => {
    const doc = readJson(AI_CATALOG);
    assert.equal(doc.specVersion, "0.9", "specVersion is 0.9 (RC for v1.0)");
    assert.ok(Array.isArray(doc.entries), "entries array");
    assert.equal(doc.entries.length, 1, "one entry");
    const entry = doc.entries[0];
    assert.equal(entry.identifier, "urn:air:kaleidl.org:mcp:kaleidl");
    assert.equal(entry.displayName, "Kaleidl");
    assert.equal(
      entry.description,
      "Validate, lint, label and explain MN 112 (LADL) profiles and document trees.",
    );
    assert.equal(entry.type, "application/mcp-server-card+json");
    assert.equal(entry.version, EXPECTED_SERVER_CARD.version, "the entry version equals the card version");
  });

  it("the inline data member is the exact 0.1.35 SEP-2127 MCP Server Card", () => {
    const { entries } = readJson(AI_CATALOG);
    const card = entries[0].data;
    assert.deepEqual(card, EXPECTED_SERVER_CARD, "the inline data equals the 0.1.35 Server Card");
    assert.equal(card.$schema, SERVER_CARD_SCHEMA);
    assert.equal(card.name, "io.github.kaleidl/kaleidl");
    assert.equal(card.version, "0.1.35");
    assert.equal(card.title, "Kaleidl");
    assert.equal(card.description, entries[0].description);
    assert.equal(card.websiteUrl, "https://www.kaleidl.org");
    assert.deepEqual(card.icons, [
      {
        src: "https://www.kaleidl.org/favicon.svg",
        sizes: ["any"],
        mimeType: "image/svg+xml",
      },
    ]);
    assert.deepEqual(card.repository, {
      url: "https://github.com/kaleidl/kaleidl-ts",
      source: "github",
      id: "1474170620",
    });
    assert.equal(card.remotes.length, 1);
    assert.equal(card.remotes[0].type, "streamable-http");
    assert.equal(card.remotes[0].url, "https://api.kaleidl.org/mcp");
    assert.deepEqual(card.remotes[0].supportedProtocolVersions, [
      "2026-07-28",
      "2025-11-25",
      "2025-06-18",
      "2025-03-26",
    ]);
    assert.equal(card.version, entries[0].version, "entry version === card version");
  });
});

describe("discovery documents in the built site", () => {
  it("dist/.well-known/api-catalog and dist/.well-known/ai-catalog.json exist byte-for-byte", () => {
    if (!distBuilt) return;
    for (const [source, built] of [
      [API_CATALOG, path.join(DIST, ".well-known", "api-catalog")],
      [AI_CATALOG, path.join(DIST, ".well-known", "ai-catalog.json")],
    ]) {
      assert.ok(fs.existsSync(built), `${path.relative(ROOT, built)} exists`);
      assert.ok(
        fs.readFileSync(built).equals(fs.readFileSync(source)),
        `${path.relative(ROOT, built)} is byte-identical to public/.well-known/`,
      );
    }
    assert.equal(readJson(path.join(DIST, ".well-known", "api-catalog")).linkset[0].anchor, "https://api.kaleidl.org");
    assert.equal(readJson(path.join(DIST, ".well-known", "ai-catalog.json")).specVersion, "0.9");
  });

  it("MACHINE_SURFACES and /agents list both discovery documents", () => {
    const hrefs = MACHINE_SURFACES.map((surface) => surface.href);
    assert.ok(hrefs.includes("/.well-known/api-catalog"), "MACHINE_SURFACES lists the API Catalog");
    assert.ok(hrefs.includes("/.well-known/ai-catalog.json"), "MACHINE_SURFACES lists the AI Catalog");
    if (!distBuilt) return;
    const agents = fs.readFileSync(path.join(DIST, "agents", "index.html"), "utf8");
    for (const href of ["/.well-known/api-catalog", "/.well-known/ai-catalog.json"]) {
      assert.ok(agents.includes(`href="${href}"`), `/agents links ${href}`);
    }
    assert.ok(agents.includes("Discovery"), "/agents carries the Discovery note");
    for (const token of [
      "urn:air:kaleidl.org:mcp:kaleidl",
      "AI Catalog 0.9",
      "https://api.kaleidl.org/mcp/server-card",
      "RFC 9727",
      "/llms.txt",
      "/.well-known/security.txt",
      "io.github.kaleidl/kaleidl",
    ]) {
      assert.ok(agents.includes(token), `/agents Discovery note names ${token}`);
    }
    const twin = fs.readFileSync(path.join(DIST, "agents.md"), "utf8");
    for (const token of ["/.well-known/ai-catalog.json", "/.well-known/api-catalog", "RFC 9727", "Discovery"]) {
      assert.ok(twin.includes(token), `/agents.md names ${token}`);
    }
  });

  it("llms.txt and llms-full.txt link both discovery documents", () => {
    if (!distBuilt) return;
    for (const name of ["llms.txt", "llms-full.txt"]) {
      const text = fs.readFileSync(path.join(DIST, name), "utf8");
      assert.ok(text.includes("](/.well-known/api-catalog)"), `${name} links /.well-known/api-catalog`);
      assert.ok(text.includes("](/.well-known/ai-catalog.json)"), `${name} links /.well-known/ai-catalog.json`);
      assert.ok(text.includes("RFC 9727"), `${name} names RFC 9727`);
      assert.ok(text.includes("AI Catalog 0.9"), `${name} names AI Catalog 0.9`);
    }
  });

  it("docs/agent-surfaces.md documents both documents, the GitHub Pages content types and the RC status", () => {
    const docs = fs.readFileSync(path.join(ROOT, "docs", "agent-surfaces.md"), "utf8");
    for (const token of [
      "public/.well-known/api-catalog",
      "public/.well-known/ai-catalog.json",
      "RFC 9727",
      "application/octet-stream",
      "Linkset JSON",
      "RFC 9727 §4.2",
      "specVersion",
      "AI Catalog v0.9",
      "Release Candidate",
      "urn:air:kaleidl.org:mcp:kaleidl",
      "application/mcp-server-card+json",
      "server-card.schema.json",
      "https://api.kaleidl.org/mcp",
      "supportedProtocolVersions",
      "include-hidden-files: true",
    ]) {
      assert.ok(docs.includes(token), `docs/agent-surfaces.md names ${token}`);
    }
  });
});

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* Agent discovery well-known documents (kaleidl/kaleidl.github.io#193,
   #198, #199): /.well-known/api-catalog (RFC 9727 Linkset JSON),
   /.well-known/ai-catalog.json (AI Catalog 0.9 with the SEP-2127 MCP
   Server Card inlined), /.well-known/ard.json (ARD 1.0, the same entry
   set with representativeQueries and capabilities) and
   /.well-known/agent-skills/ (the Agent Skills discovery index and its
   SKILL.md). The source files are static or emitted by
   scripts/emit-agent-surfaces.mjs under public/.well-known/; the build
   copies or writes them to dist/.well-known/. Built-output assertions
   run against dist/ (CI builds before npm test) and are skipped
   gracefully when it is absent; the source-level assertions always run. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const DIST = path.join(ROOT, "dist");
const distBuilt = fs.existsSync(DIST);
const jiti = createJiti(fileURLToPath(import.meta.url));
const surfaces = await jiti.import(path.join(ROOT, "src", "lib", "agent-surfaces.ts"));
const {
  AGENT_SKILL_DESCRIPTION,
  AGENT_SKILL_NAME,
  AGENT_SKILL_URL,
  AGENT_SKILLS_SCHEMA,
  AGENT_SECTIONS,
  AI_CATALOG_DOCUMENT,
  ARD_CONTEXT,
  ARD_DOCUMENT,
  ARD_REPRESENTATIVE_QUERIES,
  MACHINE_SURFACES,
  MCP_CATALOG_ENTRY,
  MCP_SERVER_CARD,
  MCP_TOOL_NAMES,
  agentSkillsIndex,
} = surfaces;

const API_CATALOG = path.join(ROOT, "public", ".well-known", "api-catalog");
const AI_CATALOG = path.join(ROOT, "public", ".well-known", "ai-catalog.json");
const ARD = path.join(ROOT, "public", ".well-known", "ard.json");
const AGENT_SKILLS_INDEX = path.join(ROOT, "public", ".well-known", "agent-skills", "index.json");
const AGENT_SKILL = path.join(
  ROOT,
  "public",
  ".well-known",
  "agent-skills",
  "kaleidl-labeling",
  "SKILL.md",
);

const ARD_SPEC_CONTEXT = "https://agenticresourcediscovery.org/context/v1";
const AGENT_SKILLS_SCHEMA_URI = "https://schemas.agentskills.io/discovery/0.2.0/schema.json";
const MCP_TOOLS_TWELVE = [
  "validate_profile",
  "lint_profile",
  "label_document",
  "format_lml",
  "list_sequences",
  "explain_label",
  "lint_document",
  "label_report",
  "list_conventions",
  "get_convention",
  "list_flavors",
  "get_flavor",
];

const SERVER_CARD_SCHEMA =
  "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json";

/* The exact SEP-2127 MCP Server Card kaleidl-ts 0.1.37 serves at
   https://api.kaleidl.org/mcp/server-card (kaleidl-ts docs/mcp.md,
   Server Card section; worker/src/server-card.ts). The AI Catalog's
   inline `data` member must equal this card, and the entry `version`
   must equal the card's `version` (AI Catalog v0.9 multi-version rule). */
const EXPECTED_SERVER_CARD = {
  $schema: SERVER_CARD_SCHEMA,
  name: "io.github.kaleidl/kaleidl",
  version: "0.1.37",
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

  it("the inline data member is the exact 0.1.37 SEP-2127 MCP Server Card", () => {
    const { entries } = readJson(AI_CATALOG);
    const card = entries[0].data;
    assert.deepEqual(card, EXPECTED_SERVER_CARD, "the inline data equals the 0.1.37 Server Card");
    assert.equal(card.$schema, SERVER_CARD_SCHEMA);
    assert.equal(card.name, "io.github.kaleidl/kaleidl");
    assert.equal(card.version, "0.1.37");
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

  it("the entry carries representativeQueries (2–5) and the 12 MCP tool capabilities", () => {
    const { entries, specVersion } = readJson(AI_CATALOG);
    assert.equal(specVersion, "0.9");
    const entry = entries[0];
    assert.ok(Array.isArray(entry.representativeQueries), "representativeQueries array");
    assert.ok(
      entry.representativeQueries.length >= 2 && entry.representativeQueries.length <= 5,
      "2–5 representativeQueries",
    );
    for (const query of entry.representativeQueries) {
      assert.equal(typeof query, "string");
      assert.ok(query.trim().length > 0, "a non-empty query");
    }
    assert.deepEqual(entry.capabilities, MCP_TOOLS_TWELVE, "the 12 MCP tool names");
    assert.deepEqual(entry.representativeQueries, ARD_REPRESENTATIVE_QUERIES);
    assert.deepEqual(entry.capabilities, MCP_TOOL_NAMES);
  });

  it("src/lib/agent-surfaces.ts is the single source the file is emitted from", () => {
    assert.deepEqual(MCP_SERVER_CARD, EXPECTED_SERVER_CARD, "MCP_SERVER_CARD equals the 0.1.37 card");
    assert.equal(MCP_CATALOG_ENTRY.data, MCP_SERVER_CARD, "the entry inlines the Server Card");
    assert.equal(MCP_CATALOG_ENTRY.version, EXPECTED_SERVER_CARD.version);
    assert.deepEqual(AI_CATALOG_DOCUMENT, readJson(AI_CATALOG), "ai-catalog.json equals AI_CATALOG_DOCUMENT");
  });
});

describe("ARD 1.0 /.well-known/ard.json", () => {
  it("public/.well-known/ard.json declares specVersion 1.0, the ARD context and a host", () => {
    const doc = readJson(ARD);
    assert.equal(doc["@context"], ARD_SPEC_CONTEXT, "top-level ARD JSON-LD context");
    assert.equal(doc["@context"], ARD_CONTEXT);
    assert.equal(doc.specVersion, "1.0", "specVersion is 1.0");
    assert.ok(
      doc.host && typeof doc.host.displayName === "string" && doc.host.displayName.length > 0,
      "host.displayName",
    );
    assert.equal(doc.host.identifier, "https://www.kaleidl.org");
    assert.ok(Array.isArray(doc.entries), "entries array");
    assert.equal(doc.entries.length, 1, "one entry");
  });

  it("the ARD entry is the AI Catalog entry under the ARD context with the Server Card inline", () => {
    const [entry] = readJson(ARD).entries;
    const aiEntry = readJson(AI_CATALOG).entries[0];
    assert.equal(entry["@context"], ARD_SPEC_CONTEXT, "the entry carries the ARD JSON-LD context");
    assert.equal(entry.identifier, "urn:air:kaleidl.org:mcp:kaleidl");
    assert.equal(entry.displayName, "Kaleidl");
    assert.equal(entry.description, aiEntry.description);
    assert.equal(entry.type, "application/mcp-server-card+json");
    assert.equal(entry.version, EXPECTED_SERVER_CARD.version, "the entry version equals the card version");
    // Exactly one of url/data: the artifact is inline, so no url.
    assert.ok(!("url" in entry), "the ARD entry carries data, not url");
    assert.deepEqual(entry.data, EXPECTED_SERVER_CARD, "the inline data equals the exact 0.1.37 Server Card");
    assert.ok(Array.isArray(entry.representativeQueries), "representativeQueries array");
    assert.ok(
      entry.representativeQueries.length >= 2 && entry.representativeQueries.length <= 5,
      "2–5 representativeQueries",
    );
    assert.ok(
      entry.representativeQueries.every((query) => typeof query === "string" && query.trim()),
      "non-empty string representativeQueries",
    );
    assert.deepEqual(entry.capabilities, MCP_TOOLS_TWELVE, "capabilities are the 12 MCP tool names");
    // The same entry set as ai-catalog.json: the ARD entry adds only @context.
    const { "@context": _context, ...ardEntryFields } = entry;
    assert.deepEqual(ardEntryFields, aiEntry, "the ARD entry equals the AI Catalog entry plus @context");
    assert.deepEqual(entry.representativeQueries, aiEntry.representativeQueries);
    assert.deepEqual(entry.capabilities, aiEntry.capabilities);
  });

  it("src/lib/agent-surfaces.ts emits ard.json and both documents share the entry", () => {
    assert.deepEqual(ARD_DOCUMENT, readJson(ARD), "ard.json equals ARD_DOCUMENT");
    assert.equal(ARD_DOCUMENT.entries.length, AI_CATALOG_DOCUMENT.entries.length);
    assert.equal(ARD_DOCUMENT.entries[0].identifier, AI_CATALOG_DOCUMENT.entries[0].identifier);
    assert.deepEqual(ARD_DOCUMENT.entries[0].data, AI_CATALOG_DOCUMENT.entries[0].data);
  });
});

describe("Agent Skills well-known discovery (agent-skills-discovery-rfc v0.2.0)", () => {
  it("public/.well-known/agent-skills/index.json follows the 0.2.0 schema and lists kaleidl-labeling", () => {
    const index = readJson(AGENT_SKILLS_INDEX);
    assert.equal(index.$schema, AGENT_SKILLS_SCHEMA_URI);
    assert.equal(index.$schema, AGENT_SKILLS_SCHEMA);
    assert.ok(Array.isArray(index.skills), "skills array");
    assert.equal(index.skills.length, 1, "one skill");
    const [skill] = index.skills;
    assert.deepEqual(
      Object.keys(skill).sort(),
      ["description", "digest", "name", "type", "url"],
      "the v0.2.0 flat skill entry fields",
    );
    assert.equal(skill.name, "kaleidl-labeling");
    assert.equal(skill.name, AGENT_SKILL_NAME);
    assert.equal(skill.type, "skill-md");
    assert.equal(skill.url, "/.well-known/agent-skills/kaleidl-labeling/SKILL.md");
    assert.equal(skill.url, AGENT_SKILL_URL);
    assert.equal(skill.description, AGENT_SKILL_DESCRIPTION);
    assert.ok(skill.description.length <= 1024, "description within the Agent Skills 1024-character cap");
    assert.match(skill.digest, /^sha256:[0-9a-f]{64}$/, "digest is sha256:<64 lowercase hex>");
  });

  it("the index digest equals the sha256 of the SKILL.md bytes, and SKILL.md matches the frontmatter", () => {
    const bytes = fs.readFileSync(AGENT_SKILL);
    const digest = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
    const index = readJson(AGENT_SKILLS_INDEX);
    assert.equal(index.skills[0].digest, digest, "digest equals sha256(SKILL.md)");
    assert.deepEqual(agentSkillsIndex(digest), index, "index.json equals agentSkillsIndex(digest)");
    const text = bytes.toString("utf8");
    const frontmatter = text.match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(frontmatter, "SKILL.md carries YAML frontmatter");
    assert.match(frontmatter[1], /^name: kaleidl-labeling$/m);
    const description = frontmatter[1].match(/^description: (.+)$/m)?.[1];
    assert.equal(description, index.skills[0].description, "the index description matches the frontmatter");
  });

  it("the vendored SKILL.md is byte-identical to the kaleidl-ts source when checked out", () => {
    const dir = process.env.KALEIDL_TS_DIR ?? path.join(ROOT, "..", "kaleidl-ts");
    const source = path.join(dir, "skills", "kaleidl-labeling", "SKILL.md");
    if (!fs.existsSync(source)) return;
    assert.ok(
      fs.readFileSync(source).equals(fs.readFileSync(AGENT_SKILL)),
      "public/.well-known/agent-skills/kaleidl-labeling/SKILL.md is byte-identical to kaleidl-ts skills/kaleidl-labeling/SKILL.md",
    );
  });
});

describe("discovery documents in the built site", () => {
  it("dist/.well-known/ discovery documents exist byte-for-byte", () => {
    if (!distBuilt) return;
    for (const [source, built] of [
      [API_CATALOG, path.join(DIST, ".well-known", "api-catalog")],
      [AI_CATALOG, path.join(DIST, ".well-known", "ai-catalog.json")],
      [ARD, path.join(DIST, ".well-known", "ard.json")],
      [AGENT_SKILLS_INDEX, path.join(DIST, ".well-known", "agent-skills", "index.json")],
      [
        AGENT_SKILL,
        path.join(DIST, ".well-known", "agent-skills", "kaleidl-labeling", "SKILL.md"),
      ],
    ]) {
      assert.ok(fs.existsSync(built), `${path.relative(ROOT, built)} exists`);
      assert.ok(
        fs.readFileSync(built).equals(fs.readFileSync(source)),
        `${path.relative(ROOT, built)} is byte-identical to public/.well-known/`,
      );
    }
    assert.equal(readJson(path.join(DIST, ".well-known", "api-catalog")).linkset[0].anchor, "https://api.kaleidl.org");
    assert.equal(readJson(path.join(DIST, ".well-known", "ai-catalog.json")).specVersion, "0.9");
    assert.equal(readJson(path.join(DIST, ".well-known", "ard.json")).specVersion, "1.0");
    const servedIndex = readJson(path.join(DIST, ".well-known", "agent-skills", "index.json"));
    const servedSkill = path.join(
      DIST,
      ".well-known",
      "agent-skills",
      "kaleidl-labeling",
      "SKILL.md",
    );
    assert.equal(
      servedIndex.skills[0].digest,
      `sha256:${createHash("sha256").update(fs.readFileSync(servedSkill)).digest("hex")}`,
      "the served index digest equals sha256 of the served SKILL.md",
    );
  });

  it("MACHINE_SURFACES and /agents list the discovery documents and the WebMCP tools", () => {
    const hrefs = MACHINE_SURFACES.map((surface) => surface.href);
    for (const href of [
      "/.well-known/api-catalog",
      "/.well-known/ai-catalog.json",
      "/.well-known/ard.json",
      "/.well-known/agent-skills/index.json",
      "/.well-known/agent-skills/kaleidl-labeling/SKILL.md",
    ]) {
      assert.ok(hrefs.includes(href), `MACHINE_SURFACES lists ${href}`);
    }
    if (!distBuilt) return;
    const agents = fs.readFileSync(path.join(DIST, "agents", "index.html"), "utf8");
    for (const href of [
      "/.well-known/api-catalog",
      "/.well-known/ai-catalog.json",
      "/.well-known/ard.json",
      "/.well-known/agent-skills/index.json",
      "/.well-known/agent-skills/kaleidl-labeling/SKILL.md",
    ]) {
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
      "ARD 1.0",
      "https://agenticresourcediscovery.org/context/v1",
      "representativeQueries",
      "Agentmap",
      "Agentmap: https://www.kaleidl.org/.well-known/ard.json",
      "agent-skills-discovery-rfc",
      "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
      "sha256:",
      "WebMCP",
      "window.toolManager",
      "naturalLanguageProperties",
      "label_document",
      "lint_document",
      "validate_profile",
      "explain_label",
      "format_lml",
      "src/lib/webmcp.ts",
    ]) {
      assert.ok(agents.includes(token), `/agents names ${token}`);
    }
    const twin = fs.readFileSync(path.join(DIST, "agents.md"), "utf8");
    for (const token of [
      "/.well-known/ai-catalog.json",
      "/.well-known/api-catalog",
      "/.well-known/ard.json",
      "/.well-known/agent-skills/index.json",
      "RFC 9727",
      "Discovery",
      "ARD 1.0",
      "Agent Skills",
      "WebMCP",
      "label_document",
    ]) {
      assert.ok(twin.includes(token), `/agents.md names ${token}`);
    }
  });

  it("llms.txt and llms-full.txt link the discovery documents", () => {
    if (!distBuilt) return;
    for (const name of ["llms.txt", "llms-full.txt"]) {
      const text = fs.readFileSync(path.join(DIST, name), "utf8");
      for (const link of [
        "/.well-known/api-catalog",
        "/.well-known/ai-catalog.json",
        "/.well-known/ard.json",
        "/.well-known/agent-skills/index.json",
        "/.well-known/agent-skills/kaleidl-labeling/SKILL.md",
      ]) {
        assert.ok(text.includes(`](${link})`), `${name} links ${link}`);
      }
      assert.ok(text.includes("RFC 9727"), `${name} names RFC 9727`);
      assert.ok(text.includes("AI Catalog 0.9"), `${name} names AI Catalog 0.9`);
      assert.ok(text.includes("ARD 1.0"), `${name} names ARD 1.0`);
      assert.ok(text.includes("representativeQueries"), `${name} names representativeQueries`);
      assert.ok(text.includes("Agent Skills"), `${name} names Agent Skills`);
      assert.ok(text.includes("agent-skills-discovery"), `${name} names the discovery index`);
      assert.ok(text.includes("WebMCP"), `${name} names WebMCP`);
      for (const tool of ["label_document", "lint_document", "validate_profile", "explain_label", "format_lml"]) {
        assert.ok(text.includes(tool), `${name} names the WebMCP tool ${tool}`);
      }
    }
  });

  it("docs/agent-surfaces.md documents the discovery documents, the Agent Skills index, WebMCP and the RC status", () => {
    const docs = fs.readFileSync(path.join(ROOT, "docs", "agent-surfaces.md"), "utf8");
    for (const token of [
      "public/.well-known/api-catalog",
      "public/.well-known/ai-catalog.json",
      "public/.well-known/ard.json",
      "public/.well-known/agent-skills/index.json",
      "public/.well-known/agent-skills/kaleidl-labeling/SKILL.md",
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
      "ARD 1.0",
      "Agentic Resource Discovery",
      "https://agenticresourcediscovery.org/context/v1",
      "representativeQueries",
      "capabilities",
      "Agentmap",
      'rel="ard"',
      'rel="ai-catalog"',
      "agent-skills-discovery-rfc",
      "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
      "4c00352873292f030b1190dd0b986601d8be35b68b0e5e26aab0b8fd2cd063bf",
      "9142a71ade9bddcba32ac8416fba3267aa276828",
      "7e07763d0b0400a862dc03daf66f40b43925b755",
      "compiled-profile",
      "WebMCP",
      "src/lib/webmcp.ts",
      "registerWebMcpTools",
      "navigator.modelContext.registerTool",
      "document.modelContext.registerTool",
      "window.toolManager.registerTool",
      "provideContext",
      "naturalLanguageProperties",
    ]) {
      assert.ok(docs.includes(token), `docs/agent-surfaces.md names ${token}`);
    }
  });
});

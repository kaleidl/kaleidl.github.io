import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* Agent-readable site surfaces (kaleidl/kaleidl.github.io#173): /llms.txt,
   /llms-full.txt, the Markdown twins, /openapi.json, the two catalogue
   endpoints and the robots.txt AI-crawler groups. Built-page assertions run
   against dist/ (CI builds before npm test) and are skipped gracefully when
   it is absent; the source-level assertions always run. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const DIST = path.join(ROOT, "dist");
const distBuilt = fs.existsSync(DIST);
const jiti = createJiti(fileURLToPath(import.meta.url));
const surfaces = await jiti.import(path.join(ROOT, "src", "lib", "agent-surfaces.ts"));
const {
  AGENT_SECTIONS,
  BUILTIN_SEQUENCE_COUNT,
  CONVENTIONS_SCHEMA,
  CONVENTION_COUNT,
  DOC_PAGES,
  FLAVORS_SCHEMA,
  FLAVOR_COUNT,
  MACHINE_SURFACES,
  SITE_FACTS,
  SITE_ORIGIN,
  markdownTwinFor,
  normalizeRoute,
} = surfaces;

/* The routes the issue lists as mapped documentation pages (the optional
   /blog listing is not mapped). */
const ISSUE_ROUTES = [
  "/start",
  "/why",
  "/solutions",
  "/solutions/standards-bodies",
  "/solutions/enterprise-documentation",
  "/solutions/publishing-tooling",
  "/solutions/ai-agents",
  "/docs",
  "/agents",
  "/guide",
  "/labels",
  "/labels/spec",
  "/labels/lml",
  "/labels/explained",
  "/reference",
  "/examples",
  "/examples/conventions",
  "/examples/asciidoctor",
  "/flavors",
  "/integrations",
  "/conformance",
  "/performance",
  "/faq",
  "/releases",
  "/licensing",
  "/about",
];

const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "Amazonbot",
  "meta-externalagent",
  "DuckAssistBot",
];

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function pageHtmlFile(route) {
  return path.join(DIST, route.replace(/^\//, ""), "index.html");
}

function resolveDistUrl(url) {
  let pathname = url;
  if (pathname.startsWith(SITE_ORIGIN)) pathname = pathname.slice(SITE_ORIGIN.length) || "/";
  if (!pathname.startsWith("/")) return false;
  const clean = pathname.split(/[?#]/)[0];
  const rel = clean.replace(/^\/+/, "");
  if (rel) {
    const direct = path.join(DIST, rel);
    if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return true;
  }
  const dir = rel.replace(/\/+$/, "");
  if (!dir) return fs.existsSync(path.join(DIST, "index.html"));
  return (
    fs.existsSync(path.join(DIST, dir, "index.html")) ||
    fs.existsSync(path.join(DIST, `${dir}.html`))
  );
}

function urlsInLlmsTxt(text) {
  const urls = new Set();
  for (const match of text.matchAll(/\]\(([^)\s]+)\)/g)) urls.add(match[1]);
  for (const match of text.matchAll(/https?:\/\/[^\s)`]+/g)) {
    urls.add(match[0].replace(/[.,;:]+$/, ""));
  }
  return [...urls];
}

const HTML_ENTITIES = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
};

/* Decode the few entities an h1 can carry in one pass, so an encoded
   entity (&amp;lt;) is never decoded twice. */
function decodeHtml(text) {
  return text
    .replace(/&(?:nbsp|amp|lt|gt|quot|#39|apos);/g, (entity) => HTML_ENTITIES[entity] ?? entity)
    .replace(/\s+/g, " ")
    .trim();
}

/* Strip HTML tags with a character scan: everything from "<" to the next
   ">" is dropped, so no tag fragment (such as "<script") can survive. */
function stripTags(html) {
  let out = "";
  let inTag = false;
  for (const ch of html) {
    if (inTag) {
      if (ch === ">") inTag = false;
    } else if (ch === "<") {
      inTag = true;
    } else {
      out += ch;
    }
  }
  return out;
}

function firstHeadingText(html) {
  const match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/);
  assert.ok(match, "the page has an h1");
  return decodeHtml(stripTags(match[1]));
}

function readTwin(page) {
  const file = path.join(DIST, page.markdownPath.replace(/^\//, ""));
  assert.ok(fs.existsSync(file), `twin ${page.markdownPath} exists under dist/`);
  return fs.readFileSync(file, "utf8");
}

describe("the mapped routes and the single source of truth", () => {
  it("maps every route the issue lists, with a .md twin path", () => {
    const routes = DOC_PAGES.map((page) => page.route);
    for (const route of ISSUE_ROUTES) {
      assert.ok(routes.includes(route), `DOC_PAGES lists ${route}`);
    }
    assert.equal(new Set(routes).size, routes.length, "no duplicate routes");
    for (const page of DOC_PAGES) {
      assert.equal(page.markdownPath, `${page.route}.md`);
      assert.ok(page.title && page.description, `${page.route}: title and description`);
      assert.ok(
        AGENT_SECTIONS.some((section) => section.id === page.section),
        `${page.route}: known section`,
      );
    }
  });

  it("markdownTwinFor maps routes with or without a trailing slash and leaves unmapped pages alone", () => {
    assert.equal(normalizeRoute("/why/"), "/why");
    assert.equal(normalizeRoute("/"), "/");
    assert.equal(markdownTwinFor("/why"), "/why.md");
    assert.equal(markdownTwinFor("/why/"), "/why.md");
    assert.equal(markdownTwinFor("/solutions/standards-bodies/"), "/solutions/standards-bodies.md");
    assert.equal(markdownTwinFor("/blog/"), null);
    assert.equal(markdownTwinFor("/fr/guide/"), null);
  });

  it("the llms.txt facts match the site's data modules and page sources", () => {
    assert.equal(CONVENTION_COUNT, 7, "7 convention profiles");
    assert.equal(CONVENTIONS_SCHEMA, "kaleidl-conventions/1");
    assert.equal(FLAVOR_COUNT, 36, "36 Metanorma flavor profiles");
    assert.equal(FLAVORS_SCHEMA, "kaleidl-flavors/1");
    assert.equal(BUILTIN_SEQUENCE_COUNT, 34, "34 built-in sequences");
    assert.equal(SITE_FACTS.testsuite.tag, "v0.1.18");
    assert.equal(SITE_FACTS.testsuite.vectorTreeSets, 68);
    assert.equal(SITE_FACTS.testsuite.expectedArtifacts, 75);

    const releases = fs.readFileSync(path.join(ROOT, "src", "pages", "releases.astro"), "utf8");
    for (const entry of SITE_FACTS.versions) {
      assert.ok(
        releases.includes(entry.version),
        `${entry.package} ${entry.version} appears on the releases page`,
      );
    }
    assert.ok(releases.includes(SITE_FACTS.testsuite.tag), "the testsuite tag appears on /releases");

    const conformance = fs.readFileSync(path.join(ROOT, "src", "pages", "conformance.astro"), "utf8");
    assert.ok(conformance.includes("68 vector tree sets"), "/conformance prints 68 vector tree sets");
    assert.ok(conformance.includes("75 expected artifacts"), "/conformance prints 75 expected artifacts");

    const why = fs.readFileSync(path.join(ROOT, "src", "pages", "why.astro"), "utf8");
    assert.ok(why.includes("34 built-in sequences"), "/why prints 34 built-in sequences");
    assert.ok(why.includes("36 Metanorma flavor profiles"), "/why prints 36 Metanorma flavor profiles");
    assert.ok(why.includes("7 convention profiles"), "/why prints 7 convention profiles");
  });

  it("MACHINE_SURFACES covers the machine-readable and trust files", () => {
    assert.deepEqual(
      MACHINE_SURFACES.map((surface) => surface.href),
      [
        "/llms.txt",
        "/llms-full.txt",
        "/openapi.json",
        "/.well-known/api-catalog",
        "/.well-known/ai-catalog.json",
        "/.well-known/ard.json",
        "/.well-known/agent-skills/index.json",
        "/.well-known/agent-skills/kaleidl-labeling/SKILL.md",
        "/catalog/conventions.json",
        "/catalog/flavors.json",
        "/schemas/index.json",
        "/ns/label-manifest.context.jsonld",
        "/.well-known/security.txt",
      ],
    );
  });
});

describe("llms.txt and llms-full.txt", () => {
  it("dist/llms.txt starts with # Kaleidl, carries the summary blockquote and key facts", () => {
    if (!distBuilt) return;
    const text = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
    assert.match(text, /^# Kaleidl\n/);
    const lines = text.split("\n");
    assert.match(lines.find((line) => line.startsWith("> ")) ?? "", /^> \S/, "summary blockquote");
    assert.ok(text.includes("Key facts:"), "key facts section");
    assert.ok(text.includes("MN 112"), "names MN 112");
    for (const section of AGENT_SECTIONS) {
      assert.ok(text.includes(`## ${section.title}`), `llms.txt has the ${section.title} section`);
    }
  });

  it("lists /why, /solutions, /docs, /agents, /llms-full.txt and /openapi.json as links", () => {
    if (!distBuilt) return;
    const text = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
    for (const needle of ["/why", "/solutions", "/docs", "/agents", "/llms-full.txt", "/openapi.json"]) {
      assert.match(text, new RegExp(`\\]\\(${escapeRegExp(needle)}\\)`), `llms.txt links ${needle}`);
    }
    for (const page of DOC_PAGES) {
      assert.match(
        text,
        new RegExp(`\\]\\(${escapeRegExp(page.markdownPath)}\\)`),
        `llms.txt links the twin ${page.markdownPath}`,
      );
    }
  });

  it("every site URL in llms.txt resolves in dist/", () => {
    if (!distBuilt) return;
    const text = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
    const urls = urlsInLlmsTxt(text);
    assert.ok(urls.length > 0, "llms.txt carries URLs");
    for (const url of urls) {
      if (/^https?:\/\//.test(url)) {
        if (url.startsWith(SITE_ORIGIN)) {
          assert.ok(resolveDistUrl(url), `site URL ${url} resolves in dist/`);
        } else {
          assert.match(url, /^https:\/\//, `${url}: external URLs are https`);
        }
        continue;
      }
      assert.ok(url.startsWith("/"), `site URL ${url} is root-relative`);
      assert.ok(resolveDistUrl(url), `llms.txt URL ${url} resolves in dist/`);
    }
  });

  it("dist/llms-full.txt contains every twin's content in order, with source URLs", () => {
    if (!distBuilt) return;
    const full = fs.readFileSync(path.join(DIST, "llms-full.txt"), "utf8");
    assert.match(full, /^# Kaleidl/);
    let cursor = -1;
    for (const page of DOC_PAGES) {
      const twin = readTwin(page).trim();
      const source = `Source: ${SITE_ORIGIN}${page.route}`;
      const index = full.indexOf(twin);
      assert.ok(index !== -1, `llms-full.txt contains the ${page.markdownPath} twin`);
      assert.ok(index > cursor, `llms-full.txt keeps the DOC_PAGES order (${page.route})`);
      const sourceIndex = full.indexOf(source);
      assert.ok(sourceIndex !== -1, `llms-full.txt carries the source URL for ${page.route}`);
      assert.ok(sourceIndex < index, `the source URL precedes the ${page.route} twin`);
      cursor = index;
    }
  });
});

describe("Markdown twins", () => {
  it("every mapped route has a twin that begins with a heading and carries no HTML chrome", () => {
    if (!distBuilt) return;
    for (const page of DOC_PAGES) {
      const markdown = readTwin(page);
      assert.match(markdown, /^# \S/, `${page.markdownPath}: begins with a heading`);
      for (const chrome of ["<header", "<nav", "<script", "<style", "<footer", "<body", "<html"]) {
        assert.ok(
          !new RegExp(`${escapeRegExp(chrome)}[\\s>]`, "i").test(markdown),
          `${page.markdownPath}: no ${chrome} chrome`,
        );
      }
    }
  });

  it("each twin's heading matches the built page's h1 and its body has real content", () => {
    if (!distBuilt) return;
    for (const page of DOC_PAGES) {
      const htmlFile = pageHtmlFile(page.route);
      assert.ok(fs.existsSync(htmlFile), `built page for ${page.route}`);
      const html = fs.readFileSync(htmlFile, "utf8");
      const markdown = readTwin(page);
      const firstLine = markdown.split("\n")[0];
      assert.equal(firstLine, `# ${firstHeadingText(html)}`, `${page.markdownPath}: heading`);
      const body = markdown.slice(firstLine.length).trim();
      assert.ok(body.length > 100, `${page.markdownPath}: carries the page's text`);
      assert.ok(/\[[^\]]+\]\([^)]+\)/.test(markdown), `${page.markdownPath}: keeps links`);
    }
  });

  it("each mapped page's HTML links its Markdown twin from the head", () => {
    if (!distBuilt) return;
    for (const page of DOC_PAGES) {
      const html = fs.readFileSync(pageHtmlFile(page.route), "utf8");
      const head = html.slice(0, html.indexOf("</head>"));
      const link = `<link rel="alternate" type="text/markdown" href="${page.markdownPath}"`;
      assert.ok(head.includes(link), `${page.route}: head carries ${link}`);
    }
  });

  it("unmapped pages do not carry a Markdown alternate link", () => {
    if (!distBuilt) return;
    for (const route of ["/blog", "/fr/guide", "/playground"]) {
      const html = fs.readFileSync(pageHtmlFile(route), "utf8");
      assert.ok(
        !/<link rel="alternate" type="text\/markdown"/.test(html),
        `${route}: no Markdown alternate`,
      );
    }
  });
});

describe("openapi.json and the profile catalogues", () => {
  it("dist/openapi.json is the vendored OpenAPI 3.2 document with paths", () => {
    if (!distBuilt) return;
    const file = path.join(DIST, "openapi.json");
    assert.ok(fs.existsSync(file), "dist/openapi.json exists");
    const doc = JSON.parse(fs.readFileSync(file, "utf8"));
    assert.equal(doc.openapi, "3.2.1");
    assert.ok(doc.info && doc.info.title, "info.title");
    assert.ok(doc.paths && typeof doc.paths === "object", "paths");
    assert.ok(doc.paths["/label"], "the /label path");
    assert.ok(doc.paths["/label"].post, "POST /label");
    assert.ok(doc.paths["/mcp"], "the /mcp path (kaleidl-ts worker #154)");
    assert.ok(doc.paths["/mcp/server-card"], "the /mcp/server-card path (kaleidl-ts 0.1.35, unchanged in 0.1.36 and 0.1.37)");
    assert.ok(doc.paths["/mcp/server-card"].get, "GET /mcp/server-card");
    assert.ok(doc.paths["/openapi.json"], "the /openapi.json path");
    assert.equal(
      fs.readFileSync(file, "utf8"),
      fs.readFileSync(path.join(ROOT, "src", "lib", "openapi.json"), "utf8"),
      "served byte-identical to the vendored copy",
    );
  });

  it("the vendored openapi.json is the kaleidl-ts 0.1.35 worker description (unchanged in 0.1.36 and 0.1.37) — dual-era MCP 2026-07-28, the SEP-2127 Server Card, structured output, resources and prompts", () => {
    const bytes = fs.readFileSync(path.join(ROOT, "src", "lib", "openapi.json"));
    assert.equal(bytes.length, 56396, "56,396 bytes");
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      "fedde3fc7060a89c47afb6a8c6bb1f6df401bcba7559d3042c32d9b39c5dda6b",
      "the vendored bytes match the sha256 named in src/pages/openapi.json.ts and docs/agent-surfaces.md",
    );
    const doc = JSON.parse(bytes.toString("utf8"));
    assert.equal(doc.openapi, "3.2.1");
    assert.equal(Object.keys(doc.paths).length, 15, "15 paths");
    const mcp = doc.paths["/mcp"].post;
    const description = `${doc.info.description}\n${mcp.description}`;
    for (const revision of ["2026-07-28", "2025-11-25", "2025-06-18", "2025-03-26"]) {
      assert.ok(description.includes(revision), `documents the ${revision} revision`);
    }
    for (const token of ["server/discover", "resultType", "ttlMs", "cacheScope"]) {
      assert.ok(description.includes(token), `names ${token}`);
    }
    for (const code of ["HeaderMismatch", "-32020", "UnsupportedProtocolVersion", "-32022"]) {
      assert.ok(description.includes(code), `names ${code}`);
    }
    const parameters = mcp.parameters.map((parameter) => parameter.name);
    for (const header of ["MCP-Protocol-Version", "Mcp-Method", "Mcp-Name"]) {
      assert.ok(parameters.includes(header), `declares the ${header} header`);
    }
    for (const token of ["structuredContent", "outputSchema"]) {
      assert.ok(description.includes(token), `documents structured tool output (${token})`);
    }
    for (const resource of ["kaleidl://sequences", "kaleidl://conventions", "kaleidl://flavors"]) {
      assert.ok(description.includes(resource), `documents the ${resource} resource`);
    }
    for (const prompt of ["label-document", "validate-profile", "choose-profile"]) {
      assert.ok(description.includes(prompt), `documents the ${prompt} prompt`);
    }
    /* The MCP Apps extension capability (kaleidl-ts 0.1.34, #177). */
    assert.ok(
      description.includes("capabilities.extensions") &&
        description.includes("io.modelcontextprotocol/ui"),
      "documents the io.modelcontextprotocol/ui extension capability",
    );
    /* The SEP-2127 Server Card route and schema (kaleidl-ts 0.1.34, #177). */
    const card = doc.paths["/mcp/server-card"].get;
    assert.ok(card, "GET /mcp/server-card");
    assert.equal(card.operationId, "mcpServerCard");
    const content = card.responses["200"].content;
    assert.ok(content["application/mcp-server-card+json"], "the Server Card media type");
    assert.equal(
      content["application/mcp-server-card+json"].schema.$ref,
      "#/components/schemas/ServerCard",
    );
    assert.equal(doc.components.schemas.ServerCard.properties.$schema.const,
      "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json");
    assert.equal(doc.components.schemas.ServerCard.properties.name.pattern, "^[a-zA-Z0-9.-]+/[a-zA-Z0-9._-]+$");
    /* The Server Card `icons` property (kaleidl-ts 0.1.35, unchanged in 0.1.36 and 0.1.37). */
    const icons = doc.components.schemas.ServerCard.properties.icons;
    assert.ok(icons, "the ServerCard schema declares icons");
    assert.equal(icons.type, "array");
    assert.equal(icons.items.type, "object");
    assert.deepEqual(icons.items.required, ["src"]);
    for (const property of ["src", "sizes", "mimeType", "theme"]) {
      assert.ok(icons.items.properties[property], `icons items declare ${property}`);
    }
    assert.ok(card.responses["304"], "304 Not Modified");
    assert.ok(card.responses["405"], "405 Method Not Allowed");
  });

  it("dist/catalog/conventions.json carries the kaleidl-conventions/1 catalogue (7 entries)", () => {
    if (!distBuilt) return;
    const file = path.join(DIST, "catalog", "conventions.json");
    assert.ok(fs.existsSync(file), "dist/catalog/conventions.json exists");
    const doc = JSON.parse(fs.readFileSync(file, "utf8"));
    assert.equal(doc.schema, "kaleidl-conventions/1");
    assert.ok(Array.isArray(doc.conventions), "conventions array");
    assert.equal(doc.conventions.length, 7);
    for (const entry of doc.conventions) {
      assert.ok(entry.id && entry.title && entry.description && entry.lml && entry.yaml, `${entry.id}: fields`);
    }
    assert.equal(
      fs.readFileSync(file, "utf8"),
      fs.readFileSync(path.join(ROOT, "src", "lib", "conventions.json"), "utf8"),
      "served byte-identical to the vendored catalogue",
    );
  });

  it("dist/catalog/flavors.json carries the kaleidl-flavors/1 catalogue (36 entries)", () => {
    if (!distBuilt) return;
    const file = path.join(DIST, "catalog", "flavors.json");
    assert.ok(fs.existsSync(file), "dist/catalog/flavors.json exists");
    const doc = JSON.parse(fs.readFileSync(file, "utf8"));
    assert.equal(doc.schema, "kaleidl-flavors/1");
    assert.ok(Array.isArray(doc.flavors), "flavors array");
    assert.equal(doc.flavors.length, 36);
    for (const entry of doc.flavors) {
      assert.ok(entry.id && entry.title && entry.description && entry.lml && entry.yaml, `${entry.id}: fields`);
    }
    assert.equal(
      fs.readFileSync(file, "utf8"),
      fs.readFileSync(path.join(ROOT, "src", "lib", "flavors.json"), "utf8"),
      "served byte-identical to the vendored catalogue",
    );
  });
});

describe("robots.txt and the discovery links", () => {
  it("robots.txt allows the AI crawler groups, keeps User-agent: * and names the sitemap", () => {
    const robots = fs.readFileSync(path.join(ROOT, "public", "robots.txt"), "utf8");
    assert.match(robots, /User-agent: \*\nAllow: \//);
    for (const bot of AI_CRAWLERS) {
      assert.match(
        robots,
        new RegExp(`User-agent: ${escapeRegExp(bot)}\\nAllow: /`),
        `robots.txt allows ${bot}`,
      );
    }
    assert.match(robots, /Sitemap: https:\/\/www\.kaleidl\.org\/sitemap-index\.xml/);
    assert.match(robots, /llms\.txt/, "robots.txt points at llms.txt");
    assert.match(
      robots,
      /^Agentmap: https:\/\/www\.kaleidl\.org\/\.well-known\/ard\.json$/m,
      "robots.txt declares the ARD entry source (Agentmap)",
    );
    if (distBuilt) {
      assert.equal(
        fs.readFileSync(path.join(DIST, "robots.txt"), "utf8"),
        robots,
        "the built robots.txt matches the source",
      );
    }
  });

  it("every page head links rel=\"ai-catalog\" and rel=\"ard\"", () => {
    const layout = fs.readFileSync(path.join(ROOT, "src", "layouts", "Layout.astro"), "utf8");
    assert.ok(
      layout.includes('<link rel="ai-catalog" href="/.well-known/ai-catalog.json" />'),
      "Layout.astro carries the ai-catalog link",
    );
    assert.ok(
      layout.includes('<link rel="ard" href="/.well-known/ard.json" />'),
      "Layout.astro carries the ard link",
    );
    if (!distBuilt) return;
    for (const route of ["/", "/agents", "/playground", "/why"]) {
      const head = fs
        .readFileSync(pageHtmlFile(route), "utf8")
        .split("</head>")[0];
      assert.ok(
        head.includes('<link rel="ai-catalog" href="/.well-known/ai-catalog.json"'),
        `${route}: head carries rel="ai-catalog"`,
      );
      assert.ok(
        head.includes('<link rel="ard" href="/.well-known/ard.json"'),
        `${route}: head carries rel="ard"`,
      );
    }
  });

  it("the Agent Skills index digest is the sha256 of the served SKILL.md", () => {
    const skillFile = path.join(
      ROOT,
      "public",
      ".well-known",
      "agent-skills",
      "kaleidl-labeling",
      "SKILL.md",
    );
    const indexFile = path.join(ROOT, "public", ".well-known", "agent-skills", "index.json");
    const index = JSON.parse(fs.readFileSync(indexFile, "utf8"));
    const entry = index.skills.find((skill) => skill.name === "kaleidl-labeling");
    assert.ok(entry, "the index lists kaleidl-labeling");
    const expected = `sha256:${createHash("sha256").update(fs.readFileSync(skillFile)).digest("hex")}`;
    assert.equal(entry.digest, expected, "the index digest equals sha256(public SKILL.md)");
    if (!distBuilt) return;
    const servedSkill = path.join(
      DIST,
      ".well-known",
      "agent-skills",
      "kaleidl-labeling",
      "SKILL.md",
    );
    const servedIndex = path.join(DIST, ".well-known", "agent-skills", "index.json");
    assert.ok(fs.existsSync(servedSkill), "dist serves SKILL.md");
    assert.ok(fs.existsSync(servedIndex), "dist serves index.json");
    const servedEntry = JSON.parse(fs.readFileSync(servedIndex, "utf8")).skills.find(
      (skill) => skill.name === "kaleidl-labeling",
    );
    const servedDigest = `sha256:${createHash("sha256").update(fs.readFileSync(servedSkill)).digest("hex")}`;
    assert.equal(servedEntry.digest, servedDigest, "the served digest equals sha256(served SKILL.md)");
    assert.ok(
      fs.readFileSync(servedSkill).equals(fs.readFileSync(skillFile)),
      "served SKILL.md is byte-identical to the source copy",
    );
  });

  it("/agents and /docs link the machine-readable surfaces", () => {
    if (!distBuilt) return;
    const agents = fs.readFileSync(pageHtmlFile("/agents"), "utf8");
    for (const surface of MACHINE_SURFACES) {
      assert.ok(agents.includes(`href="${surface.href}"`), `/agents links ${surface.href}`);
    }
    assert.ok(agents.includes("Machine-readable surfaces"), "/agents names the section");
    assert.ok(agents.includes("/agents.md"), "/agents explains the Markdown twins");

    const docs = fs.readFileSync(pageHtmlFile("/docs"), "utf8");
    assert.ok(docs.includes('href="/llms.txt"'), "/docs links /llms.txt");
    assert.ok(docs.includes('href="/llms-full.txt"'), "/docs links /llms-full.txt");
    assert.ok(docs.includes('href="/start.md"'), "/docs shows a Markdown twin example");
  });

  it("the footer links llms.txt and the current page's Markdown twin", () => {
    if (!distBuilt) return;
    const why = fs.readFileSync(pageHtmlFile("/why"), "utf8");
    assert.ok(why.includes('href="/llms.txt"'), "footer links /llms.txt");
    assert.ok(why.includes('href="/why.md"'), "footer links /why.md");
  });

  it("the sitemap keeps the HTML routes", () => {
    if (!distBuilt) return;
    const sitemap = fs
      .readdirSync(DIST)
      .filter((name) => /^sitemap.*\.xml$/.test(name))
      .map((name) => fs.readFileSync(path.join(DIST, name), "utf8"))
      .join("\n");
    assert.match(sitemap, /<urlset|<sitemapindex/, "a sitemap is built");
  });
});

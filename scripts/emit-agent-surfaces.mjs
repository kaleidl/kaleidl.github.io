#!/usr/bin/env node
// emit-agent-surfaces.mjs — writes the agent-readable site surfaces
// (kaleidl/kaleidl.github.io#173) from the built HTML:
//
//   dist/<route>.md     one Markdown twin per mapped documentation route
//                       (scripts/emit-agent-surfaces.mjs reads DOC_PAGES
//                       from src/lib/agent-surfaces.ts and extracts the
//                       built <main> of dist/<route>/index.html)
//   dist/llms.txt       the llmstxt.org index, rendered from DOC_PAGES and
//                       SITE_FACTS (single source of truth)
//   dist/llms-full.txt  every Markdown twin, in llms.txt order, each
//                       preceded by its canonical source URL
//
// Runs after `astro build` (chained into `npm run build`, like
// scripts/emit-newsml.mjs). The OpenAPI document and the two profile
// catalogues are served by Astro endpoints (src/pages/openapi.json.ts,
// src/pages/catalog/*.json.ts), not written here; the trust surfaces
// (kaleidl/kaleidl.github.io#178) are static or endpoint-served too —
// public/schemas/ (copied by astro build), the /ns context document
// endpoint (src/pages/ns/label-manifest.context.jsonld.ts) and
// public/.well-known/security.txt. The discovery documents
// (kaleidl/kaleidl.github.io#193, #198, #199) are emitted from
// src/lib/agent-surfaces.ts into BOTH public/.well-known/ (the checked-in
// source copy) and dist/.well-known/ (the served copy):
//
//   .well-known/ai-catalog.json        AI Catalog 0.9
//   .well-known/ard.json               ARD 1.0 (same entry set)
//   .well-known/agent-skills/index.json Agent Skills discovery 0.2.0
//                                       (digest = sha256 of SKILL.md bytes)
//
// and the static public/.well-known/api-catalog and security.txt are
// copied by astro build; all are linked from both llms files through
// machineReadableLines().
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const jiti = createJiti(fileURLToPath(import.meta.url));
const surfaces = await jiti.import(path.join(ROOT, "src", "lib", "agent-surfaces.ts"));
/* The vendored schema catalogue (public/schemas/index.json, pinned in
   src/lib/VENDORED.json) — read here so llms.txt carries its count and
   format identifier without a second copy in src/lib. */
const schemaCatalogue = JSON.parse(
  readFileSync(path.join(ROOT, "public", "schemas", "index.json"), "utf8"),
);
const SCHEMA_COUNT = schemaCatalogue.schemas.length;
const SCHEMAS_SCHEMA = schemaCatalogue.schema;
const {
  AGENT_SECTIONS,
  AGENT_SKILL_NAME,
  AI_CATALOG_DOCUMENT,
  ARD_DOCUMENT,
  BUILTIN_SEQUENCE_COUNT,
  CONVENTIONS_SCHEMA,
  CONVENTION_COUNT,
  DOC_PAGES,
  FLAVORS_SCHEMA,
  FLAVOR_COUNT,
  SITE_FACTS,
  SITE_ORIGIN,
  agentSkillsIndex,
  markdownTwinFile,
} = surfaces;

/* ------------------------------------------------------------------ */
/* HTML fragment -> Markdown                                          */
/* ------------------------------------------------------------------ */

const VOID_ELEMENTS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link",
  "meta", "param", "source", "track", "wbr",
]);
const RAW_TEXT_ELEMENTS = new Set(["script", "style", "textarea", "title"]);
const SKIP_ELEMENTS = new Set([
  "script", "style", "noscript", "template", "svg", "iframe", "form",
  "button", "select", "textarea", "canvas", "video", "audio", "object", "embed",
]);
const BLOCK_TAGS = new Set([
  "address", "article", "aside", "blockquote", "details", "dialog", "dd",
  "div", "dl", "dt", "fieldset", "figcaption", "figure", "footer", "form",
  "h1", "h2", "h3", "h4", "h5", "h6", "header", "hgroup", "hr", "li", "main",
  "nav", "ol", "p", "pre", "section", "summary", "table", "tbody", "td",
  "tfoot", "th", "thead", "tr", "ul",
]);

function decodeEntities(text) {
  return text.replace(/&(#[xX][0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]+);/g, (match, entity) => {
    if (entity[0] === "#") {
      const code =
        entity[1] === "x" || entity[1] === "X"
          ? parseInt(entity.slice(2), 16)
          : parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    switch (entity) {
      case "nbsp": return " ";
      case "amp": return "&";
      case "lt": return "<";
      case "gt": return ">";
      case "quot": return '"';
      case "apos": return "'";
      case "middot": return "·";
      case "mdash": return "—";
      case "ndash": return "–";
      case "hellip": return "…";
      case "lsquo": return "‘";
      case "rsquo": return "’";
      case "ldquo": return "“";
      case "rdquo": return "”";
      case "copy": return "©";
      case "rarr": return "→";
      case "larr": return "←";
      case "times": return "×";
      default: return match;
    }
  });
}

function findTagEnd(html, start) {
  let quote = null;
  for (let i = start + 1; i < html.length; i += 1) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ">") {
      return i;
    }
  }
  return -1;
}

function parseAttrs(source) {
  const attrs = {};
  const pattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = pattern.exec(source))) {
    const name = match[1].toLowerCase();
    if (name === "/") continue;
    attrs[name] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attrs;
}

function pushText(parent, raw) {
  if (!raw) return;
  parent.children.push({ text: decodeEntities(raw) });
}

function parseFragment(html) {
  const root = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) {
      pushText(stack[stack.length - 1], html.slice(i));
      break;
    }
    if (lt > i) pushText(stack[stack.length - 1], html.slice(i, lt));
    if (html.startsWith("<!--", lt)) {
      const end = html.indexOf("-->", lt + 4);
      i = end === -1 ? html.length : end + 3;
      continue;
    }
    if (html.startsWith("<!", lt) || html.startsWith("<?", lt)) {
      const end = html.indexOf(">", lt);
      i = end === -1 ? html.length : end + 1;
      continue;
    }
    const end = findTagEnd(html, lt);
    if (end === -1) {
      pushText(stack[stack.length - 1], html.slice(lt));
      break;
    }
    const raw = html.slice(lt + 1, end);
    if (raw.startsWith("/")) {
      const name = raw.slice(1).trim().toLowerCase();
      for (let k = stack.length - 1; k > 0; k -= 1) {
        if (stack[k].tag === name) {
          stack.length = k;
          break;
        }
      }
      i = end + 1;
      continue;
    }
    const match = raw.match(/^([A-Za-z][A-Za-z0-9:-]*)/);
    if (!match) {
      pushText(stack[stack.length - 1], html.slice(lt, end + 1));
      i = end + 1;
      continue;
    }
    const tag = match[1].toLowerCase();
    const selfClosing = /\/\s*$/.test(raw);
    const attrs = parseAttrs(raw.slice(match[0].length));
    const node = { tag, attrs, children: [] };
    stack[stack.length - 1].children.push(node);
    if (RAW_TEXT_ELEMENTS.has(tag) && !selfClosing) {
      const rest = html.slice(end + 1);
      const close = new RegExp(`</${tag}\\s*>`, "i").exec(rest);
      if (close) {
        const text = rest.slice(0, close.index);
        if (text) node.children.push({ text: decodeEntities(text) });
        i = end + 1 + close.index + close[0].length;
      } else {
        node.children.push({ text: decodeEntities(rest) });
        i = html.length;
      }
      continue;
    }
    if (!selfClosing && !VOID_ELEMENTS.has(tag)) stack.push(node);
    i = end + 1;
  }
  return root;
}

function isText(node) {
  return typeof node.text === "string";
}

function textOf(node) {
  if (isText(node)) return node.text;
  if (SKIP_ELEMENTS.has(node.tag)) return "";
  return (node.children ?? []).map(textOf).join("");
}

function hasBlockDescendant(node) {
  for (const child of node.children ?? []) {
    if (isText(child)) continue;
    if (BLOCK_TAGS.has(child.tag) && child.tag !== "span") return true;
    if (hasBlockDescendant(child)) return true;
  }
  return false;
}

function isBlockElement(node) {
  if (isText(node)) return false;
  if (BLOCK_TAGS.has(node.tag)) return true;
  if (node.tag === "a" && hasBlockDescendant(node)) return true;
  return false;
}

function codeSpan(text) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const runs = clean.match(/`+/g) ?? [];
  const longest = runs.reduce((max, run) => Math.max(max, run.length), 0);
  const fence = "`".repeat(longest + 1);
  const pad = clean.startsWith("`") || clean.endsWith("`") ? " " : "";
  return `${fence}${pad}${clean}${pad}${fence}`;
}

function joinInline(items) {
  let out = "";
  let prev = null;
  for (const item of items) {
    if (!item || !item.text) continue;
    const text = item.text;
    if (prev) {
      const aEndsSpace = /\s$/.test(out);
      const bStartsSpace = /^\s/.test(text);
      const bStartsPunct = /^[.,;:!?)\]}>…%]/.test(text);
      const aEndsOpen = /[(\[{/]\s*$/.test(out);
      const boundaryOk = !aEndsSpace && !bStartsSpace && !bStartsPunct && !aEndsOpen;
      if (boundaryOk && ((item.separate && prev.separate) || item.block || prev.block)) {
        out += " ";
      }
    }
    out += text;
    prev = item;
  }
  return out;
}

function renderInlineChildren(node) {
  const items = [];
  for (const child of node.children ?? []) {
    const rendered = renderInline(child);
    if (rendered && rendered.text) items.push(rendered);
  }
  return joinInline(items);
}

function renderInline(node) {
  if (isText(node)) {
    const text = node.text.replace(/\s+/g, " ");
    return text ? { text, separate: false } : null;
  }
  if (SKIP_ELEMENTS.has(node.tag)) return null;
  const tag = node.tag;
  const classList = node.attrs.class ?? "";
  // Screen-reader-only text is an accessibility aid, not visible content.
  if (/(^|\s)sr-only(\s|$)/.test(classList)) return null;
  const blockClass = /(^|\s)(block|flex|grid)(\s|$)/.test(classList);
  switch (tag) {
    case "br":
      return { text: " ", separate: false };
    case "img": {
      const alt = node.attrs.alt ?? "";
      const src = node.attrs.src ?? "";
      if (!src) return null;
      return { text: `![${alt}](${src})`, separate: true };
    }
    case "code":
    case "kbd":
    case "samp":
    case "var": {
      const span = codeSpan(textOf(node));
      return span ? { text: span, separate: false } : null;
    }
    case "strong":
    case "b": {
      const inner = renderInlineChildren(node).trim();
      return inner ? { text: `**${inner}**`, separate: false } : null;
    }
    case "em":
    case "i": {
      const inner = renderInlineChildren(node).trim();
      return inner ? { text: `*${inner}*`, separate: false } : null;
    }
    case "del":
    case "s": {
      const inner = renderInlineChildren(node).trim();
      return inner ? { text: `~~${inner}~~`, separate: false } : null;
    }
    case "a":
    case "area": {
      const inner = renderInlineChildren(node).trim();
      const href = node.attrs.href;
      if (!inner) return null;
      if (!href) return { text: inner, separate: true };
      return { text: `[${inner}](${href})`, separate: true };
    }
    case "sup":
    case "sub": {
      const inner = renderInlineChildren(node).trim();
      return inner ? { text: inner, separate: false } : null;
    }
    default: {
      const inner = renderInlineChildren(node);
      if (!inner) return null;
      // Any other element (span, time, div, ...) is a separate text run:
      // adjacent elements with no whitespace between them get a space; a
      // CSS block-level span breaks the run.
      return { text: inner, separate: true, block: blockClass };
    }
  }
}

function codeFence(text, lang = "") {
  const runs = text.match(/`{3,}/g) ?? [];
  const longest = runs.reduce((max, run) => Math.max(max, run.length), 2);
  const fence = "`".repeat(longest + 1);
  return `${fence}${lang}\n${text}\n${fence}`;
}

function renderPre(node) {
  let lang = "";
  const classMatch = (node.attrs.class ?? "").match(/language-([\w+-]+)/);
  if (classMatch) lang = classMatch[1];
  if (!lang) {
    for (const child of node.children ?? []) {
      if (!isText(child) && child.tag === "code") {
        const inner = (child.attrs.class ?? "").match(/language-([\w+-]+)/);
        if (inner) lang = inner[1];
      }
    }
  }
  const text = textOf(node).replace(/\r\n/g, "\n").replace(/^\n+/, "").replace(/\n+$/, "");
  return codeFence(text, lang);
}

function renderList(node, indent = "") {
  const ordered = node.tag === "ol";
  const lines = [];
  let index = 0;
  for (const item of node.children ?? []) {
    if (isText(item)) continue;
    if (item.tag !== "li") continue;
    index += 1;
    const marker = ordered ? `${index}. ` : "- ";
    const pad = " ".repeat(indent.length + marker.length);
    const segments = [];
    let inlineParts = [];
    const flushInline = () => {
      const text = joinInline(inlineParts).replace(/\s+/g, " ").trim();
      inlineParts = [];
      if (text) segments.push({ kind: "text", text });
    };
    for (const child of item.children ?? []) {
      if (isText(child)) {
        inlineParts.push(renderInline(child));
        continue;
      }
      if (SKIP_ELEMENTS.has(child.tag)) continue;
      if (child.tag === "ul" || child.tag === "ol") {
        flushInline();
        segments.push({ kind: "list", node: child });
      } else if (isBlockElement(child)) {
        flushInline();
        const inner = renderBlockElement(child);
        for (const block of inner) if (block && block.trim()) segments.push({ kind: "block", text: block.trim() });
      } else {
        inlineParts.push(renderInline(child));
      }
    }
    flushInline();
    if (!segments.length) {
      lines.push(`${indent}${marker}`.trimEnd());
      continue;
    }
    let started = false;
    for (const segment of segments) {
      if (segment.kind === "text") {
        if (!started) {
          lines.push(`${indent}${marker}${segment.text}`);
          started = true;
        } else {
          lines.push("", ...segment.text.split("\n").map((l) => pad + l));
        }
      } else if (segment.kind === "block") {
        const segLines = segment.text.split("\n");
        if (!started) {
          lines.push(`${indent}${marker}${segLines[0]}`);
          for (const l of segLines.slice(1)) lines.push(pad + l);
          started = true;
        } else {
          lines.push("", ...segLines.map((l) => pad + l));
        }
      } else {
        if (!started) {
          lines.push(`${indent}${marker}`.trimEnd());
          started = true;
        }
        lines.push(renderList(segment.node, pad));
      }
    }
  }
  return lines.join("\n");
}

function renderCell(cell) {
  const blocks = renderBlocks(cell);
  // Escape backslashes before the table-cell pipe escape so an existing
  // backslash is never left to combine with the one added for a pipe.
  return blocks
    .join(" ")
    .replace(/\s+/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\|/g, "\\|")
    .trim();
}

function renderTable(node) {
  const blocks = [];
  let caption = null;
  const rows = [];
  const collect = (current) => {
    for (const child of current.children ?? []) {
      if (isText(child)) continue;
      if (child.tag === "caption") {
        caption = renderInlineChildren(child).trim();
      } else if (child.tag === "tr") {
        rows.push(child);
      } else {
        collect(child);
      }
    }
  };
  collect(node);
  if (caption) blocks.push(caption);
  if (!rows.length) return blocks;
  const cellsOf = (row) =>
    (row.children ?? [])
      .filter((child) => !isText(child) && (child.tag === "th" || child.tag === "td"))
      .map(renderCell);
  const header = cellsOf(rows[0]);
  const columnCount = Math.max(header.length, ...rows.map((r) => cellsOf(r).length));
  if (!header.length) return blocks;
  const padRow = (cells) => {
    const row = [...cells];
    while (row.length < columnCount) row.push("");
    return `| ${row.join(" | ")} |`;
  };
  const lines = [padRow(header), `| ${Array.from({ length: columnCount }, () => "---").join(" | ")} |`];
  for (const row of rows.slice(1)) {
    const cells = cellsOf(row);
    if (!cells.length) continue;
    lines.push(padRow(cells));
  }
  blocks.push(lines.join("\n"));
  return blocks;
}

function renderBlockElement(node) {
  const tag = node.tag;
  switch (tag) {
    case "h1":
    case "h2":
    case "h3":
    case "h4":
    case "h5":
    case "h6": {
      const level = Number(tag[1]);
      const text = renderInlineChildren(node).replace(/\s+/g, " ").trim();
      return text ? [`${"#".repeat(level)} ${text}`] : [];
    }
    case "p": {
      const text = renderInlineChildren(node).replace(/\s+/g, " ").trim();
      return text ? [text] : [];
    }
    case "pre":
      return [renderPre(node)];
    case "hr":
      return ["---"];
    case "blockquote": {
      const inner = renderBlocks(node);
      if (!inner.length) return [];
      const quoted = inner
        .join("\n\n")
        .split("\n")
        .map((line) => (line ? `> ${line}` : ">"))
        .join("\n");
      return [quoted];
    }
    case "ul":
    case "ol": {
      const list = renderList(node);
      return list ? [list] : [];
    }
    case "table":
      return renderTable(node);
    case "details": {
      const blocks = [];
      const summary = (node.children ?? []).find((child) => !isText(child) && child.tag === "summary");
      if (summary) {
        const text = renderInlineChildren(summary).replace(/\s+/g, " ").trim();
        if (text) blocks.push(`**${text}**`);
      }
      const rest = { tag: "div", attrs: {}, children: (node.children ?? []).filter((c) => c !== summary) };
      blocks.push(...renderBlocks(rest));
      return blocks;
    }
    case "dl": {
      const blocks = [];
      for (const child of node.children ?? []) {
        if (isText(child)) continue;
        if (child.tag === "dt") {
          const text = renderInlineChildren(child).replace(/\s+/g, " ").trim();
          if (text) blocks.push(`**${text}**`);
        } else if (child.tag === "dd") {
          blocks.push(...renderBlocks(child));
        }
      }
      return blocks;
    }
    case "a": {
      const href = node.attrs.href;
      const inner = renderBlocks(node);
      if (!inner.length) return [];
      if (!href) return inner;
      const first = inner[0].split("\n");
      first[0] = `[${first[0]}](${href})`;
      return [first.join("\n"), ...inner.slice(1)];
    }
    case "li": {
      const inline = renderInlineChildren(node).replace(/\s+/g, " ").trim();
      return inline ? [`- ${inline}`] : [];
    }
    case "dt":
    case "dd":
    case "summary":
    case "figcaption": {
      const text = renderInlineChildren(node).replace(/\s+/g, " ").trim();
      return text ? [text] : [];
    }
    default:
      return renderBlocks(node);
  }
}

function renderBlocks(node) {
  const blocks = [];
  let inlineItems = [];
  const flushInline = () => {
    const text = joinInline(inlineItems).replace(/\s+/g, " ").trim();
    inlineItems = [];
    if (text) blocks.push(text);
  };
  for (const child of node.children ?? []) {
    if (isText(child)) {
      const rendered = renderInline(child);
      if (rendered) inlineItems.push(rendered);
      continue;
    }
    if (SKIP_ELEMENTS.has(child.tag)) continue;
    if (isBlockElement(child)) {
      flushInline();
      for (const block of renderBlockElement(child)) {
        const trimmed = block.replace(/^\n+|\n+$/g, "");
        if (trimmed.trim()) blocks.push(trimmed);
      }
    } else {
      const rendered = renderInline(child);
      if (rendered) inlineItems.push(rendered);
    }
  }
  flushInline();
  return blocks;
}

function htmlToMarkdown(html) {
  const tree = parseFragment(html);
  const blocks = renderBlocks(tree);
  // Every page carries exactly one h1; some place an eyebrow line before
  // it. Lead the twin with the page's own h1 so the Markdown begins with
  // a heading and mirrors the page's title.
  const h1Index = blocks.findIndex((block) => /^#\s+\S/.test(block));
  if (h1Index > 0) blocks.unshift(...blocks.splice(h1Index, 1));
  const markdown = blocks
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return markdown;
}

function extractMain(html, label) {
  const start = html.indexOf("<main");
  if (start === -1) throw new Error(`emit-agent-surfaces: ${label}: no <main> element`);
  const openEnd = html.indexOf(">", start);
  const end = html.indexOf("</main>", openEnd);
  if (end === -1) throw new Error(`emit-agent-surfaces: ${label}: unterminated <main>`);
  return html.slice(openEnd + 1, end);
}

/* ------------------------------------------------------------------ */
/* Build the twins, llms.txt and llms-full.txt                        */
/* ------------------------------------------------------------------ */

if (!existsSync(DIST)) {
  console.error("emit-agent-surfaces: dist/ is missing — run astro build first");
  process.exit(1);
}

const twins = [];
for (const page of DOC_PAGES) {
  const source = path.join(DIST, page.route.replace(/^\//, ""), "index.html");
  if (!existsSync(source)) {
    console.error(`emit-agent-surfaces: missing built page ${path.relative(ROOT, source)} for ${page.route}`);
    process.exit(1);
  }
  const html = readFileSync(source, "utf8");
  const main = extractMain(html, page.route);
  let markdown = htmlToMarkdown(main);
  if (!/^#\s+\S/m.test(markdown.split("\n")[0] ?? "")) {
    markdown = `# ${page.title}\n\n${markdown}`;
  }
  const outPath = path.join(DIST, markdownTwinFile(page));
  mkdirSync(path.dirname(outPath), { recursive: true });
  const body = `${markdown.trim()}\n`;
  writeFileSync(outPath, body);
  twins.push({ page, body });
}

function absolute(route) {
  return `${SITE_ORIGIN}${route}`;
}

/* The machine-readable files both llms.txt and llms-full.txt link: the
   agent surfaces plus the trust surfaces (the schema catalogue, the
   JSON-LD context document and security.txt, kaleidl/kaleidl.github.io#178)
   and the discovery documents (kaleidl/kaleidl.github.io#193). */
function machineReadableLines() {
  return [
    `- [llms-full.txt](/llms-full.txt): every documentation page's Markdown twin in one document, each preceded by its source URL`,
    "- [openapi.json](/openapi.json): the OpenAPI 3.2 description of the Worker API (vendored from kaleidl-ts worker/openapi.json)",
    "- [.well-known/api-catalog](/.well-known/api-catalog): the RFC 9727 API Catalog (Linkset JSON) linking https://api.kaleidl.org to /openapi.json and the integrations documentation",
    "- [.well-known/ai-catalog.json](/.well-known/ai-catalog.json): the AI Catalog 0.9 entry for the MCP server with the SEP-2127 Server Card inlined as data, 2–5 representativeQueries and the 12 MCP tool capabilities",
    "- [.well-known/ard.json](/.well-known/ard.json): the ARD 1.0 (Agentic Resource Discovery) document — the same MCP server entry as ai-catalog.json with 2–5 representativeQueries, the 12 MCP tool capabilities and the ARD JSON-LD context https://agenticresourcediscovery.org/context/v1",
    "- [.well-known/agent-skills/index.json](/.well-known/agent-skills/index.json): the Agent Skills discovery index (Cloudflare agent-skills-discovery-rfc v0.2.0, $schema https://schemas.agentskills.io/discovery/0.2.0/schema.json) listing the kaleidl-labeling SKILL.md skill with its sha256 digest",
    "- [.well-known/agent-skills/kaleidl-labeling/SKILL.md](/.well-known/agent-skills/kaleidl-labeling/SKILL.md): the kaleidl-labeling Agent Skill (SKILL.md), byte-identical to kaleidl-ts skills/kaleidl-labeling/SKILL.md",
    `- [catalog/conventions.json](/catalog/conventions.json): the ${CONVENTION_COUNT} convention profile sources (${CONVENTIONS_SCHEMA}) with their LML and YAML realizations`,
    `- [catalog/flavors.json](/catalog/flavors.json): the ${FLAVOR_COUNT} Metanorma flavor profile sources (${FLAVORS_SCHEMA}) with their LML and YAML realizations`,
    `- [schemas/index.json](/schemas/index.json): the ${SCHEMA_COUNT} versioned JSON Schemas (${SCHEMAS_SCHEMA}) with their canonical $id URLs; each schema is served at its $id under /schemas/ — page: [JSON Schemas](/schemas)`,
    "- [ns/label-manifest.context.jsonld](/ns/label-manifest.context.jsonld): the JSON-LD context document for the kaleidl vocabulary namespace https://www.kaleidl.org/ns# — page: [The Kaleidl vocabulary](/ns)",
    "- [.well-known/security.txt](/.well-known/security.txt): the RFC 9116 security contact — the repositories' GitHub private vulnerability reporting URLs (no email)",
  ];
}

function buildLlmsTxt() {
  const lines = [];
  lines.push("# Kaleidl", "");
  lines.push(`> ${SITE_FACTS.summary}`, "");
  lines.push("Key facts:", "");
  lines.push(
    "- What it is: the LADL (MN 112) labeling engine — a labeling profile (the Label Auto-assignment Definition Language, MN 112) is authored once in LML (LutaML instance syntax) or YAML, and every runtime computes the same labels, references, anchors and manifests from it.",
  );
  lines.push(
    "- Specification: [MN 112 (LADL)](https://metanorma.github.io/docs/documents/112/document.html), the published specification. MN 112 is not an ISO or IEC standard.",
  );
  lines.push(
    `- Runtimes: ${SITE_FACTS.versions
      .map((entry) => `${entry.runtime} ${entry.package} ${entry.version}`)
      .join(" · ")}`,
  );
  lines.push(
    `- Catalogues: ${CONVENTION_COUNT} convention profiles (${CONVENTIONS_SCHEMA}), ${FLAVOR_COUNT} Metanorma flavor profiles (${FLAVORS_SCHEMA}), ${BUILTIN_SEQUENCE_COUNT} built-in sequences`,
  );
  lines.push(
    `- Conformance: ${SITE_FACTS.testsuite.vectorTreeSets} vector tree sets and ${SITE_FACTS.testsuite.expectedArtifacts} expected artifacts at kaleidl-testsuite ${SITE_FACTS.testsuite.tag}, checked across six built-in runtimes with no skips`,
  );
  lines.push(`- Licence: ${SITE_FACTS.license}`);
  lines.push(`- Release verification: ${SITE_FACTS.releaseVerification}`);
  lines.push(
    `- Packages: ${SITE_FACTS.packages.map((entry) => `${entry.registry} (${entry.url})`).join(" · ")}`,
  );
  lines.push("");
  lines.push(
    "Every page listed below is also served as Markdown at the same path with a `.md` suffix (for example /why.md); each page's HTML head carries a `<link rel=\"alternate\" type=\"text/markdown\">`.",
  );
  lines.push("");

  lines.push("## Machine-readable", "");
  lines.push(...machineReadableLines());
  lines.push("");

  for (const section of AGENT_SECTIONS) {
    lines.push(`## ${section.title}`, "");
    for (const page of DOC_PAGES.filter((candidate) => candidate.section === section.id)) {
      lines.push(`- [${page.title}](${page.route}): ${page.description} Markdown: [${page.markdownPath}](${page.markdownPath})`);
    }
    if (section.id === "agents") {
      lines.push(
        "- [Browser agents (WebMCP)](/agents#webmcp): /playground registers five read-only WebMCP tools through feature-detected surfaces (navigator.modelContext / document.modelContext, window.toolManager, provideContext) — label_document, lint_document, validate_profile, explain_label, format_lml — backed by the lazily loaded wasm core with the TypeScript port as fallback; a browser without WebMCP is unaffected",
      );
      for (const repo of SITE_FACTS.repositories) {
        lines.push(`- [${repo.name}](${repo.url}): source repository on GitHub`);
      }
    }
    lines.push("");
  }

  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}

function buildLlmsFullTxt() {
  const lines = [];
  lines.push("# Kaleidl — full documentation corpus", "");
  lines.push(`> ${SITE_FACTS.summary}`, "");
  lines.push(
    `This file concatenates the Markdown twin of every page listed in [llms.txt](${absolute("/llms.txt")}), in the same order, each preceded by its canonical source URL.`,
  );
  lines.push("");
  for (const { page, body } of twins) {
    lines.push("---", "");
    lines.push(`Source: ${absolute(page.route)}`, "");
    lines.push(body.trim(), "");
  }
  lines.push("---", "");
  lines.push("## Machine-readable surfaces", "");
  lines.push(...machineReadableLines());
  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}

/* ------------------------------------------------------------------ */
/* Discovery well-known documents (#198 ARD 1.0, #199 Agent Skills)   */
/* ------------------------------------------------------------------ */

const WELL_KNOWN_DIR = path.join(ROOT, "public", ".well-known");
const DIST_WELL_KNOWN_DIR = path.join(DIST, ".well-known");

/* Write a discovery document to both the checked-in source copy under
   public/.well-known/ and the served copy under dist/.well-known/ (astro
   build copies public/ before this script runs, so the emitted document
   must land in dist/ itself). */
function writeWellKnown(relative, contents) {
  for (const base of [WELL_KNOWN_DIR, DIST_WELL_KNOWN_DIR]) {
    const target = path.join(base, relative);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, contents);
  }
}

function wellKnownJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

const skillRelative = path.join("agent-skills", AGENT_SKILL_NAME, "SKILL.md");
const skillBytes = readFileSync(path.join(WELL_KNOWN_DIR, skillRelative));
const skillDigest = `sha256:${createHash("sha256").update(skillBytes).digest("hex")}`;

writeWellKnown("ai-catalog.json", wellKnownJson(AI_CATALOG_DOCUMENT));
writeWellKnown("ard.json", wellKnownJson(ARD_DOCUMENT));
writeWellKnown("agent-skills/index.json", wellKnownJson(agentSkillsIndex(skillDigest)));
/* The skill itself is the static vendored artifact under public/; copy
   its bytes to dist so the served file equals the digest in the index. */
writeWellKnown(skillRelative, skillBytes);

writeFileSync(path.join(DIST, "llms.txt"), buildLlmsTxt());
writeFileSync(path.join(DIST, "llms-full.txt"), buildLlmsFullTxt());
console.log(
  `agent surfaces: ${twins.length} Markdown twin(s), llms.txt, llms-full.txt, ` +
    "well-known discovery documents (ai-catalog.json, ard.json, agent-skills/index.json) -> dist/",
);

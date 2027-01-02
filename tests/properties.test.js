import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import * as fc from 'fast-check';

/* Property-based tests for the site's TypeScript/JavaScript helpers
   (kaleidl/kaleidl.github.io#207, OpenSSF Scorecard Fuzzing): fast-check
   drives the real modules through bounded, seeded property runs over the
   WebMCP tool handlers (src/lib/webmcp.ts), the agent-surface emitters
   and route helpers (src/lib/agent-surfaces.ts), the playground share
   codec (src/lib/playground-share.ts), the "Use this profile" recipe
   emitter (src/lib/profile-recipes.ts), the conformance-status parsers
   (src/lib/conformance-status.ts), the flavor description splitter
   (src/lib/flavors.ts), the syntax highlighters (src/lib/highlight.ts)
   and the RSS escaping helper (src/lib/rss.ts). Every run is seeded so
   a failure replays deterministically; run counts are small to keep the
   suite fast. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const jiti = createJiti(fileURLToPath(import.meta.url));

async function importLib(name) {
  return jiti.import(path.join(ROOT, "src", "lib", name));
}

const webmcp = await importLib("webmcp.ts");
const { DEMO_PROFILE, DEMO_TREE } = await importLib("demo.ts");
const surfaces = await importLib("agent-surfaces.ts");
const share = await importLib("playground-share.ts");
const recipes = await importLib("profile-recipes.ts");
const flavors = await importLib("flavors.ts");
const { FLAVOR_PRESET_PREFIX } = await importLib("presets.ts");
const status = await importLib("conformance-status.ts");
const highlight = await importLib("highlight.ts");
const rss = await importLib("rss.ts");

const SEED = 20270102;

/** Runs one property with the fixed seed and a bounded run count. */
function check(property, numRuns) {
  return fc.assert(property, { numRuns, seed: SEED });
}

/* Strings that exercise the codecs' edge shapes: ASCII, multi-code-point
   graphemes, control/binary code points and literal escape triggers. The
   binary unit excludes lone surrogates, so every value is well-formed
   Unicode and survives TextEncoder / JSON / encodeURIComponent. */
const safeText = fc.oneof(
  fc.string({ maxLength: 80 }),
  fc.string({ unit: "grapheme", maxLength: 30 }),
  fc.string({ unit: "binary", maxLength: 20 }),
  fc.constantFrom(
    "",
    "日本語 — 附录 — Ա — ①",
    "`${x}`",
    "a\nb\tc",
    'quote " and \'apos\' and \\',
    "KALEIDL_PROFILE\ninstance A < LabelStyle {\n}\n",
  ),
);

/* ------------------------------------------------------------------ */
/* WebMCP tool handlers                                                */
/* ------------------------------------------------------------------ */

const MANIFEST_KEYS = [
  "assignment",
  "reference",
  "hierarchical",
  "sequence_value",
  "position",
  "labeller_id",
  "anchor",
];

function assertManifestEntry(entry, where) {
  assert.ok(
    entry !== null && typeof entry === "object" && !Array.isArray(entry),
    `${where}: manifest entry is an object`,
  );
  assert.deepEqual(
    Object.keys(entry).sort(),
    [...MANIFEST_KEYS].sort(),
    `${where}: manifest entry keys`,
  );
  assert.equal(typeof entry.assignment, "string", `${where}: assignment`);
  assert.equal(typeof entry.reference, "string", `${where}: reference`);
  for (const key of ["hierarchical", "sequence_value", "labeller_id", "anchor"]) {
    assert.ok(
      entry[key] === null || typeof entry[key] === "string",
      `${where}: ${key} is a string or null`,
    );
  }
  assert.ok(
    entry.position === null || Number.isInteger(entry.position),
    `${where}: position is an integer or null`,
  );
}

function assertToolResult(name, value) {
  assert.ok(
    value !== null && typeof value === "object" && !Array.isArray(value),
    `${name}: structured object result`,
  );
  if (name === "label_document") {
    assert.deepEqual(Object.keys(value).sort(), ["labels", "manifest"], `${name}: keys`);
    const { labels, manifest } = value;
    assert.ok(manifest !== null && typeof manifest === "object" && !Array.isArray(manifest));
    assert.ok(labels !== null && typeof labels === "object" && !Array.isArray(labels));
    assert.deepEqual(
      Object.keys(labels),
      Object.keys(manifest),
      `${name}: the labels mirror the manifest ids in order`,
    );
    for (const [id, entry] of Object.entries(manifest)) {
      assertManifestEntry(entry, `${name}:${id}`);
      const label = labels[id];
      assert.deepEqual(
        Object.keys(label).sort(),
        ["assignment", "reference"],
        `${name}:${id}: label keys`,
      );
      assert.equal(label.assignment, entry.assignment, `${name}:${id}: assignment`);
      assert.equal(label.reference, entry.reference, `${name}:${id}: reference`);
    }
  } else if (name === "lint_document") {
    assert.deepEqual(Object.keys(value), ["findings"], `${name}: keys`);
    assert.ok(Array.isArray(value.findings), `${name}: findings array`);
    for (const finding of value.findings) {
      assert.deepEqual(
        Object.keys(finding).sort(),
        ["code", "element", "message", "severity"],
        `${name}: finding keys`,
      );
      assert.equal(typeof finding.code, "string");
      assert.ok(
        finding.severity === "error" || finding.severity === "warning",
        `${name}: severity`,
      );
      assert.ok(
        finding.element === null || typeof finding.element === "string",
        `${name}: element is a string or null`,
      );
      assert.equal(typeof finding.message, "string");
    }
  } else if (name === "validate_profile") {
    assert.equal(typeof value.valid, "boolean", `${name}: valid boolean`);
    assert.ok(Array.isArray(value.errors), `${name}: errors array`);
    if (value.valid) {
      assert.deepEqual(Object.keys(value).sort(), ["errors", "instances", "valid"]);
      assert.equal(value.errors.length, 0, `${name}: a valid profile has no errors`);
      assert.ok(
        Number.isInteger(value.instances) && value.instances >= 0,
        `${name}: instances is a non-negative integer`,
      );
    } else {
      assert.deepEqual(Object.keys(value).sort(), ["errors", "valid"]);
      assert.ok(value.errors.length >= 1, `${name}: an invalid profile reports an error`);
      for (const error of value.errors) {
        assert.deepEqual(Object.keys(error).sort(), ["code", "message"]);
        assert.match(error.code, /^KALEIDL_/, `${name}: stable KALEIDL_* code`);
        assert.equal(typeof error.message, "string", `${name}: error message`);
      }
    }
  } else if (name === "explain_label") {
    assertManifestEntry(value, name);
  } else if (name === "format_lml") {
    assert.deepEqual(Object.keys(value), ["lml"], `${name}: keys`);
    assert.equal(typeof value.lml, "string");
    assert.ok(value.lml.length > 0, `${name}: canonical LML text`);
  } else {
    assert.fail(`unknown tool ${name}`);
  }
}

/** Settles a tool call into { ok, value } or { ok: false, reason } without
 * letting a synchronous throw escape. */
async function settleToolCall(tool, input) {
  try {
    return { ok: true, value: await Promise.resolve().then(() => tool.execute(input)) };
  } catch (reason) {
    return { ok: false, reason };
  }
}

function documentTreeArb(depth) {
  const type = fc.constantFrom("document", "clause", "subclause", "annex", "figure", "note");
  const fields = {
    id: fc.option(fc.string({ maxLength: 6 })),
    context: fc.option(fc.constantFrom("DocumentContext", "ClauseContext", "AnnexContext")),
    number: fc.option(fc.string({ maxLength: 3 })),
    target: fc.option(fc.string({ maxLength: 6 })),
  };
  if (depth === 0) return fc.record({ type, ...fields });
  return fc.record({
    type,
    ...fields,
    children: fc.array(documentTreeArb(depth - 1), { maxLength: 3 }),
  });
}

const documentArb = fc.oneof(
  documentTreeArb(2),
  documentTreeArb(2).map((root) => ({ root })),
  documentTreeArb(1).map((root) => JSON.stringify(root)),
  fc.jsonValue({ maxDepth: 2 }),
  fc.string({ maxLength: 24 }),
);

const yamlProfileText = fc.oneof(
  fc.string({ maxLength: 60 }),
  fc.string({ unit: "binary", maxLength: 20 }),
  fc.constant('{"schema":"mn112/1","instances":[]}'),
);

describe("fast-check: WebMCP tool handlers", () => {
  const tools = webmcp.createWebMcpTools();
  const tool = (name) => {
    const found = tools.find((candidate) => candidate.name === name);
    assert.ok(found, `tool ${name} exists`);
    return found;
  };

  it("validate_profile always resolves to a structured { valid, errors } result for arbitrary YAML", async () => {
    await check(
      fc.asyncProperty(yamlProfileText, async (profile) => {
        const outcome = await settleToolCall(tool("validate_profile"), {
          profile,
          format: "yaml",
        });
        assert.equal(outcome.ok, true, "validate_profile never rejects");
        assertToolResult("validate_profile", outcome.value);
      }),
      25,
    );
  });

  it("lint_document never throws on arbitrary JSON-ish documents and returns structured findings or an Error", async () => {
    await check(
      fc.asyncProperty(documentArb, async (document) => {
        const outcome = await settleToolCall(tool("lint_document"), { document });
        if (outcome.ok) {
          assertToolResult("lint_document", outcome.value);
        } else {
          assert.ok(outcome.reason instanceof Error, "a rejection is an Error");
          assert.equal(typeof outcome.reason.message, "string");
        }
      }),
      30,
    );
  });

  it("label_document never throws on arbitrary documents and keeps labels consistent with the manifest", async () => {
    await check(
      fc.asyncProperty(documentArb, async (document) => {
        const outcome = await settleToolCall(tool("label_document"), {
          profile: DEMO_PROFILE,
          document,
          format: "yaml",
        });
        if (outcome.ok) {
          assertToolResult("label_document", outcome.value);
        } else {
          assert.ok(outcome.reason instanceof Error, "a rejection is an Error");
        }
      }),
      20,
    );
  });

  it("explain_label returns a manifest record or an Error for arbitrary element ids", async () => {
    const elementIdArb = fc.oneof(
      fc.constantFrom("c1", "c1s1", "c1f1", "ax1", "doc", "missing", ""),
      fc.string({ maxLength: 8 }),
    );
    await check(
      fc.asyncProperty(elementIdArb, async (elementId) => {
        const outcome = await settleToolCall(tool("explain_label"), {
          profile: DEMO_PROFILE,
          document: DEMO_TREE,
          element_id: elementId,
          format: "yaml",
        });
        if (outcome.ok) {
          assertToolResult("explain_label", outcome.value);
        } else {
          assert.ok(outcome.reason instanceof Error, "a rejection is an Error");
        }
      }),
      20,
    );
  });

  it("format_lml resolves to { lml } text or rejects with an Error for arbitrary YAML profiles", async () => {
    await check(
      fc.asyncProperty(yamlProfileText, async (profile) => {
        const outcome = await settleToolCall(tool("format_lml"), {
          profile,
          format: "yaml",
        });
        if (outcome.ok) {
          assertToolResult("format_lml", outcome.value);
        } else {
          assert.ok(outcome.reason instanceof Error, "a rejection is an Error");
        }
      }),
      25,
    );
  });

  it("every tool rejects non-object input and objects with an unknown argument", async () => {
    const nonObject = fc.oneof(
      fc.string({ maxLength: 12 }),
      fc.integer(),
      fc.boolean(),
      fc.constant(null),
      fc.array(fc.jsonValue({ maxDepth: 1 }), { maxLength: 2 }),
    );
    for (const toolName of webmcp.WEBMCP_TOOL_NAMES) {
      await check(
        fc.asyncProperty(nonObject, async (input) => {
          const outcome = await settleToolCall(tool(toolName), input);
          assert.equal(outcome.ok, false, `${toolName}: non-object input is rejected`);
          assert.ok(outcome.reason instanceof Error);
          assert.match(outcome.reason.message, /tool input must be a JSON object/);
        }),
        15,
      );
      await check(
        fc.asyncProperty(
          fc.dictionary(fc.string({ maxLength: 8 }), fc.jsonValue({ maxDepth: 2 }), {
            maxKeys: 4,
          }),
          async (input) => {
            const withUnknown = { ...input, __unknown_argument__: true };
            const outcome = await settleToolCall(tool(toolName), withUnknown);
            assert.equal(outcome.ok, false, `${toolName}: unknown arguments are rejected`);
            assert.ok(outcome.reason instanceof Error);
            assert.match(outcome.reason.message, /unknown argument/);
          },
        ),
        15,
      );
    }
  });

  it("every tool settles to its structured result or an Error for arbitrary mixed-type inputs", async () => {
    const jsonLeaf = fc.oneof(
      fc.string({ maxLength: 16 }),
      fc.integer(),
      fc.boolean(),
      fc.constant(null),
    );
    const partialInput = fc.record(
      {
        profile: fc.oneof(jsonLeaf, fc.jsonValue({ maxDepth: 1 })),
        format: fc.oneof(fc.constantFrom("yaml", "xml", 1), jsonLeaf),
        document: fc.oneof(jsonLeaf, fc.jsonValue({ maxDepth: 2 })),
        labels: fc.oneof(
          fc.dictionary(fc.string({ maxLength: 4 }), fc.string({ maxLength: 8 }), { maxKeys: 2 }),
          fc.jsonValue({ maxDepth: 1 }),
        ),
        element_id: fc.oneof(jsonLeaf, fc.jsonValue({ maxDepth: 1 })),
      },
      { requiredKeys: [] },
    );
    for (const toolName of webmcp.WEBMCP_TOOL_NAMES) {
      await check(
        fc.asyncProperty(partialInput, async (input) => {
          const outcome = await settleToolCall(tool(toolName), input);
          if (outcome.ok) {
            assertToolResult(toolName, outcome.value);
          } else {
            assert.ok(outcome.reason instanceof Error, `${toolName}: rejection is an Error`);
          }
        }),
        15,
      );
    }
  });

  it("registerWebMcpTools is a no-op for arbitrary hosts without WebMCP functions", async () => {
    const junk = fc.oneof(
      fc.constant(null),
      fc.boolean(),
      fc.integer(),
      fc.string({ maxLength: 6 }),
      fc.array(fc.jsonValue({ maxDepth: 1 }), { maxLength: 2 }),
      fc.record(
        {
          registerTool: fc.oneof(fc.constant(null), fc.constant("not a function"), fc.constant(0)),
          unregisterTool: fc.oneof(fc.constant(null), fc.constant("not a function")),
          provideContext: fc.oneof(fc.constant(null), fc.constant({})),
        },
        { requiredKeys: [] },
      ),
    );
    const hostArb = fc.record(
      {
        navigator: fc.option(fc.record({ modelContext: junk }, { requiredKeys: ["modelContext"] })),
        document: fc.option(fc.record({ modelContext: junk }, { requiredKeys: ["modelContext"] })),
        window: fc.option(fc.record({ toolManager: junk }, { requiredKeys: ["toolManager"] })),
      },
      { requiredKeys: [] },
    );
    await check(
      fc.asyncProperty(hostArb, async (host) => {
        const handle = await webmcp.registerWebMcpTools({ host });
        assert.equal(handle.surface, null);
        assert.deepEqual(handle.tools, []);
        await handle.unregister();
        await handle.unregister();
      }),
      25,
    );
  });

  it("registerWebMcpTools never throws when registration fails with an arbitrary message", async () => {
    await check(
      fc.asyncProperty(safeText, async (message) => {
        const host = {
          navigator: {
            modelContext: {
              registerTool() {
                throw new Error(message);
              },
              unregisterTool() {},
            },
          },
        };
        const handle = await webmcp.registerWebMcpTools({ host });
        assert.equal(handle.surface, null);
        assert.deepEqual(handle.tools, []);
        await handle.unregister();
      }),
      10,
    );
  });
});

/* ------------------------------------------------------------------ */
/* Agent-surface emitters and route helpers                            */
/* ------------------------------------------------------------------ */

const hexDigest = fc
  .array(fc.constantFrom(..."0123456789abcdef".split("")), { minLength: 64, maxLength: 64 })
  .map((chars) => `sha256:${chars.join("")}`);

describe("fast-check: agent surfaces", () => {
  it("agentSkillsIndex emits parseable JSON with the required keys for arbitrary digests", async () => {
    await check(
      fc.property(hexDigest, (digest) => {
        const index = surfaces.agentSkillsIndex(digest);
        const parsed = JSON.parse(JSON.stringify(index));
        assert.deepEqual(parsed, index, "JSON-serializable");
        assert.deepEqual(Object.keys(parsed).sort(), ["$schema", "skills"]);
        assert.equal(parsed.$schema, surfaces.AGENT_SKILLS_SCHEMA);
        assert.equal(parsed.skills.length, 1);
        const [skill] = parsed.skills;
        assert.deepEqual(Object.keys(skill).sort(), ["description", "digest", "name", "type", "url"]);
        assert.equal(skill.name, surfaces.AGENT_SKILL_NAME);
        assert.equal(skill.type, "skill-md");
        assert.equal(skill.url, surfaces.AGENT_SKILL_URL);
        assert.equal(skill.digest, digest);
        assert.ok(skill.description.length > 20);
      }),
      30,
    );
  });

  it("the discovery documents are parseable JSON with stable required keys", () => {
    const card = surfaces.MCP_SERVER_CARD;
    for (const [name, doc] of [
      ["ai-catalog.json", surfaces.AI_CATALOG_DOCUMENT],
      ["ard.json", surfaces.ARD_DOCUMENT],
    ]) {
      const parsed = JSON.parse(JSON.stringify(doc));
      assert.deepEqual(parsed, doc, `${name}: JSON-serializable`);
      assert.ok(Array.isArray(parsed.entries) && parsed.entries.length === 1, `${name}: one entry`);
      const [entry] = parsed.entries;
      assert.ok(entry.identifier.startsWith("urn:air:"), `${name}: identifier`);
      assert.equal(entry.type, "application/mcp-server-card+json");
      assert.equal(entry.version, card.version);
      assert.deepEqual(entry.data, card, `${name}: the Server Card is inlined as data`);
      assert.ok(
        entry.representativeQueries.length >= 2 && entry.representativeQueries.length <= 5,
        `${name}: 2–5 representativeQueries`,
      );
      assert.deepEqual(entry.capabilities, surfaces.MCP_TOOL_NAMES, `${name}: capabilities`);
      for (const query of entry.representativeQueries) {
        assert.equal(typeof query, "string");
        assert.ok(query.length > 0);
      }
    }
    assert.equal(surfaces.AI_CATALOG_DOCUMENT.specVersion, surfaces.AI_CATALOG_SPEC_VERSION);
    assert.equal(surfaces.ARD_DOCUMENT.specVersion, surfaces.ARD_SPEC_VERSION);
    assert.equal(surfaces.ARD_DOCUMENT["@context"], surfaces.ARD_CONTEXT);
    assert.ok(surfaces.ARD_DOCUMENT.host.identifier.startsWith("https://"), "ARD host identifier");
    assert.equal(card.$schema.includes("server-card.schema.json"), true);
    assert.ok(card.icons.length > 0, "the Server Card carries icons");
    for (const icon of card.icons) {
      assert.equal(typeof icon.src, "string");
      assert.ok(Array.isArray(icon.sizes));
      assert.equal(typeof icon.mimeType, "string");
    }
    assert.ok(
      card.remotes.some((remote) => remote.type === "streamable-http"),
      "the Server Card carries the streamable-http remote",
    );
  });

  it("normalizeRoute returns an idempotent root-relative route and ignores query and fragment", async () => {
    await check(
      fc.property(fc.string({ maxLength: 40 }), (pathname) => {
        const route = surfaces.normalizeRoute(pathname);
        assert.equal(typeof route, "string");
        assert.ok(route.startsWith("/"), "root-relative");
        assert.ok(!route.includes("?"), "no query");
        assert.ok(!route.includes("#"), "no fragment");
        assert.equal(surfaces.normalizeRoute(route), route, "idempotent");
        assert.equal(surfaces.normalizeRoute(`${pathname}?query=1`), route, "query ignored");
        assert.equal(surfaces.normalizeRoute(`${pathname}#frag`), route, "fragment ignored");
      }),
      50,
    );
  });

  it("markdownTwinFor maps every page route (with slash, query or index.html suffix) and any other path to null or a mapped twin", async () => {
    const twinSet = new Set(surfaces.DOC_PAGES.map((page) => page.markdownPath));
    for (const page of surfaces.DOC_PAGES) {
      for (const suffix of ["", "/", "?q=1", "#top", "/index.html", "?q=1#top"]) {
        assert.equal(
          surfaces.markdownTwinFor(`${page.route}${suffix}`),
          page.markdownPath,
          `${page.route}${suffix}`,
        );
      }
      const file = surfaces.markdownTwinFile(page);
      assert.equal(file, page.markdownPath.slice(1));
      assert.ok(!file.startsWith("/"));
    }
    await check(
      fc.property(fc.string({ maxLength: 40 }), (pathname) => {
        const twin = surfaces.markdownTwinFor(pathname);
        if (twin !== null) {
          assert.ok(twinSet.has(twin), `${JSON.stringify(pathname)} maps to a DOC_PAGES twin`);
          assert.ok(twin.endsWith(".md"));
        }
      }),
      50,
    );
  });
});

/* ------------------------------------------------------------------ */
/* Playground share codec                                              */
/* ------------------------------------------------------------------ */

const playgroundStateArb = fc
  .record({
    format: fc.constantFrom("yaml", "lml"),
    profile: safeText,
    tree: safeText,
    vocabulary: safeText,
  })
  .map((state) => ({
    format: state.format,
    profile: state.profile,
    tree: state.tree,
    vocabulary: state.vocabulary,
  }));

describe("fast-check: playground share codec", () => {
  it("encodeShareToken and decodeShareToken round-trip arbitrary states (compressed and plain)", async () => {
    await check(
      fc.asyncProperty(playgroundStateArb, async (state) => {
        const token = await share.encodeShareToken(state);
        assert.match(token, /^[zu][A-Za-z0-9_-]+$/, "share token alphabet");
        assert.deepEqual(await share.decodeShareToken(token), state, "encoded round-trip");
        const plain = "u" + Buffer.from(JSON.stringify(state), "utf8").toString("base64url");
        assert.deepEqual(await share.decodeShareToken(plain), state, "plain round-trip");
      }),
      25,
    );
  });

  it("decodeShareToken returns null or a valid state for arbitrary tokens and never rejects", async () => {
    const tokenArb = fc.oneof(
      fc.string({ maxLength: 48 }),
      fc.string({ unit: "binary", maxLength: 24 }),
      fc
        .record({
          prefix: fc.constantFrom("z", "u"),
          body: fc.oneof(
            fc.string({ unit: "grapheme-ascii", maxLength: 40 }),
            fc.base64String({ maxLength: 32 }),
          ),
        })
        .map(({ prefix, body }) => prefix + body),
    );
    await check(
      fc.asyncProperty(tokenArb, async (token) => {
        const decoded = await share.decodeShareToken(token);
        if (decoded !== null) {
          assert.ok(decoded.format === "yaml" || decoded.format === "lml", "format");
          assert.equal(typeof decoded.profile, "string");
          assert.equal(typeof decoded.tree, "string");
          assert.equal(typeof decoded.vocabulary, "string");
        }
      }),
      40,
    );
  });

  it("parsePlaygroundHash never throws and round-trips #p= tokens and #preset= ids", async () => {
    assert.equal(share.parsePlaygroundHash("#preset=%"), null, "malformed percent-escape");
    assert.equal(share.parsePlaygroundHash("#preset=%E0%A4%A"), null, "truncated escape");
    await check(
      fc.property(
        fc.oneof(
          fc.string({ maxLength: 50 }),
          fc.string({ unit: "binary", maxLength: 30 }),
          fc.string({ maxLength: 20 }).map((text) => `#${text}`),
        ),
        (hash) => {
          const parsed = share.parsePlaygroundHash(hash);
          if (parsed !== null) {
            assert.ok(parsed.kind === "share" || parsed.kind === "preset", "known hash kind");
            if (parsed.kind === "share") assert.equal(typeof parsed.token, "string");
            else assert.equal(typeof parsed.id, "string");
          }
        },
      ),
      60,
    );
    await check(
      fc.property(fc.string({ maxLength: 32 }), (token) => {
        assert.deepEqual(share.parsePlaygroundHash(`#p=${token}`), { kind: "share", token });
        assert.deepEqual(share.parsePlaygroundHash(`p=${token}`), { kind: "share", token });
      }),
      40,
    );
    await check(
      fc.property(fc.oneof(fc.string({ maxLength: 24 }), fc.string({ unit: "binary", maxLength: 20 })), (id) => {
        assert.deepEqual(share.parsePlaygroundHash(`#preset=${encodeURIComponent(id)}`), {
          kind: "preset",
          id,
        });
      }),
      30,
    );
  });

  it("resolvePresetId is idempotent and maps only the legacy id", async () => {
    assert.equal(share.resolvePresetId("i18n-sota"), "i18n-label-style");
    await check(
      fc.property(fc.string({ maxLength: 30 }), (id) => {
        const resolved = share.resolvePresetId(id);
        assert.equal(typeof resolved, "string");
        assert.equal(share.resolvePresetId(resolved), resolved, "idempotent");
        assert.equal(resolved, id === "i18n-sota" ? "i18n-label-style" : id);
      }),
      40,
    );
  });
});

/* ------------------------------------------------------------------ */
/* Profile recipes                                                     */
/* ------------------------------------------------------------------ */

const LOADER_CALLS = {
  yaml: {
    ruby: "Kaleidl.load_yaml(PROFILE)",
    python: "ProfileLoader.load_yaml(PROFILE)",
    rust: "load_yaml(PROFILE)",
    ts: "loadProfile(PROFILE)",
  },
  lml: {
    ruby: "Kaleidl.load_lml(PROFILE)",
    python: "ProfileLoader.load_lml(PROFILE)",
    rust: "load_lml(PROFILE)",
    ts: "await loadLml(PROFILE)",
  },
};

const recipeText = fc.oneof(
  fc.string({ maxLength: 80 }),
  fc.string({ unit: "grapheme", maxLength: 40 }),
  fc.constantFrom(
    "",
    "KALEIDL_PROFILE\ninstance A < LabelStyle {\n}\n",
    'instance A < LabelTemplate {\n  pattern = "`${x}`" // "\\"\n}\n',
    'instance A < LabelTemplate {\n  pattern = """\n}\n',
    'trailing quote "',
    "trailing backslash \\",
    "line one\nline two\n",
  ),
);

function decodeTsTemplate(body) {
  let out = "";
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i];
    if (ch === "\\" && i + 1 < body.length) {
      const next = body[i + 1];
      if (next === "\\" || next === "`") {
        out += next;
        i += 1;
        continue;
      }
      if (next === "$" && body[i + 2] === "{") {
        out += "${";
        i += 2;
        continue;
      }
    }
    out += ch;
  }
  return out;
}

const TS_PREFIX = "const PROFILE = ";
const TS_SUFFIX = ";\n\nconst profile = ";
const RUBY_PREFIX = "PROFILE = <<~'";
const RUBY_SUFFIX = "'\n";
const PY_PREFIX = "PROFILE = ";
const PY_SUFFIX = "\n\nprofile = ";
const RUST_PREFIX = "const PROFILE: &str = ";
const RUST_SUFFIX = ";\n\nfn main() {";

function embeddedTsProfile(code) {
  const start = code.indexOf(TS_PREFIX) + TS_PREFIX.length;
  const end = code.lastIndexOf(TS_SUFFIX);
  assert.ok(start >= TS_PREFIX.length && end > start, "ts literal bounds");
  const literal = code.slice(start, end);
  assert.ok(literal.startsWith("`") && literal.endsWith("`"), "ts template literal");
  return decodeTsTemplate(literal.slice(1, -1));
}

function embeddedRubyProfile(code) {
  const start = code.indexOf(RUBY_PREFIX);
  assert.ok(start >= 0, "ruby heredoc header");
  const delimiterStart = start + RUBY_PREFIX.length;
  const delimiterEnd = code.indexOf(RUBY_SUFFIX, delimiterStart);
  assert.ok(delimiterEnd > delimiterStart, "ruby heredoc delimiter");
  const delimiter = code.slice(delimiterStart, delimiterEnd);
  const bodyStart = delimiterEnd + RUBY_SUFFIX.length;
  const bodyEnd = code.indexOf(`\n${delimiter}\n\nprofile = `, bodyStart);
  assert.ok(bodyEnd >= bodyStart, "ruby heredoc body terminator");
  const body = code.slice(bodyStart, bodyEnd);
  return {
    delimiter,
    body,
    text: body
      .split("\n")
      .map((line) => (line.length ? line.slice(2) : line))
      .join("\n"),
  };
}

function embeddedPythonProfile(code) {
  const start = code.indexOf(PY_PREFIX) + PY_PREFIX.length;
  const end = code.lastIndexOf(PY_SUFFIX);
  assert.ok(start >= PY_PREFIX.length && end > start, "python literal bounds");
  const literal = code.slice(start, end);
  if (literal.startsWith('r"""')) {
    assert.ok(literal.endsWith('"""'), "raw triple-quoted literal closes");
    return { kind: "raw", text: literal.slice(4, -3) };
  }
  return { kind: "json", text: JSON.parse(literal) };
}

function embeddedRustProfile(code) {
  const start = code.indexOf(RUST_PREFIX) + RUST_PREFIX.length;
  const end = code.lastIndexOf(RUST_SUFFIX);
  assert.ok(start >= RUST_PREFIX.length && end > start, "rust literal bounds");
  const literal = code.slice(start, end);
  const match = /^r(#*)"([\s\S]*)"\1$/.exec(literal);
  assert.ok(match, "rust raw string literal");
  return { hashes: match[1], text: match[2], literal };
}

describe("fast-check: Use-this-profile recipes", () => {
  it("profileRecipes emits four recipes with the profile embedded losslessly for arbitrary text", async () => {
    await check(
      fc.property(recipeText, fc.constantFrom("yaml", "lml"), (text, format) => {
        const list = recipes.profileRecipes(text, format);
        assert.deepEqual(list.map((recipe) => recipe.id), ["ruby", "python", "rust", "ts"]);
        assert.deepEqual(list.map((recipe) => recipe.label), ["Ruby", "Python", "Rust", "TypeScript"]);
        const byId = Object.fromEntries(list.map((recipe) => [recipe.id, recipe]));
        for (const id of ["ruby", "python", "rust", "ts"]) {
          const { code, note } = byId[id];
          assert.equal(typeof code, "string");
          assert.ok(code.includes("Engine"), `${id}: engine call`);
          assert.ok(code.includes("PROFILE"), `${id}: profile constant`);
          assert.ok(code.includes(LOADER_CALLS[format][id]), `${id}: ${format} loader`);
          assert.equal(typeof note, "string");
          assert.ok(note.length > 0);
        }

        // TypeScript: the template-literal escapes decode back to the text.
        assert.equal(embeddedTsProfile(byId.ts.code), text, "ts template literal");

        // Ruby: the heredoc delimiter does not collide with a profile line,
        // and unindenting the body recovers the text.
        const ruby = embeddedRubyProfile(byId.ruby.code);
        assert.ok(
          !text.split("\n").includes(ruby.delimiter),
          "ruby heredoc delimiter not a profile line",
        );
        assert.equal(ruby.text, text, "ruby heredoc body");
        for (const line of ruby.body.split("\n")) {
          assert.ok(line.length === 0 || line.startsWith("  "), "ruby heredoc body indented");
        }

        // Python: raw triple-quoted when safe (with its preconditions), JSON otherwise.
        const python = embeddedPythonProfile(byId.python.code);
        if (python.kind === "raw") {
          assert.equal(python.text, text, "python raw literal");
          assert.ok(!text.includes('"""'), "raw literal excludes triple quotes");
          assert.ok(!text.endsWith('"'), "raw literal excludes a trailing quote");
          assert.ok(!text.endsWith("\\"), "raw literal excludes a trailing backslash");
        } else {
          assert.equal(python.text, text, "python JSON literal");
        }

        // Rust: the raw-string delimiter hashes never occur in the text.
        const rust = embeddedRustProfile(byId.rust.code);
        assert.equal(rust.text, text, "rust raw string");
        assert.ok(!text.includes(`"${rust.hashes}`), "rust closing delimiter absent from text");
      }),
      40,
    );
  });
});

/* ------------------------------------------------------------------ */
/* Conformance status parsers                                          */
/* ------------------------------------------------------------------ */

function assertContractShape(value) {
  if (value === null) return;
  assert.equal(value.schema, "kaleidl-conformance/1");
  assert.equal(typeof value.generated_at, "string");
  assert.ok(value.overall === "pass" || value.overall === "fail");
  assert.ok(value.vectors === undefined || Array.isArray(value.vectors));
  assert.ok(value.realizations === undefined || Array.isArray(value.realizations));
}

function assertFuzzShape(value) {
  if (value === null) return;
  assert.equal(value.schema, "kaleidl-fuzz-status/1");
  assert.equal(typeof value.generated_at, "string");
  assert.ok(value.overall === "pass" || value.overall === "fail");
  assert.equal(typeof value.identical, "number");
  assert.ok(Array.isArray(value.runtimes));
}

describe("fast-check: conformance status parsers", () => {
  it("parseContractStatus and parseFuzzStatus return null or an invariant-preserving status for arbitrary JSON", async () => {
    await check(
      fc.property(fc.jsonValue({ maxDepth: 3 }), (value) => {
        assertContractShape(status.parseContractStatus(value));
        assertFuzzShape(status.parseFuzzStatus(value));
      }),
      50,
    );
  });

  it("parseContractStatus and parseFuzzStatus accept well-formed status documents", async () => {
    const contractArb = fc
      .record(
        {
          schema: fc.constant("kaleidl-conformance/1"),
          generated_at: fc.string({ maxLength: 24 }),
          overall: fc.constantFrom("pass", "fail"),
          vectors: fc.option(fc.array(fc.jsonValue({ maxDepth: 1 }), { maxLength: 3 })),
          realizations: fc.option(fc.array(fc.jsonValue({ maxDepth: 1 }), { maxLength: 3 })),
        },
        { requiredKeys: ["schema", "generated_at", "overall"] },
      )
      .map(({ vectors, realizations, ...rest }) => {
        const out = { ...rest };
        if (vectors !== null) out.vectors = vectors;
        if (realizations !== null) out.realizations = realizations;
        return out;
      });
    const fuzzArb = fc.record({
      schema: fc.constant("kaleidl-fuzz-status/1"),
      generated_at: fc.string({ maxLength: 24 }),
      overall: fc.constantFrom("pass", "fail"),
      identical: fc.integer({ min: 0, max: 1000 }),
      runtimes: fc.array(fc.string({ maxLength: 8 }), { maxLength: 4 }),
    });
    await check(
      fc.property(contractArb, (contract) => {
        const cloned = JSON.parse(JSON.stringify(contract));
        const parsed = status.parseContractStatus(cloned);
        assert.notEqual(parsed, null, "a well-formed contract status is accepted");
        assert.deepEqual(parsed, cloned);
        assertContractShape(parsed);
      }),
      30,
    );
    await check(
      fc.property(fuzzArb, (fuzz) => {
        const cloned = JSON.parse(JSON.stringify(fuzz));
        const parsed = status.parseFuzzStatus(cloned);
        assert.notEqual(parsed, null, "a well-formed fuzz status is accepted");
        assert.deepEqual(parsed, cloned);
        assertFuzzShape(parsed);
      }),
      30,
    );
  });

  it("fetchConformanceStatus resolves to { contract, fuzz } for arbitrary payloads and nulls on failure", async () => {
    await check(
      fc.asyncProperty(fc.jsonValue({ maxDepth: 3 }), async (payload) => {
        const fetchImpl = async () => ({ ok: true, json: async () => payload });
        const result = await status.fetchConformanceStatus(fetchImpl);
        assert.deepEqual(Object.keys(result).sort(), ["contract", "fuzz"]);
        assertContractShape(result.contract);
        assertFuzzShape(result.fuzz);
        assert.equal(
          result.contract === null,
          status.parseContractStatus(payload) === null,
          "contract availability matches the payload",
        );
        assert.equal(
          result.fuzz === null,
          status.parseFuzzStatus(payload) === null,
          "fuzz availability matches the payload",
        );
      }),
      30,
    );
    assert.deepEqual(
      await status.fetchConformanceStatus(async () => {
        throw new Error("offline");
      }),
      { contract: null, fuzz: null },
    );
    assert.deepEqual(
      await status.fetchConformanceStatus(async () => ({ ok: false, json: async () => ({}) })),
      { contract: null, fuzz: null },
    );
  });
});

/* ------------------------------------------------------------------ */
/* Flavor descriptions, highlighters and RSS escaping                  */
/* ------------------------------------------------------------------ */

describe("fast-check: site text helpers", () => {
  it("flavorDescriptionBlocks returns only well-formed paragraph and list blocks", async () => {
    await check(
      fc.property(
        fc.oneof(fc.string({ maxLength: 80 }), fc.string({ unit: "binary-ascii", maxLength: 40 })),
        (description) => {
          const blocks = flavors.flavorDescriptionBlocks(description);
          assert.ok(Array.isArray(blocks));
          assert.deepEqual(JSON.parse(JSON.stringify(blocks)), blocks, "JSON-serializable");
          for (const block of blocks) {
            if (block.kind === "paragraph") {
              assert.deepEqual(Object.keys(block).sort(), ["kind", "text"]);
              assert.equal(typeof block.text, "string");
              assert.ok(block.text.length > 0);
              assert.equal(block.text, block.text.trim());
            } else {
              assert.equal(block.kind, "list");
              assert.deepEqual(Object.keys(block).sort(), ["items", "kind"]);
              assert.ok(Array.isArray(block.items) && block.items.length > 0);
              for (const item of block.items) {
                assert.equal(typeof item, "string");
                assert.ok(item.length > 0);
              }
            }
          }
        },
      ),
      50,
    );
  });

  it("flavorPresetId prefixes the id and flavorUpstream* build repository references", async () => {
    const flavorArb = fc.record({
      id: fc.string({ maxLength: 12 }),
      title: fc.string({ maxLength: 12 }),
      description: fc.string({ maxLength: 12 }),
      upstream: fc.record({
        repo: fc.string({ maxLength: 16 }),
        path: fc.string({ maxLength: 16 }),
        commit: fc.string({ maxLength: 16 }),
        date: fc.string({ maxLength: 16 }),
      }),
      home: fc.string({ maxLength: 12 }),
      lml: fc.string({ maxLength: 12 }),
      yaml: fc.string({ maxLength: 12 }),
    });
    await check(
      fc.property(flavorArb, (flavor) => {
        const presetId = flavors.flavorPresetId(flavor);
        assert.ok(presetId.startsWith(FLAVOR_PRESET_PREFIX), "namespaced preset id");
        assert.ok(presetId.endsWith(flavor.id));
        assert.equal(flavors.flavorUpstreamLabel(flavor), `${flavor.upstream.repo}@${flavor.upstream.commit}`);
        assert.equal(
          flavors.flavorUpstreamUrl(flavor),
          `https://github.com/${flavor.upstream.repo}/blob/${flavor.upstream.commit}/${flavor.upstream.path}`,
        );
      }),
      30,
    );
  });

  it("highlighting escapes user text so no raw markup survives outside the span tags", async () => {
    const escapeRoundTrip = (html) =>
      html
        .replace(/<\/?span(?: class="tok-[a-z]+")?>/g, "")
        .replace(/&(amp|lt|gt);/g, (_, name) => ({ amp: "&", lt: "<", gt: ">" })[name]);
    for (const pane of [highlight.yamlPane, highlight.jsonPane]) {
      await check(
        fc.property(fc.string({ unit: "binary", maxLength: 40 }), (source) => {
          const html = pane(source);
          assert.equal(typeof html, "string");
          assert.equal(html.split("\n").length, source.split("\n").length, "line count preserved");
          assert.equal(escapeRoundTrip(html), source, "text round-trips");
          const withoutSpans = html.replace(/<\/?span(?: class="tok-[a-z]+")?>/g, "");
          assert.ok(!/[<>]/.test(withoutSpans), "no raw angle brackets outside span tags");
        }),
        30,
      );
    }
    for (const pane of [highlight.lmlPane, highlight.rubyPane, highlight.pythonPane, highlight.rustPane, highlight.tsPane]) {
      await check(
        fc.property(fc.string({ unit: "binary", maxLength: 40 }), (source) => {
          const html = pane(source);
          assert.equal(typeof html, "string");
          assert.equal(html.split("\n").length, source.split("\n").length, "line count preserved");
          const withoutSpans = html.replace(/<\/?span(?: class="tok-[a-z]+")?>/g, "");
          assert.ok(!/[<>]/.test(withoutSpans), "no raw angle brackets outside span tags");
        }),
        25,
      );
    }
    await check(
      fc.property(fc.string({ unit: "binary", maxLength: 40 }), (source) => {
        const escaped = highlight.esc(source);
        assert.ok(!/[<>]/.test(escaped), "esc removes raw angle brackets");
        assert.equal(
          escaped.replace(/&(amp|lt|gt);/g, (_, name) => ({ amp: "&", lt: "<", gt: ">" })[name]),
          source,
          "esc round-trips",
        );
      }),
      30,
    );
  });

  it("escapeXml escapes markup and round-trips arbitrary text", async () => {
    const decodeXml = (text) => {
      const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
      return text.replace(/&(amp|lt|gt|quot|apos);/g, (_, name) => entities[name]);
    };
    await check(
      fc.property(fc.string({ unit: "binary", maxLength: 40 }), (text) => {
        const escaped = rss.escapeXml(text);
        assert.ok(!/[<>"']/.test(escaped), "no raw markup characters");
        assert.ok(/^[^&]*(?:&(?:amp|lt|gt|quot|apos);[^&]*)*$/.test(escaped), "only XML entities");
        assert.equal(decodeXml(escaped), text, "round-trips");
      }),
      40,
    );
  });
});

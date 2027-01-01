import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* The playground's WebMCP tools (kaleidl/kaleidl.github.io#200):
   src/lib/webmcp.ts exports the five read-only tool definitions and the
   feature-detecting registration helper. These tests mock the WebMCP
   surfaces (navigator.modelContext, document.modelContext,
   window.toolManager and provideContext), check the tool names, JSON
   Schema 2020-12 input/output schemas and annotations, assert the
   registration/unregistration behaviour and the no-API no-op, and call
   every tool through the real engine (the TypeScript port, the fallback
   the playground uses when WebAssembly is absent) to check the structured
   results. The source tests pin the Playground.vue wiring. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const jiti = createJiti(fileURLToPath(import.meta.url));

const webmcp = await jiti.import(path.join(ROOT, "src", "lib", "webmcp.ts"));
const { DEMO_PROFILE, DEMO_TREE } = await jiti.import(
  path.join(ROOT, "src", "lib", "demo.ts"),
);
const { loadProfile, profileToLml } = await jiti.import(
  path.join(ROOT, "src", "lib", "kaleidl-engine.ts"),
);

const {
  JSON_SCHEMA_DIALECT,
  WEBMCP_TOOL_NAMES,
  createWebMcpTools,
  registerWebMcpTools,
} = webmcp;

const TOOL_NAMES = [
  "label_document",
  "lint_document",
  "validate_profile",
  "explain_label",
  "format_lml",
];

const DEMO_LABELS = {
  c1: { assignment: "Clause 1", reference: "Clause 1" },
  c1s1: { assignment: "1.1", reference: "1.1" },
  c1s2: { assignment: "1.2", reference: "1.2" },
  c1s2n1: { assignment: "NOTE 1", reference: "NOTE 1" },
  c1s2n2: { assignment: "NOTE 2", reference: "NOTE 2" },
  c1f1: { assignment: "Figure 1", reference: "Figure 1" },
  c2: { assignment: "Clause 2", reference: "Clause 2" },
  ax1: { assignment: "Annex A", reference: "Annex A" },
  ax1c1: { assignment: "A.1", reference: "A.1" },
};

const DEMO_INSTANCES = 17;

function byName(tools, name) {
  const tool = tools.find((candidate) => candidate.name === name);
  assert.ok(tool, `tool ${name} exists`);
  return tool;
}

function assertSchemaShape(tool) {
  assert.match(tool.name, /^[A-Za-z0-9_.-]{1,128}$/, `${tool.name}: WebMCP tool name`);
  assert.equal(typeof tool.title, "string");
  assert.ok(tool.title.length > 0, `${tool.name}: title`);
  assert.equal(typeof tool.description, "string");
  assert.ok(tool.description.length > 20, `${tool.name}: description`);
  assert.equal(tool.inputSchema.type, "object", `${tool.name}: inputSchema type`);
  assert.equal(
    tool.inputSchema.additionalProperties,
    false,
    `${tool.name}: inputSchema additionalProperties: false`,
  );
  assert.ok(
    tool.inputSchema.properties && typeof tool.inputSchema.properties === "object",
    `${tool.name}: inputSchema properties`,
  );
  for (const key of tool.inputSchema.required ?? []) {
    assert.ok(
      Object.prototype.hasOwnProperty.call(tool.inputSchema.properties, key),
      `${tool.name}: required ${key} is declared`,
    );
  }
  assert.equal(tool.inputSchema.$schema, undefined, `${tool.name}: input schema is a subschema`);
  assert.equal(tool.outputSchema.type, "object", `${tool.name}: outputSchema type`);
  assert.equal(tool.outputSchema.$schema, JSON_SCHEMA_DIALECT, `${tool.name}: outputSchema dialect`);
  assert.equal(
    tool.outputSchema.additionalProperties,
    false,
    `${tool.name}: outputSchema additionalProperties: false`,
  );
  assert.deepEqual(
    tool.annotations,
    { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    `${tool.name}: read-only annotations`,
  );
  // Both schemas are JSON-serializable (a WebMCP requirement).
  assert.deepEqual(JSON.parse(JSON.stringify(tool.inputSchema)), tool.inputSchema);
  assert.deepEqual(JSON.parse(JSON.stringify(tool.outputSchema)), tool.outputSchema);
}

describe("WebMCP tool definitions", () => {
  it("exports the five read-only tools in order", () => {
    assert.deepEqual(WEBMCP_TOOL_NAMES, TOOL_NAMES);
    const tools = createWebMcpTools();
    assert.deepEqual(tools.map((tool) => tool.name), TOOL_NAMES);
    for (const tool of tools) assertSchemaShape(tool);
  });

  it("declares action-oriented descriptions and the MCP server's input shapes", () => {
    const tools = createWebMcpTools();
    const label = byName(tools, "label_document");
    assert.equal(label.title, "Label document");
    assert.match(label.description, /^Label a content tree with an MN 112/);
    assert.deepEqual(label.inputSchema.required, ["profile", "document"]);
    assert.deepEqual(Object.keys(label.inputSchema.properties).sort(), [
      "document",
      "format",
      "labels",
      "profile",
    ]);
    assert.deepEqual(label.inputSchema.properties.format.enum, ["lml", "yaml"]);
    assert.equal(label.inputSchema.properties.format.default, "lml");
    assert.deepEqual(label.inputSchema.properties.document.type, ["object", "string"]);
    assert.deepEqual(label.outputSchema.required, ["labels", "manifest"]);
    assert.deepEqual(Object.keys(label.outputSchema.properties.manifest.additionalProperties.properties), [
      "assignment",
      "reference",
      "hierarchical",
      "sequence_value",
      "position",
      "labeller_id",
      "anchor",
    ]);

    const lint = byName(tools, "lint_document");
    assert.match(lint.description, /^Lint a content tree/);
    assert.deepEqual(lint.inputSchema.required, ["document"]);
    assert.deepEqual(lint.outputSchema.required, ["findings"]);
    assert.deepEqual(
      lint.outputSchema.properties.findings.items.required,
      ["code", "severity", "element", "message"],
    );

    const validate = byName(tools, "validate_profile");
    assert.match(validate.description, /^Load a profile/);
    assert.deepEqual(validate.inputSchema.required, ["profile"]);
    assert.deepEqual(validate.outputSchema.required, ["valid", "errors"]);

    const explain = byName(tools, "explain_label");
    assert.match(explain.description, /^Explain the label/);
    assert.deepEqual(explain.inputSchema.required, ["profile", "document", "element_id"]);
    assert.deepEqual(explain.outputSchema.required, [
      "assignment",
      "reference",
      "hierarchical",
      "sequence_value",
      "position",
      "labeller_id",
      "anchor",
    ]);

    const format = byName(tools, "format_lml");
    assert.match(format.description, /^Format a profile/);
    assert.deepEqual(format.inputSchema.required, ["profile"]);
    assert.deepEqual(format.outputSchema.required, ["lml"]);
  });

  it("loads the engine lazily on the first tool call and once per tool set", async () => {
    let loads = 0;
    const realLoader = webmcp.loadWebMcpEngine;
    const tools = createWebMcpTools({
      loadEngine: async () => {
        loads += 1;
        return realLoader();
      },
    });
    assert.equal(loads, 0, "no engine at creation");
    const validate = byName(tools, "validate_profile");
    const valid = await validate.execute({ profile: DEMO_PROFILE, format: "yaml" });
    assert.equal(valid.valid, true);
    assert.equal(loads, 1, "the first call loads the engine");
    const formatLml = byName(tools, "format_lml");
    const formatted = await formatLml.execute({ profile: DEMO_PROFILE, format: "yaml" });
    assert.ok(formatted.lml.length > 0);
    assert.equal(loads, 1, "later calls reuse the loaded engine");
  });
});

describe("WebMCP tools call the engine and return structured results", () => {
  const tools = createWebMcpTools();

  it("label_document returns the labels and the full manifest from the JSON tree or its text", async () => {
    const tool = byName(tools, "label_document");
    const fromText = await tool.execute({
      profile: DEMO_PROFILE,
      document: DEMO_TREE,
      format: "yaml",
    });
    assert.deepEqual(fromText.labels, DEMO_LABELS);
    assert.equal(Object.keys(fromText.manifest).length, 9);
    assert.deepEqual(fromText.manifest.c1s1, {
      assignment: "1.1",
      reference: "1.1",
      hierarchical: "1.1",
      sequence_value: "1",
      position: 1,
      labeller_id: "subclause_labeller",
      anchor: null,
    });
    assert.equal(fromText.manifest.c1.labeller_id, "clause_labeller");

    const fromObject = await tool.execute({
      profile: DEMO_PROFILE,
      document: { root: JSON.parse(DEMO_TREE) },
      format: "yaml",
    });
    assert.deepEqual(fromObject, fromText, "a { root } object labels the same");

    const withVocabulary = await tool.execute({
      profile: DEMO_PROFILE,
      document: JSON.parse(DEMO_TREE),
      labels: { clause: "Article" },
      format: "yaml",
    });
    assert.equal(withVocabulary.labels.c1.assignment, "Article 1");
    assert.equal(withVocabulary.labels.ax1.assignment, "Annex A");
  });

  it("explain_label returns one element's manifest record and reports unknown or unlabeled elements", async () => {
    const tool = byName(tools, "explain_label");
    const record = await tool.execute({
      profile: DEMO_PROFILE,
      document: DEMO_TREE,
      element_id: "c1s1",
      format: "yaml",
    });
    assert.deepEqual(record, {
      assignment: "1.1",
      reference: "1.1",
      hierarchical: "1.1",
      sequence_value: "1",
      position: 1,
      labeller_id: "subclause_labeller",
      anchor: null,
    });
    await assert.rejects(
      () =>
        tool.execute({
          profile: DEMO_PROFILE,
          document: DEMO_TREE,
          element_id: "nope",
          format: "yaml",
        }),
      /KALEIDL_UNKNOWN_ELEMENT/,
    );
    await assert.rejects(
      () =>
        tool.execute({
          profile: DEMO_PROFILE,
          document: DEMO_TREE,
          element_id: "doc",
          format: "yaml",
        }),
      /KALEIDL_NO_LABEL/,
    );
  });

  it("validate_profile reports valid profiles with the instance count and invalid ones with an error", async () => {
    const tool = byName(tools, "validate_profile");
    const valid = await tool.execute({ profile: DEMO_PROFILE, format: "yaml" });
    assert.deepEqual(valid, { valid: true, instances: DEMO_INSTANCES, errors: [] });
    const invalid = await tool.execute({
      profile: "schema: not-mn112/1\ninstances: []\n",
      format: "yaml",
    });
    assert.equal(invalid.valid, false);
    assert.equal(invalid.errors.length, 1);
    assert.equal(invalid.errors[0].code, "KALEIDL_PARSE_ERROR");
    assert.match(invalid.errors[0].message, /unsupported schema/);
    assert.equal(typeof invalid.errors[0].message, "string");
  });

  it("lint_document returns the profile-free document findings", async () => {
    const tool = byName(tools, "lint_document");
    const clean = await tool.execute({ document: DEMO_TREE });
    assert.deepEqual(clean, { findings: [] });
    const tree = {
      type: "document",
      id: "doc",
      children: [
        { type: "clause", id: "doc" },
        { type: "clause" },
        { type: "clause", id: "c9", target: "c9" },
        { type: "clause", id: "c10", target: "missing" },
      ],
    };
    const result = await tool.execute({ document: tree });
    assert.deepEqual(
      result.findings.map((finding) => finding.code),
      ["duplicate_element_id", "missing_element_id", "self_target", "dangling_target"],
    );
    for (const finding of result.findings) {
      assert.deepEqual(Object.keys(finding).sort(), ["code", "element", "message", "severity"]);
      assert.ok(["error", "warning"].includes(finding.severity));
    }
    assert.equal(result.findings[0].element, "doc");
    assert.equal(result.findings[1].element, null);
  });

  it("format_lml returns the canonical LML realization", async () => {
    const tool = byName(tools, "format_lml");
    const result = await tool.execute({ profile: DEMO_PROFILE, format: "yaml" });
    assert.deepEqual(result, { lml: profileToLml(loadProfile(DEMO_PROFILE)) });
    assert.match(result.lml, /^instance DemoLabelStyle < LabelStyle \{/);
  });

  it("rejects malformed inputs and unknown arguments", async () => {
    const label = byName(tools, "label_document");
    await assert.rejects(
      () => label.execute({ profile: DEMO_PROFILE, document: DEMO_TREE, format: "xml" }),
      /"format" must be "lml" or "yaml"/,
    );
    await assert.rejects(
      () => label.execute({ profile: DEMO_PROFILE, document: DEMO_TREE, bogus: true }),
      /unknown argument "bogus"/,
    );
    await assert.rejects(
      () => label.execute({ profile: DEMO_PROFILE, document: "{not json", format: "yaml" }),
      /document is not valid JSON/,
    );
    await assert.rejects(
      () => label.execute({ profile: DEMO_PROFILE, document: DEMO_TREE, labels: { a: 1 }, format: "yaml" }),
      /"labels" value for "a" must be a string/,
    );
    await assert.rejects(
      () => byName(tools, "lint_document").execute({}),
      /"document" is required/,
    );
    await assert.rejects(
      () => byName(tools, "validate_profile").execute({ profile: 42 }),
      /"profile" must be a string/,
    );
    await assert.rejects(
      () => label.execute("not an object"),
      /tool input must be a JSON object/,
    );
  });
});

describe("registerWebMcpTools feature detection", () => {
  it("registers on navigator.modelContext.registerTool and unregisters via signal and unregisterTool", async () => {
    const registered = [];
    const unregistered = [];
    const modelContext = {
      registerTool(tool, options) {
        registered.push({ tool, options });
        return Promise.resolve();
      },
      unregisterTool(name) {
        unregistered.push(name);
      },
    };
    const host = { navigator: { modelContext } };
    const handle = await registerWebMcpTools({ host });
    assert.equal(handle.surface, "navigator.modelContext");
    assert.deepEqual(handle.tools, TOOL_NAMES);
    assert.equal(registered.length, TOOL_NAMES.length);
    for (const { tool, options } of registered) {
      assert.ok(TOOL_NAMES.includes(tool.name));
      assert.equal(tool.inputSchema.type, "object");
      assert.equal(tool.outputSchema.type, "object");
      assert.equal(tool.annotations.readOnlyHint, true);
      assert.ok(options.signal instanceof AbortSignal);
      assert.equal(options.signal.aborted, false);
      assert.equal(tool.naturalLanguageProperties, undefined);
    }
    // The registered tool reaches the engine.
    const labelTool = registered.find(({ tool }) => tool.name === "label_document").tool;
    const result = await labelTool.execute({
      profile: DEMO_PROFILE,
      document: DEMO_TREE,
      format: "yaml",
    });
    assert.deepEqual(result.labels, DEMO_LABELS);

    await handle.unregister();
    assert.ok(registered.every(({ options }) => options.signal.aborted), "signals aborted");
    assert.deepEqual(
      [...unregistered].sort(),
      [...TOOL_NAMES].sort(),
      "unregisterTool called for every tool",
    );
    await handle.unregister();
    assert.equal(unregistered.length, TOOL_NAMES.length, "unregister is idempotent");
  });

  it("registers on document.modelContext.registerTool", async () => {
    const registered = [];
    const modelContext = {
      registerTool(tool) {
        registered.push(tool);
        return undefined;
      },
    };
    const handle = await registerWebMcpTools({ host: { document: { modelContext } } });
    assert.equal(handle.surface, "document.modelContext");
    assert.deepEqual(handle.tools, TOOL_NAMES);
    assert.equal(registered.length, TOOL_NAMES.length);
    const lintTool = registered.find((tool) => tool.name === "lint_document");
    assert.deepEqual(await lintTool.execute({ document: DEMO_TREE }), { findings: [] });
    await handle.unregister();
  });

  it("registers on window.toolManager with naturalLanguageProperties and an AbortSignal", async () => {
    const registered = [];
    const toolManager = {
      registerTool(tool) {
        registered.push(tool);
        return Promise.resolve();
      },
    };
    const handle = await registerWebMcpTools({ host: { window: { toolManager } } });
    assert.equal(handle.surface, "window.toolManager");
    assert.deepEqual(handle.tools, TOOL_NAMES);
    assert.equal(registered.length, TOOL_NAMES.length);
    for (const tool of registered) {
      const nl = tool.naturalLanguageProperties;
      assert.ok(nl, `${tool.name}: naturalLanguageProperties`);
      assert.ok(TOOL_NAMES.includes(tool.name));
      assert.equal(typeof nl.title, "string");
      assert.ok(nl.title.length > 0);
      assert.equal(typeof nl.description, "string");
      assert.ok(nl.description.length > 0);
      assert.equal(nl.inputSchema.type, "object");
      assert.equal(nl.outputSchema.type, "object");
      assert.deepEqual(nl.annotations, {
        effectHint: "none",
        outputTrustHint: "trusted",
        audienceHint: "developer",
      });
      assert.ok(tool.signal instanceof AbortSignal);
      assert.equal(tool.signal.aborted, false);
      assert.equal(tool.description, undefined, "the description lives in naturalLanguageProperties");
      assert.equal(typeof tool.execute, "function");
    }
    const labelTool = registered.find((tool) => tool.name === "label_document");
    const result = await labelTool.execute({
      profile: DEMO_PROFILE,
      document: DEMO_TREE,
      format: "yaml",
    });
    assert.deepEqual(result.labels, DEMO_LABELS);
    await handle.unregister();
    assert.ok(registered.every((tool) => tool.signal.aborted), "aborting the signals unregisters");
  });

  it("registers through provideContext({ tools }) and clears the context on unregister", async () => {
    const calls = [];
    const modelContext = {
      provideContext(context) {
        calls.push(context);
        return undefined;
      },
    };
    const handle = await registerWebMcpTools({ host: { navigator: { modelContext } } });
    assert.equal(handle.surface, "provideContext");
    assert.deepEqual(handle.tools, TOOL_NAMES);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].tools.length, TOOL_NAMES.length);
    for (const tool of calls[0].tools) {
      assert.ok(TOOL_NAMES.includes(tool.name));
      assert.equal(tool.annotations.readOnlyHint, true);
      assert.equal(tool.inputSchema.type, "object");
    }
    const explainTool = calls[0].tools.find((tool) => tool.name === "explain_label");
    const record = await explainTool.execute({
      profile: DEMO_PROFILE,
      document: DEMO_TREE,
      element_id: "c1",
      format: "yaml",
    });
    assert.equal(record.assignment, "Clause 1");
    await handle.unregister();
    assert.deepEqual(calls[1], { tools: [] });
  });

  it("is a no-op when no WebMCP surface is present", async () => {
    for (const host of [
      {},
      { navigator: {}, document: {}, window: {} },
      { navigator: { modelContext: {} }, window: { toolManager: {} } },
    ]) {
      const handle = await registerWebMcpTools({ host });
      assert.equal(handle.surface, null);
      assert.deepEqual(handle.tools, []);
      await handle.unregister();
    }
    // The default host in Node exposes no WebMCP API.
    const handle = await registerWebMcpTools();
    assert.equal(handle.surface, null);
    assert.deepEqual(handle.tools, []);
    await handle.unregister();
  });

  it("never throws when registration is rejected, and undoes what it registered", async () => {
    const signals = [];
    let count = 0;
    const modelContext = {
      registerTool(tool, options) {
        count += 1;
        signals.push(options.signal);
        if (count === 2) return Promise.reject(new Error("WebMCP rejected the tool"));
        return Promise.resolve();
      },
    };
    const handle = await registerWebMcpTools({ host: { navigator: { modelContext } } });
    assert.equal(handle.surface, null, "a rejected registration is a no-op");
    assert.deepEqual(handle.tools, []);
    assert.equal(signals.length, 2);
    assert.ok(signals[0].aborted, "the earlier registration is cleaned up");
    await handle.unregister();

    const throwingHost = {
      window: {
        toolManager: {
          registerTool() {
            throw new Error("boom");
          },
        },
      },
    };
    const other = await registerWebMcpTools({ host: throwingHost });
    assert.equal(other.surface, null);
    assert.deepEqual(other.tools, []);
    await other.unregister();
  });

  it("prefers navigator.modelContext, then document.modelContext, then window.toolManager, then provideContext", async () => {
    const makeRegister = (log, label) => ({
      registerTool(tool) {
        log.push(label);
        return Promise.resolve(tool);
      },
    });
    const log = [];
    let handle = await registerWebMcpTools({
      host: {
        navigator: { modelContext: makeRegister(log, "navigator") },
        document: { modelContext: makeRegister(log, "document") },
        window: { toolManager: makeRegister(log, "toolManager") },
      },
    });
    assert.equal(handle.surface, "navigator.modelContext");
    assert.ok(log.every((entry) => entry === "navigator"));
    await handle.unregister();

    log.length = 0;
    handle = await registerWebMcpTools({
      host: {
        document: { modelContext: makeRegister(log, "document") },
        window: { toolManager: makeRegister(log, "toolManager") },
      },
    });
    assert.equal(handle.surface, "document.modelContext");
    assert.ok(log.every((entry) => entry === "document"));
    await handle.unregister();

    log.length = 0;
    handle = await registerWebMcpTools({
      host: {
        navigator: { modelContext: { provideContext() {} } },
        window: { toolManager: makeRegister(log, "toolManager") },
      },
    });
    assert.equal(handle.surface, "window.toolManager");
    assert.ok(log.every((entry) => entry === "toolManager"));
    await handle.unregister();
  });
});

describe("the playground wires the WebMCP tools", () => {
  it("Playground.vue registers on mount and unregisters on unmount", () => {
    const source = fs.readFileSync(
      path.join(ROOT, "src", "islands", "Playground.vue"),
      "utf8",
    );
    assert.match(source, /import \{ registerWebMcpTools \} from '\.\.\/lib\/webmcp'/);
    assert.match(source, /onMounted\(\(\) => \{\s*void registerWebMcpTools\(\)/);
    assert.match(source, /onUnmounted\(\(\) => \{/);
    assert.match(source, /handle\.unregister\(\)/);
  });

  it("wasm-engine passes the core's document-lint and CLDR exports through to WasmCore", () => {
    const source = fs.readFileSync(path.join(ROOT, "src", "lib", "wasm-engine.ts"), "utf8");
    assert.match(source, /lint_document_json: pkg\.lint_document_json/);
    assert.match(source, /label_report_json: pkg\.label_report_json/);
    assert.match(source, /load_cldr_data_text: pkg\.load_cldr_data_text/);
    assert.match(source, /set_cldr_artifact: pkg\.set_cldr_artifact/);
  });
});

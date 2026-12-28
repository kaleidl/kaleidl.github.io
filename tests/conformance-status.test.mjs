import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* The live conformance status (kaleidl/kaleidl-testsuite#96): the status
   JSON the testsuite's workflows publish, validated and fetched with an
   offline fallback so the build never depends on the network. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const jiti = createJiti(fileURLToPath(import.meta.url));
const { parseContractStatus, parseFuzzStatus, fetchConformanceStatus } =
  await jiti.import(path.join(HERE, "..", "src", "lib", "conformance-status.ts"));

const fixture = (name) =>
  JSON.parse(fs.readFileSync(path.join(HERE, "fixtures", name), "utf8"));

const response = (value, ok = true) => async () => ({
  ok,
  json: async () => value,
});

describe("the live conformance status", () => {
  it("parses the published contract and fuzz fixtures", () => {
    const contract = parseContractStatus(fixture("conformance-contract.json"));
    assert.equal(contract.schema, "kaleidl-conformance/1");
    assert.equal(contract.overall, "pass");
    assert.equal(contract.vectors.length, 20);
    assert.equal(contract.realizations.length, 14);
    const fuzz = parseFuzzStatus(fixture("conformance-fuzz.json"));
    assert.equal(fuzz.schema, "kaleidl-fuzz-status/1");
    assert.equal(fuzz.overall, "pass");
    assert.deepEqual(fuzz.runtimes, ["gem", "py", "py-pure", "rs", "ruby", "ts", "wasm"]);
  });

  it("refuses a foreign schema tag or a malformed status", () => {
    assert.equal(parseContractStatus({ ...fixture("conformance-contract.json"), schema: "other/1" }), null);
    assert.equal(parseContractStatus({ ...fixture("conformance-contract.json"), overall: "maybe" }), null);
    assert.equal(parseFuzzStatus({ ...fixture("conformance-fuzz.json"), schema: "other/1" }), null);
    assert.equal(parseFuzzStatus({ ...fixture("conformance-fuzz.json"), identical: "3" }), null);
    assert.equal(parseFuzzStatus(null), null);
  });

  it("reads both statuses through a fetch", async () => {
    const contract = fixture("conformance-contract.json");
    const fuzz = fixture("conformance-fuzz.json");
    const fetchImpl = async (url) => ({
      ok: true,
      json: async () => (String(url).includes("contract") ? contract : fuzz),
    });
    const status = await fetchConformanceStatus(fetchImpl);
    assert.equal(status.contract.overall, "pass");
    assert.equal(status.fuzz.cases, 3);
  });

  it("yields nulls when the fetch fails or the response is not ok", async () => {
    const offline = await fetchConformanceStatus(async () => {
      throw new Error("offline");
    });
    assert.deepEqual(offline, { contract: null, fuzz: null });
    const refused = await fetchConformanceStatus(response({}, false));
    assert.deepEqual(refused, { contract: null, fuzz: null });
    const foreign = await fetchConformanceStatus(response({ schema: "other/1" }));
    assert.deepEqual(foreign, { contract: null, fuzz: null });
  });
});

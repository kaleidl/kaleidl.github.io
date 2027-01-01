import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* The playground's #p= share codec: encode -> decode round-trips, the
   hash forms parse, and a malformed token decodes to null. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const jiti = createJiti(fileURLToPath(import.meta.url));
const { encodeShareToken, decodeShareToken, parsePlaygroundHash, resolvePresetId } =
  await jiti.import(path.join(HERE, "..", "src", "lib", "playground-share.ts"));

const STATE = {
  format: "lml",
  profile: "instance A < LabelStyle {\n  name = \"A\"\n}\n",
  tree: '{ "type": "document", "id": "doc", "children": [] }',
  vocabulary: '{"clause": "Clause"}',
};

describe("playground share codec", () => {
  it("encodes and decodes the state round-trip", async () => {
    const token = await encodeShareToken(STATE);
    assert.match(token, /^[zu][A-Za-z0-9_-]+$/);
    assert.ok(token.length < 200, "a tiny state compresses small");
    assert.deepEqual(await decodeShareToken(token), STATE);
  });

  it("round-trips unicode and large payloads", async () => {
    const big = {
      format: "yaml",
      profile: "name: \"日本語 — 附录 — Ա — ①\"\n".repeat(200),
      tree: '{ "type": "document", "id": "doc" }',
      vocabulary: '{"annex": "附录"}',
    };
    const token = await encodeShareToken(big);
    assert.deepEqual(await decodeShareToken(token), big);
  });

  it("a plain (uncompressed) token decodes too", async () => {
    const json = JSON.stringify(STATE);
    const token =
      "u" +
      Buffer.from(json, "utf8")
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
    assert.deepEqual(await decodeShareToken(token), STATE);
  });

  it("malformed tokens decode to null", async () => {
    for (const token of ["", "x", "qabc", "z", "z!!!", "u", "zAAAA"]) {
      assert.equal(await decodeShareToken(token), null, token);
    }
  });

  it("parses #p= and #preset= hashes", () => {
    assert.deepEqual(parsePlaygroundHash("#p=zAbC"), { kind: "share", token: "zAbC" });
    assert.deepEqual(parsePlaygroundHash("#preset=iso-golden"), {
      kind: "preset",
      id: "iso-golden",
    });
    assert.deepEqual(parsePlaygroundHash("p=zAbC"), { kind: "share", token: "zAbC" });
    assert.equal(parsePlaygroundHash(""), null);
    assert.equal(parsePlaygroundHash("#other"), null);
  });

  it("resolves the legacy i18n preset id for existing #preset= links", () => {
    assert.equal(resolvePresetId("i18n-sota"), "i18n-label-style");
    assert.equal(resolvePresetId("i18n-label-style"), "i18n-label-style");
    assert.equal(resolvePresetId("iso"), "iso");
  });
});

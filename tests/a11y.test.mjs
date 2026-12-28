import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";

/* Structural accessibility checks over every built page (kaleidl/
   kaleidl.github.io#127): every route carries a lang, a title, a meta
   description, exactly one h1, the main landmark and the skip link.
   Runs against dist/ (the CI builds before npm test). */

const DIST = path.resolve("dist");

function pages(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) pages(full, out);
    else if (entry.name === "index.html") out.push(full);
  }
  return out;
}

/* Static redirects declared in astro.config.mts (the folded 0.1 release
   notes) build to a bare meta-refresh stub: no html/head/body chrome to
   check. They are not content pages, so the sweep skips them. */
function isRedirectStub(file) {
  return /<meta http-equiv="refresh"/i.test(fs.readFileSync(file, "utf8"));
}

const built = fs.existsSync(DIST) ? pages(DIST).filter((file) => !isRedirectStub(file)) : [];

describe("built pages carry the structural accessibility basics", () => {
  it("found the built pages (npm run build has run)", () => {
    assert.ok(built.length > 10, `expected built pages under ${DIST}, found ${built.length}`);
  });

  for (const file of built) {
    const rel = path.relative(DIST, file);
    it(rel, () => {
      const html = fs.readFileSync(file, "utf8");
      assert.match(html, /<html[^>]*\blang="[^"]+"/, "html lang attribute");
      assert.match(html, /<title>[^<]+<\/title>/, "title");
      assert.match(html, /<meta[^>]*name="description"[^>]*content="[^"]+"/, "meta description");
      const h1s = html.match(/<h1\b/g) ?? [];
      assert.equal(h1s.length, 1, `exactly one h1 (found ${h1s.length})`);
      assert.match(html, /<main[^>]*\bid="main"/, "main landmark");
      const skipLinks = html.match(/href="#main"/g) ?? [];
      assert.equal(skipLinks.length, 1, `exactly one skip-to-content link (found ${skipLinks.length})`);
    });
  }
});

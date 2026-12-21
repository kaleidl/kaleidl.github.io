import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const jiti = createJiti(fileURLToPath(import.meta.url));

const { rssXml, escapeXml } = await jiti.import(path.join(ROOT, "src", "lib", "rss.ts"));
const { SEARCH_PAGES } = await jiti.import(path.join(ROOT, "src", "lib", "search-index.ts"));

describe("blog RSS feed", () => {
  it("escapes XML entities", () => {
    assert.equal(escapeXml("a & b < c > \"d\" 'e'"), "a &amp; b &lt; c &gt; &quot;d&quot; &apos;e&apos;");
  });

  it("emits a well-formed feed with a self link and items", () => {
    const xml = rssXml("https://www.kaleidl.org/", [
      {
        title: "A <post> & title",
        link: "https://www.kaleidl.org/blog/2026-12-20-test",
        description: "The description",
        date: "2026-12-20",
        html: "<p>Body with ]]> inside</p>",
      },
    ]);
    assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
    assert.match(xml, /<atom:link href="https:\/\/www\.kaleidl\.org\/blog\/rss\.xml" rel="self"/);
    assert.match(xml, /<title>A &lt;post&gt; &amp; title<\/title>/);
    assert.match(xml, /<pubDate>Sun, 20 Dec 2026 00:00:00 GMT<\/pubDate>/);
    assert.match(xml, /<link>https:\/\/www\.kaleidl\.org\/blog\/2026-12-20-test<\/link>/);
    assert.match(xml, /<content:encoded><!\[CDATA\[<p>Body with \]\]\]\]><!\[CDATA\[> inside<\/p>\]\]><\/content:encoded>/);
  });
});

describe("site search index", () => {
  it("every static page entry has a rooted url and a title", () => {
    assert.ok(SEARCH_PAGES.length >= 18);
    const urls = new Set();
    for (const entry of SEARCH_PAGES) {
      assert.ok(entry.url.startsWith("/"), `${entry.url}: rooted url`);
      assert.ok(entry.title && entry.description, `${entry.url}: title and description`);
      assert.ok(!urls.has(entry.url), `${entry.url}: duplicate`);
      urls.add(entry.url);
    }
  });
});

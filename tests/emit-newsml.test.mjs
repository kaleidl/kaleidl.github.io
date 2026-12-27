import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { validateOutput } from "newsmlg2";

const POSTS_DIR = "src/pages/blog";
const OUT_DIR = "dist/news-data";
const BASE_URL = "https://www.kaleidl.org";
const DATED_POST_RE = /^(\d{4}-\d{2}-\d{2})-(.+)\.(md|adoc)$/;

function walkFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir).sort()) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function getDatedPosts() {
  return readdirSync(POSTS_DIR)
    .filter((name) => DATED_POST_RE.test(name))
    .sort()
    .map((name) => {
      const [, date, slug] = name.match(DATED_POST_RE);
      return { name, id: `${date}-${slug}` };
    });
}

describe("NewsML-G2 spoke emission", () => {
  it("builds the site and emits a valid, deterministic NewsML-G2 feed", () => {
    execFileSync("npm", ["run", "build"], { stdio: "inherit" });

    // 1. validateOutput returns []
    assert.deepStrictEqual(validateOutput(OUT_DIR), []);

    // 2. One article package per dated post, and one NewsItem per post in newsml.xml
    const posts = getDatedPosts();
    assert.ok(posts.length >= 1, "expected at least one dated post in src/pages/blog");

    const articlesDir = join(OUT_DIR, "articles");
    const emittedPackages = readdirSync(articlesDir).sort();
    assert.deepStrictEqual(
      emittedPackages,
      posts.map((p) => p.id),
    );

    for (const post of posts) {
      assert.ok(existsSync(join(articlesDir, post.id, "newsml.xml")));
      assert.ok(existsSync(join(articlesDir, post.id, "body.md")));
    }

    const feedXml = readFileSync(join(OUT_DIR, "newsml.xml"), "utf8");
    const newsItems = feedXml.match(/<newsItem\b/g) ?? [];
    assert.strictEqual(newsItems.length, posts.length);

    // 3. Every canonical equals https://www.kaleidl.org/blog/<date>-<slug>/
    //    and matching page dist/blog/<date>-<slug>/index.html exists
    const canonicals = [...feedXml.matchAll(/<link\s+rel="irel:canonical"\s+href="([^"]+)"/g)].map(
      (m) => m[1],
    );
    const expectedCanonicals = posts.map((p) => `${BASE_URL}/blog/${p.id}/`);
    assert.deepStrictEqual(canonicals.slice().sort(), expectedCanonicals.slice().sort());

    for (const post of posts) {
      assert.ok(
        existsSync(join("dist", "blog", post.id, "index.html")),
        `missing built page dist/blog/${post.id}/index.html`,
      );
    }

    // 4. Listing page /blog is built and links every post
    const listingPath = join("dist", "blog", "index.html");
    assert.ok(existsSync(listingPath), "missing built listing page dist/blog/index.html");
    const listingHtml = readFileSync(listingPath, "utf8");
    for (const post of posts) {
      assert.ok(
        listingHtml.includes(`/blog/${post.id}`),
        `listing page dist/blog/index.html missing link to /blog/${post.id}`,
      );
    }

    // 5. Re-emitting produces byte-identical output (determinism)
    const beforeFiles = walkFiles(OUT_DIR);
    const beforeBytes = new Map(beforeFiles.map((f) => [f, readFileSync(f)]));

    execFileSync("node", ["scripts/emit-newsml.mjs"], { stdio: "inherit" });

    const afterFiles = walkFiles(OUT_DIR);
    assert.deepStrictEqual(afterFiles, beforeFiles);
    for (const f of afterFiles) {
      assert.strictEqual(
        Buffer.compare(beforeBytes.get(f), readFileSync(f)),
        0,
        `non-deterministic output in ${f}`,
      );
    }

    // 6. Issue #5 acceptance criteria: no internal network-membership post,
    //    headline item is a product post, and /blog renders real content.
    const internalPostRe = /newsml-g2-feed|\b(?:joins|launches|publishes)\s+(?:the\s+)?newsml-g2\s+feed\b/i;
    for (const post of posts) {
      assert.doesNotMatch(post.id, internalPostRe);
    }
    assert.doesNotMatch(feedXml, internalPostRe);
    assert.doesNotMatch(listingHtml, internalPostRe);
    assert.ok(!existsSync(join("dist", "blog", "2026-12-09-kaleidl-newsml-g2-feed")));

    const firstHeadline = feedXml.match(/<newsItem\b[\s\S]*?<headline>([^<]+)<\/headline>/)?.[1] ?? "";
    assert.match(firstHeadline, /kaleidl|ladl/i, `expected product headline, got: ${firstHeadline}`);
    assert.doesNotMatch(firstHeadline, internalPostRe);

    const articleCount = listingHtml.match(/<article\b/g)?.length ?? 0;
    assert.strictEqual(articleCount, posts.length);
  });
});

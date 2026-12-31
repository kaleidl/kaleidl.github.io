import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

/* The 2027 information architecture (kaleidl/kaleidl.github.io#172):
   a ≤7-item top nav ordered by reader goal, a grouped footer, eight new
   pages with breadcrumb structured data, the homepage Organization and
   SoftwareApplication JSON-LD, the FAQPage JSON-LD, and a search index
   covering every new page. Built-page assertions run against dist/ (CI
   builds before npm test) and are skipped gracefully when it is absent. */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const DIST = path.join(ROOT, "dist");
const jiti = createJiti(fileURLToPath(import.meta.url));
const { SEARCH_PAGES } = await jiti.import(path.join(ROOT, "src", "lib", "search-index.ts"));

const LAYOUT = fs.readFileSync(path.join(ROOT, "src", "layouts", "Layout.astro"), "utf8");
const distBuilt = fs.existsSync(DIST);

function builtPage(url) {
  const clean = url.replace(/^\/+/, "");
  const candidates =
    clean === ""
      ? ["index.html"]
      : clean.endsWith("/")
        ? [`${clean}index.html`]
        : [clean, `${clean}.html`, `${clean}/index.html`];
  for (const candidate of candidates) {
    const file = path.join(DIST, candidate);
    if (fs.existsSync(file) && fs.statSync(file).isFile()) return file;
  }
  return null;
}

function readBuilt(url) {
  const file = builtPage(url);
  assert.ok(file, `built page for ${url} under dist/`);
  return fs.readFileSync(file, "utf8");
}

function jsonLdBlocks(html) {
  const blocks = [];
  const pattern = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  for (const match of html.matchAll(pattern)) {
    const parsed = JSON.parse(match[1]);
    if (Array.isArray(parsed)) blocks.push(...parsed);
    else blocks.push(parsed);
  }
  return blocks;
}

function jsonLdTypes(html) {
  return jsonLdBlocks(html).map((entry) => entry["@type"]);
}

const NAV = [
  { href: "/why", label: "Why" },
  { href: "/solutions", label: "Solutions" },
  { href: "/docs", label: "Docs" },
  { href: "/agents", label: "Agents" },
  { href: "/conformance", label: "Conformance" },
  { href: "/playground", label: "Playground" },
  { href: "/blog", label: "Blog" },
];

const FOOTER = {
  Solutions: [
    "/why",
    "/solutions/standards-bodies",
    "/solutions/enterprise-documentation",
    "/solutions/publishing-tooling",
    "/solutions/ai-agents",
  ],
  Docs: [
    "/start",
    "/guide",
    "/labels",
    "/labels/lml",
    "/labels/spec",
    "/reference",
    "/examples",
    "/examples/conventions",
    "/flavors",
    "/integrations",
    "/agents",
  ],
  Trust: ["/conformance", "/performance", "/releases", "/licensing", "/about"],
};

const NEW_PAGES = [
  {
    url: "/why",
    source: "src/pages/why.astro",
    breadcrumb: ["/", "/why"],
  },
  {
    url: "/solutions",
    source: "src/pages/solutions.astro",
    breadcrumb: ["/", "/solutions"],
  },
  {
    url: "/solutions/standards-bodies",
    source: "src/pages/solutions/standards-bodies.astro",
    breadcrumb: ["/", "/solutions", "/solutions/standards-bodies"],
  },
  {
    url: "/solutions/enterprise-documentation",
    source: "src/pages/solutions/enterprise-documentation.astro",
    breadcrumb: ["/", "/solutions", "/solutions/enterprise-documentation"],
  },
  {
    url: "/solutions/publishing-tooling",
    source: "src/pages/solutions/publishing-tooling.astro",
    breadcrumb: ["/", "/solutions", "/solutions/publishing-tooling"],
  },
  {
    url: "/solutions/ai-agents",
    source: "src/pages/solutions/ai-agents.astro",
    breadcrumb: ["/", "/solutions", "/solutions/ai-agents"],
  },
  {
    url: "/docs",
    source: "src/pages/docs.astro",
    breadcrumb: ["/", "/docs"],
  },
  {
    url: "/agents",
    source: "src/pages/agents.astro",
    breadcrumb: ["/", "/agents"],
  },
];

describe("navigation and footer structure", () => {
  const navBlock = LAYOUT.match(/const nav = \[([\s\S]*?)\n\]/)?.[1] ?? "";
  const navItems = [...navBlock.matchAll(/\{ href: '([^']+)', label: '([^']+)' \}/g)].map(
    (match) => ({ href: match[1], label: match[2] }),
  );

  it("the top nav carries the seven audience-oriented items, in order", () => {
    assert.deepEqual(navItems, NAV);
    assert.ok(navItems.length <= 7, "at most seven top-level nav items");
    assert.ok(!navItems.some((item) => item.href === "/about"), "About moved out of the top nav");
  });

  it("the footer carries grouped accessible link lists for Solutions, Docs and Trust", () => {
    const footerSource = LAYOUT.slice(
      LAYOUT.indexOf("const footerGroups = ["),
      LAYOUT.indexOf("const nav = ["),
    );
    const groups = [];
    for (const chunk of footerSource.split(/\{\s*\n\s*title: /).slice(1)) {
      const title = chunk.match(/^'([^']+)'/)?.[1];
      const hrefs = [...chunk.matchAll(/\{ href: '([^']+)', label: '([^']+)' \}/g)].map(
        (match) => match[1],
      );
      groups.push({ title, hrefs });
    }
    assert.deepEqual(
      groups.map((group) => group.title),
      Object.keys(FOOTER),
    );
    for (const group of groups) {
      assert.deepEqual(group.hrefs, FOOTER[group.title], `${group.title}: footer links`);
    }
    assert.match(LAYOUT, /<nav aria-label="Footer"/, "the footer groups are an accessible nav");
    assert.match(LAYOUT, /<h2[^>]*>\{group\.title\}<\/h2>/, "each footer group has a heading");
    assert.ok(!LAYOUT.includes('aria-label="Explore"'), "the old flat Explore row is gone");
  });

  it("keeps the footer chrome the conformance check requires", () => {
    for (const needle of [
      "https://www.ribose.com",
      "An open source project of",
      "github.com/kaleidl",
      "creativecommons.org/licenses/by/4.0/",
      "rubygems.org/gems/kaleidl",
      "pypi.org/project/kaleidl/",
      "crates.io/crates/kaleidl",
      "npmjs.com/package/kaleidl",
      'href="/privacy/"',
      'href="/terms/"',
      "<LanguageLinks",
      "editUrl",
      "lastModified",
    ]) {
      assert.ok(LAYOUT.includes(needle), `Layout keeps ${needle}`);
    }
  });
});

describe("the new pages and their structured data", () => {
  for (const page of NEW_PAGES) {
    it(`${page.url}: source, search entry, title/description/h1 and BreadcrumbList`, () => {
      assert.ok(fs.existsSync(path.join(ROOT, page.source)), `${page.source} exists`);
      const entry = SEARCH_PAGES.find((candidate) => candidate.url === page.url);
      assert.ok(entry, `${page.url} is in SEARCH_PAGES`);
      assert.ok(entry.title && entry.description, `${page.url} search entry has title and description`);
      assert.ok(Array.isArray(entry.keywords) && entry.keywords.length > 0, `${page.url} search entry has keywords`);

      if (!distBuilt) return;
      const html = readBuilt(page.url);
      assert.match(html, /<title>[^<]+<\/title>/, "title");
      assert.match(html, /<meta[^>]*name="description"[^>]*content="[^"]+"/, "meta description");
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1, "exactly one h1");

      const blocks = jsonLdBlocks(html);
      const types = blocks.map((block) => block["@type"]);
      assert.ok(types.includes("WebSite"), "Layout's WebSite JSON-LD");
      assert.ok(types.includes("BreadcrumbList"), "BreadcrumbList JSON-LD");
      const breadcrumb = blocks.find((block) => block["@type"] === "BreadcrumbList");
      const items = breadcrumb.itemListElement;
      assert.ok(Array.isArray(items) && items.length === page.breadcrumb.length, "breadcrumb length");
      assert.deepEqual(
        items.map((item) => item.position),
        page.breadcrumb.map((_, index) => index + 1),
        "breadcrumb positions",
      );
      for (const [index, item] of items.entries()) {
        assert.ok(item.name, `breadcrumb ${index + 1} has a name`);
        assert.equal(new URL(item.item).pathname, page.breadcrumb[index], `breadcrumb ${index + 1} URL`);
      }
    });
  }
});

describe("homepage and FAQ structured data", () => {
  it("the homepage carries Organization, SoftwareApplication and the SoftwareSourceCode entries", () => {
    if (!distBuilt) return;
    const html = readBuilt("/");
    const types = jsonLdTypes(html);
    assert.ok(types.includes("WebSite"), "WebSite JSON-LD");
    assert.ok(types.includes("Organization"), "Organization JSON-LD");
    assert.ok(types.includes("SoftwareApplication"), "SoftwareApplication JSON-LD");
    assert.equal(
      types.filter((type) => type === "SoftwareSourceCode").length,
      4,
      "all four runtimes keep their SoftwareSourceCode entries",
    );
    const homepage = fs.readFileSync(path.join(ROOT, "src", "pages", "index.astro"), "utf8");
    for (const runtime of ["/solutions/standards-bodies", "/solutions/enterprise-documentation", "/solutions/publishing-tooling", "/solutions/ai-agents"]) {
      assert.ok(homepage.includes(runtime), `the homepage links ${runtime}`);
    }
    assert.ok(homepage.includes('href="/agents"'), "the homepage links /agents");
  });

  it("the FAQ page carries FAQPage JSON-LD matching the visible Q&A", () => {
    const source = fs.readFileSync(path.join(ROOT, "src", "pages", "faq.astro"), "utf8");
    const questionCount = (source.match(/^\s+q: '/gm) ?? []).length;
    assert.ok(questionCount > 0, "the FAQ source has questions");

    if (!distBuilt) return;
    const html = readBuilt("/faq");
    const blocks = jsonLdBlocks(html);
    const faqPage = blocks.find((block) => block["@type"] === "FAQPage");
    assert.ok(faqPage, "FAQPage JSON-LD present");
    assert.equal(faqPage.mainEntity.length, questionCount, "one Question per visible FAQ entry");
    for (const question of faqPage.mainEntity) {
      assert.equal(question["@type"], "Question");
      assert.ok(question.name.length > 0, "question name");
      assert.equal(question.acceptedAnswer["@type"], "Answer");
      assert.ok(question.acceptedAnswer.text.length > 0, "answer text");
      assert.ok(html.includes(question.name), `visible question: ${question.name}`);
    }
    assert.equal((html.match(/<details\b/g) ?? []).length, questionCount, "visible FAQ details count");
  });
});

describe("the search index resolves to built pages", () => {
  it("every SEARCH_PAGES URL resolves to a built page under dist/ (when built)", () => {
    if (!distBuilt) return;
    const missing = SEARCH_PAGES.filter((entry) => !builtPage(entry.url)).map((entry) => entry.url);
    assert.deepEqual(missing, [], "SEARCH_PAGES URLs without a built page");
  });

  it("the index carries the new pages without dropping the existing ones", () => {
    const urls = new Set(SEARCH_PAGES.map((entry) => entry.url));
    for (const page of NEW_PAGES) {
      assert.ok(urls.has(page.url), `SEARCH_PAGES lists ${page.url}`);
    }
    for (const existing of [
      "/",
      "/start",
      "/guide",
      "/labels",
      "/labels/spec",
      "/labels/lml",
      "/labels/explained",
      "/reference",
      "/examples",
      "/examples/iso",
      "/examples/gb",
      "/examples/jis",
      "/examples/conventions",
      "/examples/asciidoctor",
      "/flavors",
      "/integrations",
      "/playground",
      "/conformance",
      "/faq",
      "/releases",
      "/licensing",
      "/about",
      "/privacy",
      "/terms",
      "/blog",
    ]) {
      assert.ok(urls.has(existing), `SEARCH_PAGES keeps ${existing}`);
    }
  });
});

#!/usr/bin/env node
// Generates a 1200x630 Open Graph image per dated blog post into
// public/og/blog/<slug>.png using headless Chrome.
// Usage: CHROME_PATH=... node scripts/generate-og.mjs
// (macOS Chrome is found by default)
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import * as path from "node:path";
import { load as yamlLoad } from "js-yaml";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BLOG = path.join(ROOT, "src", "pages", "blog");
const OUT = path.join(ROOT, "public", "og", "blog");
const CHROME =
  process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

if (!existsSync(CHROME)) {
  console.error(`generate-og: Chrome not found at ${CHROME} (set CHROME_PATH)`);
  process.exit(1);
}

function fontData(relative) {
  const bytes = readFileSync(path.join(ROOT, "node_modules", relative));
  return `data:font/woff2;base64,${bytes.toString("base64")}`;
}

const fraunces = fontData(
  "@fontsource-variable/fraunces/files/fraunces-latin-ext-full-normal.woff2",
);
const mono = fontData(
  "@fontsource-variable/spline-sans-mono/files/spline-sans-mono-latin-wght-normal.woff2",
);
const sans = fontData("@fontsource-variable/spline-sans/files/spline-sans-latin-wght-normal.woff2");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function titleSize(title) {
  const length = title.length;
  if (length > 74) return 42;
  if (length > 56) return 50;
  if (length > 38) return 58;
  return 66;
}

function renderHtml({ title, date }) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
@font-face { font-family: "Fraunces"; src: url("${fraunces}") format("woff2"); font-weight: 100 900; }
@font-face { font-family: "Spline Mono"; src: url("${mono}") format("woff2"); font-weight: 100 900; }
@font-face { font-family: "Spline"; src: url("${sans}") format("woff2"); font-weight: 100 900; }
* { box-sizing: border-box; }
html, body { margin: 0; width: 1200px; height: 630px; background: #0d1218; overflow: hidden; }
body { position: relative; color: #edece4; font-family: "Spline", sans-serif; }
.brand { position: absolute; left: 72px; top: 56px; display: flex; align-items: center; gap: 16px; }
.prism { width: 44px; height: 44px; clip-path: polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%);
  background: conic-gradient(from 210deg at 50% 42%, #5ad4dc 0deg, transparent 60deg, #d47fb2 120deg, transparent 180deg, #dfae4f 240deg, transparent 300deg, #5ad4dc 360deg); }
.brand .word { font-family: "Fraunces", serif; font-weight: 600; font-size: 34px; letter-spacing: -0.02em; }
.site { position: absolute; right: 72px; top: 66px; font-family: "Spline Mono", monospace; font-size: 15px; letter-spacing: 0.18em; color: #9aa5b1; text-transform: uppercase; }
.date { position: absolute; left: 76px; top: 156px; font-family: "Spline Mono", monospace; font-size: 16px; letter-spacing: 0.22em; text-transform: uppercase; color: #5ad4dc; }
h1 { position: absolute; left: 72px; right: 72px; top: 208px; margin: 0; font-family: "Fraunces", serif; font-weight: 640; font-size: ${titleSize(title)}px; line-height: 1.08; letter-spacing: -0.012em; }
.rule { position: absolute; left: 72px; right: 72px; bottom: 96px; height: 1px; background: linear-gradient(90deg, #5ad4dc, #d47fb2 45%, #dfae4f); opacity: 0.85; }
.tag { position: absolute; left: 72px; bottom: 46px; font-family: "Spline Mono", monospace; font-size: 15px; letter-spacing: 0.32em; color: #9aa5b1; text-transform: uppercase; }
</style>
</head>
<body>
  <div class="brand"><span class="prism"></span><span class="word">Kaleidl</span></div>
  <div class="site">www.kaleidl.org/blog</div>
  <div class="date">${escapeHtml(date)} · Blog</div>
  <h1>${escapeHtml(title)}</h1>
  <div class="rule"></div>
  <div class="tag">One profile, every label.</div>
</body>
</html>`;
}

mkdirSync(OUT, { recursive: true });
const tmp = path.join(tmpdir(), "kaleidl-og");
mkdirSync(tmp, { recursive: true });

const files = readdirSync(BLOG)
  .filter((name) => /^\d{4}-\d{2}-\d{2}-.+\.md$/.test(name))
  .sort();

for (const file of files) {
  const slug = file.replace(/\.md$/, "");
  const source = readFileSync(path.join(BLOG, file), "utf8");
  const match = source.match(/^---\n([\s\S]*?)\n---/);
  if (!match) continue;
  const frontmatter = yamlLoad(match[1]);
  if (!frontmatter || frontmatter.draft) continue;
  const date =
    frontmatter.date instanceof Date
      ? frontmatter.date.toISOString().slice(0, 10)
      : String(frontmatter.date ?? "").slice(0, 10);
  const htmlPath = path.join(tmp, `${slug}.html`);
  const outPath = path.join(OUT, `${slug}.png`);
  writeFileSync(htmlPath, renderHtml({ title: frontmatter.title, date }));
  execFileSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--virtual-time-budget=3000",
      `--user-data-dir=${path.join(tmp, "profile")}`,
      "--window-size=1200,630",
      `--screenshot=${outPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: "ignore" },
  );
  console.log(`og: ${slug}`);
}

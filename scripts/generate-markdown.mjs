// Emits a .md twin of every prerendered page, so agents that ask for markdown
// get the content instead of 52 KB of HTML boilerplate (~77% of each page).
//
// Runs at postbuild against build/client, not against the sources: the HTML has
// already had its price tokens resolved and its data interpolated, so there is
// exactly one place where page content is defined.
//
// Two files per page — "/a/b.md" and "/a/b/index.md" — because agents probe both
// shapes when appending .md to a trailing-slash URL. Output is git-ignored.

import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { pageToMarkdown } from "./page-markdown.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const BUILD = join(ROOT, "build", "client");
function walk(dir, found = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, found);
    else if (entry === "index.html") found.push(full);
  }
  return found;
}

const pages = walk(BUILD).map((file) => {
  const dir = dirname(file);
  const segments = relative(BUILD, dir).split(/[\\/]/).filter(Boolean);
  const urlPath = segments.length ? `/${segments.join("/")}/` : "/";
  return { file, dir, urlPath };
});
const pagePaths = new Set(pages.map(({ urlPath }) => urlPath));
let written = 0;
let thin = 0;

for (const { file, dir, urlPath } of pages) {
  const html = readFileSync(file, "utf8");
  const md = pageToMarkdown(html, urlPath, pagePaths);

  // A page whose <main> yielded almost nothing means the extractor missed the
  // markup. Surface it rather than shipping an empty markdown twin.
  if (md.length < 200) thin += 1;

  writeFileSync(join(dir, "index.md"), md);
  written += 1;

  // Sibling form: /fr/blog/plage-stora.md next to /fr/blog/plage-stora/.
  if (relative(BUILD, dir)) {
    const sibling = `${dir}.md`;
    mkdirSync(dirname(sibling), { recursive: true });
    writeFileSync(sibling, md);
    written += 1;
  }
}

if (thin > 0) {
  console.warn(`  warning: ${thin} page(s) produced under 200 chars of markdown`);
}
console.log(`Generated ${written} markdown twins for ${pages.length} pages → build/client/`);

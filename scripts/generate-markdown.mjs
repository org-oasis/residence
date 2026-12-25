// Emits a .md twin of every prerendered page, so agents that ask for markdown
// get the content instead of 52 KB of HTML boilerplate (~77% of each page).
//
// Runs at postbuild against build/client, not against the sources: the HTML has
// already had its price tokens resolved and its data interpolated, so there is
// exactly one place where page content is defined.
//
// Two files per page — "/a/b.md" and "/a/b/index.md" — because agents probe both
// shapes when appending .md to a trailing-slash URL. Output is git-ignored.

import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { pageToMarkdown } from "./page-markdown.mjs";

const BUILD = join(import.meta.dirname, "../build/client");
const pages = readdirSync(BUILD, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.name === "index.html" && entry.isFile())
  .map(({ parentPath: dir }) => {
    const path = relative(BUILD, dir).replaceAll("\\", "/");
    return { dir, urlPath: path ? `/${path}/` : "/" };
  });
const pagePaths = new Set(pages.map(({ urlPath }) => urlPath));
let written = 0;
let thin = 0;

for (const { dir, urlPath } of pages) {
  const html = readFileSync(join(dir, "index.html"), "utf8");
  const md = pageToMarkdown(html, urlPath, pagePaths);

  // A page whose <main> yielded almost nothing means the extractor missed the
  // markup. Surface it rather than shipping an empty markdown twin.
  if (md.length < 200) thin += 1;

  writeFileSync(join(dir, "index.md"), md);
  written += 1;

  // Sibling form: /fr/blog/plage-stora.md next to /fr/blog/plage-stora/.
  if (urlPath !== "/") {
    writeFileSync(`${dir}.md`, md);
    written += 1;
  }
}

if (thin > 0) {
  console.warn(`  warning: ${thin} page(s) produced under 200 chars of markdown`);
}
console.log(`Generated ${written} markdown twins for ${pages.length} pages → build/client/`);

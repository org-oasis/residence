import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { parseBlogSource } from "../../scripts/blog-frontmatter.mjs";

export const BLOG_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "src", "content", "blog");

/**
 * Every localized markdown file, with the frontmatter `keywords` list removed.
 * Keywords are search queries, not claims: they may legitimately name things the
 * prose must not assert (e.g. an airport travellers wrongly search for).
 */
function loadArticles() {
  return readdirSync(BLOG_DIR)
    .filter((slug) => statSync(join(BLOG_DIR, slug)).isDirectory())
    .flatMap((slug) =>
      readdirSync(join(BLOG_DIR, slug))
        .filter((file) => file.endsWith(".md"))
        .map((file) => {
          const path = join(BLOG_DIR, slug, file);
          const { data, content } = parseBlogSource(readFileSync(path, "utf8"), path);
          const { keywords: _keywords, ...claims } = data;
          return {
            id: `${slug}/${file}`,
            slug,
            lang: file.replace(".md", ""),
            // Frontmatter still carries prose (title, description, FAQ answers),
            // so it is audited too — only the keyword list is exempt.
            text: `${JSON.stringify(claims)}\n${content}`,
          };
        }),
    );
}

export const ARTICLES = loadArticles();

/** One entry per sentence; a table row stays whole, so its cells are read together. */
export function sentences(text) {
  return text
    .split("\n")
    .flatMap((line) => (line.includes("<tr>") ? [line] : line.split(/(?<=[.!?؟])["\s]/u)))
    .map((part) => part.replace(/<[^>]+>/g, " ").trim())
    .filter(Boolean);
}

/** Sentences of the corpus for which `test(sentence, lang)` is true, with their article. */
export function offenders(test) {
  return ARTICLES.flatMap(({ id, lang, text }) =>
    sentences(text).filter((s) => test(s, lang)).map((s) => `${id}: ${s.slice(0, 160)}`),
  );
}

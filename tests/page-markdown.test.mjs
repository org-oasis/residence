import { expect, test } from "bun:test";
import { pageToMarkdown } from "../scripts/page-markdown.mjs";

test("markdown copies a page's canonical and emits one document title", () => {
  const html = '<link rel="canonical" href="https://residence-oasis.com/fr/"><main><p>Welcome</p><h1>Oasis</h1><p>Filfila</p></main>';
  const md = pageToMarkdown(html, "/", new Set(["/", "/fr/"]));
  expect(md.match(/^# Oasis$/gm)).toHaveLength(1);
  expect(md).toContain("Canonical HTML version: https://residence-oasis.com/fr/\n");
  expect(md).toContain("Welcome");
  expect(md).toContain("Filfila");
});

test("markdown cards retain readable labels and only existing twins receive markdown links", () => {
  const html = '<main><h1>Guides</h1><ul><li><a href="/en/blog/guide/"><h2>Our guide</h2><p>Useful details</p></a></li></ul>' +
    '<p><a href="/assets/photo.avif">Photo</a> <a href="/en/blog/guide/#map">Map</a></p></main>';
  const md = pageToMarkdown(html, "/en/blog/", new Set(["/en/blog/", "/en/blog/guide/"]));
  expect(md).toContain('[Our guide Useful details](https://residence-oasis.com/en/blog/guide.md)');
  expect(md).toContain('[Photo](https://residence-oasis.com/assets/photo.avif)');
  expect(md).toContain('[Map](https://residence-oasis.com/en/blog/guide/#map)');
});

test("a page says whose it is, once", () => {
  const page = (title) => `<meta property="og:site_name" content="Résidence Oasis"/><main><h1>${title}</h1><p>Filfila</p></main>`;
  expect(pageToMarkdown(page("F2 Double Classique N°4"), "/", new Set())).toStartWith("# F2 Double Classique N°4 | Résidence Oasis\n");
  expect(pageToMarkdown(page("Contacter la Résidence Oasis"), "/", new Set())).toStartWith("# Contacter la Résidence Oasis\n");
});

test("what assistive technology skips is left out of the copy", () => {
  const html = '<main><h1>Oasis</h1><ul><li>Wi-Fi</li></ul><ul class="echo" aria-hidden="true"><li>Wi-Fi <ul><li>again</li></ul></li></ul>' +
    '<p><span aria-hidden="true">decor <span>nested</span></span>Kept</p><p><img aria-hidden="true" src="/a.avif">Also kept</p></main>';
  const md = pageToMarkdown(html, "/", new Set());
  expect(md.match(/Wi-Fi/g)).toHaveLength(1);
  expect(md).not.toMatch(/again|decor|nested/);
  expect(md).toContain("Kept");
  expect(md).toContain("Also kept");
});

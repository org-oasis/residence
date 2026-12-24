import { expect, test } from "bun:test";
import { applyPriceTokens, joinThousands, readingMinutes, renderBlogBody } from "../scripts/blog-html.mjs";
import { parseBlogSource } from "../scripts/blog-frontmatter.mjs";
import { eurFrom, peakRateDzd, rateDzd, SEASON_DISPLAY_ORDER } from "../src/data/pricing.ts";

const TIER_KEYS = ["studio", "f2", "f2jacuzzi", "f3"];
const plain = (html) => html.replaceAll("\u00a0", " ");
const amount = (n) => plain(joinThousands(String(n).replace(/\B(?=(\d{3})+$)/g, " ")));

test("only accepts a YAML frontmatter mapping and preserves the article body", () => {
  const valid = '\uFEFF---\r\ntitle: A guide\r\ndescription: "A trip to Filfila"\r\n---\r\n\r\n## Article\r\n';
  expect(parseBlogSource(valid)).toMatchObject({
    data: { title: "A guide", description: "A trip to Filfila" },
    content: "\r\n## Article\r\n",
  });
  expect(() => parseBlogSource('---json\n{"title":"Example"}\n---\nArticle')).toThrow("YAML frontmatter");
  expect(() => parseBlogSource("---\n- A title\n---\nArticle")).toThrow("YAML mapping");
});

test.each(["{{PRICING_TABLE}}", "<p>{{PRICING_TABLE}}</p>"])(
  "expands %s into a standalone pricing table",
  (source) => {
    const html = renderBlogBody(`Before\n\n${source}\n\nAfter`, "en");
    expect(html).toMatch(/^<p>Before<\/p>\s*<div class="table-scroll"[^>]*><table>/);
    expect(html).toContain("Studio Deluxe");
    expect(html).toMatch(/<\/table><\/div>\s*<p>After<\/p>/);
  },
);

test("the price table gives the lowest rate and the July and August rate of every format", () => {
  const rows = plain(renderBlogBody("{{PRICING_TABLE}}", "fr")).match(/<tr><td>.*?<\/tr>/g);
  expect(rows).toHaveLength(TIER_KEYS.length);
  TIER_KEYS.forEach((tier, i) => {
    const [low, high] = [rateDzd(tier, "base"), peakRateDzd(tier)];
    expect(rows[i]).toContain(`<td>${amount(low)} DA (${eurFrom(low)} €)</td><td>${amount(high)} DA (${eurFrom(high)} €)</td>`);
  });
});

test("the season table gives every rate of the year, in the three languages", () => {
  for (const lang of ["fr", "en", "ar"]) {
    const rows = plain(renderBlogBody("{{SEASON_TABLE}}", lang)).match(/<tr><td>.*?<\/tr>/g);
    expect(rows).toHaveLength(SEASON_DISPLAY_ORDER.length);
    SEASON_DISPLAY_ORDER.forEach((season, i) => {
      for (const tier of TIER_KEYS) expect(rows[i]).toContain(`${amount(rateDzd(tier, season))} DA`);
    });
  }
});

test("summer tokens give the July and August rate, and seven nights with the discount", () => {
  expect(plain(applyPriceTokens("{{SUMMER_F3_DZD}} DA, {{SUMMER_F3_EUR}} €"))).toBe("30 000 DA, 120 €");
  expect(plain(applyPriceTokens("{{SUMMER_F2JACUZZI_DZD}} {{SUMMER_STUDIO_EUR}}"))).toBe("20 000 40");
  expect(plain(applyPriceTokens("{{SUMMER_WEEK_F2_DZD}} DA, {{SUMMER_WEEK_F2_EUR}} €"))).toBe("75 600 DA, 302 €");
});

test("uses crawlable page URLs while preserving assets and link fragments", () => {
  const html = renderBlogBody(
    '[Availability](/en/apartments/f2-jacuzzi-3#apt-calendar) [Photo](/assets/3-F2/01.avif) [Contact](https://residence-oasis.com/en/contact?ref=blog)',
    "en",
  );
  expect(html).toContain('href="/en/apartments/f2-jacuzzi-3/#apt-calendar"');
  expect(html).toContain('href="/assets/3-F2/01.avif"');
  expect(html).toContain('href="https://residence-oasis.com/en/contact/?ref=blog"');
});

test("keeps prose that refers to a pricing table and places the table after the paragraph", () => {
  const html = renderBlogBody("<p>Rates vary by season. {{PRICING_TABLE}} details each format.</p>", "en");
  expect(html).toMatch(/^<p>Rates vary by season\. The table below details each format\.<\/p>\s*<div class="table-scroll"[^>]*><table>/);
});

test("frames every table in a named scroller that the keyboard can reach", () => {
  const table = "| Plage | Distance |\n| --- | --- |\n| Filfila | 600 m |";
  const html = renderBlogBody(`${table}\n\nTexte\n\n${table}`, "fr");
  expect(html.match(/<table>/g)).toHaveLength(2);
  expect(html.match(/<div class="table-scroll" role="group" tabindex="0" aria-label="Tableau[^"]*"><table>/g)).toHaveLength(2);
  expect(html.match(/<\/table><\/div>/g)).toHaveLength(2);
  expect(html).toContain("<p>Texte</p>");
});

test("allows editorial formatting while removing interactive elements and unknown attributes", () => {
  const html = renderBlogBody(
    '<h3 class="p1 unknown">Tips</h3><p class="p2" style="color: red"><strong>Read this</strong></p>\n\n<form action="/contact"><input name="guest"><button>Submit</button></form>\n\n<a href="ftp://example.com/guide">Guide</a>',
    "fr",
  );
  expect(html).toContain('<h3 class="p1">Tips</h3>');
  expect(html).toContain('<p class="p2"><strong>Read this</strong></p>');
  expect(html).toContain("<a>Guide</a>");
  expect(html).not.toMatch(/<(?:form|input|button)\b|style=/);
});

test("keeps a price in one piece, so Arabic text cannot show it backwards", () => {
  expect(joinThousands("13 000 DA, 1 250 000 DA")).toBe("13\u00a0000 DA, 1\u00a0250\u00a0000 DA");
  expect(joinThousands("en 2026, 300 m")).toBe("en 2026, 300 m");
  expect(joinThousands("+213 5 61 47")).toBe("+213 5 61 47");
  for (const lang of ["fr", "en", "ar"]) {
    const html = renderBlogBody("{{PRICING_TABLE}}\n\n{{EXTRA_PERSON_NOTE}} 12 500 DA", lang);
    expect(html).not.toMatch(/\d \d{3}(?!\d)/);
  }
});

test.each([
  ["an empty article", "", 1],
  ["one full minute", "plage ".repeat(200), 1],
  ["one word more", "plage\n".repeat(201), 2],
  ["Arabic text", "\u0634\u0627\u0637\u0626 ".repeat(401), 3],
  ["a price held together by a no-break space", "13\u00a0000 ".repeat(200), 1],
])("rounds the reading time up at 200 words a minute: %s", (_case, text, minutes) => {
  expect(readingMinutes(text)).toBe(minutes);
});

test("the Arabic note on extra guests uses the dual, not a figure before a plural", () => {
  const html = renderBlogBody("{{EXTRA_PERSON_NOTE}}", "ar");
  expect(html).toContain("شخصين إضافيين");
  expect(html).not.toContain("2 أشخاص");
});

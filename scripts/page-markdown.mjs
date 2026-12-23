import { SITE_URL as SITE } from "../src/lib/site-url.ts";

const DIRECTIVE = `> For the complete documentation index, see [llms.txt](${SITE}/llms.txt). Every page on this site is also available as markdown by appending \`.md\` to its URL.`;

const ENTITIES = {
  amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'", nbsp: " ",
  eacute: "é", egrave: "è", agrave: "à", ccedil: "ç", ecirc: "ê", ocirc: "ô",
  ugrave: "ù", icirc: "î", acirc: "â", euml: "ë", iuml: "ï", ndash: "–", mdash: "—",
  laquo: "«", raquo: "»", hellip: "…", euro: "€", deg: "°", times: "×", rsquo: "’",
};

const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&([a-zA-Z#0-9]+);/g, (m, name) => ENTITIES[name] ?? m);

/** Collapse runs of whitespace but keep the string's leading/trailing intent. */
const tidy = (s) => decode(s).replace(/\s+/g, " ").trim();

/** Strip every tag from a fragment, used for cells and headings. */
const plain = (html) => tidy(html.replace(/<\/(?:div|p|h[1-6]|li|span|time)>|<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, ""));

function markdownLink(href, canonical, pagePaths) {
  const url = URL.parse(decode(href), canonical);
  if (!url || !["http:", "https:", "tel:", "mailto:"].includes(url.protocol)) return null;
  if (url.origin === SITE && !url.hash) {
    const path = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;
    if (pagePaths.has(path)) url.pathname = path === "/" ? "/index.md" : `${path.slice(0, -1)}.md`;
  }
  return url.href.replaceAll("(", "%28").replaceAll(")", "%29");
}

/**
 * Inline tags to markdown. Links are absolutised and pointed at the .md twin so
 * an agent following them keeps getting markdown rather than falling back to HTML.
 */
function inline(html, linkTarget) {
  let out = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t) => `**${plain(t)}**`)
    .replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t) => `*${plain(t)}*`)
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_, t) => `\`${plain(t)}\``)
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, t) => {
      const label = plain(t).replace(/[[\]\\]/g, "\\$&");
      if (!label) return "";
      const target = linkTarget(href);
      return target ? `[${label}](${target})` : label;
    });
  // Anything still tagged is layout we have no markdown equivalent for (svg
  // icons, wrappers). Drop the tags but keep whatever text they wrapped.
  out = out.replace(/<[^>]+>/g, " ");
  return tidy(out);
}

function tableToMarkdown(html, textOf) {
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((r) =>
    [...r[1].matchAll(/<(td|th)[^>]*>([\s\S]*?)<\/\1>/gi)].map((c) => textOf(c[2]).replaceAll("|", "\\|")),
  );
  if (!rows.length) return "";
  const width = Math.max(...rows.map((r) => r.length));
  const pad = (r) => [...r, ...Array(width - r.length).fill("")];
  const [head, ...body] = rows;
  return [
    `| ${pad(head).join(" | ")} |`,
    `| ${Array(width).fill("---").join(" | ")} |`,
    ...body.map((r) => `| ${pad(r).join(" | ")} |`),
  ].join("\n");
}

/** Bullet or numbered list to markdown. */
function listToMarkdown(html, ordered, textOf) {
  return [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
    .map((li, i) => {
      const text = textOf(li[1]);
      return text ? `${ordered ? `${i + 1}.` : "-"} ${text}` : "";
    })
    .filter(Boolean)
    .join("\n");
}

/**
 * Walk the page's <main> in document order.
 *
 * Structured blocks (tables, lists, headings, quotes) are converted first and
 * parked behind placeholders so their markdown survives the flattening pass.
 * Everything left is split on block-level tag boundaries and emitted as
 * paragraphs — without that fallthrough, any text living in a bare div or span
 * (price grids, card metadata, definition lists) silently vanished from the
 * markdown while staying visible in the HTML.
 */
function htmlToMarkdown(main, textOf) {
  const stash = [];
  // Numeric placeholders use NUL to distinguish them from editorial prose.
  const park = (md) => (md ? `\u0000${stash.push(md) - 1}\u0000` : "");

  let s = main
    .replace(/<(script|style|template)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");

  s = s.replace(/<table[^>]*>[\s\S]*?<\/table>/gi, (m) => park(tableToMarkdown(m, textOf)));
  s = s.replace(/<(ul|ol)[^>]*>[\s\S]*?<\/\1>/gi, (m, tag) =>
    park(listToMarkdown(m, tag.toLowerCase() === "ol", textOf)),
  );
  s = s.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, lvl, text) => {
    const t = textOf(text);
    return t ? park(`${"#".repeat(Number(lvl))} ${t}`) : "";
  });
  s = s.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, text) => {
    const t = textOf(text);
    return t ? park(`> ${t}`) : "";
  });

  const BLOCK = "p|div|section|article|aside|header|footer|nav|main|li|dt|dd|tr|figure|figcaption|form|label|button";
  s = s
    .replace(new RegExp(`</?(?:${BLOCK})\\b[^>]*>`, "gi"), "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    // oxlint-disable-next-line no-control-regex
    .replace(/\u0000(\d+)\u0000/g, "\n\n\u0000$1\u0000\n\n");

  const blocks = [];
  for (const chunk of s.split(/\n{2,}/)) {
    const raw = chunk.trim();
    if (!raw) continue;
    // oxlint-disable-next-line no-control-regex
    const parked = raw.match(/^\u0000(\d+)\u0000$/);
    if (parked) {
      blocks.push(stash[Number(parked[1])]);
      continue;
    }
    const text = textOf(raw);
    // Nested wrappers can repeat the same run of text; keep the first only.
    if (text && text !== blocks[blocks.length - 1]) blocks.push(text);
  }
  return blocks;
}

const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

/** Length of the element that opens at the start of `html`, its own nested tags of that name included. */
function elementLength(html, openTag, name) {
  if (VOID_TAGS.has(name) || openTag.endsWith("/>")) return openTag.length;
  let depth = 0;
  for (const tag of html.matchAll(new RegExp(`<(/?)${name}\\b[^>]*>`, "gi"))) {
    depth += tag[1] ? -1 : 1;
    if (depth === 0) return tag.index + tag[0].length;
  }
  return html.length;
}

/** The page without its decoration: what screen readers skip is no use to a reader of plain text either. */
function withoutHidden(html) {
  const kept = [];
  let rest = html;
  for (let tag; (tag = /<([a-z][\w-]*)\b[^>]*\saria-hidden="true"[^>]*>/i.exec(rest)); ) {
    kept.push(rest.slice(0, tag.index));
    rest = rest.slice(tag.index);
    rest = rest.slice(elementLength(rest, tag[0], tag[1].toLowerCase()));
  }
  return [...kept, rest].join("");
}

function metaOf(html, key, attr = "name") {
  const re = new RegExp(`<meta[^>]*${attr}="${key}"[^>]*content="([^"]*)"`, "i");
  const alt = new RegExp(`<meta[^>]*content="([^"]*)"[^>]*${attr}="${key}"`, "i");
  const m = html.match(re) ?? html.match(alt);
  return m ? decode(m[1]) : "";
}

const mainOf = (html) => withoutHidden(html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "");

/** How a page introduces itself: its heading, with the site's name, and its description. */
export function pageFacts(html, main = mainOf(html)) {
  const title =
    plain(main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "") ||
    decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").split("|")[0].trim();
  // Read on its own, the copy must still say whose page it is.
  const siteName = metaOf(html, "og:site_name", "property");
  const heading = !siteName || title.includes(siteName) ? title : `${title} | ${siteName}`;
  return { heading, description: metaOf(html, "description") };
}

export function pageToMarkdown(html, urlPath, pagePaths) {
  const main = mainOf(html);
  const canonicalTag = html.match(/<link\b(?=[^>]*\brel="canonical")[^>]*>/i)?.[0] ?? "";
  const canonical = decode(canonicalTag.match(/\bhref="([^"]+)"/i)?.[1] ?? `${SITE}${urlPath}`);
  const textOf = (fragment) => inline(fragment, (href) => markdownLink(href, canonical, pagePaths));
  const blocks = htmlToMarkdown(main.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/i, ""), textOf);

  const { heading, description } = pageFacts(html, main);
  const head = [`# ${heading}`, DIRECTIVE];
  if (description) head.push(`*${description}*`);
  head.push(`Canonical HTML version: ${canonical}`);

  return `${[...head, ...blocks].join("\n\n")}\n`;
}

import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { telegramHref, whatsappHref } from "../src/components/kit/contact-links.ts";
import { dictFor } from "../src/lib/i18n.ts";

const textOf = (href: string) => new URL(href).searchParams.get("text");
const fr = dictFor("fr").contact.message;

describe("the first message is already written", () => {
  test("without an apartment, it asks for dates and people only", () => {
    expect(textOf(whatsappHref(fr))).toBe(
      "Salem alaykoum, bonjour.\nJe voudrais connaître le prix et la disponibilité à la Résidence Oasis.\nArrivée :\nDépart :\nNombre de personnes :",
    );
  });

  test("from an apartment, it names the apartment and uses its number", () => {
    const href = whatsappHref(fr, { apartment: { name: "F2 Double Classique", id: "4", phone: "213000000000" } });
    expect(href).toStartWith("https://wa.me/213000000000?text=");
    expect(textOf(href)).toContain("\nAppartement : F2 Double Classique, N°4\nArrivée :");
  });

  test("from an article, it names the article", () => {
    expect(textOf(whatsappHref(fr, { article: "Où se baigner à Skikda ?" }))).toContain("\nArticle lu : Où se baigner à Skikda ?\n");
  });

  test("Telegram carries the same words", () => {
    const topic = { apartment: { name: "Studio", id: "1" } };
    expect(textOf(telegramHref(fr, topic))).toBe(textOf(whatsappHref(fr, topic)));
  });
});

describe("every button of the localized pages carries the message", () => {
  const SRC = join(import.meta.dir, "../src");
  /** Facts about the business, not buttons: structured data and the page for robots. */
  const DATA_FILES = new Set(["lib/jsonld.ts", "routes/root-redirect.tsx", "routes/root-redirect-faq.ts", "data/appData.ts"]);
  const files = (dir: string): string[] =>
    readdirSync(join(SRC, dir)).flatMap((name) => {
      const path = dir ? `${dir}/${name}` : name;
      if (statSync(join(SRC, path)).isDirectory()) return path === "content" ? [] : files(path);
      return /\.tsx?$/.test(name) ? [path] : [];
    });

  test("no component links to the bare chat", () => {
    const bare = files("").filter(
      (path) => !DATA_FILES.has(path) && /social\.(?:whatsapp|telegram)/.test(readFileSync(join(SRC, path), "utf8")),
    );
    expect(bare).toEqual([]);
  });

  test("only the link helper and the site data write a chat address", () => {
    const allowed = new Set(["components/kit/contact-links.ts", "data/appData.ts"]);
    const typed = files("").filter(
      (path) => !allowed.has(path) && /https:\/\/(?:wa\.me|t\.me)\//.test(readFileSync(join(SRC, path), "utf8")),
    );
    expect(typed).toEqual([]);
  });
});

import type { MetaDescriptor } from "react-router";
import { LOCALES, ogLocaleFor, type Lang } from "@/lib/i18n";
import { SITE_URL } from "./site-url";

export { SITE_URL } from "./site-url";
/** The preview cards of the site: a photograph with the logo (scripts/generate-og.mjs). */
export const HOME_CARD = "/og/og-home.jpg";
export const APARTMENTS_CARD = "/og/og-apartments.jpg";
export const SHARE_CARD_WIDTH = 1200;
export const SHARE_CARD_HEIGHT = 630;

/** Every card in /og/ is made at one size, so its dimensions can be declared. */
const SHARE_CARD = /^\/og\/[a-z\d-]+\.jpg$/;

/** Longest title Google usually shows whole (about 580 px of Latin text). */
export const TITLE_BUDGET = 65;

/**
 * The title with the first suffix that keeps it within the budget, or the
 * bare title when none fits: a cut brand helps nobody, a whole topic does.
 */
export function fitTitle(title: string, suffixes: readonly string[]): string {
  for (const suffix of suffixes) {
    const candidate = `${title} ${suffix}`;
    if (candidate.length <= TITLE_BUDGET) return candidate;
  }
  return title;
}

/** "Guide 2026", "2026 Pricing Guide", "Guide pratique", "دليل 2026" closing a question title. */
const GUIDE_TAIL =
  /\s*(?:Guide(?: tarifaire)? 2026|2026(?: Pricing)? Guide|Guide pratique|Practical Guide|دليل(?: شامل| الأسعار)? 2026|دليل عملي)$/u;

/**
 * An article's document title. The guide tail is a hint worth keeping when it
 * fits; past the budget the question itself matters more.
 */
export function articleTitle(title: string, suffixes: readonly string[]): string {
  const fitted = fitTitle(title, suffixes);
  if (fitted.length <= TITLE_BUDGET) return fitted;
  return fitTitle(title.replace(GUIDE_TAIL, ""), suffixes);
}

export function apartmentShareImage(slug: string): string {
  return `/og/apartment-${slug}.jpg`;
}

/** The preview card cut from a site photograph: "/assets/COMMON/05.avif" gives "/og/photo-common-05.jpg". */
export function photoShareImage(photo: string): string {
  const name = photo.replace(/^\/assets\//, "").replace(/\.[a-z]+$/, "");
  return `/og/photo-${name.toLowerCase().replace(/\//g, "-")}.jpg`;
}

function shareCardTags(image: string): MetaDescriptor[] {
  if (!SHARE_CARD.test(image)) return [];
  return [
    { property: "og:image:width", content: String(SHARE_CARD_WIDTH) },
    { property: "og:image:height", content: String(SHARE_CARD_HEIGHT) },
    { property: "og:image:type", content: "image/jpeg" },
  ];
}

export interface SeoInput {
  lang: Lang;
  /** Path WITHOUT locale prefix, e.g. "/apartments". Empty string = home. */
  pathname: string;
  title: string;
  description: string;
  image?: string;
  /** What the image shows; the page title when it has no words of its own. */
  imageAlt?: string;
  type?: "website" | "article";
  noindex?: boolean;
  jsonLd?: Array<Record<string, unknown>>;
}

function buildLocalizedUrl(lang: Lang, pathname: string): string {
  // Normalise input then always append a single trailing slash. Matches the
  // prerendered file layout (`/<lang>/<path>/index.html`) and avoids both the
  // GitHub Pages 301 (no-slash → with-slash) and accidental `//` double-slashes.
  let clean = pathname.trim();
  if (clean === "" || clean === "/") {
    clean = "";
  } else {
    if (!clean.startsWith("/")) clean = `/${clean}`;
    if (clean.endsWith("/")) clean = clean.slice(0, -1);
  }
  return `${SITE_URL}/${lang}${clean}/`;
}

export function buildMeta({
  lang,
  pathname,
  title,
  description,
  image = HOME_CARD,
  imageAlt = title,
  type = "website",
  noindex = false,
  jsonLd = [],
}: SeoInput): MetaDescriptor[] {
  const tags: MetaDescriptor[] = [
    { title },
    { name: "description", content: description },
    {
      name: "robots",
      content: noindex ? "noindex, nofollow" : "index, follow",
    },
  ];
  if (noindex) return tags;

  const canonical = buildLocalizedUrl(lang, pathname);
  const ogImage = image.startsWith("http") ? image : `${SITE_URL}${image}`;
  tags.push(
    { tagName: "link", rel: "canonical", href: canonical },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: ogImage },
    ...shareCardTags(image),
    { property: "og:image:alt", content: imageAlt },
    { property: "og:type", content: type },
    { property: "og:url", content: canonical },
    { property: "og:locale", content: ogLocaleFor(lang) },
    { property: "og:site_name", content: "Résidence Oasis" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: ogImage },
    { name: "twitter:image:alt", content: imageAlt },
  );

  for (const altLang of LOCALES) {
    tags.push({
      tagName: "link",
      rel: "alternate",
      hrefLang: altLang,
      href: buildLocalizedUrl(altLang, pathname),
    });
    if (altLang !== lang) {
      tags.push({ property: "og:locale:alternate", content: ogLocaleFor(altLang) });
    }
  }
  tags.push({
    tagName: "link",
    rel: "alternate",
    hrefLang: "x-default",
    href: buildLocalizedUrl("fr", pathname),
  });

  for (const data of jsonLd) {
    tags.push({ "script:ld+json": data } as MetaDescriptor);
  }
  return tags;
}

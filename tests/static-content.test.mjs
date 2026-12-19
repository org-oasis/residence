import { expect, test } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router";
import ApartmentDetail, { meta as apartmentMeta } from "../src/pages/ApartmentDetail";
import Apartments, { meta as apartmentsMeta } from "../src/pages/Apartments";
import Contact, { meta as contactMeta } from "../src/pages/Contact";
import Gallery, { meta as galleryMeta } from "../src/pages/Gallery";
import Legal, { meta as legalMeta } from "../src/pages/Legal";
import LangLayout from "../src/routes/lang-layout";
import { allApartments, galleryImages } from "../src/data/appData";
import { dictFor } from "../src/lib/i18n";
import { LOCALES } from "../src/lib/locales";
import { SITE_URL } from "../src/lib/site-url";

async function renderPage(lang, path, route, Component) {
  const { query, dataRoutes } = createStaticHandler([{
    path: "/:lang",
    Component: LangLayout,
    children: [{ path: route, Component }],
  }]);
  const context = await query(new Request(`https://residence-oasis.com/${lang}/${path}/`));
  expect(context.statusCode).toBe(200);
  const router = createStaticRouter(dataRoutes, context);
  const html = renderToStaticMarkup(h(StaticRouterProvider, { router, context, hydrate: false }));

  const page = { headings: [], links: [], fallbackLinks: [], photos: [], summaries: 0, mainText: "" };
  let noscript = "";
  new HTMLRewriter()
    .on("main#main-content", { text({ text }) { page.mainText += text; } })
    .on("h1", {
      element() { page.headings.push(""); },
      text({ text }) { page.headings[page.headings.length - 1] += text; },
    })
    .on("main a[href]", { element(el) { page.links.push(el.getAttribute("href")); } })
    .on("main noscript", { text({ text }) { noscript += text; } })
    .on("main img[src]", { element(el) {
      page.photos.push({ src: el.getAttribute("src"), alt: el.getAttribute("alt") });
    } })
    .on("main details > summary", { element() { page.summaries++; } })
    .transform(html);
  // The streaming parser treats noscript as text. Inspect that fallback as
  // markup in its own pass, as a browser with scripting disabled would.
  new HTMLRewriter().on("a[href]", { element(el) { page.fallbackLinks.push(el.getAttribute("href")); } }).transform(noscript);
  expect(page.headings).toHaveLength(1);
  expect(page.headings[0].trim()).not.toBe("");
  return page;
}

test("public pages resolve localized, self-canonical metadata for valid requests", () => {
  const pages = [
    ["apartments", apartmentsMeta],
    ["apartments/f2-jacuzzi-3", apartmentMeta, "f2-jacuzzi-3"],
    ["gallery", galleryMeta],
    ["contact", contactMeta],
    ["legal/confidentialite", legalMeta, "confidentialite"],
  ];
  for (const [path, meta, slug] of pages) {
    const titles = new Set();
    const descriptions = new Set();
    for (const lang of LOCALES) {
      const tags = meta({ params: { lang, slug } });
      const canonical = `${SITE_URL}/${lang}/${path}/`;
      expect(tags).toContainEqual({ tagName: "link", rel: "canonical", href: canonical });
      expect(tags).toContainEqual({ name: "robots", content: "index, follow" });
      titles.add(tags.find((tag) => "title" in tag)?.title);
      descriptions.add(tags.find((tag) => tag.name === "description")?.content);
    }
    expect(titles.has(undefined)).toBe(false);
    expect(titles.size).toBe(LOCALES.length);
    expect(descriptions.has(undefined)).toBe(false);
    expect(descriptions.size).toBe(LOCALES.length);
  }
});

for (const lang of LOCALES) {
  const t = dictFor(lang);

  test(`${lang}: the listing provides direct links to every apartment without JavaScript`, async () => {
    const page = await renderPage(lang, "apartments", "apartments", Apartments);
    expect(page.headings[0]).toBe(t.apartments.title);
    for (const { slug } of allApartments) expect(page.links).toContain(`/${lang}/apartments/${slug}/`);
    expect(page.links.some((href) => href.startsWith("https://wa.me/"))).toBe(true);
  });

  test(`${lang}: an apartment publishes its photo, rates and booking contact before hydration`, async () => {
    const apartment = allApartments.find(({ slug }) => slug === "f2-jacuzzi-3");
    const page = await renderPage(lang, `apartments/${apartment.slug}`, "apartments/:slug", ApartmentDetail);
    expect(page.headings[0].replaceAll("&amp;", "&")).toBe(t.apartmentNames[apartment.name]);
    expect(page.photos.some(({ src, alt }) => src === apartment.images[0] && alt?.trim())).toBe(true);
    expect(page.mainText.replaceAll("&amp;", "&")).toContain(t.apartments.featuresAndAmenities);
    expect(page.mainText).toContain(t.apartments.seasons.summer);
    expect(page.mainText).toContain(t.apartments.availability);
    expect(page.links).toContain(apartment.airbnbLink);
    expect(page.links.some((href) => href.startsWith("https://wa.me/") && new URL(href).searchParams.has("text"))).toBe(true);
    expect(page.fallbackLinks).toContain(`/${lang}/contact/`);
  });

  test(`${lang}: the gallery publishes all photo sources and descriptive alternatives`, async () => {
    const page = await renderPage(lang, "gallery", "gallery", Gallery);
    expect(page.headings[0]).toBe(t.gallery.title);
    const availablePhotos = new Set(page.photos.filter(({ alt }) => alt?.trim()).map(({ src }) => src));
    for (const { src } of galleryImages) expect(availablePhotos.has(src)).toBe(true);
    expect(page.links).toContain(`/${lang}/apartments/`);
  });

  test(`${lang}: contact methods and native FAQs are useful without hydration`, async () => {
    const page = await renderPage(lang, "contact", "contact", Contact);
    expect(page.headings[0]).toBe(t.contact.title);
    expect(page.links.some((href) => href.startsWith("tel:+"))).toBe(true);
    expect(page.links.some((href) => href.startsWith("https://wa.me/"))).toBe(true);
    expect(page.links.some((href) => href.startsWith("https://maps.app.goo.gl/"))).toBe(true);
    expect(page.mainText).toContain(t.contact.faq);
    expect(page.summaries).toBeGreaterThan(0);
  });

  test(`${lang}: the privacy policy exposes its localized body and dated revision`, async () => {
    const policy = t.legal.confidentialite;
    const page = await renderPage(lang, "legal/confidentialite", "legal/:slug", Legal);
    expect(page.headings[0]).toBe(policy.title);
    expect(page.mainText).toContain(policy.sections[0].heading);
    expect(page.mainText).toContain(policy.lastUpdated);
  });
}

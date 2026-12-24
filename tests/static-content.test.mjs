import { expect, test } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router";
import About, { meta as aboutMeta } from "../src/pages/About";
import ApartmentDetail, { meta as apartmentMeta } from "../src/pages/ApartmentDetail";
import Apartments, { meta as apartmentsMeta } from "../src/pages/Apartments";
import Attractions, { meta as attractionsMeta } from "../src/pages/Attractions";
import Contact, { meta as contactMeta } from "../src/pages/Contact";
import Gallery, { meta as galleryMeta } from "../src/pages/Gallery";
import Legal, { meta as legalMeta } from "../src/pages/Legal";
import Reglement from "../src/pages/Reglement";
import BlogArticle, { loader as articleLoader, meta as articleMeta } from "../src/routes/blog-article";
import LangLayout from "../src/routes/lang-layout";
import { allApartments, galleryImages, siteConfig } from "../src/data/appData";
import { BEACHES, RESORTS } from "../src/data/beaches";
import { beachCopy } from "../src/components/beaches/useBeachCopy";
import { formatNumber } from "../src/components/home/format";
import { peakRateDzd, rateDzd, tierForType } from "../src/data/pricing";
import { dictFor } from "../src/lib/i18n";
import { LOCALES } from "../src/lib/locales";
import { SITE_URL } from "../src/lib/site-url";

async function renderPage(lang, path, route, Component, loader) {
  const { query, dataRoutes } = createStaticHandler([{
    path: "/:lang",
    Component: LangLayout,
    children: [{ path: route, Component, loader }],
  }]);
  const context = await query(new Request(`https://residence-oasis.com/${lang}/${path}/`));
  expect(context.statusCode).toBe(200);
  const router = createStaticRouter(dataRoutes, context);
  const html = renderToStaticMarkup(h(StaticRouterProvider, { router, context, hydrate: false }));

  const page = { headings: [], links: [], fallbackLinks: [], photos: [], summaries: 0, mainText: "", heroPhotos: [], footer: [] };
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
    .on("footer h2", {
      element() { page.footer.push({ title: "", links: [] }); },
      text({ text }) { page.footer.at(-1).title += text; },
    })
    .on("footer div > ul a[href]", { element(el) { page.footer.at(-1).links.push(el.getAttribute("href")); } })
    .on("main details > summary", { element() { page.summaries++; } })
    .on("main > .phero > img[src]", { element(el) { page.heroPhotos.push(el.getAttribute("src")); } })
    .on("main > .pdp-hero > img[src]", { element(el) { page.heroPhotos.push(el.getAttribute("src")); } })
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
    ["attractions", attractionsMeta],
    ["contact", contactMeta],
    ["a-propos", aboutMeta],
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

/** The residence as each language writes it. */
const RESIDENCE = { fr: "Résidence Oasis", en: "Résidence Oasis", ar: "إقامة الواحة" };

for (const lang of LOCALES) {
  const t = dictFor(lang);

  test(`${lang}: the pages that sell name the residence in their own text`, async () => {
    const pages = [
      await renderPage(lang, "apartments", "apartments", Apartments),
      await renderPage(lang, "contact", "contact", Contact),
    ];
    for (const { mainText } of pages) expect(mainText).toContain(RESIDENCE[lang]);
  });

  test(`${lang}: each apartment has a heading of its own`, async () => {
    const headings = [];
    for (const { slug } of allApartments) {
      headings.push((await renderPage(lang, `apartments/${slug}`, "apartments/:slug", ApartmentDetail)).headings[0]);
    }
    expect(new Set(headings).size).toBe(allApartments.length);
  });

  test(`${lang}: an apartment says what a guest must know before asking for dates`, async () => {
    for (const apartment of allApartments) {
      const { mainText } = await renderPage(lang, `apartments/${apartment.slug}`, "apartments/:slug", ApartmentDetail);
      const passage = mainText.slice(mainText.indexOf(t.apartments.availability), mainText.indexOf(t.kit.detail.datesTitle));
      const tier = tierForType(apartment.type);
      const facts = [
        RESIDENCE[lang],
        formatNumber(lang, apartment.capacity),
        formatNumber(lang, apartment.size),
        t.floors[apartment.floor],
        formatNumber(lang, rateDzd(tier, "base")),
        formatNumber(lang, peakRateDzd(tier)),
        "CCP",
      ];
      for (const fact of facts) expect(passage).toContain(fact);
      expect(passage).toMatch(/goudronn|paved|معبّد/u);
      expect(passage).toMatch(/ascenseur|lift|مصعد/u);
      expect(passage).toMatch(/livret de famille|family record book|دفتر العائلة/u);
    }
  });

  test(`${lang}: the listing provides direct links to every apartment without JavaScript`, async () => {
    const page = await renderPage(lang, "apartments", "apartments", Apartments);
    expect(page.headings[0]).toBe(t.apartments.title);
    for (const { slug } of allApartments) expect(page.links).toContain(`/${lang}/apartments/${slug}/`);
    expect(page.links.some((href) => href.startsWith("https://wa.me/"))).toBe(true);
  });

  test(`${lang}: an apartment publishes its photo, rates and booking contact before hydration`, async () => {
    const apartment = allApartments.find(({ slug }) => slug === "f2-jacuzzi-3");
    const page = await renderPage(lang, `apartments/${apartment.slug}`, "apartments/:slug", ApartmentDetail);
    expect(page.headings[0].replaceAll("&amp;", "&")).toBe(`${t.apartmentNames[apartment.name]} ${t.apartmentNumber.number.replace("{id}", apartment.id)}`);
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

  test(`${lang}: the attractions page names every beach and resort with its distance before hydration`, async () => {
    const page = await renderPage(lang, "attractions", "attractions", Attractions);
    const copy = beachCopy(lang);
    expect(page.headings[0]).toBe(copy.title);
    const text = page.mainText.replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
    for (const beach of BEACHES) {
      expect(text).toContain(copy.items[beach.id]);
      expect(page.links).toContain(`#plage-${beach.id}`);
    }
    for (const resort of RESORTS) {
      expect(text).toContain(copy.resorts.items[resort.id].name);
      expect(page.links).toContain(`#complexe-${resort.id}`);
    }
    expect(page.links).toContain(`/${lang}/blog/plage-larbi-ben-mhidi/`);
    // The next-door beach and the Rusica Park card show real places: they need words.
    for (const src of ["/assets/COMMON/05.avif", "/assets/COMMON/03.avif"]) {
      expect(page.photos.some((photo) => photo.src === src && photo.alt?.trim())).toBe(true);
    }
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

  test(`${lang}: every page opens on a photograph`, async () => {
    const pages = [
      ["apartments", "apartments", Apartments],
      ["apartments/f2-jacuzzi-3", "apartments/:slug", ApartmentDetail],
      ["gallery", "gallery", Gallery],
      ["attractions", "attractions", Attractions],
      ["contact", "contact", Contact],
      ["a-propos", "a-propos", About],
      ["reglement", "reglement", Reglement],
      ["legal/confidentialite", "legal/:slug", Legal],
    ];
    for (const [path, route, Component] of pages) {
      const page = await renderPage(lang, path, route, Component);
      expect({ path, photos: page.heroPhotos.length }).toEqual({ path, photos: 1 });
    }
  });

  test(`${lang}: the about page says who runs the residence, since when and how the guides are checked`, async () => {
    const page = await renderPage(lang, "a-propos", "a-propos", About);
    expect(page.headings[0]).toBe(t.about.title);
    for (const fact of [RESIDENCE[lang], "Sid-Ali", "2025", t.about.sections.guides.body]) {
      expect(page.mainText.replaceAll("&#x27;", "'")).toContain(fact);
    }
    // The owner chose the logo as their picture.
    expect(page.photos.some(({ src, alt }) => src === siteConfig.logo && alt?.trim())).toBe(true);
    expect(page.links.some((href) => href.startsWith("https://wa.me/"))).toBe(true);
    expect(page.links).toContain(`/${lang}/blog/`);
    expect(page.mainText).not.toContain("@gmail");
  });

  test(`${lang}: the footer splits the pages between quick links and useful links`, async () => {
    const { footer } = await renderPage(lang, "a-propos", "a-propos", About);
    const linksUnder = (title) => footer.find((column) => column.title === title)?.links;
    const pages = (...paths) => paths.map((path) => `/${lang}/${path}`);
    expect(linksUnder(t.footer.quickLinks)).toEqual(pages("", "apartments/", "gallery/", "contact/"));
    expect(linksUnder(t.footer.usefulLinks)).toEqual(pages("attractions/", "blog/", "reglement/", "a-propos/"));
  });

  test(`${lang}: an article names its author and leads to the about page`, async () => {
    const slug = "surf-skikda";
    const page = await renderPage(lang, `blog/${slug}`, "blog/:slug", BlogArticle, articleLoader);
    expect(page.links).toContain(`/${lang}/a-propos/`);
    expect(page.mainText).toContain(t.kit.article.byline);
    const loaderData = await articleLoader({ params: { lang, slug } });
    const article = articleMeta({ params: { lang, slug }, loaderData })
      .map((tag) => tag["script:ld+json"])
      .find((data) => data?.["@type"] === "Article");
    expect(article.author.url).toBe(`${SITE_URL}/${lang}/a-propos/`);
  });

  test(`${lang}: the privacy policy exposes its localized body and dated revision`, async () => {
    const policy = t.legal.confidentialite;
    const page = await renderPage(lang, "legal/confidentialite", "legal/:slug", Legal);
    expect(page.headings[0]).toBe(policy.title);
    expect(page.mainText).toContain(policy.sections[0].heading);
    expect(page.mainText).toContain(policy.lastUpdated);
  });

  test(`${lang}: the privacy policy names the visit statistics Cloudflare runs`, async () => {
    const page = await renderPage(lang, "legal/confidentialite", "legal/:slug", Legal);
    expect(page.mainText).toContain("Cloudflare Web Analytics");
  });
}

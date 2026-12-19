import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router";
import ApartmentDetail, { meta as apartmentMeta } from "../src/pages/ApartmentDetail";
import Legal, { meta as legalMeta } from "../src/pages/Legal";
import LangLayout from "../src/routes/lang-layout";

test("invalid apartment and legal slugs preserve the URL and return localized noindex pages", () => {
  for (const [lang, path, Page, meta] of [
    ["ar", "apartments", ApartmentDetail, apartmentMeta],
    ["en", "legal", Legal, legalMeta],
  ] as const) {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={[`/${lang}/${path}/missing/`]}>
        <Routes><Route path={`/:lang/${path}/:slug`} element={<Page />} /></Routes>
      </MemoryRouter>,
    );
    expect(html).toContain(`<a href="/${lang}/"`);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    const tags = meta({ params: { lang, slug: "missing" } } as Parameters<typeof meta>[0]);
    expect(tags).toContainEqual({ name: "robots", content: "noindex, nofollow" });
    expect(tags).not.toContainEqual(expect.objectContaining({ rel: "canonical" }));
  }
});

test("unknown locale renders a noindex page with a valid home link", () => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={["/de/apartments/"]}>
      <Routes><Route path="/:lang/*" element={<LangLayout />} /></Routes>
    </MemoryRouter>,
  );
  expect(html).toContain('<a href="/fr/"');
  expect(html).toContain("Page Non Trouvée");
});

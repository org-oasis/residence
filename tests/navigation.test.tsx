import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router";
import LanguageSelector from "../src/components/LanguageSelector";

describe("language navigation in prerendered HTML", () => {
  for (const language of ["fr", "en", "ar"]) {
    test(`${language}: all languages are usable before hydration`, () => {
      const html = renderToStaticMarkup(
        <MemoryRouter initialEntries={[`/${language}/apartments/f2-jacuzzi-3/?source=guide#apt-calendar`]}>
          <Routes><Route path="/:lang/*" element={<LanguageSelector />} /></Routes>
        </MemoryRouter>,
      );
      for (const target of ["fr", "en", "ar"]) {
        expect(html).toContain(`href="/${target}/apartments/f2-jacuzzi-3/"`);
        expect(html).toContain(`hrefLang="${target}"`);
      }
      expect(html.match(/aria-current="page"/g)).toHaveLength(1);
      expect(html).toContain('lang="ar"');
    });
  }
});

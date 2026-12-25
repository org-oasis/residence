import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router";
import Ratings from "../src/components/kit/Ratings";
import { formatRating } from "../src/components/home/format";
import { allApartments, googleReviews } from "../src/data/appData";

const [first] = allApartments;

function render(lang: string, compact = false) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[`/${lang}/`]}>
      <Routes><Route path="/:lang/*" element={<Ratings apartment={first} compact={compact} />} /></Routes>
    </MemoryRouter>,
  );
}

describe("ratings", () => {
  test("keeps one decimal for whole ratings and preserves hundredths across languages", () => {
    expect(formatRating("fr", 5)).toBe("5,0");
    expect(formatRating("en", 4.72)).toBe("4.72");
    expect(formatRating("ar", 5)).toBe("5,0");
    expect(formatRating("fr", 4.72)).toBe("4,72");
  });

  test.each([
    ["fr", "4,7 sur Google", "4,72 sur Airbnb"],
    ["en", "4.7 on Google", "4.72 on Airbnb"],
  ])("%s: both sites are written the same way", (lang, google, airbnb) => {
    const html = render(lang);
    expect(html).toContain(`>${google}</span>`);
    expect(html).toContain(`>${airbnb}</span>`);
  });

  test("each row links to the page the figure comes from", () => {
    const html = render("fr");
    expect(html).toContain(`href="${googleReviews.url}"`);
    expect(html).toContain(`href="${first.airbnbLink}"`);
    expect(html.match(/target="_blank" rel="noopener noreferrer"/g)).toHaveLength(2);
  });

  test("a card shows the figure alone and still names the site to a screen reader", () => {
    const html = render("fr", true);
    expect(html).toContain('aria-label="4,72 sur Airbnb"');
    expect(html).toContain('<span class="rating__text">4,72</span>');
  });

  test("every apartment has a rating to show", () => {
    for (const { airbnbRating, airbnbLink } of allApartments) {
      expect(airbnbRating).toBeGreaterThan(4);
      expect(airbnbRating).toBeLessThanOrEqual(5);
      expect(airbnbLink).toStartWith("https://");
    }
  });
});

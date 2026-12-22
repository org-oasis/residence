import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { createPlaceStore, googlePlaceUrl, parseGooglePlace } from "../src/lib/google-place";

const review = (rating: number, extra: Record<string, unknown> = {}) => ({
  name: `places/fixture/reviews/${rating}-${Math.random()}`,
  rating,
  text: { text: "Great stay, spotless flat", languageCode: "en" },
  originalText: { text: "Séjour parfait, appartement nickel", languageCode: "fr" },
  authorAttribution: {
    displayName: "Amina",
    uri: "https://www.google.com/maps/contrib/fixture/reviews",
    photoUri: "https://lh3.googleusercontent.com/a/fixture",
  },
  ...extra,
});

describe("Google place reader", () => {
  test("keeps only the five-star reviews, with their authors", () => {
    const place = parseGooglePlace({ rating: 4.84, userRatingCount: 37, reviews: [review(5), review(4), review(3), review(5)] });
    expect(place?.rating).toBe(4.8);
    expect(place?.count).toBe(37);
    expect(place?.reviews).toHaveLength(2);
    expect(place?.reviews[0]).toMatchObject({
      author: "Amina",
      authorUri: "https://www.google.com/maps/contrib/fixture/reviews",
      photoUri: "https://lh3.googleusercontent.com/a/fixture",
    });
  });

  test("shows Google's translation on request, or the words as written", () => {
    const translated = parseGooglePlace({ rating: 5, reviews: [review(5)] }, false)?.reviews[0];
    expect(translated).toMatchObject({ text: "Great stay, spotless flat", lang: "en", translated: true });
    const original = parseGooglePlace({ rating: 5, reviews: [review(5)] }, true)?.reviews[0];
    expect(original).toMatchObject({ text: "Séjour parfait, appartement nickel", lang: "fr", translated: false });
  });

  test("drops malformed reviews and unsafe links instead of failing", () => {
    const place = parseGooglePlace({
      rating: 5,
      reviews: [
        null,
        "nope",
        review(5, { text: { text: "   " }, originalText: undefined }),
        review(5, { authorAttribution: { displayName: "", uri: "javascript:alert(1)", photoUri: "http://insecure.example/a.png" } }),
      ],
    });
    expect(place?.reviews).toHaveLength(1);
    expect(place?.reviews[0]).toMatchObject({ author: "Google", authorUri: null, photoUri: null });
  });

  test("gives up on a response without a usable rating, so the page keeps its own", () => {
    for (const body of [null, [], {}, { rating: "4.8" }, { rating: 0 }, { rating: 6 }, { rating: Number.NaN }]) {
      expect(parseGooglePlace(body)).toBeNull();
    }
    expect(parseGooglePlace({ rating: 4.6, userRatingCount: -2 })?.count).toBeNull();
  });

  test("asks for the rating and reviews without a CORS preflight", () => {
    const url = new URL(googlePlaceUrl("ChIJ fixture", "AIzaFixture", "fr"));
    expect(url.origin + url.pathname).toBe("https://places.googleapis.com/v1/places/ChIJ%20fixture");
    expect(url.searchParams.get("fields")).toBe("rating,userRatingCount,reviews");
    expect(url.searchParams.get("languageCode")).toBe("fr");
    expect(url.searchParams.get("key")).toBe("AIzaFixture");
  });
});

describe("Google place store", () => {
  let warn: ReturnType<typeof spyOn>;
  beforeEach(() => {
    warn = spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    warn.mockRestore();
  });

  const listing = { rating: 4.8, userRatingCount: 40, reviews: [review(5)] };

  test("asks once per wording and gives each language its own", async () => {
    const asked: string[] = [];
    const store = createPlaceStore(async (code) => {
      asked.push(code);
      return listing;
    });
    await Promise.all([store.load("fr"), store.load("ar"), store.load("fr")]);
    expect(asked).toEqual(["fr"]);
    expect(store.read("ar")?.reviews[0]?.text).toBe("Séjour parfait, appartement nickel");
    expect(store.read("en")).toBeNull();

    await store.load("en");
    expect(asked).toEqual(["fr", "en"]);
    expect(store.read("en")?.reviews[0]?.text).toBe("Great stay, spotless flat");
    expect(store.read("fr")?.reviews[0]?.text).toBe("Séjour parfait, appartement nickel");
  });

  test("the rating of any wording serves every page, and listeners hear about it", async () => {
    const store = createPlaceStore(async () => listing);
    let calls = 0;
    const stop = store.subscribe(() => {
      calls += 1;
    });
    expect(store.rating()).toBeNull();
    await store.load("en");
    expect(store.rating()).toBe(4.8);
    expect(calls).toBe(1);
    stop();
    await store.load("fr");
    expect(calls).toBe(1);
  });

  test("a failed or unusable answer keeps the page's own reviews and can be retried", async () => {
    const answers: Array<() => unknown> = [
      () => {
        throw new Error("offline");
      },
      () => ({ rating: "nope" }),
      () => listing,
    ];
    const store = createPlaceStore(async () => answers.shift()?.());
    await store.load("fr");
    await store.load("fr");
    expect(store.read("fr")).toBeNull();
    expect(warn).toHaveBeenCalledTimes(2);
    await store.load("fr");
    expect(store.read("fr")?.rating).toBe(4.8);
  });
});

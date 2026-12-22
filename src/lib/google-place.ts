import { useSyncExternalStore } from "react";

/**
 * The residence's Google listing, read live in the visitor's browser.
 *
 * Google's terms do not allow Places content (reviews, rating) to be stored or
 * baked into the build, so the page ships its own testimonials and fixed
 * rating, then asks Places API (New) once, when the reviews come near the
 * screen, and swaps in what Google returns. Nothing is requested on load, so
 * the first paint and the main thread are untouched; with no key configured
 * (local work, pull requests) nothing is requested at all.
 *
 * The key is a browser key: Google identifies it by the site's referrer, so
 * it must be restricted to the site's domains and to Places API (New).
 */

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? "";
const PLACE_ID = import.meta.env.VITE_GOOGLE_PLACE_ID?.trim() ?? "";
/** rating and userRatingCount bill as Place Details Enterprise, reviews as Enterprise + Atmosphere. */
const FIELDS = "rating,userRatingCount,reviews";
const TIMEOUT_MS = 8000;

export interface GoogleReview {
  id: string;
  author: string;
  authorUri: string | null;
  photoUri: string | null;
  text: string;
  /** BCP 47 code of `text`. */
  lang: string;
  /** Google translated `text` from the language the review was written in. */
  translated: boolean;
}

export interface GooglePlace {
  rating: number;
  count: number | null;
  /** Five-star reviews only, as Google ranks them (at most five). */
  reviews: GoogleReview[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const httpsUrl = (value: unknown): string | null => {
  const raw = text(value);
  if (!raw) return null;
  try {
    return new URL(raw).protocol === "https:" ? raw : null;
  } catch {
    return null;
  }
};

const localized = (value: unknown): { text: string; lang: string } | null => {
  if (!isRecord(value)) return null;
  const body = text(value.text);
  return body ? { text: body, lang: text(value.languageCode) || "und" } : null;
};

function parseReview(value: unknown, index: number, preferOriginal: boolean): GoogleReview | null {
  if (!isRecord(value) || value.rating !== 5) return null;
  const shown = localized(value.text);
  const original = localized(value.originalText);
  const body = preferOriginal ? original ?? shown : shown ?? original;
  if (!body) return null;
  const author = isRecord(value.authorAttribution) ? value.authorAttribution : {};
  return {
    id: text(value.name) || `review-${index}`,
    author: text(author.displayName) || "Google",
    authorUri: httpsUrl(author.uri),
    photoUri: httpsUrl(author.photoUri),
    text: body.text,
    lang: body.lang,
    translated: Boolean(original && body.lang !== original.lang),
  };
}

/**
 * Reads a Place Details (New) response, keeping only what the page shows.
 * Untrusted input: anything malformed is dropped, and a response without a
 * usable rating yields null so the page keeps its own figures.
 */
export function parseGooglePlace(value: unknown, preferOriginal = false): GooglePlace | null {
  if (!isRecord(value)) return null;
  const { rating, userRatingCount, reviews } = value;
  if (typeof rating !== "number" || !Number.isFinite(rating) || rating < 1 || rating > 5) return null;
  const list = Array.isArray(reviews) ? reviews : [];
  return {
    rating: Math.round(rating * 10) / 10,
    count:
      typeof userRatingCount === "number" && Number.isInteger(userRatingCount) && userRatingCount >= 0
        ? userRatingCount
        : null,
    reviews: list
      .map((review, index) => parseReview(review, index, preferOriginal))
      .filter((review): review is GoogleReview => review !== null),
  };
}

/** The request URL: key and field mask travel as parameters, so the GET needs no CORS preflight. */
export function googlePlaceUrl(placeId: string, key: string, languageCode: string): string {
  const params = new URLSearchParams({ fields: FIELDS, languageCode, key });
  return `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?${params}`;
}

export const googlePlaceEnabled = Boolean(API_KEY && PLACE_ID);

let place: GooglePlace | null = null;
let requested = false;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const snapshot = () => place;
const serverSnapshot = () => null;

/**
 * Asks Google once per page load. The English page reads Google's translation;
 * the French and Arabic pages quote reviews as they were written. A failure
 * leaves the page's own reviews and rating in place.
 */
export function loadGooglePlace(language: string): void {
  if (!googlePlaceEnabled || requested) return;
  requested = true;
  const preferOriginal = language !== "en";
  fetch(googlePlaceUrl(PLACE_ID, API_KEY, language === "en" ? "en" : "fr"), {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    referrerPolicy: "strict-origin-when-cross-origin",
  })
    .then((response) =>
      response.ok ? response.json() : Promise.reject(new Error(`Places API answered ${response.status}`)),
    )
    .then((body: unknown) => {
      const parsed = parseGooglePlace(body, preferOriginal);
      if (!parsed) throw new Error("Places API returned no usable rating");
      place = parsed;
      for (const listener of listeners) listener();
    })
    .catch((error: unknown) => {
      // The page already shows its own reviews; say why the live ones are missing.
      console.warn("Google reviews unavailable:", error instanceof Error ? error.message : error);
    });
}

/** The live listing once Google has answered, null before (and on the server). */
export function useGooglePlace(): GooglePlace | null {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}

/** The live Google rating once known, else the fixed one the page was built with. */
export function useGoogleRating(fallback: number): number {
  return useGooglePlace()?.rating ?? fallback;
}

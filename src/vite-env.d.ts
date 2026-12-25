/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BUILD_YEAR?: string;
  /** Browser key for Places API (New), restricted to the site's referrers. */
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
  /** The residence's Google place ID. */
  readonly VITE_GOOGLE_PLACE_ID?: string;
}

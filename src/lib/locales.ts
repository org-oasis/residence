export const LOCALES = ["fr", "en", "ar"] as const;
export type Lang = (typeof LOCALES)[number];

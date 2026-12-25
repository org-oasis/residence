import type { ShouldRevalidateFunctionArgs } from "react-router";

/**
 * Loads the data of a page again when any parameter of its address changes.
 *
 * On a prerendered site React Router only looks at the parameters in a route's
 * own path. The language is in the path of the parent (`:lang`), so without
 * this rule a visitor who switches language keeps the articles of the last one.
 *
 * Every route module with a `loader` must export it:
 * `export { shouldRevalidate } from "@/lib/revalidate";`
 */
export function shouldRevalidate({ currentParams, nextParams, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs): boolean {
  const names = Object.keys({ ...currentParams, ...nextParams });
  return defaultShouldRevalidate || names.some((name) => currentParams[name] !== nextParams[name]);
}

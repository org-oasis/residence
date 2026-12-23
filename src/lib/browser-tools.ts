import type { ToolRegistry } from "./agent-tools";
import { log } from "./logger";

/** `toolManager` is the name in the WebMCP specification, `modelContext` the one in Chrome today. */
declare global {
  interface Window { toolManager?: ToolRegistry }
  interface Document { modelContext?: ToolRegistry }
}

/**
 * Offers the site's tools to an AI assistant in the visitor's browser (WebMCP).
 * A browser without the API loads nothing. Returns how to take the tools back.
 */
export function offerBrowserTools(): (() => void) | undefined {
  const isSpecified = Boolean(window.toolManager);
  const registry = window.toolManager ?? document.modelContext;
  if (!registry?.registerTool) return undefined;

  const offer = new AbortController();
  const offered = import("./agent-tools")
    .then(({ registerAgentTools }) => registerAgentTools(registry, isSpecified, offer.signal))
    .catch((error: unknown) => {
      if (!offer.signal.aborted) log.warn("The tools for AI assistants are not available", { error });
    });
  registry.waitForToolsUntil?.(offered);
  return () => offer.abort();
}

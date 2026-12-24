import { AGENTS_URL } from "./site-url";

/** The tools of the MCP server, written in by vite.config.ts from infra/worker/tools.js. */
declare const __AGENT_TOOLS__: readonly { name: string; title: string; description: string; inputSchema: object; annotations: object }[];

type Execute = (input: object, options?: { signal?: AbortSignal }) => Promise<{ text: string; data?: object; failed?: true }>;

/** The part of the WebMCP API that the site uses. */
export interface ToolRegistry {
  registerTool(tool: { name: string; execute: Execute } & Record<string, unknown>, options: { signal: AbortSignal }): Promise<void> | void;
  waitForToolsUntil?(ready: Promise<unknown>): void;
}

interface ToolResult {
  content: { text: string }[];
  structuredContent?: object;
  isError?: boolean;
}

const OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    text: { type: "string", description: "The answer in Markdown" },
    data: { type: "object", description: "The same facts as data" },
    failed: { type: "boolean", description: "True when there is no answer. The text says why" },
  },
  required: ["text"],
};

const NO_ANSWER = "The site cannot answer at the moment. Try again later, or contact the residence: /fr/contact/";

/** Some networks in Algeria do not reach the Worker now and then: say so instead of waiting. */
const MAX_WAIT_MS = 10_000;

async function callTool(name: string, input: object, signal?: AbortSignal): Promise<ToolResult | undefined> {
  const response = await fetch(`${AGENTS_URL}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: input } }),
    signal: AbortSignal.any([AbortSignal.timeout(MAX_WAIT_MS), ...(signal ? [signal] : [])]),
  });
  return (await response.json()).result;
}

/**
 * What went wrong is told as an answer: Chrome keeps the message of an error
 * from the assistant.
 */
const execute = (name: string): Execute => async (input, { signal } = {}) => {
  const result = await callTool(name, input, signal).catch(() => undefined);
  signal?.throwIfAborted();
  if (!result) return { text: NO_ANSWER, failed: true };
  const [{ text }] = result.content;
  return result.isError ? { text, failed: true } : { text, data: result.structuredContent };
};

/** The specification keeps the description apart, Chrome takes it with the rest. */
export async function registerAgentTools(registry: ToolRegistry, isSpecified: boolean, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return;
  await Promise.all(__AGENT_TOOLS__.map(({ name, ...described }) => {
    const properties = { ...described, outputSchema: OUTPUT_SCHEMA };
    const tool = { name, execute: execute(name) };
    return registry.registerTool(isSpecified ? { ...tool, naturalLanguageProperties: properties } : { ...tool, ...properties }, { signal });
  }));
}

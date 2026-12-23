import { McpServer, WebStandardStreamableHTTPServerTransport, createMcpHandler, isLegacyRequest } from "@modelcontextprotocol/server";
import { TOOLS, runTool } from "./tools.js";

export const SERVER_INFO = { name: "residence-oasis", version: "1.0.0" };
export const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

function createServer(loadSite) {
  const server = new McpServer(SERVER_INFO);
  for (const tool of TOOLS) {
    server.registerTool(
      tool.name,
      { title: tool.title, description: tool.description, inputSchema: tool.input, annotations: READ_ONLY },
      async (input) => {
        const { failed = false, text, data } = await runTool(tool, input, loadSite);
        return { content: [{ type: "text", text }], ...(data && { structuredContent: data }), isError: failed };
      },
    );
  }
  return server;
}

/**
 * The public MCP server: no sign-in and nothing kept between two requests.
 * Clients of the 2025 versions open with `initialize`; they get their answers
 * as plain JSON too, where the library would open an event stream.
 */
export function createMcpEndpoint(loadSite) {
  const modern = createMcpHandler(() => createServer(loadSite), { legacy: "reject" });
  return async function handleMcp(request) {
    // The event stream of a GET would stay open for nothing: this server never speaks first.
    if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
    if (!(await isLegacyRequest(request))) return modern.fetch(request);
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    await createServer(loadSite).connect(transport);
    return transport.handleRequest(request);
  };
}

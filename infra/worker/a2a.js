import { TOOLS, runTool } from "./tools.js";

const A2A_VERSION = "1.0";
/** Code and message, then the reason that the specification asks for in its own errors. */
const ERRORS = {
  parse: [-32700, "The body is not valid JSON"],
  request: [-32600, "Not a JSON-RPC 2.0 request"],
  method: [-32601, "Unknown method"],
  params: [-32602, "Send a message with role ROLE_USER, a messageId and at least one text or data part"],
  task: [-32001, "Task not found: this agent answers at once and keeps no tasks", "TASK_NOT_FOUND"],
  push: [-32003, "Push notifications are not supported", "PUSH_NOTIFICATION_NOT_SUPPORTED"],
  unsupported: [-32004, "This agent supports SendMessage only", "UNSUPPORTED_OPERATION"],
  content: [-32005, "Only text and data parts are supported", "CONTENT_TYPE_NOT_SUPPORTED"],
  version: [-32009, `Send the header A2A-Version: ${A2A_VERSION}`, "VERSION_NOT_SUPPORTED"],
};
const REFUSED_METHODS = {
  GetTask: "task",
  CancelTask: "task",
  SubscribeToTask: "unsupported",
  ListTasks: "unsupported",
  SendStreamingMessage: "unsupported",
  GetExtendedAgentCard: "unsupported",
  CreateTaskPushNotificationConfig: "push",
  GetTaskPushNotificationConfig: "push",
  ListTaskPushNotificationConfigs: "push",
  DeleteTaskPushNotificationConfig: "push",
};

export const skillId = ({ name }) => name.replaceAll("_", "-");
const toolNamed = (name) => TOOLS.find((tool) => tool.name === name);

const reply = (id, body) => Response.json({ jsonrpc: "2.0", id, ...body }, { headers: { "Cache-Control": "no-store", "A2A-Version": A2A_VERSION } });
function refuse(id, kind) {
  const [code, message, reason] = ERRORS[kind];
  const data = reason && [{ "@type": "type.googleapis.com/google.rpc.ErrorInfo", reason, domain: "a2a-protocol.org" }];
  return reply(id, { error: { code, message, ...(data && { data }) } });
}

const ABOUT_APARTMENTS = /\b(apartments?|appartements?|studio|f2|f3|jacuzzi|sauna|rooms?|logements?|guests?|personnes?|people|price|prices|prix|tarifs?)\b|شقة|شقق|سعر|أسعار/iu;

/** Fixed rules, no language model: two dates ask for a price, an apartment word for the list, the rest is a search. */
export function chooseTool(text, slugs) {
  const guests = Number(/(\d{1,2})\s*(?:guests?|people|persons?|personnes?|adultes?|adults?|أشخاص)/iu.exec(text)?.[1]) || undefined;
  const [arrival, departure] = text.match(/\b\d{4}-\d{2}-\d{2}\b/g) ?? [];
  if (arrival && departure) {
    const apartment = slugs.find((slug) => text.toLowerCase().includes(slug));
    return ["estimate_stay", { arrival, departure, ...(guests && { guests }), ...(apartment && { apartment }) }];
  }
  if (ABOUT_APARTMENTS.test(text)) return ["list_apartments", guests ? { guests } : {}];
  return ["search_site", { query: text.slice(0, 160) }];
}

/** `{"skill": "estimate-stay", "arguments": {...}}` in a data part names the skill outright. */
async function answer(parts, loadSite) {
  const named = parts.find(({ data }) => typeof data?.skill === "string")?.data;
  if (named) {
    const tool = TOOLS.find((candidate) => skillId(candidate) === named.skill);
    if (!tool) return { failed: true, text: `Unknown skill. Use one of: ${TOOLS.map(skillId).join(", ")}.` };
    return runTool(tool, named.arguments ?? {}, loadSite);
  }
  const question = parts.map(({ text }) => (typeof text === "string" ? text : "")).join(" ").trim();
  const slugs = (await loadSite().catch(() => null))?.apartments.map(({ slug }) => slug) ?? [];
  const [name, input] = chooseTool(question, slugs);
  return runTool(toolNamed(name), input, loadSite);
}

const isMessage = (message) =>
  message?.role === "ROLE_USER" && typeof message.messageId === "string" && Array.isArray(message.parts) && message.parts.length > 0;

/** The public A2A agent (JSON-RPC, version 1.0). It answers in the same request and stores nothing. */
export function createA2aEndpoint(loadSite) {
  return async function handleA2a(request) {
    if (request.method !== "POST") return new Response("Send a JSON-RPC request with POST.\n", { status: 405, headers: { Allow: "POST" } });
    let call;
    try {
      call = await request.json();
    } catch {
      return refuse(null, "parse");
    }
    const id = typeof call?.id === "string" || typeof call?.id === "number" ? call.id : null;
    if (call?.jsonrpc !== "2.0" || typeof call.method !== "string") return refuse(id, "request");
    // A request without the header is one of version 0.3, says the specification.
    const version = request.headers.get("A2A-Version") ?? new URL(request.url).searchParams.get("A2A-Version") ?? "0.3";
    if (!/^1\.0(\.\d+)?$/.test(version)) return refuse(id, "version");
    if (call.method !== "SendMessage") return refuse(id, Object.hasOwn(REFUSED_METHODS, call.method) ? REFUSED_METHODS[call.method] : "method");

    const message = call.params?.message;
    if (!isMessage(message)) return refuse(id, "params");
    if (message.taskId) return refuse(id, "task");
    const parts = message.parts.filter((part) => typeof part?.text === "string" || (part?.data && typeof part.data === "object"));
    if (!parts.length) return refuse(id, "content");

    const { text, data } = await answer(parts, loadSite);
    return reply(id, {
      result: {
        message: {
          messageId: crypto.randomUUID(),
          contextId: typeof message.contextId === "string" ? message.contextId : crypto.randomUUID(),
          role: "ROLE_AGENT",
          parts: [{ text, mediaType: "text/markdown" }, ...(data ? [{ data, mediaType: "application/json" }] : [])],
        },
      },
    });
  };
}

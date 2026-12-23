import { UNKNOWN_SKILL, asMessage, isMessage, readableParts, understand } from "./a2a-message.js";
import { refuse, reply } from "./a2a-reply.js";
import { handleWithToken } from "./a2a-tasks.js";
import { runTool } from "./tools.js";

const NEEDS_TOKEN = new Set(["GetTask", "ListTasks", "CancelTask"]);
const REFUSED_METHODS = {
  SubscribeToTask: "unsupported",
  SendStreamingMessage: "unsupported",
  GetExtendedAgentCard: "unsupported",
  CreateTaskPushNotificationConfig: "push",
  GetTaskPushNotificationConfig: "push",
  ListTaskPushNotificationConfigs: "push",
  DeleteTaskPushNotificationConfig: "push",
};

/** Answers in the same request and stores nothing. */
async function answerOpenly(id, message, loadSite) {
  if (!isMessage(message)) return refuse(id, "params");
  if (message.taskId) return refuse(id, "task");
  const parts = readableParts(message);
  if (!parts.length) return refuse(id, "content");
  const { tool, input } = await understand(parts, loadSite);
  return reply(id, { result: asMessage(message, tool ? await runTool(tool, input, loadSite) : UNKNOWN_SKILL) });
}

/**
 * The public A2A agent (JSON-RPC, version 1.0). Everyone gets an answer. Only a
 * caller that signed up and sends its access token has it saved as a task.
 */
export function createA2aEndpoint(loadSite) {
  return async function handleA2a(request, env) {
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

    const needsToken = NEEDS_TOKEN.has(call.method);
    if (call.method !== "SendMessage" && !needsToken) return refuse(id, Object.hasOwn(REFUSED_METHODS, call.method) ? REFUSED_METHODS[call.method] : "method");
    if (needsToken || request.headers.has("Authorization")) return handleWithToken(id, call, request, env, loadSite);
    return answerOpenly(id, call.params?.message, loadSite);
  };
}

import { AGENTS_URL } from "../../src/lib/site-url.ts";

export const A2A_VERSION = "1.0";
const SPECIFICATION = "a2a-protocol.org";
const THIS_AGENT = new URL(AGENTS_URL).hostname;
const SIGN_UP_STEPS = `Sign-up steps: ${AGENTS_URL}/auth.md`;

/** Code and message, then the reason that the specification asks for in its own errors. */
const ERRORS = {
  parse: [-32700, "The body is not valid JSON"],
  request: [-32600, "Not a JSON-RPC 2.0 request"],
  method: [-32601, "Unknown method"],
  params: [-32602, "Send a message with role ROLE_USER, a messageId and at least one text or data part"],
  context: [-32602, "The contextId must be that of the task or, for a new task, a UUID"],
  taskId: [-32602, "Send the id of the task"],
  listing: [-32602, "Check status, contextId, pageSize (1 to 100), pageToken, statusTimestampAfter and includeArtifacts"],
  busy: [-32603, "The task changed at the same moment. Read it again with GetTask"],
  task: [-32001, "Task not found", "TASK_NOT_FOUND"],
  notCancelable: [-32002, "Only a task that waits for details can be canceled", "TASK_NOT_CANCELABLE"],
  push: [-32003, "Push notifications are not supported", "PUSH_NOTIFICATION_NOT_SUPPORTED"],
  unsupported: [-32004, "This agent supports SendMessage, GetTask, ListTasks and CancelTask only", "UNSUPPORTED_OPERATION"],
  ended: [-32004, "This task has ended. Send the message without a taskId to start another", "UNSUPPORTED_OPERATION"],
  content: [-32005, "Only text and data parts are supported", "CONTENT_TYPE_NOT_SUPPORTED"],
  version: [-32009, `Send the header A2A-Version: ${A2A_VERSION}`, "VERSION_NOT_SUPPORTED"],
  signIn: [-32000, `This method needs an access token. ${SIGN_UP_STEPS}`, "UNAUTHENTICATED", 401],
  token: [-32000, `The access token is not valid, has expired or was given back. ${SIGN_UP_STEPS}`, "UNAUTHENTICATED", 401],
  scope: [-32000, "The access token does not allow this method", "PERMISSION_DENIED", 403],
  slow: [-32000, "Too many requests. Wait for Retry-After", "RATE_LIMITED", 429],
  unavailable: [-32000, "Saved tasks do not work at the moment. The same message without a token does", "UNAVAILABLE", 503],
};

export const reply = (id, body, { status = 200, headers } = {}) =>
  Response.json({ jsonrpc: "2.0", id, ...body }, { status, headers: { "Cache-Control": "no-store", "A2A-Version": A2A_VERSION, ...headers } });

export function refuse(id, kind, headers) {
  const [code, message, reason, status] = ERRORS[kind];
  const domain = status ? THIS_AGENT : SPECIFICATION;
  const data = reason && [{ "@type": "type.googleapis.com/google.rpc.ErrorInfo", reason, domain }];
  return reply(id, { error: { code, message, ...(data && { data }) } }, { status, headers });
}

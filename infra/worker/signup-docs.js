import { CATALOGS } from "../../src/lib/agent-links.ts";
import { AGENTS_URL, SITE_URL } from "../../src/lib/site-url.ts";
import { JWT_BEARER, LIMITS, PATHS, SCOPES, SIGN_UP_DAYS } from "./signup.js";

const at = (path) => `${AGENTS_URL}${path}`;
const AUTH_GUIDE = "/auth.md";
const RESOURCE = "/.well-known/oauth-protected-resource";
const SERVER = "/.well-known/oauth-authorization-server";

/** For the agent card: a token is only needed to save. */
export const SECURITY_SCHEMES = {
  savedTasks: {
    httpAuthSecurityScheme: {
      scheme: "Bearer",
      bearerFormat: "JWT",
      description: `Optional. Only needed to save tasks and to read, list, continue or cancel them. Sign-up without a person: ${at(AUTH_GUIDE)}`,
    },
  },
};

/** RFC 9728: the file has to name the address it is read from. */
const resource = (address) => ({
  resource: address,
  resource_name: "Résidence Oasis",
  resource_logo_uri: `${SITE_URL}/icon-512.png`,
  resource_documentation: at(AUTH_GUIDE),
  authorization_servers: [AGENTS_URL],
  scopes_supported: SCOPES,
  bearer_methods_supported: ["header"],
});

/** RFC 8414, with the `agent_auth` part of https://workos.com/auth-md */
const server = {
  issuer: AGENTS_URL,
  token_endpoint: at(PATHS.token),
  token_endpoint_auth_methods_supported: ["none"],
  revocation_endpoint: at(PATHS.revoke),
  revocation_endpoint_auth_methods_supported: ["none"],
  response_types_supported: [],
  grant_types_supported: [JWT_BEARER],
  scopes_supported: SCOPES,
  protected_resources: [AGENTS_URL, SITE_URL],
  service_documentation: at(AUTH_GUIDE),
  agent_auth: {
    skill: at(AUTH_GUIDE),
    identity_endpoint: at(PATHS.identity),
    identity_types_supported: ["anonymous"],
  },
};

const { signUpsAnHour, tokensADay, savesADay, listsADay } = LIMITS;

const guide = `# auth.md

You are an agent. This page explains how to sign up with **Résidence Oasis**. No person, email address or payment is involved.

## Do you need to sign up?

Not to read. The pages, the search, the MCP server at \`${at("/mcp")}\` and the A2A agent at \`${at("/a2a")}\` answer everyone.

Sign up only to have your A2A tasks saved, so that you can read, list, continue or cancel them later. Here that means price estimates for a stay, lists of apartments and searches. A saved estimate also holds a WhatsApp message that the guest can send as it is.

A sign-up does not book anything and does not show whether dates are free. The residence confirms the price and the dates itself, on WhatsApp, Telegram or by phone.

## 1. Discover

- Resource: \`${at(RESOURCE)}\`
- Authorization server: \`${at(SERVER)}\`
- Agent card: \`${SITE_URL}${CATALOGS.a2a}\`

## 2. Sign up

The only type is \`anonymous\`. Do not send a name, a phone number or any other detail.

\`\`\`http
POST ${at(PATHS.identity)}
Content-Type: application/json

{"type":"anonymous"}
\`\`\`

The answer holds \`identity_assertion\`. Keep it secret. It works for ${SIGN_UP_DAYS} days. There is no claim step.

## 3. Get an access token

\`\`\`http
POST ${at(PATHS.token)}
Content-Type: application/x-www-form-urlencoded

grant_type=${JWT_BEARER}&assertion=<identity_assertion>
\`\`\`

The answer holds \`access_token\`. It works for one hour. Repeat this step for a new one. Add \`scope=tasks:read\` for a token that cannot save or cancel.

| Scope | Allows |
| --- | --- |
| \`tasks:read\` | \`GetTask\` and \`ListTasks\`, for your own tasks |
| \`tasks:write\` | \`SendMessage\` with saving and \`CancelTask\`, for your own tasks |

## 4. Use it

\`\`\`http
POST ${at("/a2a")}
Content-Type: application/json
A2A-Version: 1.0
Authorization: Bearer <access_token>

{"jsonrpc":"2.0","id":1,"method":"SendMessage","params":{"message":{"messageId":"m1","role":"ROLE_USER","parts":[{"data":{"skill":"estimate-stay","arguments":{"arrival":"YYYY-MM-DD","departure":"YYYY-MM-DD","guests":4}}}]}}}
\`\`\`

Without the \`Authorization\` header the same request works, but the answer is a message and nothing is saved.

An estimate without its dates is saved with the state \`TASK_STATE_INPUT_REQUIRED\`. Send the missing details in another message with its \`taskId\`. Only such a task can be canceled. To change a finished one, send a new message.

## 5. Sign out

\`\`\`http
POST ${at(PATHS.revoke)}
Content-Type: application/x-www-form-urlencoded

token=<access_token or identity_assertion>
\`\`\`

Giving back an access token ends that token. Giving back the \`identity_assertion\` ends the sign-up and deletes every task saved with it.

## What is stored

- A random ID for your sign-up and, for each task, its context ID, skill, arguments and answer. The words of your messages are not stored, and neither are your tokens or your network address.
- The newest 50 tasks are kept. Everything is deleted at most 30 days after the sign-up. The database host can restore a backup for up to 7 more days.
- How often you save, list and ask for a token, for up to two days.
- Never send names, phone numbers, passwords or other personal data. The agent does not need them.

## Errors

| Error | What to do |
| --- | --- |
| \`service_auth_not_enabled\`, \`issuer_not_enabled\` | Use \`anonymous\` |
| \`invalid_grant\` | The sign-up has expired or was ended. Start again at step 2 |
| \`invalid_token\` (401) | Repeat step 3 |
| \`insufficient_scope\` (403) | Ask for the scope named in \`WWW-Authenticate\` |
| \`rate_limited\` (429) | Wait for \`Retry-After\`. One network address has 5 sign-ups and 60 other requests a minute. There are ${signUpsAnHour} sign-ups an hour for everyone. Each day allows ${savesADay.each} saves, ${listsADay.each} lists and ${tokensADay.each} tokens for one sign-up, and ${savesADay.total}, ${listsADay.total} and ${tokensADay.total} for everyone |
| \`temporarily_unavailable\` (503) | Use the agent without a token, or try again later |

More about the residence: ${SITE_URL}/llms.txt
`;

const JSON_TYPE = "application/json; charset=utf-8";

/** Address to `[type, content]`, for discovery.js. */
export const SIGN_UP_GUIDE = { [AUTH_GUIDE]: ["text/markdown; charset=utf-8", guide] };
export const SERVER_METADATA = { [SERVER]: [JSON_TYPE, JSON.stringify(server)] };
export const resourceOf = (address) => ({ [RESOURCE]: [JSON_TYPE, JSON.stringify(resource(address))] });

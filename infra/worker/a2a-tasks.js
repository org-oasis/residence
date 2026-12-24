/**
 * The A2A agent for callers with an access token (signup.js): the same answers
 * as without one, saved as tasks that only this caller can read, list, continue
 * and cancel.
 *
 * A saved task holds the skill, its arguments and the answer. The words of the
 * message are not kept, because people write names and phone numbers in them.
 */
import * as z from "zod";
import { AGENTS_URL } from "../../src/lib/site-url.ts";
import { UNKNOWN_SKILL, addDetails, answerParts, asMessage, isMessage, readableParts, skillId, slugsOf, understand } from "./a2a-message.js";
import { refuse, reply } from "./a2a-reply.js";
import { BURST_SECONDS, DAY_MS, LIMITS, authenticate } from "./signup.js";
import { addTask, countUse, listTasks, readTask, replaceTask } from "./store.js";
import { TOOLS, runTool } from "./tools.js";

const WAITING = "TASK_STATE_INPUT_REQUIRED";
const DONE = "TASK_STATE_COMPLETED";
const CANCELED = "TASK_STATE_CANCELED";
const STATES = ["UNSPECIFIED", "SUBMITTED", "WORKING", "COMPLETED", "FAILED", "CANCELED", "INPUT_REQUIRED", "REJECTED", "AUTH_REQUIRED"].map((name) => `TASK_STATE_${name}`);
// Nothing looser: a name and a phone number would fit in it.
const CONTEXT_ID = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i;
const PAGE_TOKEN = /^(\d{1,15})\.([\w-]{1,64})$/;
const PAGE = { most: 50, mostWithArtifacts: 10 };

/** The only skill that cannot answer without details, so the only one that asks for them. */
const QUOTE = TOOLS.find(({ name }) => name === "estimate_stay");

/** A task as the specification writes it. */
const present = (task, withArtifacts = true) => ({
  id: task.id,
  contextId: task.context,
  status: {
    state: task.state,
    timestamp: new Date(task.updatedAt).toISOString(),
    ...(task.state === WAITING && {
      message: { messageId: `${task.id}.${task.updatedAt}`, contextId: task.context, taskId: task.id, role: "ROLE_AGENT", parts: task.answer },
    }),
  },
  ...(withArtifacts && { artifacts: task.state === DONE ? [{ artifactId: "answer", name: "Answer", parts: task.answer }] : [] }),
  metadata: { skill: task.skill, arguments: task.arguments },
});

/** Whether the calendar has this day, written YYYY-MM-DD. */
function isDay(value) {
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

/**
 * The arguments that can be kept, and what is wrong with the others. Neither
 * holds free text: a date must be in the calendar, and an apartment must exist.
 */
function checkArguments({ input: { shape } }, input, slugs) {
  const given = input && typeof input === "object" ? input : {};
  const isKnown = { arrival: isDay, departure: isDay, apartment: (value) => slugs.includes(value) };
  const isGood = (name) => Object.hasOwn(given, name) && shape[name].safeParse(given[name]).success && (isKnown[name]?.(given[name]) ?? true);
  const names = Object.keys(shape);
  const wrong = names.filter((name) => !isGood(name) && (Object.hasOwn(given, name) || !shape[name].safeParse(undefined).success));
  const hasUnknown = Object.keys(given).some((name) => !names.includes(name));
  return {
    good: Object.fromEntries(names.filter(isGood).map((name) => [name, given[name]])),
    question: wrong.length || hasUnknown
      ? [
          "Send the details to this task, with its taskId.",
          wrong.length && `Needed: ${wrong.map((name) => `${name} (${shape[name].description})`).join(", ")}.`,
          `The arguments are: ${names.join(", ")}.`,
        ].filter(Boolean).join(" ")
      : null,
  };
}

/** A first message for the guest to send as it is. The residence reads French. */
async function bookingLink({ arrival, departure, guests, apartment }, loadSite) {
  const { apartments, contact } = await loadSite();
  const home = apartments.find(({ slug }) => slug === apartment);
  const lines = [
    "Salem alaykoum, bonjour.",
    "Je voudrais connaître le prix et la disponibilité à la Résidence Oasis.",
    home && `Appartement : ${home.names.fr}, N°${home.number}`,
    `Arrivée : ${arrival}`,
    `Départ : ${departure}`,
    `Nombre de personnes : ${guests ?? ""}`,
  ];
  return `${contact.whatsapp}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`;
}

/** What to save: `{state, arguments, answer}`. Without a state the answer is only told, not saved. */
async function work(tool, input, loadSite) {
  if (!tool) return { answer: UNKNOWN_SKILL };
  const slugs = await slugsOf(loadSite);
  // The site cannot be read, so the arguments cannot be checked: the answer is not saved.
  if (tool === QUOTE && !slugs.length) return { answer: await runTool(tool, input, loadSite) };
  const { good, question } = checkArguments(tool, input, slugs);
  if (tool === QUOTE && question) return { state: WAITING, arguments: good, answer: { text: question } };
  const answer = await runTool(tool, input, loadSite);
  if (answer.failed) return tool === QUOTE && !answer.unavailable ? { state: WAITING, arguments: good, answer } : { answer };
  const { query: _, ...kept } = good;
  if (tool !== QUOTE) return { state: DONE, arguments: kept, answer };
  const link = await bookingLink(good, loadSite);
  return { state: DONE, arguments: kept, answer: { text: `${answer.text}\n\nMessage for the guest to send: ${link}`, data: { ...answer.data, messageLink: link } } };
}

const slow = (id, seconds) => refuse(id, "slow", { "Retry-After": String(seconds) });

async function sendMessage(id, { message }, { db, signUp }, loadSite) {
  if (!isMessage(message)) return refuse(id, "params");
  const { taskId, contextId } = message;
  const before = typeof taskId === "string" && taskId ? await readTask(db, signUp, taskId) : null;
  if (taskId && !before) return refuse(id, "task");
  if (before && before.state !== WAITING) return refuse(id, "ended");
  if (contextId && (before ? contextId !== before.context : typeof contextId !== "string" || !CONTEXT_ID.test(contextId))) return refuse(id, "context");
  const parts = readableParts(message);
  if (!parts.length) return refuse(id, "content");

  const { tool, input } = before ? { tool: QUOTE, input: await addDetails(before.arguments, parts, loadSite) } : await understand(parts, loadSite);
  const { state, answer, arguments: kept } = await work(tool, input, loadSite);
  if (!state) return reply(id, { result: asMessage({ contextId: before?.context ?? contextId }, answer) });

  const { each, total } = LIMITS.savesADay;
  const wait = await countUse(db, DAY_MS, { [`saves:${signUp}`]: each, saves: total });
  if (wait) return slow(id, wait);

  const task = {
    id: before?.id ?? crypto.randomUUID(),
    context: before?.context ?? (contextId || crypto.randomUUID()),
    state,
    // Never the same moment twice: a task is replaced only if it is still as it was read.
    updatedAt: Math.max(Date.now(), (before?.updatedAt ?? 0) + 1),
    skill: skillId(tool),
    arguments: kept,
    answer: answerParts(answer),
  };
  if (before) return replace(id, { db, signUp }, before, task, { result: { task: present(task) } });
  // The sign-up can end while the answer is prepared. Then nothing was saved.
  return (await addTask(db, signUp, task)) ? reply(id, { result: { task: present(task) } }) : refuse(id, "token", challenge("token"));
}

async function replace(id, { db, signUp }, before, task, body) {
  if (await replaceTask(db, signUp, before, task)) return reply(id, body);
  return refuse(id, (await readTask(db, signUp, before.id)) ? "busy" : "task");
}

async function getTask(id, params, { db, signUp }) {
  if (typeof params.id !== "string") return refuse(id, "taskId");
  const task = await readTask(db, signUp, params.id);
  return task ? reply(id, { result: present(task) }) : refuse(id, "task");
}

async function cancelTask(id, params, { db, signUp }) {
  if (typeof params.id !== "string") return refuse(id, "taskId");
  const before = await readTask(db, signUp, params.id);
  if (!before) return refuse(id, "task");
  if (before.state !== WAITING) return refuse(id, "notCancelable");
  const task = { ...before, state: CANCELED, updatedAt: Math.max(Date.now(), before.updatedAt + 1), answer: [] };
  return replace(id, { db, signUp }, before, task, { result: present(task) });
}

const Listing = z.object({
  contextId: z.string().nullish(),
  status: z.enum(STATES).nullish(),
  pageSize: z.int().min(1).max(100).nullish(),
  pageToken: z.union([z.literal(""), z.string().regex(PAGE_TOKEN)]).nullish(),
  statusTimestampAfter: z.iso.datetime({ offset: true }).nullish(),
  includeArtifacts: z.boolean().nullish(),
});

async function listOwnTasks(id, params, { db, signUp }) {
  const { success, data: asked } = Listing.safeParse(params);
  if (!success) return refuse(id, "listing");
  const { each, total: most } = LIMITS.listsADay;
  const wait = await countUse(db, DAY_MS, { [`lists:${signUp}`]: each, lists: most });
  if (wait) return slow(id, wait);

  const withAnswers = asked.includeArtifacts === true;
  const size = Math.min(asked.pageSize ?? PAGE.most, withAnswers ? PAGE.mostWithArtifacts : PAGE.most);
  const [, updatedAt, lastId] = PAGE_TOKEN.exec(asked.pageToken ?? "") ?? [];
  const { tasks, hasMore, total } = await listTasks(db, signUp, {
    context: asked.contextId || null,
    state: asked.status && asked.status !== STATES[0] ? asked.status : null,
    since: asked.statusTimestampAfter ? Date.parse(asked.statusTimestampAfter) : 0,
    after: lastId && { updatedAt: Number(updatedAt), id: lastId },
    size,
    withAnswers,
  });
  const last = tasks.at(-1);
  return reply(id, {
    result: {
      tasks: tasks.map((task) => present(task, withAnswers)),
      nextPageToken: hasMore ? `${last.updatedAt}.${last.id}` : "",
      pageSize: size,
      totalSize: total,
    },
  });
}

/** Each method with the scope it needs. */
const METHODS = {
  SendMessage: ["tasks:write", sendMessage],
  CancelTask: ["tasks:write", cancelTask],
  GetTask: ["tasks:read", getTask],
  ListTasks: ["tasks:read", listOwnTasks],
};

/** Tells an agent where the sign-up is described (RFC 9728) and what went wrong (RFC 6750). */
function challenge(kind, scope) {
  const error = { token: "invalid_token", scope: "insufficient_scope" }[kind];
  const values = { resource_metadata: `${AGENTS_URL}/.well-known/oauth-protected-resource`, ...(error && { error }), ...(scope && { scope }) };
  return { "WWW-Authenticate": `Bearer ${Object.entries(values).map(([name, value]) => `${name}="${value}"`).join(", ")}` };
}

/** Answers a call that has a token or needs one. */
export async function handleWithToken(id, { method, params }, request, env, loadSite) {
  const [scope, handle] = METHODS[method];
  try {
    const caller = await authenticate(request, env, scope);
    if (caller.refused === "slow") return slow(id, caller.wait);
    if (caller.refused) return refuse(id, caller.refused, challenge(caller.refused, scope));
    return await handle(id, params && typeof params === "object" ? params : {}, caller, loadSite);
  } catch (error) {
    console.error("saved tasks failed", method, error);
    return refuse(id, "unavailable", { "Retry-After": String(BURST_SECONDS) });
  }
}

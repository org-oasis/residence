/**
 * The database of the agent sign-up. Every statement that writes says itself
 * under which condition it may, so two requests at the same moment cannot pass
 * a check together, and a refused request writes nothing.
 */
const MAX_TASKS = 50;
const COLUMNS = "id, context, state, updated_at, skill, arguments";
const changed = ({ meta }) => meta.changes > 0;

/**
 * Counts one use against every limit, or against none when one of them is
 * reached. `limits` is `{name: most uses in the window}`. Returns 0, or the
 * seconds to wait.
 */
export async function countUse(db, windowMs, limits, now = Date.now()) {
  const window = Math.floor(now / windowMs);
  const endsAt = (window + 1) * windowMs;
  const rows = Object.entries(limits).map(([name, max]) => ({ name: `${name}:${window}`, max }));
  const result = await db.prepare(`
    INSERT INTO uses (name, count, expires_at)
    SELECT value ->> 'name', 1, ?2 FROM json_each(?1)
    WHERE NOT EXISTS (
      SELECT 1 FROM json_each(?1) AS asked JOIN uses ON uses.name = asked.value ->> 'name'
      WHERE uses.count >= asked.value ->> 'max'
    )
    ON CONFLICT (name) DO UPDATE SET count = count + 1`).bind(JSON.stringify(rows), endsAt).run();
  return changed(result) ? 0 : Math.ceil((endsAt - now) / 1000);
}

export const addSignUp = (db, id, expiresAt) =>
  db.prepare("INSERT INTO sign_ups (id, expires_at) VALUES (?1, ?2)").bind(id, expiresAt).run();

/** Whether the sign-up still runs and, when a token is named, that token was not given back. */
export async function isSignedUp(db, signUp, tokenId = null, now = Date.now()) {
  const row = await db.prepare(`
    SELECT 1 AS found FROM sign_ups WHERE id = ?1 AND expires_at > ?2
    AND NOT EXISTS (SELECT 1 FROM revoked_tokens WHERE id = ?3)`).bind(signUp, now, tokenId).first();
  return row !== null;
}

export const endSignUp = (db, signUp) => db.prepare("DELETE FROM sign_ups WHERE id = ?1").bind(signUp).run();

export const revokeToken = (db, signUp, tokenId, expiresAt) =>
  db.prepare("INSERT OR IGNORE INTO revoked_tokens (id, expires_at) SELECT ?1, ?2 FROM sign_ups WHERE id = ?3").bind(tokenId, expiresAt, signUp).run();

const toTask = (row) => row && {
  id: row.id,
  context: row.context,
  state: row.state,
  updatedAt: row.updated_at,
  skill: row.skill,
  arguments: JSON.parse(row.arguments),
  answer: row.answer ? JSON.parse(row.answer) : null,
};

/** Saves a new task and drops the oldest above the limit. False when the sign-up ended meanwhile. */
export async function addTask(db, signUp, task) {
  const [saved] = await db.batch([
    db.prepare(`
      INSERT INTO tasks (id, sign_up, context, state, updated_at, skill, arguments, answer)
      SELECT ?1, id, ?3, ?4, ?5, ?6, ?7, ?8 FROM sign_ups WHERE id = ?2 AND expires_at > ?5`)
      .bind(task.id, signUp, task.context, task.state, task.updatedAt, task.skill, JSON.stringify(task.arguments), JSON.stringify(task.answer)),
    db.prepare(`
      DELETE FROM tasks WHERE sign_up = ?1
      AND id NOT IN (SELECT id FROM tasks WHERE sign_up = ?1 ORDER BY updated_at DESC, id LIMIT ${MAX_TASKS})`).bind(signUp),
  ]);
  return changed(saved);
}

/** Replaces a task read as `before`. False when someone changed or deleted it since. */
export async function replaceTask(db, signUp, before, task) {
  return changed(await db.prepare(`
    UPDATE tasks SET state = ?4, updated_at = ?5, arguments = ?6, answer = ?7
    WHERE id = ?1 AND sign_up = ?2 AND updated_at = ?3 AND state = ?8`)
    .bind(before.id, signUp, before.updatedAt, task.state, task.updatedAt, JSON.stringify(task.arguments), JSON.stringify(task.answer), before.state).run());
}

export const readTask = async (db, signUp, id) =>
  toTask(await db.prepare(`SELECT ${COLUMNS}, answer FROM tasks WHERE id = ?1 AND sign_up = ?2`).bind(id, signUp).first());

/** One page of tasks, the latest first, and how many there are on all pages. */
export async function listTasks(db, signUp, { context = null, state = null, since = 0, after, size, withAnswers }) {
  const matching = "FROM tasks WHERE sign_up = ?1 AND (?2 IS NULL OR context = ?2) AND (?3 IS NULL OR state = ?3) AND updated_at >= ?4";
  const [page, total] = await db.batch([
    // An open question is part of the task's status, so it comes along without the answers.
    db.prepare(`
      SELECT ${COLUMNS}, CASE WHEN ?8 = 1 OR state = 'TASK_STATE_INPUT_REQUIRED' THEN answer END AS answer ${matching}
      AND (?5 IS NULL OR updated_at < ?5 OR (updated_at = ?5 AND id > ?6))
      ORDER BY updated_at DESC, id LIMIT ?7`)
      .bind(signUp, context, state, since, after?.updatedAt ?? null, after?.id ?? null, size + 1, withAnswers ? 1 : 0),
    db.prepare(`SELECT count(*) AS total ${matching}`).bind(signUp, context, state, since),
  ]);
  return { tasks: page.results.slice(0, size).map(toTask), hasMore: page.results.length > size, total: total.results[0].total };
}

/** Runs once a day. The tasks go with their sign-up. */
export const deleteExpired = (db, now = Date.now()) =>
  db.batch(["sign_ups", "revoked_tokens", "uses"].map((table) => db.prepare(`DELETE FROM ${table} WHERE expires_at <= ?1`).bind(now)));

import { Database } from "bun:sqlite";
import { readFileSync, readdirSync } from "node:fs";

const MIGRATIONS = new URL("../infra/migrations/", import.meta.url);

/** The part of Cloudflare's D1 that the Worker uses, over SQLite in memory with the real migrations. */
export function createFakeD1() {
  const sqlite = new Database(":memory:");
  sqlite.run("PRAGMA foreign_keys = ON");
  for (const file of readdirSync(MIGRATIONS).sort()) sqlite.run(readFileSync(new URL(file, MIGRATIONS), "utf8"));

  const execute = ({ sql, values }) => {
    const statement = sqlite.query(sql);
    if (statement.columnNames.length) return { results: statement.all(...values), meta: { changes: 0 } };
    return { results: [], meta: { changes: statement.run(...values).changes } };
  };
  const prepare = (sql, values = []) => ({
    sql,
    values,
    bind: (...bound) => prepare(sql, bound),
    run: async () => execute({ sql, values }),
    first: async () => execute({ sql, values }).results[0] ?? null,
  });
  return {
    sqlite,
    prepare: (sql) => prepare(sql),
    batch: async (statements) => sqlite.transaction(() => statements.map(execute))(),
    /** Every row of a table, for a look at what is really stored. */
    rows: (table) => sqlite.query(`SELECT * FROM ${table}`).all(),
  };
}

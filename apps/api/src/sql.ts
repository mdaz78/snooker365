/**
 * One way to run SQL on either database, so a store is written once. Queries use PostgreSQL's
 * `$1` placeholders; the SQLite adapter rewrites them to SQLite's `?1`, which means the same.
 */
import type { DatabaseSync, SQLInputValue } from 'node:sqlite';

export interface Sql {
  query<Row>(text: string, params?: readonly unknown[]): Promise<Row[]>;
}

/** A `pg` pool, or PGlite in tests. */
export const postgresSql = (db: {
  query<Row>(text: string, params?: unknown[]): Promise<{ rows: Row[] }>;
}): Sql => ({
  async query<Row>(text: string, params: readonly unknown[] = []) {
    return (await db.query<Row>(text, [...params])).rows;
  },
});

export const sqliteSql = (db: DatabaseSync): Sql => ({
  async query<Row>(text: string, params: readonly unknown[] = []) {
    const statement = db.prepare(text.replace(/\$(\d+)/g, '?$1'));
    return statement.all(...(params as SQLInputValue[])) as Row[];
  },
});

/**
 * Creates tables before the first query, and tries again on the next query if that fails.
 * Every statement must be safe to run again, such as `CREATE TABLE IF NOT EXISTS`.
 */
export function withSchema(sql: Sql, schema: readonly string[]): Sql {
  let ready: Promise<void> | undefined;
  const create = async () => {
    for (const statement of schema) await sql.query(statement);
  };
  return {
    async query<Row>(text: string, params?: readonly unknown[]) {
      ready ??= create().catch((error: unknown) => {
        ready = undefined;
        throw error;
      });
      await ready;
      return sql.query<Row>(text, params);
    },
  };
}

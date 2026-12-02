import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { attachDatabasePool } from '@vercel/functions';
import pg from 'pg';
import { createPostgresProgressStore } from './postgres-store.ts';
import { createSqliteProgressStore } from './sqlite-store.ts';
import type { ProgressStore } from './store.ts';

/**
 * PostgreSQL when `DATABASE_URL` is set, as it is on Vercel. Otherwise a SQLite file, at
 * `DATABASE_PATH` or `apps/api/data/snooker365.db`.
 */
export function openProgressStore(env = process.env): ProgressStore {
  const connectionString = env.DATABASE_URL;
  if (connectionString) {
    // Every request on one function instance shares this pool.
    const pool = new pg.Pool({ connectionString, max: 5 });
    // On Vercel, closes idle connections before the instance is suspended. Elsewhere it does nothing.
    attachDatabasePool(pool);
    return createPostgresProgressStore(pool, () => pool.end());
  }

  const databasePath =
    env.DATABASE_PATH ?? path.join(import.meta.dirname, '../../data/snooker365.db');
  mkdirSync(path.dirname(databasePath), { recursive: true });
  return createSqliteProgressStore(databasePath);
}

import { mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { attachDatabasePool } from '@vercel/functions';
import pg from 'pg';
import { createAuth, type Auth } from './auth.ts';
import { createPostgresProgressStore } from './progress/postgres-store.ts';
import { createSqliteProgressStore } from './progress/sqlite-store.ts';
import type { ProgressStore } from './progress/store.ts';
import { createPlayStore, type PlayStore } from './play/store.ts';
import { postgresSql, sqliteSql } from './sql.ts';

export interface Storage {
  progressStore: ProgressStore;
  playStore: PlayStore;
  auth: Auth;
}

/**
 * One database for progress and for accounts: PostgreSQL when `DATABASE_URL` is set, as it is on
 * Vercel. Otherwise a SQLite file, at `DATABASE_PATH` or `apps/api/data/snooker365.db`.
 */
export function openStorage(env = process.env): Storage {
  const connectionString = env.DATABASE_URL;
  if (connectionString) {
    // Every request on one function instance shares this pool.
    const pool = new pg.Pool({ connectionString, max: 5 });
    // On Vercel, closes idle connections before the instance is suspended. Elsewhere it does nothing.
    attachDatabasePool(pool);
    return {
      progressStore: createPostgresProgressStore(pool, () => pool.end()),
      playStore: createPlayStore(postgresSql(pool)),
      auth: createAuth(pool, env),
    };
  }

  const databasePath = env.DATABASE_PATH ?? path.join(import.meta.dirname, '../data/snooker365.db');
  if (databasePath !== ':memory:') mkdirSync(path.dirname(databasePath), { recursive: true });
  const db = new DatabaseSync(databasePath);
  return {
    progressStore: createSqliteProgressStore(db),
    playStore: createPlayStore(sqliteSql(db)),
    auth: createAuth(db, env),
  };
}

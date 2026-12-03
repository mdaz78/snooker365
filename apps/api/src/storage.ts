import { mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { attachDatabasePool } from '@vercel/functions';
import pg from 'pg';
import { createAuth, type Auth, type MoveGuest } from './auth.ts';
import { createPostgresProgressStore } from './progress/postgres-store.ts';
import { createSqliteProgressStore } from './progress/sqlite-store.ts';
import type { ProgressStore } from './progress/store.ts';
import { createPlayStore, type PlayStore } from './play/store.ts';
import { postgresSql, sqliteSql } from './sql.ts';

/**
 * When a guest signs in, their progress and everything in Play becomes the account's. The account
 * is recorded as a player first, so friends who see it there see its name.
 */
export const moveGuestData =
  (progressStore: ProgressStore, playStore: PlayStore): MoveGuest =>
  async (guestId, account) => {
    await progressStore.moveProgress(guestId, account.id);
    await playStore.rememberPlayer(account);
    await playStore.movePlayer(guestId, account.id);
  };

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
    const progressStore = createPostgresProgressStore(pool, () => pool.end());
    const playStore = createPlayStore(postgresSql(pool));
    return {
      progressStore,
      playStore,
      auth: createAuth(pool, env, moveGuestData(progressStore, playStore)),
    };
  }

  const databasePath = env.DATABASE_PATH ?? path.join(import.meta.dirname, '../data/snooker365.db');
  if (databasePath !== ':memory:') mkdirSync(path.dirname(databasePath), { recursive: true });
  const db = new DatabaseSync(databasePath);
  const progressStore = createSqliteProgressStore(db);
  const playStore = createPlayStore(sqliteSql(db));
  return {
    progressStore,
    playStore,
    auth: createAuth(db, env, moveGuestData(progressStore, playStore)),
  };
}

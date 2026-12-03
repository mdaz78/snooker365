import { emptyProgress, scoreKey, sessionKey, type SessionLog } from '@snooker365/shared';
import type { ProgressStore, SessionRef } from './store.ts';

/** The part of a `pg` pool, or of PGlite in tests, that the store uses. */
export interface Queryable {
  query<Row>(text: string, params?: unknown[]): Promise<{ rows: Row[] }>;
}

// The same tables as the SQLite store. The first change to them needs a migration step.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS scores (
    player_id  TEXT    NOT NULL,
    week       INTEGER NOT NULL,
    session_id TEXT    NOT NULL,
    drill_id   TEXT    NOT NULL,
    value      INTEGER NOT NULL,
    PRIMARY KEY (player_id, week, session_id, drill_id)
  )`,
  `CREATE TABLE IF NOT EXISTS session_logs (
    player_id  TEXT    NOT NULL,
    week       INTEGER NOT NULL,
    session_id TEXT    NOT NULL,
    completed  BOOLEAN NOT NULL,
    minutes    INTEGER,
    difficulty TEXT,
    notes      TEXT    NOT NULL,
    PRIMARY KEY (player_id, week, session_id)
  )`,
  `CREATE TABLE IF NOT EXISTS player_settings (
    player_id     TEXT    PRIMARY KEY,
    highest_break INTEGER NOT NULL
  )`,
];

/**
 * For each table: copy one player's rows to another, keeping the other's where both have one, then
 * delete the first player's. Each pair is safe to run again. Written once for PostgreSQL and
 * SQLite: `$1` is the player moved from, `$2` the one moved to.
 */
export const MOVE_PROGRESS: [copy: string, remove: string][] = [
  [
    `INSERT INTO scores (player_id, week, session_id, drill_id, value)
     SELECT CAST($2 AS TEXT), week, session_id, drill_id, value FROM scores WHERE player_id = $1
     ON CONFLICT DO NOTHING`,
    'DELETE FROM scores WHERE player_id = $1',
  ],
  [
    `INSERT INTO session_logs (player_id, week, session_id, completed, minutes, difficulty, notes)
     SELECT CAST($2 AS TEXT), week, session_id, completed, minutes, difficulty, notes
     FROM session_logs WHERE player_id = $1
     ON CONFLICT DO NOTHING`,
    'DELETE FROM session_logs WHERE player_id = $1',
  ],
  [
    `INSERT INTO player_settings (player_id, highest_break)
     SELECT CAST($2 AS TEXT), highest_break FROM player_settings WHERE player_id = $1
     ON CONFLICT DO NOTHING`,
    'DELETE FROM player_settings WHERE player_id = $1',
  ],
];

type ScoreRow = SessionRow & { drill_id: string; value: number };
type SessionRow = { week: number; session_id: SessionRef['sessionId'] };
type LogRow = SessionRow & SessionLog;
type SettingsRow = { highest_break: number };

/**
 * @param db a connection pool. The store creates its tables on first use.
 * @param end closes the pool; called by `close()`.
 */
export function createPostgresProgressStore(
  db: Queryable,
  end: () => Promise<void> = async () => {},
): ProgressStore {
  let ready: Promise<void> | undefined;
  const createTables = async () => {
    for (const statement of SCHEMA) await db.query(statement);
  };
  const query = async <Row>(text: string, params: unknown[]) => {
    ready ??= createTables().catch((error: unknown) => {
      ready = undefined; // try again on the next request
      throw error;
    });
    await ready;
    return (await db.query<Row>(text, params)).rows;
  };

  return {
    async getProgress(playerId) {
      const [scores, logs, settings] = await Promise.all([
        query<ScoreRow>('SELECT * FROM scores WHERE player_id = $1', [playerId]),
        query<LogRow>('SELECT * FROM session_logs WHERE player_id = $1', [playerId]),
        query<SettingsRow>('SELECT * FROM player_settings WHERE player_id = $1', [playerId]),
      ]);
      const progress = emptyProgress();
      if (settings[0]) progress.highestBreak = settings[0].highest_break;
      for (const row of scores) {
        progress.scores[scoreKey(row.week, row.session_id, row.drill_id)] = row.value;
      }
      for (const { week, session_id, completed, minutes, difficulty, notes } of logs) {
        progress.sessions[sessionKey(week, session_id)] = { completed, minutes, difficulty, notes };
      }
      return progress;
    },

    async saveScore(playerId, { week, sessionId, drillId }, value) {
      if (value === null) {
        await query(
          `DELETE FROM scores
           WHERE player_id = $1 AND week = $2 AND session_id = $3 AND drill_id = $4`,
          [playerId, week, sessionId, drillId],
        );
      } else {
        await query(
          `INSERT INTO scores (player_id, week, session_id, drill_id, value)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (player_id, week, session_id, drill_id)
           DO UPDATE SET value = excluded.value`,
          [playerId, week, sessionId, drillId, value],
        );
      }
    },

    async saveSessionLog(playerId, { week, sessionId }, log) {
      await query(
        `INSERT INTO session_logs
           (player_id, week, session_id, completed, minutes, difficulty, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (player_id, week, session_id) DO UPDATE SET
           completed = excluded.completed,
           minutes = excluded.minutes,
           difficulty = excluded.difficulty,
           notes = excluded.notes`,
        [playerId, week, sessionId, log.completed, log.minutes, log.difficulty, log.notes],
      );
    },

    async saveHighestBreak(playerId, highestBreak) {
      await query(
        `INSERT INTO player_settings (player_id, highest_break) VALUES ($1, $2)
         ON CONFLICT (player_id) DO UPDATE SET highest_break = excluded.highest_break`,
        [playerId, highestBreak],
      );
    },

    async resetWeek(playerId, week) {
      // One statement, so both deletes happen or neither does, without holding a connection.
      await query(
        `WITH deleted_scores AS (DELETE FROM scores WHERE player_id = $1 AND week = $2)
         DELETE FROM session_logs WHERE player_id = $1 AND week = $2`,
        [playerId, week],
      );
    },

    async moveProgress(from, to) {
      if (from === to) return;
      for (const [copy, remove] of MOVE_PROGRESS) {
        await query(copy, [from, to]);
        await query(remove, [from]);
      }
    },

    close: end,
  };
}

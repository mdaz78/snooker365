import { DatabaseSync } from 'node:sqlite';
import { emptyProgress, scoreKey, sessionKey, type SessionLog } from '@snooker365/shared';
import { MOVE_PROGRESS } from './postgres-store.ts';
import type { ProgressStore, SessionRef } from './store.ts';

// There is one schema version so far. The first change to it needs a migration step.
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS scores (
    player_id  TEXT    NOT NULL,
    week       INTEGER NOT NULL,
    session_id TEXT    NOT NULL,
    drill_id   TEXT    NOT NULL,
    value      INTEGER NOT NULL,
    PRIMARY KEY (player_id, week, session_id, drill_id)
  ) STRICT;

  CREATE TABLE IF NOT EXISTS session_logs (
    player_id  TEXT    NOT NULL,
    week       INTEGER NOT NULL,
    session_id TEXT    NOT NULL,
    completed  INTEGER NOT NULL,
    minutes    INTEGER,
    difficulty TEXT,
    notes      TEXT    NOT NULL,
    PRIMARY KEY (player_id, week, session_id)
  ) STRICT;

  CREATE TABLE IF NOT EXISTS player_settings (
    player_id     TEXT    PRIMARY KEY,
    highest_break INTEGER NOT NULL
  ) STRICT;
`;

type ScoreRow = SessionRow & { drill_id: string; value: number };
type SessionRow = { week: number; session_id: SessionRef['sessionId'] };
type LogRow = SessionRow & Omit<SessionLog, 'completed'> & { completed: number };

/**
 * @param database an open database, or a path to open: `:memory:` makes one that lasts as long as
 * the store. `close()` closes it either way.
 */
export function createSqliteProgressStore(database: DatabaseSync | string): ProgressStore {
  const db = typeof database === 'string' ? new DatabaseSync(database) : database;
  db.exec('PRAGMA journal_mode = WAL');
  db.exec(SCHEMA);

  const selectScores = db.prepare('SELECT * FROM scores WHERE player_id = ?');
  const selectLogs = db.prepare('SELECT * FROM session_logs WHERE player_id = ?');
  const upsertScore = db.prepare(`
    INSERT INTO scores (player_id, week, session_id, drill_id, value) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT DO UPDATE SET value = excluded.value
  `);
  const deleteScore = db.prepare(
    'DELETE FROM scores WHERE player_id = ? AND week = ? AND session_id = ? AND drill_id = ?',
  );
  const upsertLog = db.prepare(`
    INSERT INTO session_logs (player_id, week, session_id, completed, minutes, difficulty, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT DO UPDATE SET
      completed = excluded.completed,
      minutes = excluded.minutes,
      difficulty = excluded.difficulty,
      notes = excluded.notes
  `);
  const selectSettings = db.prepare(
    'SELECT highest_break FROM player_settings WHERE player_id = ?',
  );
  const upsertSettings = db.prepare(`
    INSERT INTO player_settings (player_id, highest_break) VALUES (?, ?)
    ON CONFLICT DO UPDATE SET highest_break = excluded.highest_break
  `);
  const deleteWeekScores = db.prepare('DELETE FROM scores WHERE player_id = ? AND week = ?');
  const deleteWeekLogs = db.prepare('DELETE FROM session_logs WHERE player_id = ? AND week = ?');
  // SQLite reads `$1` as a named parameter; `?1` means the first one, as in PostgreSQL.
  const sqlite = (sql: string) => db.prepare(sql.replace(/\$(\d)/g, '?$1'));
  const moveProgress = MOVE_PROGRESS.map(([copy, remove]) => [sqlite(copy), sqlite(remove)]);

  return {
    async getProgress(playerId) {
      const progress = emptyProgress();
      const settings = selectSettings.get(playerId) as { highest_break: number } | undefined;
      if (settings) progress.highestBreak = settings.highest_break;
      for (const row of selectScores.all(playerId) as unknown as ScoreRow[]) {
        progress.scores[scoreKey(row.week, row.session_id, row.drill_id)] = row.value;
      }
      for (const row of selectLogs.all(playerId) as unknown as LogRow[]) {
        const { completed, minutes, difficulty, notes } = row;
        progress.sessions[sessionKey(row.week, row.session_id)] = {
          completed: completed === 1,
          minutes,
          difficulty,
          notes,
        };
      }
      return progress;
    },

    async saveScore(playerId, { week, sessionId, drillId }, value) {
      if (value === null) deleteScore.run(playerId, week, sessionId, drillId);
      else upsertScore.run(playerId, week, sessionId, drillId, value);
    },

    async saveSessionLog(playerId, { week, sessionId }, log) {
      upsertLog.run(
        playerId,
        week,
        sessionId,
        log.completed ? 1 : 0,
        log.minutes,
        log.difficulty,
        log.notes,
      );
    },

    async saveHighestBreak(playerId, highestBreak) {
      upsertSettings.run(playerId, highestBreak);
    },

    async resetWeek(playerId, week) {
      db.exec('BEGIN');
      try {
        deleteWeekScores.run(playerId, week);
        deleteWeekLogs.run(playerId, week);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },

    async moveProgress(from, to) {
      if (from === to) return;
      db.exec('BEGIN');
      try {
        for (const [copy, remove] of moveProgress) {
          copy!.run(from, to);
          remove!.run(from);
        }
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },

    async close() {
      db.close();
    },
  };
}

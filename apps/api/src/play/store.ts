/** Everything about playing together: players, friends and, later, games. */
import { randomBytes } from 'node:crypto';
import type { Me, Player } from '@snooker365/shared';
import type { SignedInUser } from '../auth.ts';
import { withSchema, type Sql } from '../sql.ts';

// The same SQL runs on PostgreSQL and SQLite: plain types, and times as milliseconds.
export const PLAY_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players (
    id          TEXT   PRIMARY KEY,
    name        TEXT   NOT NULL,
    image       TEXT,
    invite_code TEXT   NOT NULL UNIQUE,
    updated_at  BIGINT NOT NULL
  )`,
  // One row each way, so "my friends" is a simple lookup.
  `CREATE TABLE IF NOT EXISTS friendships (
    player_id  TEXT   NOT NULL,
    friend_id  TEXT   NOT NULL,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (player_id, friend_id)
  )`,
];

type PlayerRow = { id: string; name: string; image: string | null };

/** Unguessable, short enough for a link, and without letters that look alike. */
const newInviteCode = () => {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  return [...randomBytes(10)].map((byte) => alphabet[byte % alphabet.length]).join('');
};

export type PlayStore = ReturnType<typeof createPlayStore>;

export function createPlayStore(db: Sql) {
  const sql = withSchema(db, PLAY_SCHEMA);
  const player = ({ id, name, image }: PlayerRow): Player => ({ id, name, image });

  return {
    /** Records the latest name and picture from the account, and gives a new player a code. */
    async rememberPlayer({ id, name, image }: SignedInUser): Promise<Me> {
      const [row] = await sql.query<PlayerRow & { invite_code: string }>(
        `INSERT INTO players (id, name, image, invite_code, updated_at)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO UPDATE SET
           name = excluded.name, image = excluded.image, updated_at = excluded.updated_at
         RETURNING id, name, image, invite_code`,
        [id, name, image, newInviteCode(), Date.now()],
      );
      if (!row) throw new Error('The player was not saved');
      return { ...player(row), inviteCode: row.invite_code };
    },

    async findByInviteCode(code: string): Promise<Player | null> {
      const [row] = await sql.query<PlayerRow>(
        'SELECT id, name, image FROM players WHERE invite_code = $1',
        [code],
      );
      return row ? player(row) : null;
    },

    async players(ids: readonly string[]): Promise<Player[]> {
      if (ids.length === 0) return [];
      const placeholders = ids.map((_, i) => `$${i + 1}`).join(', ');
      const rows = await sql.query<PlayerRow>(
        `SELECT id, name, image FROM players WHERE id IN (${placeholders})`,
        ids,
      );
      return rows.map(player);
    },

    async friends(playerId: string): Promise<Player[]> {
      const rows = await sql.query<PlayerRow>(
        `SELECT p.id, p.name, p.image FROM friendships f
         JOIN players p ON p.id = f.friend_id
         WHERE f.player_id = $1
         ORDER BY p.name`,
        [playerId],
      );
      return rows.map(player);
    },

    async areFriends(a: string, b: string) {
      const rows = await sql.query(
        'SELECT 1 FROM friendships WHERE player_id = $1 AND friend_id = $2',
        [a, b],
      );
      return rows.length > 0;
    },

    async addFriends(a: string, b: string) {
      const now = Date.now();
      await sql.query(
        `INSERT INTO friendships (player_id, friend_id, created_at)
         VALUES ($1, $2, $3), ($2, $1, $3)
         ON CONFLICT DO NOTHING`,
        [a, b, now],
      );
    },

    async removeFriends(a: string, b: string) {
      await sql.query(
        `DELETE FROM friendships
         WHERE (player_id = $1 AND friend_id = $2) OR (player_id = $2 AND friend_id = $1)`,
        [a, b],
      );
    },
  };
}

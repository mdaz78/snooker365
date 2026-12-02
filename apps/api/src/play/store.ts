/** Everything about playing together: players, friends and, later, games. */
import { randomBytes } from 'node:crypto';
import type { BestOf, Game, Me, Pair, Player, Shot } from '@snooker365/shared';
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
  `CREATE TABLE IF NOT EXISTS games (
    id             TEXT    PRIMARY KEY,
    player_ids     TEXT    NOT NULL,
    best_of        INTEGER NOT NULL,
    scorer_id      TEXT    NOT NULL,
    shots          TEXT    NOT NULL,
    version        INTEGER NOT NULL,
    created_at     BIGINT  NOT NULL,
    updated_at     BIGINT  NOT NULL,
    competition_id TEXT
  )`,
  // Who is in each game, so a player's games are a simple lookup.
  `CREATE TABLE IF NOT EXISTS game_players (
    game_id   TEXT NOT NULL,
    player_id TEXT NOT NULL,
    PRIMARY KEY (game_id, player_id)
  )`,
  'CREATE INDEX IF NOT EXISTS game_players_by_player ON game_players (player_id)',
];

type GameRow = {
  id: string;
  player_ids: string;
  best_of: number;
  scorer_id: string;
  shots: string;
  version: number;
  // PostgreSQL returns BIGINT as a string.
  created_at: number | string;
  updated_at: number | string;
  competition_id: string | null;
};

export interface NewGameRecord {
  id: string;
  playerIds: Pair<string>;
  bestOf: BestOf;
  scorerId: string;
  competitionId: string | null;
}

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

  async function players(ids: readonly string[]): Promise<Player[]> {
    if (ids.length === 0) return [];
    const placeholders = ids.map((_, i) => `$${i + 1}`).join(', ');
    const rows = await sql.query<PlayerRow>(
      `SELECT id, name, image FROM players WHERE id IN (${placeholders})`,
      ids,
    );
    return rows.map(player);
  }

  /** Turns rows into games, looking up every player's name in one query. */
  async function toGames(rows: GameRow[]): Promise<Game[]> {
    const ids = [...new Set(rows.flatMap((row) => JSON.parse(row.player_ids) as string[]))];
    const known = new Map((await players(ids)).map((p) => [p.id, p]));
    const find = (id: string): Player => known.get(id) ?? { id, name: 'Unknown', image: null };
    return rows.map((row) => {
      const [a, b] = JSON.parse(row.player_ids) as Pair<string>;
      return {
        id: row.id,
        players: [find(a), find(b)],
        bestOf: row.best_of as BestOf,
        scorerId: row.scorer_id,
        shots: JSON.parse(row.shots) as Shot[],
        version: row.version,
        createdAt: Number(row.created_at),
        updatedAt: Number(row.updated_at),
        competitionId: row.competition_id,
      };
    });
  }

  async function getGame(id: string): Promise<Game | null> {
    const rows = await sql.query<GameRow>('SELECT * FROM games WHERE id = $1', [id]);
    return (await toGames(rows))[0] ?? null;
  }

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

    players,
    getGame,

    async createGame({ id, playerIds, bestOf, scorerId, competitionId }: NewGameRecord) {
      const now = Date.now();
      await sql.query(
        `INSERT INTO games
           (id, player_ids, best_of, scorer_id, shots, version, created_at, updated_at,
            competition_id)
         VALUES ($1, $2, $3, $4, '[]', 0, $5, $5, $6)`,
        [id, JSON.stringify(playerIds), bestOf, scorerId, now, competitionId],
      );
      await sql.query('INSERT INTO game_players (game_id, player_id) VALUES ($1, $2), ($1, $3)', [
        id,
        playerIds[0],
        playerIds[1],
      ]);
      const game = await getGame(id);
      if (!game) throw new Error('The game was not saved');
      return game;
    },

    /**
     * Saves a change made on `version`. Returns `null` if the game changed in the meantime, so
     * the caller can say so instead of overwriting it.
     */
    async updateGame(
      id: string,
      version: number,
      change: { shots: readonly Shot[]; scorerId: string },
    ): Promise<Game | null> {
      const rows = await sql.query<GameRow>(
        `UPDATE games SET shots = $1, scorer_id = $2, version = version + 1, updated_at = $3
         WHERE id = $4 AND version = $5
         RETURNING *`,
        [JSON.stringify(change.shots), change.scorerId, Date.now(), id, version],
      );
      return (await toGames(rows))[0] ?? null;
    },

    /** Games any of these players are in, or that `scorerId` scores, newest first. */
    async gamesOf(playerIds: readonly string[], scorerId: string, limit = 60): Promise<Game[]> {
      const placeholders = playerIds.map((_, i) => `$${i + 3}`).join(', ');
      const rows = await sql.query<GameRow>(
        `SELECT * FROM games WHERE scorer_id = $1 OR id IN (
           SELECT game_id FROM game_players WHERE player_id IN (${placeholders})
         )
         ORDER BY updated_at DESC
         LIMIT $2`,
        [scorerId, limit, ...playerIds],
      );
      return toGames(rows);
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

/** Everything about playing together: players, friends, guest players, games and competitions. */
import { randomBytes, randomUUID } from 'node:crypto';
import type {
  BestOf,
  Competition,
  Format,
  Game,
  GuestPlayer,
  Me,
  Pair,
  Player,
  Shot,
} from '@snooker365/shared';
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
  'CREATE INDEX IF NOT EXISTS games_by_competition ON games (competition_id)',
  `CREATE TABLE IF NOT EXISTS competitions (
    id            TEXT    PRIMARY KEY,
    owner_id      TEXT    NOT NULL,
    format        TEXT    NOT NULL,
    best_of       INTEGER NOT NULL,
    player_ids    TEXT    NOT NULL,
    group_ids     TEXT    NOT NULL,
    fixture_games TEXT    NOT NULL,
    version       INTEGER NOT NULL,
    created_at    BIGINT  NOT NULL,
    updated_at    BIGINT  NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS competition_players (
    competition_id TEXT NOT NULL,
    player_id      TEXT NOT NULL,
    PRIMARY KEY (competition_id, player_id)
  )`,
  'CREATE INDEX IF NOT EXISTS competition_players_by_player ON competition_players (player_id)',
  // Someone without the app, added by the account in `owner_id`. Their name, and the code for
  // their claim link, are in `players` like everyone else's.
  `CREATE TABLE IF NOT EXISTS guest_players (
    id         TEXT   PRIMARY KEY,
    owner_id   TEXT   NOT NULL,
    created_at BIGINT NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS guest_players_by_owner ON guest_players (owner_id)',
];

/** How many guest players one account can have. */
export const MAX_GUESTS = 50;

type CompetitionRow = {
  id: string;
  owner_id: string;
  format: Format;
  best_of: number;
  player_ids: string;
  group_ids: string;
  fixture_games: string;
  version: number;
  created_at: number | string;
  updated_at: number | string;
};

export interface NewCompetitionRecord {
  id: string;
  ownerId: string;
  format: Format;
  bestOf: BestOf;
  playerIds: string[];
  groups: string[][];
}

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

type PlayerRow = { id: string; name: string; image: string | null; guest?: unknown };

/** Players with a flag for guests. SQLite answers 1 or 0, PostgreSQL true or false. */
const PLAYER_COLUMNS = `p.id, p.name, p.image,
  EXISTS (SELECT 1 FROM guest_players g WHERE g.id = p.id) AS guest`;

/** Unguessable, short enough for a link, and without letters that look alike. */
const newInviteCode = () => {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  return [...randomBytes(10)].map((byte) => alphabet[byte % alphabet.length]).join('');
};

export type PlayStore = ReturnType<typeof createPlayStore>;

export function createPlayStore(db: Sql) {
  const sql = withSchema(db, PLAY_SCHEMA);
  const player = ({ id, name, image, guest }: PlayerRow): Player => ({
    id,
    name,
    image,
    ...(guest ? { guest: true as const } : {}),
  });

  async function players(ids: readonly string[]): Promise<Player[]> {
    if (ids.length === 0) return [];
    const placeholders = ids.map((_, i) => `$${i + 1}`).join(', ');
    const rows = await sql.query<PlayerRow>(
      `SELECT ${PLAYER_COLUMNS} FROM players p WHERE p.id IN (${placeholders})`,
      ids,
    );
    return rows.map(player);
  }

  /**
   * Rewrites rows that name `from` so they name `to`. `select` finds them; `rewrite` returns the
   * new values for `update`, which gets them followed by the row's id.
   */
  async function rewriteRows<Row extends { id: string }>(
    select: string,
    from: string,
    update: string,
    rewrite: (row: Row) => unknown[],
  ) {
    for (const row of await sql.query<Row>(select, [from])) {
      await sql.query(update, [...rewrite(row), row.id]);
    }
  }

  /** Copies membership rows from one player to another, then removes the first player's. */
  async function moveMembership(table: string, key: string, from: string, to: string) {
    await sql.query(
      `INSERT INTO ${table} (${key}, player_id)
       SELECT ${key}, CAST($2 AS TEXT) FROM ${table} WHERE player_id = $1
       ON CONFLICT DO NOTHING`,
      [from, to],
    );
    await sql.query(`DELETE FROM ${table} WHERE player_id = $1`, [from]);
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

  async function toCompetitions(rows: CompetitionRow[]): Promise<Competition[]> {
    const ids = [...new Set(rows.flatMap((row) => JSON.parse(row.player_ids) as string[]))];
    const known = new Map((await players(ids)).map((p) => [p.id, p]));
    return rows.map((row) => ({
      id: row.id,
      format: row.format,
      bestOf: row.best_of as BestOf,
      players: (JSON.parse(row.player_ids) as string[]).map(
        (id) => known.get(id) ?? { id, name: 'Unknown', image: null },
      ),
      groups: JSON.parse(row.group_ids) as string[][],
      fixtureGames: JSON.parse(row.fixture_games) as Record<string, string>,
      ownerId: row.owner_id,
      version: row.version,
      createdAt: Number(row.created_at),
      updatedAt: Number(row.updated_at),
    }));
  }

  async function getCompetition(id: string): Promise<Competition | null> {
    const rows = await sql.query<CompetitionRow>('SELECT * FROM competitions WHERE id = $1', [id]);
    return (await toCompetitions(rows))[0] ?? null;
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

    /** The account an invite link belongs to. A guest player's claim code is not an invite. */
    async findByInviteCode(code: string): Promise<Player | null> {
      const [row] = await sql.query<PlayerRow>(
        `SELECT id, name, image FROM players
         WHERE invite_code = $1 AND id NOT IN (SELECT id FROM guest_players)`,
        [code],
      );
      return row ? player(row) : null;
    },

    /** Guest players this account added, by name. */
    async guestsOf(ownerId: string): Promise<GuestPlayer[]> {
      const rows = await sql.query<PlayerRow & { invite_code: string }>(
        `SELECT p.id, p.name, p.image, p.invite_code FROM guest_players g
         JOIN players p ON p.id = g.id
         WHERE g.owner_id = $1
         ORDER BY p.name`,
        [ownerId],
      );
      return rows.map(({ id, name, image, invite_code }) => ({
        id,
        name,
        image,
        guest: true,
        claimCode: invite_code,
      }));
    },

    async addGuest(ownerId: string, name: string): Promise<GuestPlayer> {
      const id = `guest-${randomUUID()}`;
      const now = Date.now();
      const claimCode = newInviteCode();
      // The guest first, so a half-made one is never listed as a player without its owner.
      await sql.query('INSERT INTO guest_players (id, owner_id, created_at) VALUES ($1, $2, $3)', [
        id,
        ownerId,
        now,
      ]);
      await sql.query(
        `INSERT INTO players (id, name, image, invite_code, updated_at)
         VALUES ($1, $2, NULL, $3, $4)`,
        [id, name, claimCode, now],
      );
      return { id, name, image: null, guest: true, claimCode };
    },

    /** A guest player by the code in their claim link, with who added them. */
    async findGuestByClaimCode(code: string): Promise<{ guest: Player; ownerId: string } | null> {
      const [row] = await sql.query<PlayerRow & { owner_id: string }>(
        `SELECT p.id, p.name, p.image, g.owner_id FROM guest_players g
         JOIN players p ON p.id = g.id
         WHERE p.invite_code = $1`,
        [code],
      );
      if (!row) return null;
      return { guest: { ...player(row), guest: true }, ownerId: row.owner_id };
    },

    /** Who `me` may put in a game: themselves, their friends and their guest players. */
    async playableWith(me: string): Promise<Set<string>> {
      const rows = await sql.query<{ id: string }>(
        `SELECT friend_id AS id FROM friendships WHERE player_id = $1
         UNION SELECT id FROM guest_players WHERE owner_id = $1`,
        [me],
      );
      return new Set([me, ...rows.map((row) => row.id)]);
    },

    async hasGames(playerId: string) {
      const rows = await sql.query(
        `SELECT 1 FROM game_players WHERE player_id = $1
         UNION ALL SELECT 1 FROM competition_players WHERE player_id = $1
         LIMIT 1`,
        [playerId],
      );
      return rows.length > 0;
    },

    /** True if any game has both players in it. */
    async playedEachOther(a: string, b: string) {
      const rows = await sql.query(
        `SELECT 1 FROM game_players x JOIN game_players y ON x.game_id = y.game_id
         WHERE x.player_id = $1 AND y.player_id = $2
         LIMIT 1`,
        [a, b],
      );
      return rows.length > 0;
    },

    async removeGuest(id: string) {
      await sql.query('DELETE FROM players WHERE id = $1', [id]);
      await sql.query('DELETE FROM guest_players WHERE id = $1', [id]);
    },

    /**
     * Makes everything about player `from` belong to `to`: games they played or scored,
     * competitions they ran or played in, friends, and guest players they added. Then `from` is
     * forgotten. Used when a guest signs in with an account, and when someone claims the guest
     * player they were scored as.
     *
     * There is no transaction across the two databases' adapters, so each step is safe to repeat:
     * if it stops part way, running it again finishes the job.
     */
    async movePlayer(from: string, to: string) {
      if (from === to) return;
      const swap = (id: string) => (id === from ? to : id);
      const swapAll = (json: string) => JSON.stringify((JSON.parse(json) as string[]).map(swap));

      await rewriteRows<GameRow>(
        `SELECT * FROM games WHERE scorer_id = $1
         OR id IN (SELECT game_id FROM game_players WHERE player_id = $1)`,
        from,
        'UPDATE games SET player_ids = $1, scorer_id = $2 WHERE id = $3',
        (row) => [swapAll(row.player_ids), swap(row.scorer_id)],
      );
      await moveMembership('game_players', 'game_id', from, to);

      await rewriteRows<CompetitionRow>(
        `SELECT * FROM competitions WHERE owner_id = $1
         OR id IN (SELECT competition_id FROM competition_players WHERE player_id = $1)`,
        from,
        'UPDATE competitions SET owner_id = $1, player_ids = $2, group_ids = $3 WHERE id = $4',
        (row) => [
          swap(row.owner_id),
          swapAll(row.player_ids),
          JSON.stringify((JSON.parse(row.group_ids) as string[][]).map((g) => g.map(swap))),
        ],
      );
      await moveMembership('competition_players', 'competition_id', from, to);

      // Both directions, never making `to` their own friend.
      await sql.query(
        `INSERT INTO friendships (player_id, friend_id, created_at)
         SELECT CAST($2 AS TEXT), friend_id, created_at FROM friendships
         WHERE player_id = $1 AND friend_id <> $2
         ON CONFLICT DO NOTHING`,
        [from, to],
      );
      await sql.query(
        `INSERT INTO friendships (player_id, friend_id, created_at)
         SELECT player_id, CAST($2 AS TEXT), created_at FROM friendships
         WHERE friend_id = $1 AND player_id <> $2
         ON CONFLICT DO NOTHING`,
        [from, to],
      );
      await sql.query('DELETE FROM friendships WHERE player_id = $1 OR friend_id = $1', [from]);

      await sql.query('UPDATE guest_players SET owner_id = $2 WHERE owner_id = $1', [from, to]);
      await sql.query('DELETE FROM guest_players WHERE id = $1', [from]);
      await sql.query('DELETE FROM players WHERE id = $1', [from]);
    },

    players,
    getGame,
    getCompetition,

    async createCompetition(record: NewCompetitionRecord): Promise<Competition> {
      const now = Date.now();
      await sql.query(
        `INSERT INTO competitions
           (id, owner_id, format, best_of, player_ids, group_ids, fixture_games, version,
            created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, '{}', 0, $7, $7)`,
        [
          record.id,
          record.ownerId,
          record.format,
          record.bestOf,
          JSON.stringify(record.playerIds),
          JSON.stringify(record.groups),
          now,
        ],
      );
      const members = record.playerIds.map((_, i) => `($1, $${i + 2})`).join(', ');
      await sql.query(
        `INSERT INTO competition_players (competition_id, player_id) VALUES ${members}`,
        [record.id, ...record.playerIds],
      );
      const created = await getCompetition(record.id);
      if (!created) throw new Error('The competition was not saved');
      return created;
    },

    /** Competitions these players are in, or that `ownerId` runs, newest first. */
    async competitionsOf(playerIds: readonly string[], ownerId: string): Promise<Competition[]> {
      const placeholders = playerIds.map((_, i) => `$${i + 2}`).join(', ');
      const rows = await sql.query<CompetitionRow>(
        `SELECT * FROM competitions WHERE owner_id = $1 OR id IN (
           SELECT competition_id FROM competition_players WHERE player_id IN (${placeholders})
         )
         ORDER BY updated_at DESC
         LIMIT 30`,
        [ownerId, ...playerIds],
      );
      return toCompetitions(rows);
    },

    async gamesInCompetition(id: string): Promise<Game[]> {
      return toGames(
        await sql.query<GameRow>('SELECT * FROM games WHERE competition_id = $1', [id]),
      );
    },

    /** Links a game to a fixture, unless the competition changed since `version`. */
    async setFixtureGame(competition: Competition, key: string, gameId: string) {
      const rows = await sql.query(
        `UPDATE competitions SET fixture_games = $1, version = version + 1, updated_at = $2
         WHERE id = $3 AND version = $4
         RETURNING id`,
        [
          JSON.stringify({ ...competition.fixtureGames, [key]: gameId }),
          Date.now(),
          competition.id,
          competition.version,
        ],
      );
      return rows.length > 0;
    },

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

    async deleteGame(id: string) {
      await sql.query('DELETE FROM game_players WHERE game_id = $1', [id]);
      await sql.query('DELETE FROM games WHERE id = $1', [id]);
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

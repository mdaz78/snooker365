/**
 * Tournaments and evening tallies. The player picks the format and the length of each match; this
 * works out the rest: fixtures, byes, rounds, standings, the bracket and the champion.
 */
import { z } from 'zod';
import type { GameSummary } from './games.ts';
import type { Player } from './players.ts';
import { BEST_OF, framesToWin, type BestOf } from './scoring.ts';

export const FORMATS = ['roundRobin', 'knockout', 'groups', 'tally'] as const;
export type Format = (typeof FORMATS)[number];

export const FORMAT_NAMES: Record<Format, string> = {
  roundRobin: 'Round robin',
  knockout: 'Knockout',
  groups: 'Groups, then knockout',
  tally: 'Evening tally',
};

/**
 * The competition formats that suit a group of this size. Two players can also play a single
 * frame or a match, which are plain games.
 */
export function formatsFor(players: number): Format[] {
  if (players < 2) return [];
  if (players === 2) return ['tally'];
  return players >= 6
    ? ['roundRobin', 'knockout', 'groups', 'tally']
    : ['roundRobin', 'knockout', 'tally'];
}

export interface Competition {
  id: string;
  format: Format;
  /** Every match's length. An evening tally is single frames. */
  bestOf: BestOf;
  /** In draw order, which sets the seeding. */
  players: Player[];
  /** For groups then knockout: player ids in each group. */
  groups: string[][];
  /** The game played for each fixture, by fixture key. */
  fixtureGames: Record<string, string>;
  ownerId: string;
  version: number;
  createdAt: number;
  updatedAt: number;
}

/** A competition with its games, as the API returns it. */
export interface CompetitionDetail {
  competition: Competition;
  games: GameSummary[];
}

export interface CompetitionSummary {
  id: string;
  format: Format;
  players: Player[];
  finished: boolean;
  updatedAt: number;
}

export interface Fixture {
  key: string;
  /** A group's letter, or null. */
  group: string | null;
  /** From 1, within its stage. */
  round: number;
  stage: 'league' | 'knockout';
  /** Null until an earlier match decides who plays. */
  players: [string | null, string | null];
  gameId: string | null;
  /** Set once the game is over, or at once for a bye. */
  winner: string | null;
  framesWon: [number, number] | null;
  /** A walkover: one player has no opponent. */
  bye: boolean;
}

export interface Standing {
  playerId: string;
  played: number;
  won: number;
  lost: number;
  framesFor: number;
  framesAgainst: number;
}

export interface CompetitionView {
  fixtures: Fixture[];
  /** League tables: one for a round robin or tally, one per group. */
  tables: { group: string | null; standings: Standing[] }[];
  /** Knockout rounds, first round first. */
  bracket: Fixture[][];
  /** Players sitting out each league round, by round. */
  sittingOut: Record<number, string[]>;
  /** Fixtures that can start now: both players known and no game yet. */
  ready: Fixture[];
  champion: string | null;
}

const letter = (index: number) => String.fromCharCode(65 + index);

// ---------------------------------------------------------------- the draw

/** Round robin by the circle method: everyone plays everyone once; odd numbers sit out in turn. */
export function roundRobin(ids: readonly string[]): [string, string][][] {
  const seats: (string | null)[] = ids.length % 2 ? [...ids, null] : [...ids];
  const rounds: [string, string][][] = [];
  for (let r = 0; r < seats.length - 1; r++) {
    const round: [string, string][] = [];
    for (let i = 0; i < seats.length / 2; i++) {
      const a = seats[i];
      const b = seats[seats.length - 1 - i];
      if (a && b) round.push(r % 2 && i === 0 ? [b, a] : [a, b]);
    }
    rounds.push(round);
    // Keep the first seat, turn the rest one place.
    seats.splice(1, 0, seats.pop() ?? null);
  }
  return rounds;
}

/** Bracket positions for seeds 1..size, so the top seeds meet as late as possible. */
export function seedOrder(size: number): number[] {
  let order = [1];
  while (order.length < size) {
    const next = order.length * 2 + 1;
    order = order.flatMap((seed) => [seed, next - seed]);
  }
  return order;
}

export const bracketSize = (players: number) => 2 ** Math.ceil(Math.log2(Math.max(2, players)));

/** Groups of three or four, dealt like cards so the seeds spread out. */
export function makeGroups(ids: readonly string[]): string[][] {
  const count = Math.max(2, Math.ceil(ids.length / 4));
  const groups: string[][] = Array.from({ length: count }, () => []);
  ids.forEach((id, i) => {
    const lap = Math.floor(i / count);
    const at = lap % 2 ? count - 1 - (i % count) : i % count;
    groups[at]!.push(id);
  });
  return groups;
}

/** Two from each group go through. */
export const QUALIFIERS_PER_GROUP = 2;

/**
 * Orders runners-up (listed by group) after the group winners so no first-round knockout match
 * pairs two players from one group. Tries each rotation, forwards and backwards.
 */
export function qualifierOrder<T>(runnersUp: readonly T[]): T[] {
  const groups = runnersUp.length;
  const order = seedOrder(bracketSize(groups * 2));
  // Seed n is a group winner for n <= groups, else a runner-up; both carry their group index.
  const clashes = (byGroup: number[]) => {
    const groupOfSeed = (seed: number) =>
      seed <= groups ? seed - 1 : seed <= groups * 2 ? byGroup[seed - groups - 1] : -1;
    for (let i = 0; i < order.length; i += 2) {
      const a = groupOfSeed(order[i]!);
      const b = groupOfSeed(order[i + 1]!);
      if (a !== -1 && a === b) return true;
    }
    return false;
  };
  const indexes = runnersUp.map((_, i) => i);
  const candidates = [indexes, [...indexes].reverse()].flatMap((list) =>
    list.map((_, k) => [...list.slice(k), ...list.slice(0, k)]),
  );
  const best = candidates.find((candidate) => !clashes(candidate)) ?? indexes;
  return best.map((i) => runnersUp[i]!);
}

// ---------------------------------------------------------------- results

function result(fixture: Fixture, games: Map<string, GameSummary>) {
  const game = fixture.gameId ? games.get(fixture.gameId) : undefined;
  if (!game) return;
  fixture.framesWon = game.framesWon;
  if (game.winner !== null) fixture.winner = game.players[game.winner].id;
}

export function standingsOf(ids: readonly string[], fixtures: readonly Fixture[]): Standing[] {
  const table = new Map<string, Standing>(
    ids.map((id) => [
      id,
      { playerId: id, played: 0, won: 0, lost: 0, framesFor: 0, framesAgainst: 0 },
    ]),
  );
  for (const fixture of fixtures) {
    const [a, b] = fixture.players;
    if (!a || !b || !fixture.winner || !fixture.framesWon) continue;
    const rows = [table.get(a), table.get(b)];
    rows.forEach((row, side) => {
      if (!row) return;
      row.played += 1;
      row.framesFor += fixture.framesWon![side]!;
      row.framesAgainst += fixture.framesWon![1 - side]!;
      if (fixture.winner === row.playerId) row.won += 1;
      else row.lost += 1;
    });
  }
  const headToHead = (x: string, y: string) =>
    fixtures.find((f) => f.winner && f.players.includes(x) && f.players.includes(y))?.winner;
  return [...table.values()].sort(
    (x, y) =>
      y.won - x.won ||
      y.framesFor - y.framesAgainst - (x.framesFor - x.framesAgainst) ||
      y.framesFor - x.framesFor ||
      (headToHead(x.playerId, y.playerId) === x.playerId
        ? -1
        : headToHead(x.playerId, y.playerId) === y.playerId
          ? 1
          : ids.indexOf(x.playerId) - ids.indexOf(y.playerId)),
  );
}

/**
 * Builds a knockout from players in seed order, playing through byes and decided matches. A seed
 * is a player's id, or `undefined` while it is not known who it will be.
 */
function knockout(
  seeds: readonly (string | undefined)[],
  fixtureGames: Record<string, string>,
  games: Map<string, GameSummary>,
): Fixture[][] {
  // null: nobody, so the other player has a bye. undefined: not decided yet.
  let entrants: (string | null | undefined)[] = seedOrder(bracketSize(seeds.length)).map((seed) =>
    seed <= seeds.length ? seeds[seed - 1] : null,
  );
  const rounds: Fixture[][] = [];
  for (let round = 1; entrants.length > 1; round++) {
    const fixtures: Fixture[] = [];
    const next: (string | null | undefined)[] = [];
    for (let i = 0; i < entrants.length; i += 2) {
      const a = entrants[i];
      const b = entrants[i + 1];
      if (a === null && b === null) {
        next.push(null);
        continue;
      }
      const key = `k${round}-${i / 2 + 1}`;
      const bye = (a === null && typeof b === 'string') || (b === null && typeof a === 'string');
      const fixture: Fixture = {
        key,
        group: null,
        round,
        stage: 'knockout',
        players: [a ?? null, b ?? null],
        gameId: bye ? null : (fixtureGames[key] ?? null),
        winner: bye ? (a ?? b ?? null) : null,
        framesWon: null,
        bye,
      };
      if (!bye) result(fixture, games);
      fixtures.push(fixture);
      next.push(fixture.winner ?? undefined);
    }
    rounds.push(fixtures);
    entrants = next;
  }
  return rounds;
}

/** Everything about a competition, worked out from its draw and the games played so far. */
export function viewCompetition(
  competition: Competition,
  summaries: readonly GameSummary[],
): CompetitionView {
  const games = new Map(summaries.map((g) => [g.id, g]));
  const ids = competition.players.map((p) => p.id);
  const { fixtureGames } = competition;
  const view: CompetitionView = {
    fixtures: [],
    tables: [],
    bracket: [],
    sittingOut: {},
    ready: [],
    champion: null,
  };

  const league = (group: string | null, members: string[]) => {
    const fixtures = roundRobin(members).flatMap((round, r) =>
      round.map(([a, b], i): Fixture => {
        const key = `${group ? `g${group}-` : ''}r${r + 1}-${i + 1}`;
        const fixture: Fixture = {
          key,
          group,
          round: r + 1,
          stage: 'league',
          players: [a, b],
          gameId: fixtureGames[key] ?? null,
          winner: null,
          framesWon: null,
          bye: false,
        };
        result(fixture, games);
        return fixture;
      }),
    );
    if (members.length % 2) {
      const rounds = Math.max(...fixtures.map((f) => f.round));
      for (let r = 1; r <= rounds; r++) {
        const playing = fixtures.filter((f) => f.round === r).flatMap((f) => f.players);
        view.sittingOut[r] = [
          ...(view.sittingOut[r] ?? []),
          ...members.filter((id) => !playing.includes(id)),
        ];
      }
    }
    view.fixtures.push(...fixtures);
    view.tables.push({ group, standings: standingsOf(members, fixtures) });
    return fixtures;
  };

  switch (competition.format) {
    case 'roundRobin': {
      const fixtures = league(null, ids);
      if (fixtures.every((f) => f.winner)) {
        view.champion = view.tables[0]?.standings[0]?.playerId ?? null;
      }
      break;
    }
    case 'knockout': {
      view.bracket = knockout(ids, fixtureGames, games);
      view.fixtures.push(...view.bracket.flat());
      view.champion = view.bracket.at(-1)?.[0]?.winner ?? null;
      break;
    }
    case 'groups': {
      const all = competition.groups.map((members, g) => league(letter(g), members));
      const groupsDone = all.every((fixtures) => fixtures.every((f) => f.winner));
      // Group winners are the top seeds and runners-up follow, ordered so that no first-round
      // match is between two players from the same group.
      const winners = view.tables.map((t) => (groupsDone ? t.standings[0]?.playerId : undefined));
      const runnersUp = qualifierOrder(
        view.tables.map((t) => (groupsDone ? t.standings[1]?.playerId : undefined)),
      );
      view.bracket = knockout([...winners, ...runnersUp], fixtureGames, games);
      view.fixtures.push(...view.bracket.flat());
      view.champion = groupsDone ? (view.bracket.at(-1)?.[0]?.winner ?? null) : null;
      break;
    }
    case 'tally': {
      // Frames played tonight, in the order they were started.
      const played = Object.entries(fixtureGames).map(([key, gameId]): Fixture => {
        const game = games.get(gameId);
        const fixture: Fixture = {
          key,
          group: null,
          round: 1,
          stage: 'league',
          players: game ? [game.players[0].id, game.players[1].id] : [null, null],
          gameId,
          winner: null,
          framesWon: null,
          bye: false,
        };
        result(fixture, games);
        return fixture;
      });
      view.fixtures.push(...played);
      view.tables.push({ group: null, standings: standingsOf(ids, played) });
      break;
    }
  }

  view.ready = view.fixtures.filter(
    (f) => !f.bye && !f.gameId && f.players[0] && f.players[1] && !f.winner,
  );
  return view;
}

// ---------------------------------------------------------------- planning

export interface Plan {
  matches: number;
  rounds: number;
  byes: number;
  /** Fewest and most frames, if every match goes the shortest or longest way. */
  frames: [number, number];
  groups: number[];
}

/** What a format means for this many players, before it starts. */
export function planCompetition(format: Format, players: number, bestOf: BestOf): Plan {
  const least = framesToWin(bestOf);
  const plan = (matches: number, rounds: number, byes = 0, groups: number[] = []): Plan => ({
    matches,
    rounds,
    byes,
    frames: [matches * least, matches * bestOf],
    groups,
  });
  switch (format) {
    case 'roundRobin':
      return plan((players * (players - 1)) / 2, players % 2 ? players : players - 1);
    case 'knockout': {
      const size = bracketSize(players);
      return plan(players - 1, Math.log2(size), size - players);
    }
    case 'groups': {
      const sizes = makeGroups(Array.from({ length: players }, (_, i) => String(i))).map(
        (g) => g.length,
      );
      const league = sizes.reduce((sum, n) => sum + (n * (n - 1)) / 2, 0);
      const qualifiers = sizes.length * QUALIFIERS_PER_GROUP;
      const leagueRounds = Math.max(...sizes.map((n) => (n % 2 ? n : n - 1)));
      return plan(
        league + qualifiers - 1,
        leagueRounds + Math.log2(bracketSize(qualifiers)),
        bracketSize(qualifiers) - qualifiers,
        sizes,
      );
    }
    case 'tally':
      return plan(0, 0);
  }
}

// ---------------------------------------------------------------- requests

export const newCompetitionSchema = z.strictObject({
  format: z.enum(FORMATS),
  playerIds: z.array(z.string().min(1)).min(2).max(32),
  bestOf: z.union(BEST_OF.map((n) => z.literal(n))),
});
export type NewCompetition = z.infer<typeof newCompetitionSchema>;

export const tallyGameSchema = z.strictObject({
  playerIds: z.tuple([z.string().min(1), z.string().min(1)]),
});

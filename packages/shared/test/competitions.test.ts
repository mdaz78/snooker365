import { describe, expect, it } from 'vitest';
import {
  formatsFor,
  makeGroups,
  planCompetition,
  roundRobin,
  seedOrder,
  viewCompetition,
  type Competition,
  type Format,
  type GameSummary,
  type Player,
} from '../src/index.ts';

const people = (n: number): Player[] =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `P${i + 1}`, image: null }));

const competition = (format: Format, n: number, extra: Partial<Competition> = {}): Competition => {
  const players = people(n);
  return {
    id: 'c1',
    format,
    bestOf: 3,
    players,
    groups: format === 'groups' ? makeGroups(players.map((p) => p.id)) : [],
    fixtureGames: {},
    ownerId: 'p1',
    version: 0,
    createdAt: 0,
    updatedAt: 0,
    ...extra,
  };
};

/** A finished best of 3 that `winner` won 2–1. */
const played = (id: string, a: string, b: string, winner: string): GameSummary => ({
  id,
  players: [
    { id: a, name: a, image: null },
    { id: b, name: b, image: null },
  ],
  bestOf: 3,
  framesWon: winner === a ? [2, 1] : [1, 2],
  frameScores: [0, 0],
  winner: winner === a ? 0 : 1,
  updatedAt: 0,
  competitionId: 'c1',
});

/** Plays every ready fixture, `pick` choosing each winner, until none are left. */
function playOut(c: Competition, pick: (a: string, b: string) => string) {
  const games: GameSummary[] = [];
  for (let guard = 0; guard < 100; guard++) {
    const view = viewCompetition(c, games);
    const fixture = view.ready[0];
    if (!fixture) return { view, games };
    const [a, b] = fixture.players as [string, string];
    const id = `g${games.length + 1}`;
    c.fixtureGames[fixture.key] = id;
    games.push(played(id, a, b, pick(a, b)));
  }
  throw new Error('Did not finish');
}

describe('formats', () => {
  it('offers formats by group size, never choosing one', () => {
    expect(formatsFor(2)).toEqual(['tally']);
    expect(formatsFor(3)).toEqual(['roundRobin', 'knockout', 'tally']);
    expect(formatsFor(6)).toEqual(['roundRobin', 'knockout', 'groups', 'tally']);
  });
});

describe('round robin', () => {
  it('pairs everyone once, with a different player sitting out each round when odd', () => {
    const rounds = roundRobin(['a', 'b', 'c', 'd', 'e']);
    expect(rounds).toHaveLength(5);
    const pairs = rounds.flat().map((pair) => [...pair].sort().join());
    expect(new Set(pairs).size).toBe(10);
    const sitting = rounds.map((round) => 'abcde'.split('').find((p) => !round.flat().includes(p)));
    expect(new Set(sitting).size).toBe(5);
  });

  it('ranks by wins, then frame difference, and crowns the leader when done', () => {
    const { view } = playOut(competition('roundRobin', 4), (a, b) => (a < b ? a : b));
    expect(view.tables[0]!.standings.map((s) => [s.playerId, s.won])).toEqual([
      ['p1', 3],
      ['p2', 2],
      ['p3', 1],
      ['p4', 0],
    ]);
    expect(view.champion).toBe('p1');
  });

  it('lists who sits out each round', () => {
    const view = viewCompetition(competition('roundRobin', 3), []);
    expect(Object.values(view.sittingOut).flat().sort()).toEqual(['p1', 'p2', 'p3']);
    expect(view.ready).toHaveLength(3);
  });
});

describe('knockout', () => {
  it('seeds so the top two can only meet in the final', () => {
    expect(seedOrder(8)).toEqual([1, 8, 4, 5, 2, 7, 3, 6]);
  });

  it('gives byes to the top seeds and plays through to a champion', () => {
    const c = competition('knockout', 5);
    const first = viewCompetition(c, []);
    expect(first.bracket.map((round) => round.length)).toEqual([4, 2, 1]);
    expect(first.bracket[0]!.filter((f) => f.bye).map((f) => f.winner)).toEqual(['p1', 'p2', 'p3']);
    // Seeds 2 and 3 both had byes, so their quarter-final can start at once.
    expect(first.ready.map((f) => f.players)).toEqual([
      ['p4', 'p5'],
      ['p2', 'p3'],
    ]);

    const { view } = playOut(c, (a, b) => (a < b ? a : b));
    expect(view.champion).toBe('p1');
  });
});

describe('groups, then knockout', () => {
  it('deals groups of three or four', () => {
    expect(makeGroups(['1', '2', '3', '4', '5', '6'])).toEqual([
      ['1', '4', '5'],
      ['2', '3', '6'],
    ]);
    expect(makeGroups(['1', '2', '3', '4', '5', '6', '7'])).toEqual([
      ['1', '4', '5'],
      ['2', '3', '6', '7'],
    ]);
  });

  it('puts the top two of each group into the knockout once the groups are done', () => {
    const c = competition('groups', 6);
    const before = viewCompetition(c, []);
    expect(before.tables.map((t) => t.group)).toEqual(['A', 'B']);
    expect(before.bracket.flat().every((f) => f.players.every((p) => p === null))).toBe(true);

    const { view } = playOut(c, (a, b) => (a < b ? a : b));
    // Groups are p1 p4 p5 and p2 p3 p6. Each winner meets the other group's runner-up.
    expect(view.bracket[0]!.map((f) => f.players)).toEqual([
      ['p1', 'p3'],
      ['p2', 'p4'],
    ]);
    expect(view.champion).toBe('p1');
  });
});

describe('planning', () => {
  it('says how many matches, rounds, byes and frames before starting', () => {
    expect(planCompetition('roundRobin', 5, 3)).toMatchObject({
      matches: 10,
      rounds: 5,
      frames: [20, 30],
    });
    expect(planCompetition('knockout', 5, 5)).toMatchObject({ matches: 4, rounds: 3, byes: 3 });
    expect(planCompetition('groups', 7, 1)).toMatchObject({
      groups: [3, 4],
      matches: 3 + 6 + 3,
    });
  });
});

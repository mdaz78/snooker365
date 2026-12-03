/** Test stand-ins shared by the web and phone apps' tests. */
import {
  applyShot,
  emptyProgress,
  makeGroups,
  matchStats,
  replay,
  summarise,
  viewCompetition,
  type ApiClient,
  type BestOf,
  type Competition,
  type Drill,
  type Game,
  type GuestPlayer,
  type Me,
  type Player,
  type Progress,
  type Week,
} from '@snooker365/shared';

const drill = (id: string, name: string, overrides: Partial<Drill> = {}): Drill => ({
  id,
  name,
  minutes: 10,
  diagram: { kind: 'table', description: `${name} layout`, view: 'full', shapes: [] },
  setup: 'Place the balls.',
  steps: ['Pot the ball.'],
  score: { type: 'count', label: 'Pots made', max: 10 },
  howTo: { steps: ['Stay still.'], videos: [{ youtubeId: 'abcdefghijk', title: 'A lesson' }] },
  ...overrides,
});

/** A copy, as the server would send. Everything here is plain JSON. */
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/** A small stand-in for any week of the programme. */
export const fakeWeek = (number: number): Week => ({
  number,
  title: `Title of week ${number}`,
  isTestWeek: number % 13 === 0,
  ...(number % 13 === 0 && { breakTarget: number }),
  breakScoreKeys: [],
  sessions: [
    {
      id: 's1',
      title: 'Learn',
      summary: 'New skill',
      drills: [drill('warm', 'Warm-up'), drill('a', 'Long pot')],
    },
    { id: 's2', title: 'Drill', summary: 'Scored practice', drills: [drill('a', 'Long pot')] },
    {
      id: 's3',
      title: 'Play and test',
      summary: 'The test',
      drills: [drill('tA', 'Test: Long pot', { pass: { type: 'score', min: 6 } })],
    },
  ],
});

/** The highest break a test player has, unless the test uses {@link newPlayer}. */
export const FAKE_HIGHEST_BREAK = 20;

/** Progress for a player who has not been through onboarding yet. */
export const newPlayer = (): Progress => ({ ...emptyProgress(), highestBreak: undefined });

export const ME: Me = { id: 'alice', name: 'Alice Archer', image: null, inviteCode: 'abc234defg' };
export const BOB: Player = { id: 'bob', name: 'Bob Baker', image: null };
export const CARA: Player = { id: 'cara', name: 'Cara Cole', image: null };
export const DAN: Player = { id: 'dan', name: 'Dan Dale', image: null };

/**
 * An in-memory API, as plain functions. Each app's tests wrap them in its own mocks, so calls can
 * be inspected.
 */
/** The API, plus a way to put a game in place before a test. */
export type FakeServer = ApiClient & { seedGame(seed: Partial<Game> & { id: string }): void };

export function createFakeServer(
  progress: Progress = emptyProgress(),
  friends: Player[] = [],
): FakeServer {
  // Players have onboarded unless the test says otherwise with `newPlayer()`.
  if (!('highestBreak' in progress)) progress = { ...progress, highestBreak: FAKE_HIGHEST_BREAK };
  const list = [...friends];
  const guests: GuestPlayer[] = [];
  const games = new Map<string, Game>();
  const everyone = (): Player[] => [ME, ...list, ...guests, BOB, CARA, DAN];
  const find = (id: string) => everyone().find((p) => p.id === id) ?? BOB;
  const change = (game: Game, next: Partial<Game>) => {
    const saved = { ...game, ...next, version: game.version + 1, updatedAt: Date.now() };
    games.set(game.id, saved);
    return clone(saved);
  };
  const competitions = new Map<string, Competition>();
  const startGame = (
    playerIds: readonly [string, string],
    bestOf: BestOf,
    competitionId: string | null = null,
  ) => {
    const id = `game-${games.size + 1}`;
    const now = Date.now();
    const created: Game = {
      id,
      players: [find(playerIds[0]), find(playerIds[1])],
      bestOf,
      scorerId: ME.id,
      shots: [],
      version: 0,
      createdAt: now,
      updatedAt: now,
      competitionId,
    };
    games.set(id, created);
    return created;
  };
  const competition = (id: string) => {
    const found = competitions.get(id);
    if (!found) throw new Error('No such competition');
    return found;
  };
  const detail = (c: Competition) => ({
    competition: clone(c),
    games: [...games.values()].filter((g) => g.competitionId === c.id).map(summarise),
  });
  const link = (c: Competition, key: string, gameId: string) => {
    competitions.set(c.id, {
      ...c,
      fixtureGames: { ...c.fixtureGames, [key]: gameId },
      version: c.version + 1,
    });
  };
  const game = (id: string) => {
    const found = games.get(id);
    if (!found) throw new Error('No such game');
    return found;
  };

  return {
    /** Puts a game in place, as if it had been started earlier. */
    seedGame(seed: Partial<Game> & { id: string }) {
      const now = Date.now();
      games.set(seed.id, {
        players: [ME, BOB],
        bestOf: 1,
        scorerId: ME.id,
        shots: [],
        version: 0,
        createdAt: now,
        updatedAt: now,
        competitionId: null,
        ...seed,
      });
    },
    // Weeks ignore the highest break here; tests check that it is asked for.
    listWeeks: async () => Array.from({ length: 52 }, (_, i) => fakeWeek(i + 1)),
    getWeek: async (number: number) => fakeWeek(number),
    getProgress: async () => progress,
    saveHighestBreak: async (highestBreak: number) => {
      progress = { ...progress, highestBreak };
    },
    saveScore: async () => {},
    saveSessionLog: async () => {},
    resetWeek: async () => {},
    getMe: async () => ME,
    listFriends: async () => [...list],
    getInvite: async () => ({
      from: BOB,
      isYours: false,
      alreadyFriends: false,
    }),
    acceptInvite: async () => {
      list.push(BOB);
    },
    listGuests: async () => clone(guests),
    addGuest: async (name: string) => {
      const guest: GuestPlayer = {
        id: `guest-${guests.length + 1}`,
        name: name.trim(),
        image: null,
        guest: true,
        claimCode: `claim${guests.length + 1}`,
      };
      guests.push(guest);
      return clone(guest);
    },
    removeGuest: async (id: string) => {
      guests.splice(
        guests.findIndex((guest) => guest.id === id),
        1,
      );
    },
    getClaim: async () => ({
      guest: { id: 'guest-dave', name: 'Dave', image: null, guest: true as const },
      owner: BOB,
      isYours: false,
    }),
    acceptClaim: async () => {
      list.push(BOB);
    },
    listGames: async () => {
      const all = [...games.values()].map(summarise).reverse();
      return {
        live: all.filter((g) => g.winner === null),
        recent: all.filter((g) => g.winner !== null),
      };
    },
    createGame: async ({ playerIds, bestOf }) => clone(startGame(playerIds, bestOf)),
    getGame: async (id, version) => {
      const found = game(id);
      return found.version === version ? null : clone(found);
    },
    addShot: async (id, shot) => {
      const found = game(id);
      applyShot(replay(found.bestOf, found.shots), shot);
      return change(found, { shots: [...found.shots, shot] });
    },
    undoShot: async (id) => {
      const found = game(id);
      return change(found, { shots: found.shots.slice(0, -1) });
    },
    handOver: async (id, scorerId) => change(game(id), { scorerId }),
    deleteGame: async (id) => {
      games.delete(game(id).id);
    },
    getMatchStats: async () => matchStats(ME.id, [...games.values()]),
    listCompetitions: async () =>
      [...competitions.values()].reverse().map((c) => {
        const { games: played } = detail(c);
        return {
          id: c.id,
          format: c.format,
          players: c.players,
          finished: c.format !== 'tally' && viewCompetition(c, played).champion !== null,
          updatedAt: c.updatedAt,
        };
      }),
    createCompetition: async ({ format, playerIds, bestOf }) => {
      const now = Date.now();
      const created: Competition = {
        id: `comp-${competitions.size + 1}`,
        format,
        bestOf: format === 'tally' ? 1 : bestOf,
        // The real draw is random; here it keeps the order given.
        players: playerIds.map(find),
        groups: format === 'groups' ? makeGroups(playerIds) : [],
        fixtureGames: {},
        ownerId: ME.id,
        version: 0,
        createdAt: now,
        updatedAt: now,
      };
      competitions.set(created.id, created);
      return detail(created);
    },
    getCompetition: async (id) => detail(competition(id)),
    startFixture: async (id, key) => {
      const c = competition(id);
      const fixture = viewCompetition(c, detail(c).games).ready.find((f) => f.key === key);
      if (!fixture) throw new Error('That match cannot start yet');
      const started = startGame(fixture.players as [string, string], c.bestOf, c.id);
      link(c, key, started.id);
      return clone(started);
    },
    startTallyFrame: async (id, playerIds) => {
      const c = competition(id);
      const started = startGame(playerIds, 1, c.id);
      link(c, `t${Object.keys(c.fixtureGames).length + 1}`, started.id);
      return clone(started);
    },
    removeFriend: async (id) => {
      list.splice(
        list.findIndex((friend) => friend.id === id),
        1,
      );
    },
  };
}

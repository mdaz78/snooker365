import {
  applyShot,
  emptyProgress,
  replay,
  summarise,
  type ApiClient,
  type Drill,
  type Game,
  type Me,
  type Player,
  type Progress,
  type Week,
} from '@snooker365/shared';
import { vi } from 'vitest';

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

export const ME: Me = { id: 'alice', name: 'Alice Archer', image: null, inviteCode: 'abc234defg' };
export const BOB: Player = { id: 'bob', name: 'Bob Baker', image: null };
export const CARA: Player = { id: 'cara', name: 'Cara Cole', image: null };

/** An in-memory API whose calls can be inspected. */
export function createFakeApi(progress: Progress = emptyProgress(), friends: Player[] = []) {
  const list = [...friends];
  const games = new Map<string, Game>();
  const everyone = () => [ME, ...list, BOB, CARA];
  const find = (id: string) => everyone().find((p) => p.id === id) ?? BOB;
  const change = (game: Game, next: Partial<Game>) => {
    const saved = { ...game, ...next, version: game.version + 1, updatedAt: Date.now() };
    games.set(game.id, saved);
    return structuredClone(saved);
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
    listWeeks: vi.fn(async () => Array.from({ length: 52 }, (_, i) => fakeWeek(i + 1))),
    getWeek: vi.fn(async (number: number) => fakeWeek(number)),
    getProgress: vi.fn(async () => progress),
    saveScore: vi.fn<ApiClient['saveScore']>(async () => {}),
    saveSessionLog: vi.fn<ApiClient['saveSessionLog']>(async () => {}),
    resetWeek: vi.fn<ApiClient['resetWeek']>(async () => {}),
    getMe: vi.fn<ApiClient['getMe']>(async () => ME),
    listFriends: vi.fn<ApiClient['listFriends']>(async () => [...list]),
    getInvite: vi.fn<ApiClient['getInvite']>(async () => ({
      from: BOB,
      isYours: false,
      alreadyFriends: false,
    })),
    acceptInvite: vi.fn<ApiClient['acceptInvite']>(async () => {
      list.push(BOB);
    }),
    listGames: vi.fn<ApiClient['listGames']>(async () => {
      const all = [...games.values()].map(summarise).reverse();
      return {
        live: all.filter((g) => g.winner === null),
        recent: all.filter((g) => g.winner !== null),
      };
    }),
    createGame: vi.fn<ApiClient['createGame']>(async ({ playerIds, bestOf }) => {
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
        competitionId: null,
      };
      games.set(id, created);
      return structuredClone(created);
    }),
    getGame: vi.fn<ApiClient['getGame']>(async (id, version) => {
      const found = game(id);
      return found.version === version ? null : structuredClone(found);
    }),
    addShot: vi.fn<ApiClient['addShot']>(async (id, shot) => {
      const found = game(id);
      applyShot(replay(found.bestOf, found.shots), shot);
      return change(found, { shots: [...found.shots, shot] });
    }),
    undoShot: vi.fn<ApiClient['undoShot']>(async (id) => {
      const found = game(id);
      return change(found, { shots: found.shots.slice(0, -1) });
    }),
    handOver: vi.fn<ApiClient['handOver']>(async (id, scorerId) => change(game(id), { scorerId })),
    removeFriend: vi.fn<ApiClient['removeFriend']>(async (id) => {
      list.splice(
        list.findIndex((friend) => friend.id === id),
        1,
      );
    }),
  };
}

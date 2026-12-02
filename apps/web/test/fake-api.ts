import {
  emptyProgress,
  type ApiClient,
  type Drill,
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
  return {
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
    removeFriend: vi.fn<ApiClient['removeFriend']>(async (id) => {
      list.splice(
        list.findIndex((friend) => friend.id === id),
        1,
      );
    }),
  };
}

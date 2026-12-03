import { createFakeServer } from '@snooker365/fakes';
import { vi, type Mock } from 'vitest';

export { BOB, CARA, DAN, ME, fakeWeek } from '@snooker365/fakes';

type Server = ReturnType<typeof createFakeServer>;
type Mocked<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => infer R ? Mock<(...args: A) => R> : T[K];
};

/** An in-memory API whose calls can be inspected. */
export function createFakeApi(...args: Parameters<typeof createFakeServer>): Mocked<Server> {
  const server = createFakeServer(...args);
  return Object.fromEntries(
    Object.entries(server).map(([name, method]) => [name, vi.fn(method)]),
  ) as Mocked<Server>;
}

import { describe, expect, it, vi } from 'vitest';
import { ApiError, createSaveQueue, type SaveStatus } from '../src/index.ts';

const setUp = () => {
  const statuses: SaveStatus[] = [];
  const queue = createSaveQueue((status) => statuses.push(status));
  const settled = (status: SaveStatus) => vi.waitFor(() => expect(statuses.at(-1)).toBe(status));
  return { queue, settled };
};

describe('createSaveQueue', () => {
  it('sends changes one at a time, in order', async () => {
    const { queue, settled } = setUp();
    const sent: number[] = [];
    let finishFirst = () => {};
    const first = new Promise<void>((resolve) => (finishFirst = resolve));

    queue.push(async () => {
      await first;
      sent.push(1);
    });
    queue.push(async () => void sent.push(2));
    expect(sent).toEqual([]);
    finishFirst();

    await settled('saved');
    expect(sent).toEqual([1, 2]);
  });

  it('keeps a change that could not be sent and sends it on retry', async () => {
    const { queue, settled } = setUp();
    const task = vi.fn<() => Promise<void>>().mockRejectedValueOnce(new TypeError('offline'));
    task.mockResolvedValue();

    queue.push(task);
    await settled('offline');
    queue.retry();
    await settled('saved');
    expect(task).toHaveBeenCalledTimes(2);
  });

  it('keeps changes made after the session ended and sends them on retry', async () => {
    const { queue, settled } = setUp();
    const task = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new ApiError(401, 'signed out'));
    task.mockResolvedValue();
    const next = vi.fn(async () => {});

    queue.push(task);
    queue.push(next);
    await settled('signed-out');
    expect(next).not.toHaveBeenCalled();

    queue.retry();
    await settled('saved');
    expect(task).toHaveBeenCalledTimes(2);
    expect(next).toHaveBeenCalledOnce();
  });

  it('drops a change the server refuses and carries on', async () => {
    const { queue, settled } = setUp();
    const next = vi.fn(async () => {});
    queue.push(() => Promise.reject(new ApiError(400, 'no')));
    queue.push(next);

    await settled('rejected');
    expect(next).toHaveBeenCalled();
  });
});

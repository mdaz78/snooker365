import { describe, expect, it, vi } from 'vitest';
import { ApiError, createApiClient, type FetchLike } from '../src/index.ts';

const respond = (status: number, body: unknown = {}) =>
  vi.fn<FetchLike>().mockResolvedValue({
    ok: status < 400,
    status,
    json: () => Promise.resolve(body),
  });

const client = (fetch: FetchLike) =>
  createApiClient({ baseUrl: 'http://api.test', playerId: 'player-1', fetch });

describe('createApiClient', () => {
  it('identifies the player on every request', async () => {
    const fetch = respond(200, []);
    await client(fetch).listWeeks();
    expect(fetch).toHaveBeenCalledWith('http://api.test/api/weeks', {
      method: 'GET',
      headers: { 'x-player-id': 'player-1' },
    });
  });

  it('sends a score as JSON', async () => {
    const fetch = respond(204);
    await client(fetch).saveScore(3, 's2', 'a', 8);
    expect(fetch).toHaveBeenCalledWith(
      'http://api.test/api/progress/weeks/3/sessions/s2/drills/a',
      {
        method: 'PUT',
        headers: { 'x-player-id': 'player-1', 'content-type': 'application/json' },
        body: '{"value":8}',
      },
    );
  });

  it('rejects with the status when the server refuses', async () => {
    await expect(client(respond(400)).getProgress()).rejects.toThrow(ApiError);
  });
});

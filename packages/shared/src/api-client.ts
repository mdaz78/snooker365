/** The only place that knows the API's URLs. Used by every client. */
import type { SessionId, Week, WeekSummary } from './programme.ts';
import type { CompetitionDetail, CompetitionSummary, NewCompetition } from './play/competitions.ts';
import type { Game, GameLists, NewGame } from './play/games.ts';
import type { Claim, GuestPlayer, Invite, Me, Player } from './play/players.ts';
import type { MatchStats } from './play/stats.ts';
import type { Shot } from './play/scoring.ts';
import type { Progress, SessionLog } from './progress.ts';

/** The part of the standard `fetch` that is used here. The caller supplies it. */
export type FetchLike = (
  url: string,
  init: { method: string; headers: Record<string, string>; body?: string },
) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface ApiClientOptions {
  /** Empty when the API shares the web app's origin. A mobile app passes a full URL. */
  baseUrl: string;
  /**
   * Must send the session cookie. A browser does this by itself when the API shares the web app's
   * origin.
   */
  fetch: FetchLike;
}

export type ApiClient = ReturnType<typeof createApiClient>;

const forBreak = (highestBreak: number | undefined) =>
  highestBreak === undefined ? '' : `?highestBreak=${highestBreak}`;

export function createApiClient({ baseUrl, fetch }: ApiClientOptions) {
  async function request(method: string, path: string, body?: unknown) {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers['content-type'] = 'application/json';
    const response = await fetch(`${baseUrl}/api${path}`, {
      method,
      headers,
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
    if (!response.ok) {
      throw new ApiError(response.status, `${method} ${path} failed with ${response.status}`);
    }
    return response;
  }

  const get = async <T>(path: string) => (await request('GET', path)).json() as Promise<T>;
  const send = async <T>(method: string, path: string, body?: unknown) =>
    (await request(method, path, body)).json() as Promise<T>;

  return {
    /** With a highest break, break targets are raised for that player. */
    listWeeks: (highestBreak?: number) => get<WeekSummary[]>(`/weeks${forBreak(highestBreak)}`),
    getWeek: (week: number, highestBreak?: number) =>
      get<Week>(`/weeks/${week}${forBreak(highestBreak)}`),
    getProgress: () => get<Progress>('/progress'),

    async saveHighestBreak(highestBreak: number) {
      await request('PUT', '/progress/highest-break', { highestBreak });
    },

    async saveScore(week: number, sessionId: SessionId, drillId: string, value: number | null) {
      await request('PUT', `/progress/weeks/${week}/sessions/${sessionId}/drills/${drillId}`, {
        value,
      });
    },

    async saveSessionLog(week: number, sessionId: SessionId, log: SessionLog) {
      await request('PUT', `/progress/weeks/${week}/sessions/${sessionId}`, log);
    },

    async resetWeek(week: number) {
      await request('DELETE', `/progress/weeks/${week}`);
    },

    getMe: () => get<Me>('/play/me'),
    listFriends: () => get<Player[]>('/play/friends'),
    getInvite: (code: string) => get<Invite>(`/play/invites/${code}`),

    async acceptInvite(code: string) {
      await request('POST', `/play/invites/${code}/accept`);
    },

    async removeFriend(id: string) {
      await request('DELETE', `/play/friends/${encodeURIComponent(id)}`);
    },

    /** People without the app whom you score games for. */
    listGuests: () => get<GuestPlayer[]>('/play/guests'),
    addGuest: (name: string) => send<GuestPlayer>('POST', '/play/guests', { name }),
    async removeGuest(id: string) {
      await request('DELETE', `/play/guests/${encodeURIComponent(id)}`);
    },
    getClaim: (code: string) => get<Claim>(`/play/claims/${code}`),
    /** Takes over a guest player's games as your own, and makes you friends with their scorer. */
    async acceptClaim(code: string) {
      await request('POST', `/play/claims/${code}/accept`);
    },

    listGames: () => get<GameLists>('/play/games'),
    createGame: (game: NewGame) => send<Game>('POST', '/play/games', game),

    /** `null` when the game has not changed since `version`. */
    async getGame(id: string, version?: number): Promise<Game | null> {
      const since = version === undefined ? '' : `?since=${version}`;
      const response = await request('GET', `/play/games/${id}${since}`);
      return response.status === 204 ? null : ((await response.json()) as Game);
    },

    addShot: (id: string, shot: Shot, version: number) =>
      send<Game>('POST', `/play/games/${id}/shots`, { shot, version }),
    undoShot: (id: string, version: number) =>
      send<Game>('POST', `/play/games/${id}/undo`, { version }),
    handOver: (id: string, scorerId: string, version: number) =>
      send<Game>('PUT', `/play/games/${id}/scorer`, { scorerId, version }),
    async deleteGame(id: string) {
      await request('DELETE', `/play/games/${id}`);
    },

    getMatchStats: () => get<MatchStats>('/play/stats'),

    listCompetitions: () => get<CompetitionSummary[]>('/play/competitions'),
    createCompetition: (competition: NewCompetition) =>
      send<CompetitionDetail>('POST', '/play/competitions', competition),
    getCompetition: (id: string) => get<CompetitionDetail>(`/play/competitions/${id}`),
    startFixture: (id: string, key: string) =>
      send<Game>('POST', `/play/competitions/${id}/fixtures/${key}`),
    startTallyFrame: (id: string, playerIds: [string, string]) =>
      send<Game>('POST', `/play/competitions/${id}/frames`, { playerIds }),
  };
}

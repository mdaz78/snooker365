import { randomUUID } from 'node:crypto';
import {
  applyShot,
  newGameSchema,
  replay,
  scorerInputSchema,
  shotInputSchema,
  ShotError,
  summarise,
  undoInputSchema,
  type Game,
  type GameSummary,
} from '@snooker365/shared';
import { Router } from 'express';
import { HttpError } from '../errors.ts';
import type { PlayStore } from '../play/store.ts';

/** How long an unfinished game stays in the live list after its last shot. */
const LIVE_FOR_MS = 12 * 60 * 60 * 1000;

/**
 * Games, under the Play router, which has already checked the session. One person scores; the
 * players and their friends can watch.
 */
export function gamesRouter(store: PlayStore) {
  const router = Router();

  /** You can watch a game you score or play in, or one a friend plays in. */
  async function watchable(id: string, me: string): Promise<Game> {
    const game = await store.getGame(id);
    if (!game) throw new HttpError(404, 'No such game');
    const ids = game.players.map((p) => p.id);
    if (game.scorerId === me || ids.includes(me)) return game;
    const friends = new Set((await store.friends(me)).map((f) => f.id));
    if (ids.some((id) => friends.has(id))) return game;
    throw new HttpError(404, 'No such game');
  }

  async function scorable(id: string, me: string, version: number): Promise<Game> {
    const game = await watchable(id, me);
    if (game.scorerId !== me) throw new HttpError(403, 'Only the scorer can change the score');
    if (game.version !== version) {
      throw new HttpError(409, 'The score changed on another phone. Showing the latest.');
    }
    return game;
  }

  async function save(game: Game, change: Pick<Game, 'shots' | 'scorerId'>) {
    const saved = await store.updateGame(game.id, game.version, change);
    if (!saved) throw new HttpError(409, 'The score changed on another phone. Showing the latest.');
    return saved;
  }

  router.get('/', async (_req, res) => {
    const me: string = res.locals.playerId;
    const friends = (await store.friends(me)).map((f) => f.id);
    const games = (await store.gamesOf([me, ...friends], me)).map((game) => ({
      game,
      summary: summarise(game),
    }));
    const isMine = (game: Game) => game.scorerId === me || game.players.some((p) => p.id === me);
    const fresh = (summary: GameSummary) => Date.now() - summary.updatedAt < LIVE_FOR_MS;

    res.json({
      live: games
        .filter(({ summary }) => summary.winner === null && fresh(summary))
        .map(({ summary }) => summary),
      recent: games
        .filter(({ game, summary }) => isMine(game) && (summary.winner !== null || !fresh(summary)))
        .slice(0, 20)
        .map(({ summary }) => summary),
    });
  });

  router.post('/', async (req, res) => {
    const me: string = res.locals.playerId;
    const { playerIds, bestOf } = newGameSchema.parse(req.body);
    if (playerIds[0] === playerIds[1]) throw new HttpError(400, 'Pick two different players');
    const playable = await store.playableWith(me);
    if (!playerIds.every((id) => playable.has(id))) {
      throw new HttpError(400, 'You can only start games with your friends and guest players');
    }
    const game = await store.createGame({
      id: randomUUID(),
      playerIds,
      bestOf,
      scorerId: me,
      competitionId: null,
    });
    res.status(201).json(game);
  });

  router.get('/:id', async (req, res) => {
    const game = await watchable(req.params.id, res.locals.playerId);
    const since = Number(req.query.since);
    // Watchers ask every few seconds; most of the time nothing has changed.
    if (req.query.since !== undefined && since === game.version) {
      res.sendStatus(204);
      return;
    }
    res.json(game);
  });

  router.post('/:id/shots', async (req, res) => {
    const { shot, version } = shotInputSchema.parse(req.body);
    const game = await scorable(req.params.id, res.locals.playerId, version);
    try {
      applyShot(replay(game.bestOf, game.shots), shot);
    } catch (error) {
      if (error instanceof ShotError) throw new HttpError(400, error.message);
      throw error;
    }
    res.json(await save(game, { shots: [...game.shots, shot], scorerId: game.scorerId }));
  });

  router.post('/:id/undo', async (req, res) => {
    const { version } = undoInputSchema.parse(req.body);
    const game = await scorable(req.params.id, res.locals.playerId, version);
    if (game.shots.length === 0) throw new HttpError(400, 'There is nothing to undo');
    res.json(await save(game, { shots: game.shots.slice(0, -1), scorerId: game.scorerId }));
  });

  router.put('/:id/scorer', async (req, res) => {
    const { scorerId, version } = scorerInputSchema.parse(req.body);
    const game = await scorable(req.params.id, res.locals.playerId, version);
    const to = game.players.find((p) => p.id === scorerId);
    if (!to) throw new HttpError(400, 'Scoring can only go to one of the players');
    if (to.guest) throw new HttpError(400, `${to.name} does not have the app, so cannot score`);
    res.json(await save(game, { shots: game.shots, scorerId }));
  });

  /**
   * Stops a game started by mistake, or removes a finished one. The scorer or either player can,
   * but not in a tournament, whose draw points at its games.
   */
  router.delete('/:id', async (req, res) => {
    const me: string = res.locals.playerId;
    const game = await watchable(req.params.id, me);
    if (game.scorerId !== me && !game.players.some((p) => p.id === me)) {
      throw new HttpError(403, 'Only the scorer or the players can delete a game');
    }
    if (game.competitionId) throw new HttpError(400, 'Games in a tournament cannot be deleted');
    await store.deleteGame(game.id);
    res.sendStatus(204);
  });

  return router;
}

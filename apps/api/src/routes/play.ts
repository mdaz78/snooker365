import { matchStats } from '@snooker365/shared';
import { Router } from 'express';
import type { AppAuth } from '../auth.ts';
import { HttpError } from '../errors.ts';
import type { PlayStore } from '../play/store.ts';
import { competitionsRouter } from './competitions.ts';
import { gamesRouter } from './games.ts';
import { requirePlayer } from './player.ts';

/** Stats cover this many of your latest games. */
const STATS_GAMES = 500;

export function playRouter(store: PlayStore, auth: AppAuth) {
  const router = Router();
  router.use(requirePlayer(auth));
  router.use(async (_req, res, next) => {
    res.set('cache-control', 'no-store');
    // Keeps names and pictures current, so friends see them as the player set them.
    res.locals.me = await store.rememberPlayer(res.locals.player);
    next();
  });

  router.get('/me', (_req, res) => {
    res.json(res.locals.me);
  });

  router.get('/friends', async (_req, res) => {
    res.json(await store.friends(res.locals.playerId));
  });

  router.delete('/friends/:id', async (req, res) => {
    await store.removeFriends(res.locals.playerId, req.params.id);
    res.sendStatus(204);
  });

  router.get('/invites/:code', async (req, res) => {
    const from = await store.findByInviteCode(req.params.code);
    if (!from) throw new HttpError(404, 'This invite link does not work');
    const me = res.locals.playerId;
    res.json({
      from,
      isYours: from.id === me,
      alreadyFriends: await store.areFriends(me, from.id),
    });
  });

  router.post('/invites/:code/accept', async (req, res) => {
    const from = await store.findByInviteCode(req.params.code);
    if (!from) throw new HttpError(404, 'This invite link does not work');
    if (from.id === res.locals.playerId) throw new HttpError(400, 'This is your own invite link');
    await store.addFriends(res.locals.playerId, from.id);
    res.sendStatus(204);
  });

  /** Your record in games you played. */
  router.get('/stats', async (_req, res) => {
    const me: string = res.locals.playerId;
    res.json(matchStats(me, await store.gamesOf([me], me, STATS_GAMES)));
  });

  router.use('/games', gamesRouter(store));
  router.use('/competitions', competitionsRouter(store));

  return router;
}

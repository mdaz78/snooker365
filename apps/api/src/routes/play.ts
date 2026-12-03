import { matchStats, newGuestSchema, type Claim } from '@snooker365/shared';
import { Router, type Response } from 'express';
import type { AppAuth, SignedInUser } from '../auth.ts';
import { HttpError } from '../errors.ts';
import { MAX_GUESTS, type PlayStore } from '../play/store.ts';
import { competitionsRouter } from './competitions.ts';
import { gamesRouter } from './games.ts';
import { requirePlayer } from './player.ts';

/** Stats cover this many of your latest games. */
const STATS_GAMES = 500;

/** Friends find each other by name, so making friends needs a real account. */
function requireAccount(res: Response, action: string) {
  if ((res.locals.player as SignedInUser).isGuest) {
    throw new HttpError(403, `Sign in with Google to ${action}`);
  }
}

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
    requireAccount(res, 'add friends');
    await store.addFriends(res.locals.playerId, from.id);
    res.sendStatus(204);
  });

  /** People without the app whom you score for. Only you see them, and only you can pick them. */
  router.get('/guests', async (_req, res) => {
    res.json(await store.guestsOf(res.locals.playerId));
  });

  router.post('/guests', async (req, res) => {
    const me: string = res.locals.playerId;
    const { name } = newGuestSchema.parse(req.body);
    if ((await store.guestsOf(me)).length >= MAX_GUESTS) {
      throw new HttpError(400, `You can have up to ${MAX_GUESTS} guest players`);
    }
    res.status(201).json(await store.addGuest(me, name));
  });

  /** A guest added by mistake. Once they have games, those games keep their name. */
  router.delete('/guests/:id', async (req, res) => {
    const guests = await store.guestsOf(res.locals.playerId);
    const guest = guests.find((g) => g.id === req.params.id);
    if (!guest) throw new HttpError(404, 'No such guest player');
    if (await store.hasGames(guest.id)) {
      throw new HttpError(400, `${guest.name} has games on record, so they stay`);
    }
    await store.removeGuest(guest.id);
    res.sendStatus(204);
  });

  /** A guest player's claim link, which the person it names opens once they join. */
  router.get('/claims/:code', async (req, res) => {
    const found = await store.findGuestByClaimCode(req.params.code);
    if (!found) throw new HttpError(404, 'This link does not work');
    const [owner] = await store.players([found.ownerId]);
    const claim: Claim = {
      guest: found.guest,
      owner: owner ?? { id: found.ownerId, name: 'Unknown', image: null },
      isYours: found.ownerId === res.locals.playerId,
    };
    res.json(claim);
  });

  /**
   * The guest player's games become yours, and you and the person who scored them become friends.
   * The guest player is gone afterwards, so the link works once.
   */
  router.post('/claims/:code/accept', async (req, res) => {
    const me: string = res.locals.playerId;
    const found = await store.findGuestByClaimCode(req.params.code);
    if (!found) throw new HttpError(404, 'This link does not work');
    if (found.ownerId === me) throw new HttpError(400, 'You added this guest yourself');
    requireAccount(res, 'take over these games');
    if (await store.playedEachOther(me, found.guest.id)) {
      throw new HttpError(400, `You have played ${found.guest.name}, so you cannot be them`);
    }
    await store.movePlayer(found.guest.id, me);
    await store.addFriends(me, found.ownerId);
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

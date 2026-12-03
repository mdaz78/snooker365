import { highestBreakInputSchema, scoreInputSchema, sessionLogSchema } from '@snooker365/shared';
import { Router } from 'express';
import type { AppAuth } from '../auth.ts';
import { HttpError } from '../errors.ts';
import type { Programme } from '../programme/index.ts';
import type { ProgressStore } from '../progress/store.ts';
import { findDrill, findSession, findWeek } from './lookup.ts';
import { requirePlayer } from './player.ts';

export function progressRouter(programme: Programme, store: ProgressStore, auth: AppAuth) {
  const router = Router();
  router.use(requirePlayer(auth));
  // The same address answers differently for each player, so nothing may cache it.
  router.use((_req, res, next) => {
    res.set('cache-control', 'no-store');
    next();
  });

  router.get('/', async (_req, res) => {
    res.json(await store.getProgress(res.locals.playerId));
  });

  router.put('/weeks/:week/sessions/:sessionId/drills/:drillId', async (req, res) => {
    const { week: number, sessionId, drillId } = req.params;
    const { week, session, drill } = findDrill(programme, number, sessionId, drillId);
    const { value } = scoreInputSchema.parse(req.body);
    if (value !== null && value > drill.score.max) {
      throw new HttpError(400, `The highest score for this drill is ${drill.score.max}`);
    }
    await store.saveScore(
      res.locals.playerId,
      { week: week.number, sessionId: session.id, drillId: drill.id },
      value,
    );
    res.sendStatus(204);
  });

  router.put('/weeks/:week/sessions/:sessionId', async (req, res) => {
    const { week, session } = findSession(programme, req.params.week, req.params.sessionId);
    const log = sessionLogSchema.parse(req.body);
    await store.saveSessionLog(
      res.locals.playerId,
      { week: week.number, sessionId: session.id },
      log,
    );
    res.sendStatus(204);
  });

  router.put('/highest-break', async (req, res) => {
    const { highestBreak } = highestBreakInputSchema.parse(req.body);
    await store.saveHighestBreak(res.locals.playerId, highestBreak);
    res.sendStatus(204);
  });

  router.delete('/weeks/:week', async (req, res) => {
    const week = findWeek(programme, req.params.week);
    await store.resetWeek(res.locals.playerId, week.number);
    res.sendStatus(204);
  });

  return router;
}

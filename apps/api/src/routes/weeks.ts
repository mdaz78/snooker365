import { highestBreakSchema } from '@snooker365/shared';
import { Router } from 'express';
import { HttpError } from '../errors.ts';
import type { Programme } from '../programme/index.ts';
import { findWeek } from './lookup.ts';

/** The optional `?highestBreak=` that raises break targets for the player asking. */
function highestBreakOf(query: unknown): number | undefined {
  const value = (query as { highestBreak?: unknown }).highestBreak;
  if (value === undefined) return undefined;
  const parsed = highestBreakSchema.safeParse(typeof value === 'string' ? Number(value) : value);
  if (!parsed.success || value === '') {
    throw new HttpError(400, 'highestBreak must be a whole number from 0 to 147');
  }
  return parsed.data;
}

export function weeksRouter(programme: Programme) {
  const router = Router();

  router.get('/', (req, res) => {
    res.json(programme.listWeeks(highestBreakOf(req.query)));
  });

  router.get('/:week', (req, res) => {
    res.json(findWeek(programme, req.params.week, highestBreakOf(req.query)));
  });

  return router;
}

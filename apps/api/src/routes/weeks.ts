import { Router } from 'express';
import type { Programme } from '../programme/index.ts';
import { findWeek } from './lookup.ts';

export function weeksRouter(programme: Programme) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(programme.listWeeks());
  });

  router.get('/:week', (req, res) => {
    res.json(findWeek(programme, req.params.week));
  });

  return router;
}

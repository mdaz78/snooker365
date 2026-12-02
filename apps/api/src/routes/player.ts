import type { RequestHandler } from 'express';
import type { AppAuth } from '../auth.ts';
import { HttpError } from '../errors.ts';

export type PlayerLocals = { playerId: string };

/** Only a signed-in player gets through. Their account id becomes `res.locals.playerId`. */
export const requirePlayer =
  (auth: AppAuth): RequestHandler<unknown, unknown, unknown, unknown, PlayerLocals> =>
  async (req, res, next) => {
    const userId = await auth.getUserId(req);
    if (!userId) throw new HttpError(401, 'Sign in to see and save progress');
    res.locals.playerId = userId;
    next();
  };

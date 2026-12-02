import type { RequestHandler } from 'express';
import type { AppAuth, SignedInUser } from '../auth.ts';
import { HttpError } from '../errors.ts';

export type PlayerLocals = { playerId: string; player: SignedInUser };

/** Only a signed-in player gets through. Their account id becomes `res.locals.playerId`. */
export const requirePlayer =
  (auth: AppAuth): RequestHandler<unknown, unknown, unknown, unknown, PlayerLocals> =>
  async (req, res, next) => {
    const user = await auth.getUser(req);
    if (!user) throw new HttpError(401, 'Sign in to see and save progress');
    res.locals.playerId = user.id;
    res.locals.player = user;
    next();
  };

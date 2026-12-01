import { PLAYER_ID_HEADER, playerIdSchema } from '@snooker365/shared';
import type { RequestHandler } from 'express';
import { HttpError } from '../errors.ts';

export type PlayerLocals = { playerId: string };

/**
 * Reads which player a request is about. This identifies a player; it does not authenticate one.
 */
export const requirePlayer: RequestHandler<unknown, unknown, unknown, unknown, PlayerLocals> = (
  req,
  res,
  next,
) => {
  const result = playerIdSchema.safeParse(req.header(PLAYER_ID_HEADER));
  if (!result.success) throw new HttpError(400, `Missing or invalid ${PLAYER_ID_HEADER} header`);
  res.locals.playerId = result.data.toLowerCase();
  next();
};

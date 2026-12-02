/** A game between two players, scored by one person and watched by others. */
import { z } from 'zod';
import type { Player } from './players.ts';
import {
  BALLS,
  BEST_OF,
  currentFrame,
  replay,
  type BestOf,
  type Pair,
  type Shot,
  type Side,
} from './scoring.ts';

export interface Game {
  id: string;
  players: Pair<Player>;
  /** The length it started with; `bestOf` shots may change it. */
  bestOf: BestOf;
  /** The one person who enters shots. Others watch. */
  scorerId: string;
  shots: Shot[];
  /** Goes up with every change, so watchers can ask only for news. */
  version: number;
  createdAt: number;
  updatedAt: number;
  /** The tournament or evening it belongs to, if any. */
  competitionId: string | null;
}

/** Enough to list a game. */
export interface GameSummary {
  id: string;
  players: Pair<Player>;
  bestOf: BestOf;
  framesWon: Pair<number>;
  /** The frame being played; the last one once the game is over. */
  frameScores: Pair<number>;
  winner: Side | null;
  updatedAt: number;
  competitionId: string | null;
}

export interface GameLists {
  /** Unfinished games you are in or score, and your friends' games, newest first. */
  live: GameSummary[];
  /** Your finished games, newest first. */
  recent: GameSummary[];
}

export function summarise(game: Game): GameSummary {
  const state = replay(game.bestOf, game.shots);
  return {
    id: game.id,
    players: game.players,
    bestOf: state.bestOf,
    framesWon: state.framesWon,
    frameScores: currentFrame(state).scores,
    winner: state.winner,
    updatedAt: game.updatedAt,
    competitionId: game.competitionId,
  };
}

export const shotSchema: z.ZodType<Shot> = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('pot'), ball: z.enum(BALLS) }),
  z.strictObject({ type: z.literal('miss') }),
  z.strictObject({
    type: z.literal('foul'),
    points: z.number().int().min(4).max(7),
    redsLost: z.number().int().min(0).max(15).optional(),
  }),
  z.strictObject({ type: z.literal('concede') }),
  z.strictObject({
    type: z.literal('fix'),
    scores: z.tuple([z.number().int().min(0).max(999), z.number().int().min(0).max(999)]),
    reds: z.number().int().min(0).max(15),
  }),
  z.strictObject({
    type: z.literal('bestOf'),
    bestOf: z.union(BEST_OF.map((n) => z.literal(n))),
  }),
]);

const bestOfSchema = z.union(BEST_OF.map((n) => z.literal(n)));

export const newGameSchema = z.strictObject({
  /** Exactly two different players; the first breaks first. */
  playerIds: z.tuple([z.string().min(1), z.string().min(1)]),
  bestOf: bestOfSchema,
});
export type NewGame = z.infer<typeof newGameSchema>;

/** Every change names the version it was made on, so two phones cannot overwrite each other. */
export const shotInputSchema = z.strictObject({ shot: shotSchema, version: z.number().int() });
export const undoInputSchema = z.strictObject({ version: z.number().int() });
export const scorerInputSchema = z.strictObject({
  scorerId: z.string().min(1),
  version: z.number().int(),
});

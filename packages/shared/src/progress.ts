import { z } from 'zod';
import type { SessionId } from './programme.ts';

export const DIFFICULTIES = ['Too easy', 'Just right', 'Too hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** Request body for saving one score. `null` clears it. */
export const scoreInputSchema = z.strictObject({
  value: z.number().int().min(0).nullable(),
});
export type ScoreInput = z.infer<typeof scoreInputSchema>;

/** What a player records at the end of a session. */
export const sessionLogSchema = z.strictObject({
  completed: z.boolean(),
  minutes: z.number().int().min(0).max(600).nullable(),
  difficulty: z.enum(DIFFICULTIES).nullable(),
  notes: z.string().max(2000),
});
export type SessionLog = z.infer<typeof sessionLogSchema>;

export interface Progress {
  /** Keyed by {@link scoreKey}. */
  scores: Record<string, number>;
  /** Keyed by {@link sessionKey}. */
  sessions: Record<string, SessionLog>;
  /** Set once the player has onboarded. Break targets follow it. */
  highestBreak?: number;
}

export const emptyProgress = (): Progress => ({ scores: {}, sessions: {} });

export const sessionKey = (week: number, sessionId: SessionId): string => `w${week}.${sessionId}`;

export const scoreKey = (week: number, sessionId: SessionId, drillId: string): string =>
  `${sessionKey(week, sessionId)}.${drillId}`;

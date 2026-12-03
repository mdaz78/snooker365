/** Where player progress is kept. Routes depend on the interface, not on a database. */
import type { Progress, SessionId, SessionLog } from '@snooker365/shared';

export interface SessionRef {
  week: number;
  sessionId: SessionId;
}

export type DrillRef = SessionRef & { drillId: string };

/** Asynchronous so that a networked database, such as PostgreSQL, can sit behind it. */
export interface ProgressStore {
  getProgress(playerId: string): Promise<Progress>;
  /** `null` removes the score. */
  saveScore(playerId: string, drill: DrillRef, value: number | null): Promise<void>;
  saveSessionLog(playerId: string, session: SessionRef, log: SessionLog): Promise<void>;
  resetWeek(playerId: string, week: number): Promise<void>;
  /** Records the player's highest break, which their break targets follow. */
  saveHighestBreak(playerId: string, highestBreak: number): Promise<void>;
  close(): Promise<void>;
}

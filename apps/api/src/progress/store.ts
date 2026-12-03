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
  /**
   * Gives everything `from` saved to `to`, then forgets `from`; used when a guest signs in. Where
   * both have an entry, such as a score for the same drill, `to` keeps its own. Safe to run again
   * if it stopped part way.
   */
  moveProgress(from: string, to: string): Promise<void>;
  close(): Promise<void>;
}

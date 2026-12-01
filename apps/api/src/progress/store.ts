/** Where player progress is kept. Routes depend on the interface, not on SQLite. */
import type { Progress, SessionId, SessionLog } from '@snooker365/shared';

export interface SessionRef {
  week: number;
  sessionId: SessionId;
}

export type DrillRef = SessionRef & { drillId: string };

export interface ProgressStore {
  getProgress(playerId: string): Progress;
  /** `null` removes the score. */
  saveScore(playerId: string, drill: DrillRef, value: number | null): void;
  saveSessionLog(playerId: string, session: SessionRef, log: SessionLog): void;
  resetWeek(playerId: string, week: number): void;
  close(): void;
}

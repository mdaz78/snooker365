/** The app's addresses, kept in one place so links and routes cannot drift apart. */
import type { SessionId } from '@snooker365/shared';

export const weekPath = (week: number) => `/weeks/${week}`;

/** `step` counts drills from 1. */
export const drillPath = (week: number, sessionId: SessionId, step: number) =>
  `/weeks/${week}/sessions/${sessionId}/drills/${step}`;

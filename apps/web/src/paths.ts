/** The app's addresses, kept in one place so links and routes cannot drift apart. */
import type { SessionId } from '@snooker365/shared';

export const weekPath = (week: number) => `/weeks/${week}`;

export const resultsPath = (week: number) => `${weekPath(week)}/results`;

const sessionPath = (week: number, sessionId: SessionId) =>
  `${weekPath(week)}/sessions/${sessionId}`;

/** `step` counts drills from 1. */
export const drillPath = (week: number, sessionId: SessionId, step: number) =>
  `${sessionPath(week, sessionId)}/drills/${step}`;

export const finishPath = (week: number, sessionId: SessionId) =>
  `${sessionPath(week, sessionId)}/finish`;

export const playPath = '/play';
export const friendsPath = '/play/friends';
export const gamePath = (id: string) => `/play/games/${id}`;
export const competitionPath = (id: string) => `/play/competitions/${id}`;

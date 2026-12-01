/** Reusable arrangements of reds, in millimetres. */
import type { Point } from '@snooker365/shared';

/** The full triangle of 15 reds behind the pink. */
export const PACK: Point[] = Array.from({ length: 5 }, (_, row) =>
  Array.from({ length: row + 1 }, (_, i): Point => [889 + (i - row / 2) * 53, 836 - row * 46]),
).flat();

export const REDS_AROUND_BLACK: Point[] = [
  [640, 200],
  [1138, 200],
  [600, 330],
  [1178, 330],
  [640, 470],
  [1138, 470],
  [760, 560],
  [1018, 560],
  [760, 130],
  [1018, 130],
];

export const REDS_AROUND_PINK: Point[] = [
  [660, 760],
  [1118, 760],
  [640, 960],
  [1138, 960],
  [889, 1080],
];

export const T_SHAPE: Point[] = [
  [889, 430],
  [889, 530],
  [889, 630],
  [889, 730],
  [760, 892],
  [640, 892],
  [520, 892],
  [1018, 892],
  [1138, 892],
  [1258, 892],
];

export const TEN_OPEN_REDS: Point[] = [
  [420, 300],
  [1330, 280],
  [620, 520],
  [1180, 600],
  [350, 820],
  [1420, 900],
  [640, 1050],
  [1120, 1120],
  [480, 1350],
  [1300, 1400],
];

export const FIFTEEN_OPEN_REDS: Point[] = [
  ...TEN_OPEN_REDS,
  [720, 180],
  [1060, 470],
  [560, 750],
  [1240, 780],
  [900, 1300],
];

export const CUSHION_REDS: Point[] = [
  [40, 700],
  [40, 1100],
  [1738, 560],
  [1738, 1250],
  [500, 40],
  [1280, 40],
];

/** The shape of the training programme, as served by the API. */

export const TOTAL_WEEKS = 52;
export const SESSION_IDS = ['s1', 's2', 's3'] as const;
export type SessionId = (typeof SESSION_IDS)[number];

export const PHASES = ['Foundations', 'Cue ball control', 'Break building', 'Century'] as const;
export const WEEKS_PER_PHASE = TOTAL_WEEKS / PHASES.length;

export const isWeekNumber = (value: number): boolean =>
  Number.isInteger(value) && value >= 1 && value <= TOTAL_WEEKS;

/** A position on the table in millimetres. Origin: top left corner, black end at the top. */
export type Point = readonly [x: number, y: number];

/** Full-size playing area in millimetres. */
export const TABLE = { width: 1778, height: 3569 } as const;

export type BallColour = 'white' | 'red' | 'yellow' | 'green' | 'brown' | 'blue' | 'pink' | 'black';

/**
 * What a line, marker or label on a diagram is about: the cue ball (or a neutral note), the
 * object ball and its pocket, where the cue ball goes afterwards, or the cue itself.
 * Each client chooses the actual colours.
 */
export type Tone = 'cueBall' | 'objectBall' | 'result' | 'cueStick';

export type Shape =
  | { type: 'ball'; at: Point; colour: BallColour; radius: number }
  | { type: 'line'; points: Point[]; tone: Tone; dashed: boolean; width: number }
  | { type: 'arrowhead'; points: [Point, Point, Point]; tone: Tone }
  | { type: 'dot'; at: Point; radius: number; tone: Tone }
  | { type: 'zone'; at: Point; radius: number }
  | { type: 'ghost'; at: Point; radius: number }
  | { type: 'pocketRing'; at: Point; radius: number }
  | {
      type: 'text';
      at: Point;
      text: string;
      tone: Tone;
      align: 'start' | 'middle' | 'end';
      size: number;
    };

export type Diagram =
  /** `view: 'topLeftCorner'` zooms in for short-range drills. */
  | { kind: 'table'; description: string; view: 'full' | 'topLeftCorner'; shapes: Shape[] }
  | { kind: 'stance'; description: string }
  | { kind: 'camera'; description: string };

export type Score =
  /** A number of successful attempts out of `max`. */
  | { type: 'count'; label: string; max: number }
  /** A snooker break in points. `isRealBreak` is false when the total includes a head start. */
  | { type: 'break'; label: string; max: number; isRealBreak: boolean }
  /** Stored as 1 (yes) or 0 (not yet). */
  | { type: 'yesNo'; label: string; max: 1 };

export type PassRule =
  /** This drill's score must reach `min`. */
  | { type: 'score'; min: number }
  /** This drill's score plus the scores of `alsoCounts` must reach `min`. */
  | { type: 'weekTotal'; min: number; alsoCounts: { sessionId: SessionId; drillId: string }[] };

export interface Video {
  youtubeId: string;
  title: string;
}

export interface HowTo {
  steps: string[];
  /** Where the tip meets the cue ball, as a fraction of its radius. Positive is up and right. */
  /** `eitherSide` marks a general lesson on side, where the tip may go left or right. */
  strike?: { height: number; side: number; eitherSide?: boolean };
  /** 1 (soft) to 5 (hard). */
  pace?: number;
  /** On a straight shot, where the cue ball finishes. Negative is back towards the player. */
  straightShotRoll?: number;
  effect?: string;
  videos: Video[];
}

export interface Drill {
  /** Unique within its session. Stored progress refers to it, so never rename one. */
  id: string;
  name: string;
  minutes: number;
  diagram: Diagram;
  setup: string;
  steps: string[];
  coachingPoints?: string[];
  score: Score;
  /** Present only on drills that count towards the weekly test. */
  pass?: PassRule;
  howTo: HowTo;
}

export interface Session {
  id: SessionId;
  title: string;
  summary: string;
  drills: Drill[];
}

export interface WeekSummary {
  number: number;
  title: string;
  isTestWeek: boolean;
  /** High-break target, set on test weeks. */
  breakTarget?: number;
  /** Score keys that count towards the player's best break. */
  breakScoreKeys: string[];
}

export interface Week extends WeekSummary {
  sessions: Session[];
}

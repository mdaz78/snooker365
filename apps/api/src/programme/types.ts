/** The shapes used to author content. They are turned into the public types by `build-week.ts`. */
import type { Diagram, Drill } from '@snooker365/shared';
import type { CueBallAction } from './table.ts';
import type { TechniqueId } from './techniques.ts';

interface BaseDrillSpec {
  name: string;
  diagram: Diagram;
  setup: string;
  steps: string[];
  /** The pass mark when the drill is used as a test. */
  pass: number;
  /** For pots that ask for position: chooses the strike shown in the how-to guide. */
  after?: CueBallAction;
}

/** Tries allowed when practising, when scoring and in the test. */
export type Tries = [practice: number, scored: number, test: number];

export interface CountDrillSpec extends BaseDrillSpec {
  kind: 'count';
  scoreLabel: string;
  tries: Tries;
}

export interface BreakDrillSpec extends BaseDrillSpec {
  kind: 'break';
  /** A head start added to the score, so the total is not a real break. */
  startsAt?: number;
}

/** A count that adds up over all three sessions of a week. */
export interface TallyDrillSpec extends BaseDrillSpec {
  kind: 'tally';
  /** The break each counted break must reach. Raised with the player's highest break. */
  threshold: number;
  scoreLabel: string;
  max: number;
}

export type DrillSpec = CountDrillSpec | BreakDrillSpec | TallyDrillSpec;

/** The skills for winning frames, rotated through a short block in the teaching weeks. */
export type MatchSkill = 'longPotting' | 'side' | 'safety' | 'snookers' | 'escapes';

/** One step on a match skill's ladder. */
export interface Lesson {
  skill: MatchSkill;
  technique: TechniqueId;
  drill: CountDrillSpec;
}

/** A normal week: two drills that are learned, scored and then tested. */
export interface TeachingWeek {
  number: number;
  title: string;
  coachingPoints: string[];
  /** The technique behind each drill, in order. */
  techniques: [TechniqueId, TechniqueId];
  drills: [DrillSpec, DrillSpec];
}

/** The week at the end of each phase. */
export interface TestWeek {
  number: number;
  title: string;
  breakTarget: number;
  coachingPoints: string[];
  tests: { technique: TechniqueId; drill: DrillSpec }[];
  /** Lessons from the phase, repeated as tests of the match skills. */
  matchTests: Lesson[];
}

/** A finished drill that still needs its how-to guide attached. */
export type PlannedDrill = Omit<Drill, 'howTo'> & {
  technique: TechniqueId;
  after?: CueBallAction;
};

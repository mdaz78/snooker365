/** Turns authored content into three sessions of under an hour each. */
import {
  phaseOfWeek,
  scaleBreakMark,
  scoreKey,
  type BallColour,
  type Diagram,
  type Drill,
  type HowTo,
  type PassRule,
  type Score,
  type SessionId,
  type Week,
} from '@snooker365/shared';
import { WARM_UPS } from './content/warm-ups.ts';
import { BREAK_STEP, breakDrill, breaksOverWording, lineUp } from './drills.ts';
import { TECHNIQUES, type TechniqueId } from './techniques.ts';
import type { CueBallAction } from './table.ts';
import type {
  DrillSpec,
  Lesson,
  MatchSkill,
  PlannedDrill,
  TeachingWeek,
  TestWeek,
} from './types.ts';

export interface PlannedWeek {
  number: number;
  title: string;
  breakTarget?: number;
  sessions: { id: SessionId; title: string; summary: string; drills: PlannedDrill[] }[];
}

type Mode = 'practice' | 'scored' | 'test';
const TRIES_INDEX = { practice: 0, scored: 1, test: 2 } as const;
/** The warm-up is shorter on the days that have a match-skill block. */
const WARM_UP_MINUTES = 10;
const SHORT_WARM_UP_MINUTES = 5;

const SKILL_NAMES: Record<MatchSkill, string> = {
  longPotting: 'Long potting',
  side: 'Side',
  safety: 'Safety',
  snookers: 'Snookers',
  escapes: 'Escapes',
};

/** The break to aim for during break practice, by phase. */
const PRACTICE_BREAK_TARGETS = [20, 30, 45, 60];

const VALUES: Partial<Record<BallColour, number>> = {
  yellow: 2,
  green: 3,
  brown: 4,
  blue: 5,
  pink: 6,
  black: 7,
};

/** The most a drill's layout can score: each red with the best colour, then the colours. */
export function possibleBreak(diagram: Diagram): number {
  if (diagram.kind !== 'table') return 147;
  let reds = 0;
  const colours: number[] = [];
  for (const shape of diagram.shapes) {
    if (shape.type !== 'ball') continue;
    if (shape.colour === 'red') reds += 1;
    const value = VALUES[shape.colour];
    if (value) colours.push(value);
  }
  if (reds === 0 && colours.length === 0) return 147;
  const best = Math.max(0, ...colours);
  return reds * (1 + best) + colours.reduce((sum, value) => sum + value, 0);
}

/** Raises a break target for the player. The programme as written uses {@link asWritten}. */
export type BreakScale = (mark: number, diagram: Diagram, startsAt?: number) => number;
export const asWritten: BreakScale = (mark) => mark;
export const breakScale =
  (highestBreak: number, week: number): BreakScale =>
  (mark, diagram, startsAt) =>
    scaleBreakMark(mark, highestBreak, { week, startsAt, ceiling: possibleBreak(diagram) });

interface Slot {
  id: string;
  minutes: number;
  mode: Mode;
  technique: PlannedDrill['technique'];
  coachingPoints?: string[] | undefined;
  scale?: BreakScale;
}

/** Places a drill in a session, adding the instruction that matches how it is used. */
function planDrill(
  authored: DrillSpec,
  { id, minutes, mode, technique, coachingPoints, scale = asWritten }: Slot,
) {
  const spec = scaleSpec(authored, scale);
  const isTest = mode === 'test';
  const steps = [...spec.steps];
  let score: Score;
  let pass: PassRule | undefined;

  if (spec.kind === 'break') {
    score = {
      type: 'break',
      label: 'Best break',
      max: 147,
      isRealBreak: spec.startsAt === undefined,
    };
    steps.push(isTest ? `Pass mark: ${spec.pass}.` : `Target this week: ${spec.pass}.`);
    if (isTest) pass = { type: 'score', min: spec.pass };
  } else if (spec.kind === 'count') {
    const max = spec.tries[TRIES_INDEX[mode]];
    score = { type: 'count', label: spec.scoreLabel, max };
    steps.push(
      isTest
        ? `${max} tries only. Pass mark: ${spec.pass}.`
        : `${max} tries. Stop when time is up and log what you made.`,
    );
    if (isTest) pass = { type: 'score', min: spec.pass };
  } else {
    score = { type: 'count', label: spec.scoreLabel, max: spec.max };
  }

  const planned: PlannedDrill = {
    id,
    name: isTest ? `Test: ${spec.name}` : spec.name,
    minutes,
    technique,
    diagram: spec.diagram,
    setup: spec.setup,
    steps,
    score,
    ...(pass && { pass }),
    ...(spec.after && { after: spec.after }),
    ...(coachingPoints && { coachingPoints }),
  };
  return planned;
}

/** The drill with its break numbers raised for the player, and its words to match. */
function scaleSpec(spec: DrillSpec, scale: BreakScale): DrillSpec {
  if (spec.kind === 'break') {
    return { ...spec, pass: scale(spec.pass, spec.diagram, spec.startsAt) };
  }
  if (spec.kind === 'tally') {
    const threshold = scale(spec.threshold, spec.diagram);
    return { ...spec, threshold, ...breaksOverWording(threshold) };
  }
  return spec;
}

const lessonName = ({ skill, drill }: Lesson) => `${SKILL_NAMES[skill]}: ${drill.name}`;

/** Places a match-skill lesson in a session. */
function planLesson(lesson: Lesson, slot: Omit<Slot, 'technique'>) {
  const drill = { ...lesson.drill, name: lessonName(lesson) };
  return planDrill(drill, { ...slot, technique: lesson.technique });
}

function warmUp(week: number, minutes = WARM_UP_MINUTES): PlannedDrill {
  const { technique, drill } = WARM_UPS[week % WARM_UPS.length]!;
  const tries = drill.tries[TRIES_INDEX.test];
  return {
    id: 'warm',
    name: `Warm-up: ${drill.name}`,
    minutes,
    technique,
    diagram: drill.diagram,
    setup: drill.setup,
    steps: [...drill.steps, `${tries} tries.`],
    score: { type: 'count', label: drill.scoreLabel, max: tries },
  };
}

export function buildTeachingWeek(
  week: TeachingWeek,
  lesson: Lesson,
  scale: BreakScale = asWritten,
): PlannedWeek {
  const [first, second] = week.drills;
  const [firstTechnique, secondTechnique] = week.techniques;
  const pair = (mode: Mode, ids: [string, string], minutes: [number, number], tips?: string[]) => [
    planDrill(first, {
      id: ids[0],
      minutes: minutes[0],
      mode,
      technique: firstTechnique,
      coachingPoints: tips,
      scale,
    }),
    planDrill(second, {
      id: ids[1],
      minutes: minutes[1],
      mode,
      technique: secondTechnique,
      scale,
    }),
  ];
  /** The same lesson twice: learned in the first session, then measured against a target. */
  const matchSkill = (mode: 'practice' | 'scored') => {
    const planned = planLesson(lesson, { id: 'm', minutes: 15, mode });
    if (mode === 'practice') return planned;
    return { ...planned, steps: [...planned.steps, `Target this week: ${lesson.drill.pass}.`] };
  };
  const skill = SKILL_NAMES[lesson.skill].toLowerCase();
  const breakTarget = PRACTICE_BREAK_TARGETS[phaseOfWeek(week.number)]!;
  const breakPractice = breakDrill(
    'Break practice',
    lineUp,
    'Full line-up, or play a practice frame.',
    [BREAK_STEP, 'Record your best break.'],
    breakTarget,
  );

  return {
    number: week.number,
    title: week.title,
    sessions: [
      {
        id: 's1',
        title: 'Learn',
        summary: `New skill, plus ${skill}`,
        drills: [
          warmUp(week.number, SHORT_WARM_UP_MINUTES),
          ...pair('practice', ['a', 'b'], [20, 15], week.coachingPoints),
          matchSkill('practice'),
        ],
      },
      {
        id: 's2',
        title: 'Drill',
        summary: `Scored practice, plus ${skill}`,
        drills: [
          warmUp(week.number, SHORT_WARM_UP_MINUTES),
          ...pair('scored', ['a', 'b'], [20, 15]),
          matchSkill('scored'),
        ],
      },
      {
        id: 's3',
        title: 'Play and test',
        summary: 'Breaks, then the weekly test',
        drills: [
          warmUp(week.number),
          planDrill(breakPractice, {
            id: 'break',
            minutes: 25,
            mode: 'practice',
            technique: 'lineup',
            scale,
          }),
          ...pair('test', ['tA', 'tB'], [12, 8]),
        ],
      },
    ],
  };
}

/** Minutes for each drill of a gate week, so every session stays under an hour. */
const GATE_MINUTES = { tests: { 2: [15, 18], 3: [10, 10, 14] }, matchSkill: 9 } as const;

export function buildTestWeek(week: TestWeek, scale: BreakScale = asWritten): PlannedWeek {
  const minutes = GATE_MINUTES.tests[week.tests.length === 3 ? 3 : 2];

  const rehearsal = (withTips: boolean) => [
    ...week.tests.map(({ drill, technique }, i) =>
      planDrill(drill, {
        id: `g${i}`,
        minutes: minutes[i]!,
        mode: 'practice',
        technique,
        coachingPoints: withTips && i === 0 ? week.coachingPoints : undefined,
        scale,
      }),
    ),
    ...week.matchTests.map((lesson, i) =>
      planLesson(lesson, { id: `gm${i}`, minutes: GATE_MINUTES.matchSkill, mode: 'practice' }),
    ),
  ];

  const tests = week.tests.map(({ drill, technique }, i): PlannedDrill => {
    const planned = planDrill(drill, {
      id: `t${i}`,
      minutes: minutes[i]!,
      mode: 'test',
      technique,
      scale,
    });
    if (drill.kind !== 'tally') return planned;
    return {
      ...planned,
      steps: [...planned.steps, `Pass: ${drill.pass} in total across Sessions 1, 2 and 3.`],
      pass: {
        type: 'weekTotal',
        min: drill.pass,
        alsoCounts: [
          { sessionId: 's1', drillId: `g${i}` },
          { sessionId: 's2', drillId: `g${i}` },
        ],
      },
    };
  });
  const matchTests = week.matchTests.map((lesson, i) =>
    planLesson(lesson, { id: `tm${i}`, minutes: GATE_MINUTES.matchSkill, mode: 'test' }),
  );
  const warm = () => warmUp(week.number, SHORT_WARM_UP_MINUTES);

  return {
    number: week.number,
    title: week.title,
    breakTarget: scale(week.breakTarget, lineUp),
    sessions: [
      {
        id: 's1',
        title: 'Prepare',
        summary: 'Practise the test drills',
        drills: [warm(), ...rehearsal(true)],
      },
      {
        id: 's2',
        title: 'Rehearse',
        summary: 'Test drills at match pace',
        drills: [warm(), ...rehearsal(false)],
      },
      {
        id: 's3',
        title: 'Gate test',
        summary: 'Record your results',
        drills: [warm(), ...tests, ...matchTests],
      },
    ],
  };
}

/**
 * A pot that asks for position borrows the strike picture of the cue ball action it needs, unless
 * its own technique already calls for a particular strike (deep screw, side and so on).
 */
function howToFor(technique: TechniqueId, after: CueBallAction | undefined): HowTo {
  const guide: HowTo = TECHNIQUES[technique];
  const plain = !guide.strike || (guide.strike.height === 0 && guide.strike.side === 0);
  const strikeGuide: HowTo = plain && after ? TECHNIQUES[after] : guide;
  const { strike, pace, straightShotRoll, effect } = strikeGuide;
  return {
    steps: guide.steps,
    videos: guide.videos,
    ...(strike && { strike }),
    ...(pace !== undefined && { pace }),
    ...(straightShotRoll !== undefined && { straightShotRoll }),
    ...(effect && { effect }),
  };
}

/** Swaps the authoring-only fields for the how-to guide they select. */
function publishDrill(planned: PlannedDrill): Drill {
  const { technique, after, ...drill } = planned;
  return { ...drill, howTo: howToFor(technique, after) };
}

/** Produces the public form of a week. */
export function publishWeek({ number, title, breakTarget, sessions }: PlannedWeek): Week {
  return {
    number,
    title,
    isTestWeek: breakTarget !== undefined,
    ...(breakTarget !== undefined && { breakTarget }),
    breakScoreKeys: sessions.flatMap((session) =>
      session.drills
        .filter((drill) => drill.score.type === 'break' && drill.score.isRealBreak)
        .map((drill) => scoreKey(number, session.id, drill.id)),
    ),
    sessions: sessions.map((session) => ({
      ...session,
      drills: session.drills.map(publishDrill),
    })),
  };
}

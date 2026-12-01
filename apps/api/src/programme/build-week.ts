/** Turns authored content into three sessions of under an hour each. */
import {
  phaseOfWeek,
  scoreKey,
  type Drill,
  type HowTo,
  type PassRule,
  type Score,
  type SessionId,
  type Week,
} from '@snooker365/shared';
import { WARM_UPS } from './content/warm-ups.ts';
import { BREAK_STEP, breakDrill, lineUp } from './drills.ts';
import { TECHNIQUES, type TechniqueId } from './techniques.ts';
import type { CueBallAction } from './table.ts';
import type { DrillSpec, PlannedDrill, TeachingWeek, TestWeek } from './types.ts';

export interface PlannedWeek {
  number: number;
  title: string;
  breakTarget?: number;
  sessions: { id: SessionId; title: string; summary: string; drills: PlannedDrill[] }[];
}

type Mode = 'practice' | 'scored' | 'test';
const TRIES_INDEX = { practice: 0, scored: 1, test: 2 } as const;
const WARM_UP_MINUTES = 10;

/** The break to aim for during break practice, by phase. */
const PRACTICE_BREAK_TARGETS = [20, 30, 45, 60];

interface Slot {
  id: string;
  minutes: number;
  mode: Mode;
  technique: PlannedDrill['technique'];
  coachingPoints?: string[] | undefined;
}

/** Places a drill in a session, adding the instruction that matches how it is used. */
function planDrill(spec: DrillSpec, { id, minutes, mode, technique, coachingPoints }: Slot) {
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

function warmUp(week: number): PlannedDrill {
  const { technique, drill } = WARM_UPS[week % WARM_UPS.length]!;
  const tries = drill.tries[TRIES_INDEX.test];
  return {
    id: 'warm',
    name: `Warm-up: ${drill.name}`,
    minutes: WARM_UP_MINUTES,
    technique,
    diagram: drill.diagram,
    setup: drill.setup,
    steps: [...drill.steps, `${tries} tries.`],
    score: { type: 'count', label: drill.scoreLabel, max: tries },
  };
}

export function buildTeachingWeek(week: TeachingWeek): PlannedWeek {
  const [first, second] = week.drills;
  const [firstTechnique, secondTechnique] = week.techniques;
  const pair = (mode: Mode, ids: [string, string], minutes: [number, number], tips?: string[]) => [
    planDrill(first, {
      id: ids[0],
      minutes: minutes[0],
      mode,
      technique: firstTechnique,
      coachingPoints: tips,
    }),
    planDrill(second, { id: ids[1], minutes: minutes[1], mode, technique: secondTechnique }),
  ];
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
        summary: 'New skill',
        drills: [
          warmUp(week.number),
          ...pair('practice', ['a', 'b'], [25, 20], week.coachingPoints),
        ],
      },
      {
        id: 's2',
        title: 'Drill',
        summary: 'Scored practice',
        drills: [warmUp(week.number), ...pair('scored', ['a', 'b'], [25, 20])],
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
          }),
          ...pair('test', ['tA', 'tB'], [12, 8]),
        ],
      },
    ],
  };
}

export function buildTestWeek(week: TestWeek): PlannedWeek {
  const minutes = week.tests.length === 3 ? [15, 15, 15] : [20, 25];

  const rehearsal = (withTips: boolean) =>
    week.tests.map(({ drill, technique }, i) =>
      planDrill(drill, {
        id: `g${i}`,
        minutes: minutes[i]!,
        mode: 'practice',
        technique,
        coachingPoints: withTips && i === 0 ? week.coachingPoints : undefined,
      }),
    );

  const tests = week.tests.map(({ drill, technique }, i): PlannedDrill => {
    const planned = planDrill(drill, {
      id: `t${i}`,
      minutes: minutes[i]!,
      mode: 'test',
      technique,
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

  return {
    number: week.number,
    title: week.title,
    breakTarget: week.breakTarget,
    sessions: [
      {
        id: 's1',
        title: 'Prepare',
        summary: 'Practise the test drills',
        drills: [warmUp(week.number), ...rehearsal(true)],
      },
      {
        id: 's2',
        title: 'Rehearse',
        summary: 'Test drills at match pace',
        drills: [warmUp(week.number), ...rehearsal(false)],
      },
      {
        id: 's3',
        title: 'Gate test',
        summary: 'Record your results',
        drills: [warmUp(week.number), ...tests],
      },
    ],
  };
}

/** A pot that asks for position borrows the strike picture of the cue ball action it needs. */
function howToFor(technique: TechniqueId, after: CueBallAction | undefined): HowTo {
  const guide: HowTo = TECHNIQUES[technique];
  const strikeGuide: HowTo = !guide.strike && after ? TECHNIQUES[after] : guide;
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

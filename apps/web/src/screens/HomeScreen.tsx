import {
  PHASES,
  TOTAL_WEEKS,
  WEEKS_PER_PHASE,
  bestBreak,
  completedSessions,
  currentWeek,
  isWeekComplete,
  isWeekNumber,
  passMarks,
  phaseOfWeek,
  scoreKey,
  sessionKey,
  testResult,
  type Progress,
  type Session,
  type Week,
  type WeekSummary,
} from '@snooker365/shared';
import { useCallback, useState, type CSSProperties } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { LoadState } from '../components/LoadState.tsx';
import { cx } from '../components/ui/cx.ts';
import { Header } from '../components/ui/Header.tsx';
import { Icon } from '../components/ui/icons.tsx';
import { Disclosure, LinkRow, List } from '../components/ui/List.tsx';
import { LowerThird } from '../components/ui/LowerThird.tsx';
import { PrimaryAction } from '../components/ui/PrimaryAction.tsx';
import { Sheet } from '../components/ui/Sheet.tsx';
import { Stat, StatRow } from '../components/ui/Stat.tsx';
import { Tag } from '../components/ui/Tag.tsx';
import { drillPath, resultsPath, weekPath } from '../paths.ts';
import { useApi } from '../state/api.tsx';
import { useProgress } from '../state/progress.tsx';
import { useLoad } from '../state/use-load.ts';

/** Opens the first unfinished week. */
export function CurrentWeekRedirect() {
  const { progress } = useProgress();
  return <Navigate to={weekPath(currentWeek(progress))} replace />;
}

export function HomeScreen() {
  const api = useApi();
  const number = Number(useParams().week);
  const load = useCallback(
    () => Promise.all([api.listWeeks(), api.getWeek(number)]),
    [api, number],
  );
  const { data, failed, retry } = useLoad(load);

  if (!isWeekNumber(number)) return <Navigate to="/" replace />;
  if (!data) return <LoadState failed={failed} onRetry={retry} />;
  const [weeks, week] = data;
  return <WeekOverview key={week.number} weeks={weeks} week={week} />;
}

const minutesOf = (session: Session) => session.drills.reduce((sum, d) => sum + d.minutes, 0);

function WeekOverview({ weeks, week }: { weeks: WeekSummary[]; week: Week }) {
  const { progress } = useProgress();
  const [showWeeks, setShowWeeks] = useState(false);
  const isDone = (session: Session) =>
    progress.sessions[sessionKey(week.number, session.id)]?.completed === true;
  const done = completedSessions(week.number, progress);

  return (
    <div className="flex flex-col pb-12">
      <Header practicePath={weekPath(week.number)} />

      <div className="mt-7">
        <LowerThird
          caption={
            <button
              type="button"
              onClick={() => setShowWeeks(true)}
              aria-haspopup="dialog"
              className="group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <Tag>
                Week {week.number} of {TOTAL_WEEKS}
                {week.isTestWeek && ', gate test'}
                <Icon
                  name="down"
                  className="size-4 transition-transform group-hover:translate-y-0.5"
                />
              </Tag>
            </button>
          }
        >
          <h1 className="headline text-[2.5rem]">{week.title}</h1>
          <div
            className="mt-5 flex gap-1"
            role="img"
            aria-label={`${done} of ${week.sessions.length} sessions done`}
          >
            {week.sessions.map((session) => (
              <span
                key={session.id}
                className={cx(
                  'h-1 flex-1 origin-left',
                  isDone(session) ? 'animate-fill bg-gold' : 'bg-line',
                )}
              />
            ))}
          </div>
        </LowerThird>
      </div>

      <div className="mt-4">
        <NextUp week={week} weeks={weeks} isDone={isDone} />
      </div>

      <div className="entrance mt-8" style={{ '--i': 3 } as CSSProperties}>
        <Targets weeks={weeks} week={week.number} />
      </div>

      <h2 className="mt-8 mb-1 text-sm text-mist">This week</h2>
      <SessionList week={week} isDone={isDone} />

      <WeeklyTest week={week} />
      {/* Overlap the fold's bottom rule, so the two share one line. */}
      <div className="-mt-px">
        <List>
          <LinkRow to={resultsPath(week.number)} icon="results">
            Results
          </LinkRow>
        </List>
      </div>

      <Sheet open={showWeeks} onClose={() => setShowWeeks(false)} title="All weeks">
        <AllWeeks weeks={weeks} selected={week.number} onPick={() => setShowWeeks(false)} />
      </Sheet>
    </div>
  );
}

/** Resume at the first drill without a score. */
function startStep(week: Week, session: Session, progress: Progress, done: boolean) {
  const unlogged = session.drills.findIndex(
    (drill) => progress.scores[scoreKey(week.number, session.id, drill.id)] === undefined,
  );
  return done || unlogged < 0 ? 1 : unlogged + 1;
}

/** The one main action: the next session, or the next week once this one is done. */
function NextUp({
  week,
  weeks,
  isDone,
}: {
  week: Week;
  weeks: WeekSummary[];
  isDone: (session: Session) => boolean;
}) {
  const { progress } = useProgress();
  const session = week.sessions.find((s) => !isDone(s));

  if (!session) {
    const next = weeks.find((w) => w.number === week.number + 1);
    if (!next) return <p className="text-mist">You've finished the programme.</p>;
    return (
      <PrimaryAction
        to={weekPath(next.number)}
        detail={
          <span className="flex items-center gap-1.5">
            <Icon name="tick" className="size-4" />
            Week {week.number} done
          </span>
        }
        label={next.title}
        cta={`Week ${next.number}`}
        ctaIcon="arrow"
      />
    );
  }

  const step = startStep(week, session, progress, false);
  return (
    <PrimaryAction
      to={drillPath(week.number, session.id, step)}
      number={week.sessions.indexOf(session) + 1}
      detail={
        <span className="flex items-center gap-1.5">
          <span className="sr-only">Next session, </span>
          <Icon name="hours" className="size-4" />
          {minutesOf(session)} min
        </span>
      }
      label={session.title}
      cta={step > 1 ? 'Continue' : 'Start'}
    />
  );
}

function Targets({ weeks, week }: { weeks: WeekSummary[]; week: number }) {
  const { progress } = useProgress();
  const gateWeek = (phaseOfWeek(week) + 1) * WEEKS_PER_PHASE;
  const target = weeks.find((w) => w.number === gateWeek)?.breakTarget;

  return (
    <StatRow>
      <Stat icon="trophy" label="Best break" value={bestBreak(weeks, progress) ?? '–'} />
      <Stat icon="goal" label={`Week ${gateWeek} goal`} value={target ?? '–'} accent />
    </StatRow>
  );
}

function SessionList({ week, isDone }: { week: Week; isDone: (session: Session) => boolean }) {
  const { progress } = useProgress();

  return (
    <ol className="divide-y divide-line">
      {week.sessions.map((session, index) => {
        const done = isDone(session);
        return (
          <li key={session.id}>
            <Link
              to={drillPath(week.number, session.id, startStep(week, session, progress, done))}
              className="flex min-h-12 items-center gap-4 py-3 hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
            >
              {done ? (
                <span className="text-gold" aria-label="Done">
                  <Icon name="tick" />
                </span>
              ) : (
                <span className="grid size-5 place-items-center text-sm font-bold">
                  {index + 1}
                </span>
              )}
              <span className={cx('flex-1', done && 'text-mist')}>{session.title}</span>
              {!done && (
                <span className="flex items-center gap-1 text-sm text-mist">
                  <Icon name="hours" className="size-3.5" />
                  {minutesOf(session)}m
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

const resultStyle = {
  Passed: 'text-gold',
  'Not yet': 'text-red',
  'Not taken': 'text-mist',
} as const;

function WeeklyTest({ week }: { week: Week }) {
  const { progress } = useProgress();
  const result = testResult(week, progress);

  return (
    <div className="border-t border-line">
      <Disclosure
        defaultOpen={result !== 'Not taken'}
        summary={
          <span className="flex items-center gap-3">
            <Icon name="test" className="size-5 text-mist" />
            {week.isTestWeek ? 'Gate test' : 'Weekly test'}
            <span className={cx('font-semibold', resultStyle[result])}>{result}</span>
          </span>
        }
      >
        <ul className="space-y-2 text-sm text-mist">
          {passMarks(week).map((mark) => (
            <li key={mark}>{mark}</li>
          ))}
        </ul>
        {result === 'Not yet' && (
          <p className="mt-3 font-semibold">Repeat this week before moving on.</p>
        )}
      </Disclosure>
    </div>
  );
}

/** Every phase and week, with where you are. */
function AllWeeks({
  weeks,
  selected,
  onPick,
}: {
  weeks: WeekSummary[];
  selected: number;
  onPick: () => void;
}) {
  const { progress } = useProgress();
  const current = currentWeek(progress);

  return (
    <div className="space-y-7">
      {PHASES.map((name, phase) => {
        const first = phase * WEEKS_PER_PHASE + 1;
        const numbers = Array.from({ length: WEEKS_PER_PHASE }, (_, i) => first + i);
        const gate = weeks.find((w) => w.number === first + WEEKS_PER_PHASE - 1);
        return (
          <section key={name} aria-label={name}>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-bold">{name}</h3>
              {gate?.breakTarget && (
                <span className="flex items-center gap-1.5 text-sm text-mist">
                  <Icon name="goal" className="size-4" />
                  <span className="sr-only">Gate goal: break of</span>
                  {gate.breakTarget}
                </span>
              )}
            </div>
            <nav aria-label={`${name} weeks`} className="mt-2 grid grid-cols-7 gap-1">
              {numbers.map((number) => {
                const done = isWeekComplete(number, progress);
                const isGate = number % WEEKS_PER_PHASE === 0;
                return (
                  <Link
                    key={number}
                    to={weekPath(number)}
                    onClick={onPick}
                    aria-current={number === selected ? 'page' : undefined}
                    aria-label={`Week ${number}${done ? ', done' : ''}${isGate ? ', gate test' : ''}${number === current ? ', current' : ''}`}
                    className={cx(
                      'grid h-10 place-items-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-gold',
                      number === selected
                        ? 'bg-ice text-ink ring-2 ring-gold ring-offset-2 ring-offset-ink'
                        : done
                          ? 'bg-gold text-ink'
                          : isGate
                            ? 'border border-red'
                            : 'bg-panel text-mist',
                    )}
                  >
                    {number}
                  </Link>
                );
              })}
            </nav>
          </section>
        );
      })}
    </div>
  );
}

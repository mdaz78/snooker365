import {
  PHASES,
  SESSION_IDS,
  TOTAL_WEEKS,
  WEEKS_PER_PHASE,
  bestBreak,
  completedSessions,
  currentWeek,
  describePassMarks,
  isWeekNumber,
  isWeekComplete,
  phaseOfWeek,
  scoreKey,
  sessionKey,
  testResult,
  type Session,
  type Week,
  type WeekSummary,
} from '@snooker365/shared';
import { useCallback } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { AccountBar } from '../components/AccountBar.tsx';
import { LoadState } from '../components/LoadState.tsx';
import { useApi } from '../state/api.tsx';
import { useProgress } from '../state/progress.tsx';
import { useLoad } from '../state/use-load.ts';
import { drillPath, resultsPath, weekPath } from '../paths.ts';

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
  return <WeekOverview weeks={weeks} week={week} />;
}

function WeekOverview({ weeks, week }: { weeks: WeekSummary[]; week: Week }) {
  const { progress } = useProgress();
  const totalDone = weeks.reduce((sum, w) => sum + completedSessions(w.number, progress), 0);

  return (
    <>
      <header className="row">
        <h1>Snooker 365</h1>
        <span className="muted">
          {totalDone} of {TOTAL_WEEKS * SESSION_IDS.length} sessions
        </span>
      </header>
      <AccountBar />
      <WeekPicker selected={week.number} />
      <WeekProgress week={week} />
      <Targets weeks={weeks} week={week.number} />
      <SessionList week={week} />
      <WeeklyTest week={week} />
      <Link className="button" to={resultsPath(week.number)}>
        My results and test notes
      </Link>
    </>
  );
}

function WeekPicker({ selected }: { selected: number }) {
  const { progress } = useProgress();
  const phase = phaseOfWeek(selected);
  const firstWeek = phase * WEEKS_PER_PHASE + 1;

  return (
    <>
      <nav className="phases" aria-label="Phases">
        {PHASES.map((name, index) => (
          <Link
            key={name}
            className="button"
            to={weekPath(index * WEEKS_PER_PHASE + 1)}
            aria-current={index === phase ? 'true' : undefined}
          >
            {name}
          </Link>
        ))}
      </nav>
      <nav className="weeks" aria-label="Weeks">
        {Array.from({ length: WEEKS_PER_PHASE }, (_, i) => firstWeek + i).map((number) => {
          const done = isWeekComplete(number, progress);
          return (
            <Link
              key={number}
              className={done ? 'button done' : 'button'}
              to={weekPath(number)}
              aria-current={number === selected ? 'page' : undefined}
              aria-label={`Week ${number}${done ? ', done' : ''}`}
            >
              {number}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

function WeekProgress({ week }: { week: Week }) {
  const { progress } = useProgress();
  const done = completedSessions(week.number, progress);
  return (
    <section className="card">
      <div className="label">
        WEEK {week.number} OF {TOTAL_WEEKS}
        {week.isTestWeek && ' · TEST WEEK'}
      </div>
      <h2>{week.title}</h2>
      <progress max={week.sessions.length} value={done} aria-label="Sessions done this week" />
      <div className="muted">
        {done} of {week.sessions.length} sessions done. Each is under 1 hour.
      </div>
    </section>
  );
}

function Targets({ weeks, week }: { weeks: WeekSummary[]; week: number }) {
  const { progress } = useProgress();
  const gateWeek = (phaseOfWeek(week) + 1) * WEEKS_PER_PHASE;
  const targetOf = (number: number) => weeks.find((w) => w.number === number)?.breakTarget;

  return (
    <dl className="stats">
      <div>
        <dt>Best break</dt>
        <dd>{bestBreak(weeks, progress) ?? '--'}</dd>
      </div>
      <div>
        <dt>Week {gateWeek} goal</dt>
        <dd>{targetOf(gateWeek)}</dd>
      </div>
      <div>
        <dt>Final target</dt>
        <dd>{targetOf(TOTAL_WEEKS)}</dd>
      </div>
    </dl>
  );
}

function SessionList({ week }: { week: Week }) {
  const { progress } = useProgress();
  const isDone = (session: Session) =>
    progress.sessions[sessionKey(week.number, session.id)]?.completed === true;
  const next = week.sessions.find((session) => !isDone(session));

  /** Resume at the first drill without a score. */
  const startAt = (session: Session) => {
    const unlogged = session.drills.findIndex(
      (drill) => progress.scores[scoreKey(week.number, session.id, drill.id)] === undefined,
    );
    return isDone(session) || unlogged < 0 ? 1 : unlogged + 1;
  };

  return (
    <ol className="sessions">
      {week.sessions.map((session, index) => (
        <li key={session.id}>
          <Link
            className={isDone(session) ? 'session done' : 'session'}
            to={drillPath(week.number, session.id, startAt(session))}
          >
            <span className="number">{index + 1}</span>
            <span className="grow">
              <span className="block">{session.title}</span>
              <span className="muted">
                {session.summary} · {session.drills.reduce((sum, d) => sum + d.minutes, 0)} min
              </span>
            </span>
            <span className="label">
              {isDone(session) ? 'DONE' : session === next ? 'NEXT' : ''}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

function WeeklyTest({ week }: { week: Week }) {
  const { progress } = useProgress();
  const result = testResult(week, progress);
  return (
    <section className="card">
      <div className="row">
        <h2>{week.isTestWeek ? 'Gate test' : 'Weekly test'}</h2>
        <span className="label">{result.toUpperCase()}</span>
      </div>
      <div className="muted">{describePassMarks(week)}</div>
      {result === 'Not yet' && <p>Repeat this week before moving on.</p>}
    </section>
  );
}

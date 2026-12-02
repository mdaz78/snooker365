import {
  DIFFICULTIES,
  formatScore,
  scoreKey,
  sessionKey,
  type Difficulty,
} from '@snooker365/shared';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { drillPath, weekPath } from '../paths.ts';
import { useProgress } from '../state/progress.tsx';
import { SessionRoute, type SessionContext } from './SessionRoute.tsx';

export function FinishScreen() {
  return <SessionRoute>{(context) => <FinishView {...context} />}</SessionRoute>;
}

function FinishView({ week, session, sessionNumber }: SessionContext) {
  const navigate = useNavigate();
  const { progress, saveSessionLog } = useProgress();
  const saved = progress.sessions[sessionKey(week.number, session.id)];
  const [minutes, setMinutes] = useState(saved?.minutes?.toString() ?? '');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(saved?.difficulty ?? null);
  const [notes, setNotes] = useState(saved?.notes ?? '');

  const results = session.drills.map((drill) => ({
    drill,
    value: progress.scores[scoreKey(week.number, session.id, drill.id)],
  }));
  const missing = results.filter(({ value }) => value === undefined).length;

  function save(event: FormEvent) {
    event.preventDefault();
    saveSessionLog(week.number, session.id, {
      completed: true,
      minutes: minutes === '' ? null : Math.min(600, Math.max(0, Math.round(Number(minutes)))),
      difficulty,
      notes,
    });
    void navigate(weekPath(week.number));
  }

  return (
    <div className="legacy flex flex-col gap-3.5">
      <header className="row">
        <Link className="button" to={weekPath(week.number)}>
          Home
        </Link>
        <span className="muted">
          Week {week.number} · Session {sessionNumber}
        </span>
      </header>
      <h1>How was it?</h1>
      <section className="card">
        {results.map(({ drill, value }) => (
          <div className="row" key={drill.id}>
            <span>{drill.name}</span>
            <span className="muted">{formatScore(drill, value)}</span>
          </div>
        ))}
        {missing > 0 && <div className="label">{missing} NOT LOGGED. TAP BACK TO ADD.</div>}
      </section>
      <form onSubmit={save}>
        <div className="card">
          <label className="label" htmlFor="minutes">
            MINUTES IT REALLY TOOK
          </label>
          <input
            id="minutes"
            type="number"
            inputMode="numeric"
            min={0}
            max={600}
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
          />
          <fieldset>
            <legend className="label">DIFFICULTY</legend>
            <div className="choices three">
              {DIFFICULTIES.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={difficulty === option}
                  onClick={() => setDifficulty(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="label" htmlFor="notes">
            WHAT WAS UNCLEAR OR MISSING?
          </label>
          <textarea
            id="notes"
            rows={4}
            maxLength={2000}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>
        <div className="actions">
          <button
            type="button"
            onClick={() => navigate(drillPath(week.number, session.id, session.drills.length))}
          >
            Back
          </button>
          <button type="submit" className="primary">
            Save session
          </button>
        </div>
      </form>
    </div>
  );
}

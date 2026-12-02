import {
  DIFFICULTIES,
  formatScore,
  scoreKey,
  sessionKey,
  type Difficulty,
} from '@snooker365/shared';
import { useState, type CSSProperties, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { BackHeader } from '../components/ui/BackHeader.tsx';
import { Button } from '../components/ui/Button.tsx';
import { cx } from '../components/ui/cx.ts';
import { IconButton } from '../components/ui/IconButton.tsx';
import { Icon } from '../components/ui/icons.tsx';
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
    <div className="flex flex-col pb-12">
      <BackHeader to={weekPath(week.number)} backLabel={`Back to week ${week.number}`}>
        Session {sessionNumber}
      </BackHeader>
      <h1 className="entrance headline mt-6 text-[2.5rem]">How was it?</h1>

      <section className="entrance mt-6" style={{ '--i': 1 } as CSSProperties} aria-label="Scores">
        <dl className="divide-y divide-ink/10 bg-ice text-ink">
          {results.map(({ drill, value }) => (
            <div key={drill.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <dt>{drill.name}</dt>
              <dd className={cx('font-bold', value === undefined && 'font-normal text-ink/50')}>
                {formatScore(drill, value)}
              </dd>
            </div>
          ))}
        </dl>
        {missing > 0 && (
          <p className="mt-2 text-sm text-mist">
            {missing} not logged. Tap Back to add {missing === 1 ? 'it' : 'them'}.
          </p>
        )}
      </section>

      <form onSubmit={save} className="mt-8 space-y-6">
        <div>
          <label className="text-sm text-mist" htmlFor="minutes">
            Minutes taken
          </label>
          <input
            id="minutes"
            type="number"
            inputMode="numeric"
            min={0}
            max={600}
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
            className={field}
          />
        </div>
        <fieldset>
          <legend className="text-sm text-mist">Difficulty</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {DIFFICULTIES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={difficulty === option}
                onClick={() => setDifficulty(option)}
                className="min-h-12 px-2 text-sm font-semibold ring-1 ring-line transition-colors aria-pressed:bg-ice aria-pressed:text-ink aria-pressed:ring-ice focus-visible:outline-2 focus-visible:outline-gold"
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
        <div>
          <label className="text-sm text-mist" htmlFor="notes">
            What was unclear or missing?
          </label>
          <textarea
            id="notes"
            rows={4}
            maxLength={2000}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className={field}
          />
        </div>
        <div className="grid grid-cols-[auto_1fr] gap-3">
          <IconButton
            icon="back"
            label="Back"
            onClick={() => navigate(drillPath(week.number, session.id, session.drills.length))}
          />
          <Button type="submit" variant="primary" className="text-lg">
            Save session
            <Icon name="tick" className="size-5" />
          </Button>
        </div>
      </form>
    </div>
  );
}

const field =
  'mt-2 block w-full bg-panel px-4 py-3 text-ice ring-1 ring-line outline-none focus-visible:ring-2 focus-visible:ring-gold';

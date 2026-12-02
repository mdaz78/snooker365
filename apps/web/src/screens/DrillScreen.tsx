import { scoreKey, type Drill } from '@snooker365/shared';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { DrillDiagram } from '../components/DrillDiagram.tsx';
import { DrillTimer } from '../components/DrillTimer.tsx';
import { HowToGuide } from '../components/HowToGuide.tsx';
import { ScoreInput } from '../components/ScoreInput.tsx';
import { drillPath, finishPath, weekPath } from '../paths.ts';
import { useProgress } from '../state/progress.tsx';
import { SessionRoute, type SessionContext } from './SessionRoute.tsx';

export function DrillScreen() {
  const step = Number(useParams().step);
  return (
    <SessionRoute>
      {(context) => {
        const drill = context.session.drills[step - 1];
        if (!drill) return <Navigate to={weekPath(context.week.number)} replace />;
        // The key gives each drill a fresh timer and video players.
        const key = scoreKey(context.week.number, context.session.id, drill.id);
        return <DrillView key={key} timerKey={key} drill={drill} step={step} {...context} />;
      }}
    </SessionRoute>
  );
}

type DrillViewProps = SessionContext & { drill: Drill; step: number; timerKey: string };

function DrillView({ week, session, sessionNumber, drill, step, timerKey }: DrillViewProps) {
  const navigate = useNavigate();
  const { progress, saveScore } = useProgress();
  const total = session.drills.length;
  const isLast = step === total;

  return (
    <div className="legacy flex flex-col gap-3.5">
      <header className="row">
        <Link className="button" to={weekPath(week.number)}>
          Home
        </Link>
        <span className="muted">
          Week {week.number} · Session {sessionNumber} · Drill {step} of {total}
        </span>
      </header>
      <progress max={total} value={step} aria-label="Drills in this session" />
      <h1>{drill.name}</h1>
      {drill.coachingPoints && (
        <section className="card">
          <div className="label">COACHING POINTS</div>
          <ul>
            {drill.coachingPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      )}
      <DrillDiagram diagram={drill.diagram} />
      <HowToGuide howTo={drill.howTo} defaultOpen={session.id === 's1'} />
      <Instructions drill={drill} />
      <DrillTimer timerKey={timerKey} minutes={drill.minutes} />
      <section className="card">
        <ScoreInput
          score={drill.score}
          value={progress.scores[timerKey]}
          onChange={(value) => saveScore(week.number, session.id, drill.id, value)}
        />
      </section>
      <div className="actions">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => navigate(drillPath(week.number, session.id, step - 1))}
        >
          Back
        </button>
        <button
          type="button"
          className="primary"
          onClick={() =>
            navigate(
              isLast
                ? finishPath(week.number, session.id)
                : drillPath(week.number, session.id, step + 1),
            )
          }
        >
          {isLast ? 'Finish session' : 'Next drill'}
        </button>
      </div>
    </div>
  );
}

function Instructions({ drill }: { drill: Drill }) {
  const { diagram } = drill;
  const showsPaths =
    diagram.kind === 'table' && diagram.shapes.some((shape) => shape.type === 'zone');

  return (
    <section className="card">
      <div>
        <div className="label">{diagram.kind === 'table' ? 'PLACE THE BALLS' : 'SET UP'}</div>
        <p>{drill.setup}</p>
      </div>
      <div>
        <div className="label">WHAT TO DO</div>
        <ol>
          {drill.steps.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ol>
      </div>
      {showsPaths && (
        <p className="muted">
          Cue ball paths and zones are a guide; adjust slightly for your table.
        </p>
      )}
    </section>
  );
}

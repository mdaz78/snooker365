import { scoreKey, type Drill } from '@snooker365/shared';
import type { CSSProperties } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { DrillDiagram } from '../components/DrillDiagram.tsx';
import { DrillTimer } from '../components/DrillTimer.tsx';
import { HowToGuide } from '../components/HowToGuide.tsx';
import { ScoreInput } from '../components/ScoreInput.tsx';
import { BackHeader } from '../components/ui/BackHeader.tsx';
import { Button } from '../components/ui/Button.tsx';
import { IconButton } from '../components/ui/IconButton.tsx';
import { Icon } from '../components/ui/icons.tsx';
import { cx } from '../components/ui/cx.ts';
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
    <div className="flex flex-col pb-12">
      <BackHeader
        to={weekPath(week.number)}
        backLabel={`Back to week ${week.number}`}
        action={
          <span className="text-sm font-semibold">
            {step}/{total}
          </span>
        }
      >
        Session {sessionNumber}
      </BackHeader>
      <div className="mt-2 flex gap-1" role="img" aria-label={`Drill ${step} of ${total}`}>
        {session.drills.map((d, index) => (
          <span key={d.id} className={cx('h-1 flex-1', index < step ? 'bg-gold' : 'bg-line')} />
        ))}
      </div>

      <h1 className="entrance headline mt-6 text-[2rem]">{drill.name}</h1>

      <figure className="entrance mt-5" style={{ '--i': 1 } as CSSProperties}>
        <DrillDiagram diagram={drill.diagram} />
      </figure>

      <Instructions drill={drill} />

      {drill.coachingPoints && (
        <section className="mt-6" aria-labelledby="coaching">
          <h2 id="coaching" className="flex items-center gap-1.5 text-sm text-mist">
            <Icon name="tip" className="size-4" />
            Tips
          </h2>
          <ul className="mt-2 space-y-1.5">
            {drill.coachingPoints.map((point) => (
              <li key={point} className="flex gap-3">
                <span className="mt-2.5 h-0.5 w-3 shrink-0 bg-gold" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-6">
        <HowToGuide howTo={drill.howTo} defaultOpen={session.id === 's1'} />
      </div>

      <div className="mt-6">
        <DrillTimer timerKey={timerKey} minutes={drill.minutes} />
      </div>

      <section className="mt-3 bg-panel px-4 py-4" aria-label="Score">
        <ScoreInput
          score={drill.score}
          value={progress.scores[timerKey]}
          onChange={(value) => saveScore(week.number, session.id, drill.id, value)}
        />
      </section>

      <div className="mt-6 grid grid-cols-[auto_1fr] gap-3">
        {/* On the first drill, back leaves the session for the week. */}
        <IconButton
          icon="back"
          label="Back"
          onClick={() =>
            navigate(
              step === 1 ? weekPath(week.number) : drillPath(week.number, session.id, step - 1),
            )
          }
        />
        <Button
          variant="primary"
          className="text-lg"
          onClick={() =>
            navigate(
              isLast
                ? finishPath(week.number, session.id)
                : drillPath(week.number, session.id, step + 1),
            )
          }
        >
          {isLast ? 'Finish session' : 'Next drill'}
          <Icon name={isLast ? 'tick' : 'arrow'} className="size-5" />
        </Button>
      </div>
    </div>
  );
}

function Instructions({ drill }: { drill: Drill }) {
  const { diagram } = drill;
  const showsPaths =
    diagram.kind === 'table' && diagram.shapes.some((shape) => shape.type === 'zone');

  return (
    <section className="mt-6 space-y-5">
      <div>
        <h2 className="flex items-center gap-1.5 text-sm text-mist">
          <Icon name="setup" className="size-4" />
          Set up
        </h2>
        <p className="mt-1">{drill.setup}</p>
      </div>
      <div>
        <h2 className="flex items-center gap-1.5 text-sm text-mist">
          <Icon name="steps" className="size-4" />
          Steps
        </h2>
        <ol className="mt-2 space-y-2">
          {drill.steps.map((text, index) => (
            <li key={text} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center bg-panel text-sm font-bold">
                {index + 1}
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </div>
      {showsPaths && (
        <p className="flex items-center gap-1.5 text-sm text-mist">
          <Icon name="info" className="size-4 shrink-0" />
          Paths and zones are a guide.
        </p>
      )}
    </section>
  );
}

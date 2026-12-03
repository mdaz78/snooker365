import { BASELINE_BREAK } from '@snooker365/shared';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { HighestBreakInput } from '../components/HighestBreakInput.tsx';
import { Button } from '../components/ui/Button.tsx';
import { cx } from '../components/ui/cx.ts';
import { useProgress } from '@snooker365/client';

const INTRO = [
  {
    title: '52 weeks to a century',
    body: (
      <p>
        Three sessions a week, each under an hour. The programme starts from a 15 to 20 break and
        builds towards a hundred.
      </p>
    ),
  },
  {
    title: 'How a session works',
    body: (
      <ol className="space-y-3">
        <li>Warm up, then work through the drills one at a time.</li>
        <li>Each drill shows the table, how to play it, and a timer.</li>
        <li>Log what you made. The third session each week ends with a short test.</li>
      </ol>
    ),
  },
  {
    title: 'Play your friends',
    body: (
      <p>
        Score frames ball by ball while your friends watch live on their phones, or run a tournament
        for the whole evening.
      </p>
    ),
  },
];
const STEPS = INTRO.length + 1;

/** The first visit: what the app is, then the player's highest break. */
export function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const isLast = step === STEPS - 1;

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col pb-6">
      <div className="flex items-center justify-between">
        <Dots step={step} />
        {!isLast && (
          <Button variant="quiet" onClick={() => setStep(STEPS - 1)}>
            Skip
          </Button>
        )}
      </div>
      {/* A new key per step, so each screen gets its own entrance. */}
      <div key={step} className="flex flex-1 flex-col">
        {isLast ? (
          <BreakQuestion />
        ) : (
          <>
            <Panel title={INTRO[step]!.title}>{INTRO[step]!.body}</Panel>
            <Button variant="primary" className="mt-10 text-lg" onClick={() => setStep(step + 1)}>
              Next
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function Dots({ step }: { step: number }) {
  return (
    <p className="flex gap-1.5" aria-label={`Step ${step + 1} of ${STEPS}`}>
      {Array.from({ length: STEPS }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={cx('h-1.5 w-6 transition-colors', i <= step ? 'bg-gold' : 'bg-line')}
        />
      ))}
    </p>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-auto">
      <h1 className="entrance headline border-l-4 border-gold bg-panel px-4 py-5 text-5xl">
        {title}
      </h1>
      <div className="entrance mt-6 text-lg" style={{ '--i': 1 } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}

function BreakQuestion() {
  const { progress, saveHighestBreak } = useProgress();
  const [value, setValue] = useState(BASELINE_BREAK);
  const hasStarted = Object.keys(progress.scores).length > 0;

  return (
    <>
      <Panel title="What's your highest break?">
        <p className="text-mist">
          Your best from the last few months. Your break targets are set from it, and you can change
          it later in Profile.
        </p>
        <div className="mt-8">
          <HighestBreakInput value={value} onChange={setValue} />
        </div>
      </Panel>
      <Button variant="primary" className="mt-10 text-lg" onClick={() => saveHighestBreak(value)}>
        {hasStarted ? 'Save and continue' : 'Start week 1'}
      </Button>
      <Button variant="quiet" className="mt-5 self-center" onClick={() => saveHighestBreak(0)}>
        I'm not sure yet
      </Button>
    </>
  );
}

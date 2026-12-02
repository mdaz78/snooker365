import type { Score } from '@snooker365/shared';
import { useId } from 'react';

interface ScoreInputProps {
  score: Score;
  value: number | undefined;
  onChange: (value: number | null) => void;
}

const stepper =
  'grid size-14 place-items-center bg-ink text-3xl font-bold transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-gold';

export function ScoreInput({ score, value, onChange }: ScoreInputProps) {
  const id = useId();
  const clamp = (next: number) => Math.max(0, Math.min(score.max, Math.round(next)));

  if (score.type === 'yesNo') {
    return (
      <fieldset>
        <legend className="text-sm text-mist">{score.label}</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(['Yes', 'Not yet'] as const).map((answer) => {
            const result = answer === 'Yes' ? 1 : 0;
            return (
              <button
                key={answer}
                type="button"
                aria-pressed={value === result}
                onClick={() => onChange(result)}
                className="min-h-12 bg-ink font-semibold ring-1 ring-line transition-colors aria-pressed:bg-ice aria-pressed:text-ink aria-pressed:ring-ice focus-visible:outline-2 focus-visible:outline-gold"
              >
                {answer}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }

  /** The first tap on either button starts counting from zero. */
  const bump = (by: number) => onChange(clamp((value ?? 0) + by));

  return (
    <div>
      <label className="text-sm text-mist" htmlFor={id}>
        {score.label}
        {score.type === 'count' && `, out of ${score.max}`}
      </label>
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          aria-label="Subtract one"
          onClick={() => bump(-1)}
          className={stepper}
        >
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          max={score.max}
          placeholder="–"
          value={value ?? ''}
          onChange={({ target }) => {
            onChange(target.value === '' ? null : clamp(Number(target.value)));
          }}
          className="headline h-14 min-w-0 flex-1 bg-transparent text-center text-5xl outline-none placeholder:text-mist focus-visible:ring-2 focus-visible:ring-gold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button type="button" aria-label="Add one" onClick={() => bump(1)} className={stepper}>
          +
        </button>
      </div>
    </div>
  );
}

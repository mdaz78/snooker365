import type { Score } from '@snooker365/shared';
import { useId } from 'react';

interface ScoreInputProps {
  score: Score;
  value: number | undefined;
  onChange: (value: number | null) => void;
}

export function ScoreInput({ score, value, onChange }: ScoreInputProps) {
  const id = useId();
  const clamp = (next: number) => Math.max(0, Math.min(score.max, Math.round(next)));

  if (score.type === 'yesNo') {
    return (
      <fieldset>
        <legend className="label">{score.label.toUpperCase()}</legend>
        <div className="choices two">
          {(['Yes', 'Not yet'] as const).map((answer) => {
            const result = answer === 'Yes' ? 1 : 0;
            return (
              <button
                key={answer}
                type="button"
                aria-pressed={value === result}
                onClick={() => onChange(result)}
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
    <>
      <label className="label" htmlFor={id}>
        {score.label.toUpperCase()}
        {score.type === 'count' && ` (OUT OF ${score.max})`}
      </label>
      <div className="counter">
        <button type="button" aria-label="Subtract one" onClick={() => bump(-1)}>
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
        />
        <button type="button" aria-label="Add one" onClick={() => bump(1)}>
          +
        </button>
      </div>
    </>
  );
}

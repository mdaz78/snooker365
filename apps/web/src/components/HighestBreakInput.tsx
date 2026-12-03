import { BASELINE_BREAK, scaleBreakMark } from '@snooker365/shared';
import { useId } from 'react';

const stepper =
  'grid size-14 place-items-center bg-panel text-3xl font-bold transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-gold';

/** What the break means for the player's targets, worded for the line under the input. */
export function targetsLine(highestBreak: number): string {
  if (highestBreak <= BASELINE_BREAK) {
    return `Your break targets start at ${BASELINE_BREAK} and build towards a century.`;
  }
  const first = scaleBreakMark(BASELINE_BREAK, highestBreak, { week: 2 });
  return `Your break targets start at ${first} and build towards a century.`;
}

/** The player's highest break, with buttons for one more or one less. */
export function HighestBreakInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  const set = (next: number) => onChange(Math.max(0, Math.min(147, Math.round(next) || 0)));

  return (
    <div>
      <label className="sr-only" htmlFor={id}>
        Highest break
      </label>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="One less"
          onClick={() => set(value - 1)}
          className={stepper}
        >
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          max={147}
          value={value}
          onChange={({ target }) => set(Number(target.value))}
          className="headline h-20 min-w-0 flex-1 bg-transparent text-center text-7xl outline-none focus-visible:ring-2 focus-visible:ring-gold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label="One more"
          onClick={() => set(value + 1)}
          className={stepper}
        >
          +
        </button>
      </div>
      <p className="mt-3 text-center text-mist" aria-live="polite">
        {targetsLine(value)}
      </p>
    </div>
  );
}

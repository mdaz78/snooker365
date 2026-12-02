import { useCountdown } from '../state/use-countdown.ts';
import { Button } from './ui/Button.tsx';

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** A countdown for the drill, styled like a match clock. */
export function DrillTimer({ timerKey, minutes }: { timerKey: string; minutes: number }) {
  const { secondsLeft, running, start, pause, reset } = useCountdown(timerKey, minutes * 60);

  return (
    <section
      aria-label="Drill timer"
      className="flex items-center gap-4 border-l-4 border-gold bg-panel px-4 py-3"
    >
      <div className="flex-1">
        <div className="text-sm text-mist">Drill time, {minutes} min</div>
        <div className="headline mt-1 text-5xl" role="timer">
          {secondsLeft === 0 ? "Time's up" : clock(secondsLeft)}
        </div>
      </div>
      <Button variant="light" onClick={running ? pause : start}>
        {running ? 'Pause' : 'Start'}
      </Button>
      <Button variant="quiet" onClick={reset}>
        Reset
      </Button>
    </section>
  );
}

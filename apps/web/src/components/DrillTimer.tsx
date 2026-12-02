import { useCountdown } from '../state/use-countdown.ts';
import { IconButton } from './ui/IconButton.tsx';
import { Icon } from './ui/icons.tsx';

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
        <div className="flex items-center gap-1.5 text-sm text-mist">
          <Icon name="timer" className="size-4" />
          {minutes} min
        </div>
        <div className="headline mt-1 text-5xl" role="timer">
          {secondsLeft === 0 ? "Time's up" : clock(secondsLeft)}
        </div>
      </div>
      <IconButton icon="reset" label="Reset" variant="quiet" onClick={reset} />
      <IconButton
        icon={running ? 'pause' : 'play'}
        label={running ? 'Pause' : 'Start'}
        variant="light"
        className="size-14 [&_svg]:size-6 [&_svg]:fill-current"
        onClick={running ? pause : start}
      />
    </section>
  );
}

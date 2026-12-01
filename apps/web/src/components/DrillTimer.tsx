import { useCountdown } from '../state/use-countdown.ts';

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function DrillTimer({ timerKey, minutes }: { timerKey: string; minutes: number }) {
  const { secondsLeft, running, start, pause, reset } = useCountdown(timerKey, minutes * 60);

  return (
    <section className="card">
      <div className="row">
        <div>
          <div className="label">DRILL TIME · {minutes} MIN</div>
          <div className="clock" role="timer">
            {secondsLeft === 0 ? "Time's up" : clock(secondsLeft)}
          </div>
        </div>
        <div className="row">
          <button type="button" className="primary" onClick={running ? pause : start}>
            {running ? 'Pause' : 'Start'}
          </button>
          <button type="button" onClick={reset}>
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}

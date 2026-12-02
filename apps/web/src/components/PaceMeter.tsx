import { cx } from './ui/cx.ts';

const LEVELS = [1, 2, 3, 4, 5];

export function PaceMeter({ pace }: { pace: number }) {
  return (
    <div>
      <div className="text-sm text-mist">
        Pace {pace} of {LEVELS.length}
      </div>
      <div className="mt-1.5 flex gap-1" aria-hidden="true">
        {LEVELS.map((level) => (
          <i key={level} className={cx('h-2.5 flex-1', level <= pace ? 'bg-gold' : 'bg-line')} />
        ))}
      </div>
    </div>
  );
}

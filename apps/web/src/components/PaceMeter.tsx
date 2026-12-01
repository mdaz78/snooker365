const LEVELS = [1, 2, 3, 4, 5];

export function PaceMeter({ pace }: { pace: number }) {
  return (
    <div>
      <div className="label">
        PACE {pace} OF {LEVELS.length}
      </div>
      <div className="pace" aria-hidden="true">
        {LEVELS.map((level) => (
          <i key={level} className={level <= pace ? 'on' : undefined} />
        ))}
      </div>
    </div>
  );
}

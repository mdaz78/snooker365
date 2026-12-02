import type { HowTo } from '@snooker365/shared';

function describe({ height, side, eitherSide }: NonNullable<HowTo['strike']>): string {
  if (eitherSide) return 'Left or right of centre';
  if (side !== 0) {
    const across = side > 0 ? 'Right of centre' : 'Left of centre';
    return height < -0.1 ? `${across}, below` : across;
  }
  if (height > 0.1) return 'Above centre';
  if (height < -0.38) return 'Low';
  if (height < -0.2) return 'Below centre';
  return height < 0 ? 'Just below centre' : 'Centre';
}

/** Where the tip meets the cue ball, as the player sees it. */
export function StrikePicture({ strike }: { strike: NonNullable<HowTo['strike']> }) {
  const x = 100 + strike.side * 80;
  const y = 100 - strike.height * 80;
  const words = describe(strike);

  return (
    <figure>
      <svg
        className="mx-auto block h-auto w-full max-w-[150px]"
        viewBox="0 0 200 200"
        role="img"
        aria-label={`Strike: ${words}`}
      >
        <circle cx={100} cy={100} r={80} fill="#fff" />
        <path d="M20 100H180M100 20V180" stroke="#9aa8a2" strokeWidth={2} strokeDasharray="5 5" />
        {/* When either side will do, outline the mirror position too. */}
        {strike.eitherSide && (
          <circle
            cx={100 - strike.side * 80}
            cy={y}
            r={13}
            fill="none"
            stroke="#b07d00"
            strokeWidth={3}
          />
        )}
        <circle cx={x} cy={y} r={14} fill="#e0a100" stroke="#14201b" strokeWidth={3} />
      </svg>
      <figcaption className="mt-2 text-center text-sm text-mist">{words}</figcaption>
    </figure>
  );
}

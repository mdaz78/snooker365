import { TONE_COLOURS } from './diagram-colours.ts';
import { Label } from './svg.tsx';

const { objectBall, result } = TONE_COLOURS;
/** Where the object ball starts: a straight-shot roll of zero finishes here. */
const CONTACT_X = 300;

/** A straight shot seen from the side of the table, showing where the cue ball finishes. */
export function RollPicture({ roll }: { roll: number }) {
  const finish = CONTACT_X + roll;
  const word = roll === 0 ? 'Stops here' : 'Finish';

  return (
    <svg
      className="mx-auto block h-auto w-full max-w-[360px]"
      viewBox="0 0 560 150"
      role="img"
      aria-label={`Straight shot: cue ball ${roll === 0 ? 'stops at contact' : roll > 0 ? 'rolls forward' : 'comes back'}`}
    >
      <rect width={560} height={150} rx={14} fill="#176b45" />
      <circle cx={60} cy={70} r={17} fill="#fff" />
      <line x1={85} y1={70} x2={275} y2={70} stroke="#fff" strokeWidth={4} strokeDasharray="10 8" />
      <circle cx={334} cy={70} r={17} fill="#c8252c" />
      <line
        x1={362}
        y1={70}
        x2={520}
        y2={70}
        stroke={objectBall}
        strokeWidth={4}
        strokeDasharray="10 8"
      />
      <circle
        cx={finish}
        cy={70}
        r={19}
        fill="none"
        stroke={result}
        strokeWidth={5}
        strokeDasharray="8 5"
      />
      <Label x={60} y={125} size={22} anchor="middle">
        Start
      </Label>
      <Label x={finish} y={35} size={22} anchor="middle" colour={result}>
        {word}
      </Label>
      <Label x={500} y={125} size={22} anchor="end" colour={objectBall}>
        Object ball
      </Label>
    </svg>
  );
}

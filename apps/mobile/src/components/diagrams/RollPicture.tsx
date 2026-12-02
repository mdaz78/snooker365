import { TONE_COLOURS } from '@snooker365/shared';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { Label } from './svg.tsx';

const { objectBall, result } = TONE_COLOURS;
/** Where the object ball starts: a straight-shot roll of zero finishes here. */
const CONTACT_X = 300;

/** A straight shot seen from the side of the table, showing where the cue ball finishes. */
export function RollPicture({ roll }: { roll: number }) {
  const finish = CONTACT_X + roll;
  const word = roll === 0 ? 'Stops here' : 'Finish';
  return (
    <Svg
      viewBox="0 0 560 150"
      accessibilityRole="image"
      accessibilityLabel={`Straight shot: cue ball ${roll === 0 ? 'stops at contact' : roll > 0 ? 'rolls forward' : 'comes back'}`}
      style={{ width: '100%', maxWidth: 360, aspectRatio: 560 / 150, alignSelf: 'center' }}
    >
      <Rect width={560} height={150} rx={14} fill="#176b45" />
      <Circle cx={60} cy={70} r={17} fill="#fff" />
      <Line
        x1={85}
        y1={70}
        x2={275}
        y2={70}
        stroke="#fff"
        strokeWidth={4}
        strokeDasharray={[10, 8]}
      />
      <Circle cx={334} cy={70} r={17} fill="#c8252c" />
      <Line
        x1={362}
        y1={70}
        x2={520}
        y2={70}
        stroke={objectBall}
        strokeWidth={4}
        strokeDasharray={[10, 8]}
      />
      <Circle
        cx={finish}
        cy={70}
        r={19}
        fill="none"
        stroke={result}
        strokeWidth={5}
        strokeDasharray={[8, 5]}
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
    </Svg>
  );
}

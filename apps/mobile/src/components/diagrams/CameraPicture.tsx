import { TONE_COLOURS } from '@snooker365/shared';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { Ball, Label } from './svg.tsx';

const { result: PHONE, objectBall: PLAYER, cueStick: CUE } = TONE_COLOURS;

/** Where to put a phone to film your own cue action, seen from above. */
export function CameraPicture({ description }: { description: string }) {
  return (
    <Svg
      viewBox="0 0 600 520"
      accessibilityRole="image"
      accessibilityLabel={description}
      style={{ width: '100%', maxWidth: 340, aspectRatio: 600 / 520, alignSelf: 'center' }}
    >
      <Rect width={600} height={520} rx={24} fill="#172b24" />
      <Rect x={272} y={30} width={56} height={96} rx={10} fill={PHONE} />
      <Line
        x1={300}
        y1={135}
        x2={300}
        y2={230}
        stroke={PHONE}
        strokeWidth={5}
        strokeDasharray={[12, 10]}
      />
      <Ball at={[300, 260]} radius={24} />
      <Line x1={300} y1={292} x2={300} y2={430} stroke={CUE} strokeWidth={12} />
      <Circle cx={300} cy={455} r={42} fill={PLAYER} />
      <Label x={350} y={85} size={28} colour={PHONE}>
        Phone, facing you
      </Label>
      <Label x={340} y={270} size={28}>
        Cue ball
      </Label>
      <Label x={360} y={465} size={28} colour={PLAYER}>
        You
      </Label>
    </Svg>
  );
}

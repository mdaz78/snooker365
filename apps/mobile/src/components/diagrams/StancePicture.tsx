import { TONE_COLOURS } from '@snooker365/shared';
import Svg, { G, Line, Rect } from 'react-native-svg';
import { Ball, Label } from './svg.tsx';

const { objectBall: RIGHT, result: LEFT } = TONE_COLOURS;

function Foot({ x, y, angle, colour }: { x: number; y: number; angle: number; colour: string }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${angle})`}>
      <Rect x={-32} y={-70} width={64} height={140} rx={32} fill={colour} />
    </G>
  );
}

/** Where the feet go for a right-handed player, seen from above. */
export function StancePicture({ description }: { description: string }) {
  return (
    <Svg
      viewBox="0 0 600 640"
      accessibilityRole="image"
      accessibilityLabel={description}
      style={{ width: '100%', maxWidth: 340, aspectRatio: 600 / 640, alignSelf: 'center' }}
    >
      <Rect width={600} height={640} rx={24} fill="#172b24" />
      <Line
        x1={330}
        y1={60}
        x2={330}
        y2={610}
        stroke="#fff"
        strokeWidth={5}
        strokeDasharray={[18, 14]}
      />
      <Ball at={[330, 90]} radius={24} />
      <Foot x={330} y={500} angle={-45} colour={RIGHT} />
      <Foot x={190} y={360} angle={-8} colour={LEFT} />
      <Label x={375} y={100} size={28}>
        Cue ball
      </Label>
      <Label x={345} y={270} size={28}>
        Line of aim
      </Label>
      <Label x={395} y={500} size={28} colour={RIGHT}>
        Right foot
      </Label>
      <Label x={395} y={535} size={28} colour={RIGHT}>
        on the line
      </Label>
      <Label x={40} y={210} size={28} colour={LEFT}>
        Left foot
      </Label>
      <Label x={40} y={245} size={28} colour={LEFT}>
        forward and out
      </Label>
    </Svg>
  );
}

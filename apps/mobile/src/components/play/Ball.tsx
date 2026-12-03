import { BALL_COLOURS, type Ball as BallName } from '@snooker365/shared';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

/** A snooker ball, lit from the top left. `size` is in points. */
export function Ball({ ball, size }: { ball: BallName; size: number }) {
  const id = `shine-${ball}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessible={false}>
      <Defs>
        <RadialGradient id={id} cx="32%" cy="28%" r="70%">
          <Stop offset="0" stopColor="#fff" stopOpacity={0.75} />
          <Stop offset="0.12" stopColor="#fff" stopOpacity={0.35} />
          <Stop offset="0.3" stopColor="#fff" stopOpacity={0} />
          <Stop offset="1" stopColor="#000" stopOpacity={0.35} />
        </RadialGradient>
      </Defs>
      <Circle cx={50} cy={50} r={50} fill={BALL_COLOURS[ball]} />
      <Circle cx={50} cy={50} r={50} fill={`url(#${id})`} />
    </Svg>
  );
}

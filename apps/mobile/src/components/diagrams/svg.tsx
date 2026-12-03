/** Small SVG pieces shared by the drawings. */
import { BALL_COLOURS, type Point } from '@snooker365/shared';
import { Circle, Text } from 'react-native-svg';

export function Ball({
  at: [x, y],
  radius,
  fill = BALL_COLOURS.white,
}: {
  at: Point;
  radius: number;
  fill?: string;
}) {
  return <Circle cx={x} cy={y} r={radius} fill={fill} stroke="#fff" strokeWidth={radius / 5} />;
}

export function Label({
  x,
  y,
  size,
  colour = '#fff',
  anchor = 'start',
  children,
}: {
  x: number;
  y: number;
  size: number;
  colour?: string;
  anchor?: 'start' | 'middle' | 'end';
  children: string;
}) {
  return (
    <Text x={x} y={y} fill={colour} fontSize={size} fontFamily="Inter-SemiBold" textAnchor={anchor}>
      {children}
    </Text>
  );
}

/** Small SVG pieces shared by the drawings. */
import type { Point } from '@snooker365/shared';
import { BALL_COLOURS } from './diagram-colours.ts';

interface BallProps {
  at: Point;
  radius: number;
  fill?: string;
}

export function Ball({ at: [x, y], radius, fill = BALL_COLOURS.white }: BallProps) {
  return <circle cx={x} cy={y} r={radius} fill={fill} stroke="#fff" strokeWidth={radius / 5} />;
}

interface LabelProps {
  x: number;
  y: number;
  size: number;
  colour?: string;
  anchor?: 'start' | 'middle' | 'end';
  children: string;
}

export function Label({ x, y, size, colour = '#fff', anchor = 'start', children }: LabelProps) {
  return (
    <text x={x} y={y} fill={colour} fontSize={size} fontWeight={600} textAnchor={anchor}>
      {children}
    </text>
  );
}

/** A snooker table seen from above, with the shapes of one drill on it. */
import { BALL_COLOURS, TABLE, TONE_COLOURS, type Diagram, type Shape } from '@snooker365/shared';
import Svg, { Circle, Path, Polygon, Polyline, Rect } from 'react-native-svg';
import { Ball, Label } from './svg.tsx';

type TableDiagramData = Extract<Diagram, { kind: 'table' }>;

const VIEWS = {
  full: { viewBox: '-130 -130 2038 3829', ratio: 2038 / 3829, pocketRingWidth: 24 },
  topLeftCorner: { viewBox: '-130 -130 900 900', ratio: 1, pocketRingWidth: 14 },
} as const;

const POCKET_ROWS = [0, TABLE.height / 2, TABLE.height];
/** The black, pink, blue and brown spots. */
const SPOT_ROWS = [324, 892, 1784.5, 2832];

function Table() {
  return (
    <>
      <Rect x={-130} y={-130} width={2038} height={3829} rx={150} fill="#4a2e1b" />
      <Rect x={-55} y={-55} width={1888} height={3679} rx={60} fill="#0f4a31" />
      <Rect width={TABLE.width} height={TABLE.height} fill="#176b45" />
      {[0, TABLE.width].flatMap((x) =>
        POCKET_ROWS.map((y) => <Circle key={`${x} ${y}`} cx={x} cy={y} r={85} fill="#050807" />),
      )}
      {/* Baulk line and D */}
      <Path
        d="M0 2832H1778M597 2832A292 292 0 0 0 1181 2832"
        fill="none"
        stroke="#cfe3d8"
        strokeWidth={10}
      />
      {SPOT_ROWS.map((y) => (
        <Circle key={y} cx={TABLE.width / 2} cy={y} r={16} fill="#fff" />
      ))}
    </>
  );
}

function DrillShape({ shape, pocketRingWidth }: { shape: Shape; pocketRingWidth: number }) {
  switch (shape.type) {
    case 'ball':
      return <Ball at={shape.at} radius={shape.radius} fill={BALL_COLOURS[shape.colour]} />;
    case 'line':
      return (
        <Polyline
          points={shape.points.join(' ')}
          fill="none"
          stroke={TONE_COLOURS[shape.tone]}
          strokeWidth={shape.width}
          strokeDasharray={
            shape.dashed ? [(shape.width * 10) / 3, (shape.width * 20) / 9] : undefined
          }
        />
      );
    case 'arrowhead':
      return <Polygon points={shape.points.join(' ')} fill={TONE_COLOURS[shape.tone]} />;
    case 'dot':
      return (
        <Circle
          cx={shape.at[0]}
          cy={shape.at[1]}
          r={shape.radius}
          fill={TONE_COLOURS[shape.tone]}
        />
      );
    case 'zone':
      return (
        <Circle
          cx={shape.at[0]}
          cy={shape.at[1]}
          r={shape.radius}
          fill={TONE_COLOURS.result}
          fillOpacity={0.28}
          stroke={TONE_COLOURS.result}
          strokeWidth={16}
        />
      );
    case 'ghost':
      return (
        <Circle
          cx={shape.at[0]}
          cy={shape.at[1]}
          r={shape.radius}
          fill="none"
          stroke="#fff"
          strokeWidth={14}
          strokeDasharray={[30, 20]}
        />
      );
    case 'pocketRing':
      return (
        <Circle
          cx={shape.at[0]}
          cy={shape.at[1]}
          r={shape.radius}
          fill="none"
          stroke={TONE_COLOURS.objectBall}
          strokeWidth={pocketRingWidth}
        />
      );
    case 'text':
      return (
        <Label
          x={shape.at[0]}
          y={shape.at[1]}
          size={shape.size}
          colour={TONE_COLOURS[shape.tone]}
          anchor={shape.align}
        >
          {shape.text}
        </Label>
      );
  }
}

export function TableDiagram({ diagram }: { diagram: TableDiagramData }) {
  const { viewBox, ratio, pocketRingWidth } = VIEWS[diagram.view];
  return (
    <Svg
      viewBox={viewBox}
      accessibilityRole="image"
      accessibilityLabel={diagram.description}
      style={{ width: '100%', maxWidth: 280, aspectRatio: ratio, alignSelf: 'center' }}
    >
      <Table />
      {/* The shapes never reorder, so their position is a stable key. */}
      {diagram.shapes.map((shape, index) => (
        <DrillShape key={index} shape={shape} pocketRingWidth={pocketRingWidth} />
      ))}
    </Svg>
  );
}

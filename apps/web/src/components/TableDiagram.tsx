/** A snooker table seen from above, with the shapes of one drill on it. */
import { TABLE, type Diagram, type Shape } from '@snooker365/shared';
import { BALL_COLOURS, TONE_COLOURS } from './diagram-colours.ts';
import { Ball, Label } from './svg.tsx';

type TableDiagramData = Extract<Diagram, { kind: 'table' }>;

const VIEWS = {
  full: { viewBox: '-130 -130 2038 3829', pocketRingWidth: 24 },
  topLeftCorner: { viewBox: '-130 -130 900 900', pocketRingWidth: 14 },
} as const;

const POCKET_ROWS = [0, TABLE.height / 2, TABLE.height];
/** The black, pink, blue and brown spots. */
const SPOT_ROWS = [324, 892, 1784.5, 2832];

function Table() {
  return (
    <>
      <rect x={-130} y={-130} width={2038} height={3829} rx={150} fill="#4a2e1b" />
      <rect x={-55} y={-55} width={1888} height={3679} rx={60} fill="#0f4a31" />
      <rect width={TABLE.width} height={TABLE.height} fill="#176b45" />
      {[0, TABLE.width].flatMap((x) =>
        POCKET_ROWS.map((y) => <circle key={`${x} ${y}`} cx={x} cy={y} r={85} fill="#050807" />),
      )}
      {/* Baulk line and D */}
      <path
        d="M0 2832H1778M597 2832A292 292 0 0 0 1181 2832"
        fill="none"
        stroke="#cfe3d8"
        strokeWidth={10}
      />
      {SPOT_ROWS.map((y) => (
        <circle key={y} cx={TABLE.width / 2} cy={y} r={16} fill="#fff" />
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
        <polyline
          points={shape.points.join(' ')}
          fill="none"
          stroke={TONE_COLOURS[shape.tone]}
          strokeWidth={shape.width}
          strokeDasharray={
            shape.dashed ? `${(shape.width * 10) / 3} ${(shape.width * 20) / 9}` : undefined
          }
        />
      );
    case 'arrowhead':
      return <polygon points={shape.points.join(' ')} fill={TONE_COLOURS[shape.tone]} />;
    case 'dot':
      return (
        <circle
          cx={shape.at[0]}
          cy={shape.at[1]}
          r={shape.radius}
          fill={TONE_COLOURS[shape.tone]}
        />
      );
    case 'zone':
      return (
        <circle
          data-shape="zone"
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
        <circle
          cx={shape.at[0]}
          cy={shape.at[1]}
          r={shape.radius}
          fill="none"
          stroke="#fff"
          strokeWidth={14}
          strokeDasharray="30 20"
        />
      );
    case 'pocketRing':
      return (
        <circle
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
  const { viewBox, pocketRingWidth } = VIEWS[diagram.view];
  return (
    <svg
      className="mx-auto block h-auto w-full max-w-[280px]"
      viewBox={viewBox}
      role="img"
      aria-label={diagram.description}
    >
      <Table />
      {/* The shapes never reorder, so their position is a stable key. */}
      {diagram.shapes.map((shape, index) => (
        <DrillShape key={index} shape={shape} pocketRingWidth={pocketRingWidth} />
      ))}
    </svg>
  );
}

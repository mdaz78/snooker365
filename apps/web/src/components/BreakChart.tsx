import { useId, useState, type PointerEvent } from 'react';
import { Disclosure } from './ui/List.tsx';

const W = 350;
const H = 160;
const PAD = { left: 28, right: 16, top: 12, bottom: 24 };

/** The best break in each programme week, as one line with a tooltip and a table view. */
export function BreakChart({ points }: { points: { week: number; best: number }[] }) {
  const titleId = useId();
  const [hover, setHover] = useState<number | null>(null);
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return null;

  const top = Math.max(30, Math.ceil(Math.max(...points.map((p) => p.best)) / 10) * 10);
  const ticks = [0, top / 3, (2 * top) / 3, top].map(Math.round);
  const span = Math.max(1, last.week - first.week);
  const x = (week: number) =>
    points.length === 1
      ? (PAD.left + W - PAD.right) / 2
      : PAD.left + ((week - first.week) / span) * (W - PAD.left - PAD.right);
  const y = (value: number) => PAD.top + (1 - value / top) * (H - PAD.top - PAD.bottom);
  const shown = hover === null ? null : points[hover];

  function onMove(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = ((event.clientX - box.left) / box.width) * W;
    let nearest = 0;
    points.forEach((p, i) => {
      if (Math.abs(x(p.week) - at) < Math.abs(x(points[nearest]!.week) - at)) nearest = i;
    });
    setHover(nearest);
  }

  return (
    <figure aria-labelledby={titleId}>
      <figcaption id={titleId} className="text-sm text-mist">
        Best break each week
      </figcaption>
      <div className="relative mt-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full overflow-visible"
          role="img"
          aria-label={`Best break each week, from ${first.best} in week ${first.week} to ${last.best} in week ${last.week}.`}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={y(tick)}
                y2={y(tick)}
                stroke="var(--color-line)"
                strokeDasharray={tick === 0 ? undefined : '2 4'}
              />
              <text
                x={PAD.left - 6}
                y={y(tick) + 3.5}
                textAnchor="end"
                fontSize={10}
                fill="var(--color-mist)"
              >
                {tick}
              </text>
            </g>
          ))}
          <text
            x={x(first.week)}
            y={H - 6}
            fontSize={10}
            fill="var(--color-mist)"
            textAnchor="start"
          >
            Week {first.week}
          </text>
          {points.length > 1 && (
            <text
              x={x(last.week)}
              y={H - 6}
              fontSize={10}
              fill="var(--color-mist)"
              textAnchor="end"
            >
              Week {last.week}
            </text>
          )}
          <polyline
            points={points.map((p) => `${x(p.week)},${y(p.best)}`).join(' ')}
            fill="none"
            stroke="var(--color-series-practice)"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle
            cx={x(last.week)}
            cy={y(last.best)}
            r={4}
            fill="var(--color-series-practice)"
            stroke="var(--color-ink)"
            strokeWidth={2}
          />
          {shown && (
            <line
              x1={x(shown.week)}
              x2={x(shown.week)}
              y1={PAD.top}
              y2={H - PAD.bottom}
              stroke="var(--color-mist)"
              opacity={0.6}
            />
          )}
        </svg>
        {shown && (
          <div
            className="pointer-events-none absolute top-0 bg-ice px-2.5 py-1.5 text-xs text-ink shadow-lg"
            style={{ left: `min(calc(${(x(shown.week) / W) * 100}% + 8px), calc(100% - 7rem))` }}
          >
            <div className="font-semibold">Week {shown.week}</div>
            <div>
              Best break: <b>{shown.best}</b>
            </div>
          </div>
        )}
      </div>
      <div className="mt-1 text-sm">
        <Disclosure summary={<span className="text-mist">Show as a table</span>}>
          <table className="w-full text-left text-sm">
            <thead className="text-mist">
              <tr>
                <th className="py-1 font-normal">Week</th>
                <th className="py-1 text-right font-normal">Best break</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.week} className="border-t border-line">
                  <td className="py-1">{p.week}</td>
                  <td className="py-1 text-right">{p.best}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Disclosure>
      </div>
    </figure>
  );
}

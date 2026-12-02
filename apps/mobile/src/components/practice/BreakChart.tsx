import { useState } from 'react';
import { Pressable, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { colours } from '../ui/colours.ts';
import { Disclosure } from '../ui/List.tsx';
import { Text } from '../ui/Text.tsx';

const W = 350;
const H = 160;
const PAD = { left: 28, right: 16, top: 12, bottom: 24 };

/** The best break in each programme week, as one line. Tap for a week's value; a table view too. */
export function BreakChart({ points }: { points: { week: number; best: number }[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [width, setWidth] = useState(W);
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
  const shown = selected === null ? null : points[selected];

  function pick(locationX: number) {
    const at = (locationX / width) * W;
    let nearest = 0;
    points.forEach((p, i) => {
      if (Math.abs(x(p.week) - at) < Math.abs(x(points[nearest]!.week) - at)) nearest = i;
    });
    setSelected(nearest === selected ? null : nearest);
  }

  return (
    <View>
      <Text className="text-sm text-mist">Best break each week</Text>
      <Pressable
        accessibilityRole="image"
        accessibilityLabel={`Best break each week, from ${first.best} in week ${first.week} to ${last.best} in week ${last.week}.`}
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
        onPress={(event) => pick(event.nativeEvent.locationX)}
        className="mt-2"
      >
        <Svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', aspectRatio: W / H }}>
          {ticks.map((tick) => (
            <Line
              key={`line ${tick}`}
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke={colours.line}
              strokeDasharray={tick === 0 ? undefined : [2, 4]}
            />
          ))}
          {ticks.map((tick) => (
            <SvgText
              key={`label ${tick}`}
              x={PAD.left - 6}
              y={y(tick) + 3.5}
              textAnchor="end"
              fontSize={10}
              fill={colours.mist}
            >
              {String(tick)}
            </SvgText>
          ))}
          <SvgText x={x(first.week)} y={H - 6} fontSize={10} fill={colours.mist} textAnchor="start">
            {`Week ${first.week}`}
          </SvgText>
          {points.length > 1 && (
            <SvgText x={x(last.week)} y={H - 6} fontSize={10} fill={colours.mist} textAnchor="end">
              {`Week ${last.week}`}
            </SvgText>
          )}
          <Polyline
            points={points.map((p) => `${x(p.week)},${y(p.best)}`).join(' ')}
            fill="none"
            stroke={colours.practice}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <Circle
            cx={x(last.week)}
            cy={y(last.best)}
            r={4}
            fill={colours.practice}
            stroke={colours.ink}
            strokeWidth={2}
          />
          {shown && (
            <>
              <Line
                x1={x(shown.week)}
                x2={x(shown.week)}
                y1={PAD.top}
                y2={H - PAD.bottom}
                stroke={colours.mist}
                opacity={0.6}
              />
              <Circle
                cx={x(shown.week)}
                cy={y(shown.best)}
                r={4}
                fill={colours.practice}
                stroke={colours.ink}
                strokeWidth={2}
              />
            </>
          )}
        </Svg>
        {shown && (
          <View
            pointerEvents="none"
            className="absolute top-0 bg-ice px-2.5 py-1.5"
            style={{ left: Math.min((x(shown.week) / W) * width + 8, width - 112) }}
          >
            <Text className="font-sans-semibold text-xs text-ink">Week {shown.week}</Text>
            <Text className="text-xs text-ink">
              Best break: <Text className="font-sans-bold text-xs text-ink">{shown.best}</Text>
            </Text>
          </View>
        )}
      </Pressable>
      <Disclosure
        className="mt-1"
        summary={<Text className="text-sm text-mist">Show as a table</Text>}
      >
        <View className="flex-row justify-between py-1">
          <Text className="text-sm text-mist">Week</Text>
          <Text className="text-sm text-mist">Best break</Text>
        </View>
        {points.map((p) => (
          <View key={p.week} className="flex-row justify-between border-t border-line py-1">
            <Text className="text-sm">{p.week}</Text>
            <Text className="text-sm">{p.best}</Text>
          </View>
        ))}
      </Disclosure>
    </View>
  );
}

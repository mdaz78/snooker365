import { describeStrike, type HowTo } from '@snooker365/shared';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Text } from '../ui/Text.tsx';

/** Where the tip meets the cue ball, as the player sees it. */
export function StrikePicture({ strike }: { strike: NonNullable<HowTo['strike']> }) {
  const x = 100 + strike.side * 80;
  const y = 100 - strike.height * 80;
  const words = describeStrike(strike);

  return (
    <View>
      <Svg
        viewBox="0 0 200 200"
        accessibilityRole="image"
        accessibilityLabel={`Strike: ${words}`}
        style={{ width: '100%', maxWidth: 150, aspectRatio: 1, alignSelf: 'center' }}
      >
        <Circle cx={100} cy={100} r={80} fill="#fff" />
        <Path
          d="M20 100H180M100 20V180"
          stroke="#9aa8a2"
          strokeWidth={2}
          strokeDasharray={[5, 5]}
        />
        {/* When either side will do, outline the mirror position too. */}
        {strike.eitherSide && (
          <Circle
            cx={100 - strike.side * 80}
            cy={y}
            r={13}
            fill="none"
            stroke="#b07d00"
            strokeWidth={3}
          />
        )}
        <Circle cx={x} cy={y} r={14} fill="#e0a100" stroke="#14201b" strokeWidth={3} />
      </Svg>
      <Text className="mt-2 text-center text-sm text-mist">{words}</Text>
    </View>
  );
}

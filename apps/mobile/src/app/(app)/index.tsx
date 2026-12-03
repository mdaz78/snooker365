import { useProgress } from '@snooker365/client';
import { currentWeek } from '@snooker365/shared';
import { View } from 'react-native';
import { Header } from '../../components/Header.tsx';
import { Screen } from '../../components/Screen.tsx';
import { Tag } from '../../components/Tag.tsx';
import { Headline, Text } from '../../components/Text.tsx';

/** Practice. For now it shows where you are; the week, sessions and drills come next. */
export default function PracticeScreen() {
  const { progress } = useProgress();
  return (
    <Screen>
      <Header />
      <View className="mt-7">
        <Tag>This week</Tag>
        <View className="border-l-4 border-gold bg-panel px-4 py-4">
          <Headline className="text-5xl">Week {currentWeek(progress)}</Headline>
        </View>
        <Text className="mt-4 text-mist">
          Sessions and drills are coming to the phone app next. They're on the website until then.
        </Text>
      </View>
    </Screen>
  );
}

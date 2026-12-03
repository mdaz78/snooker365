import { View } from 'react-native';
import { Header } from '../../components/Header.tsx';
import { Screen } from '../../components/Screen.tsx';
import { Text } from '../../components/Text.tsx';

/** Play. Games, friends and tournaments come to the phone app after Practice. */
export default function PlayScreen() {
  return (
    <Screen>
      <Header />
      <View className="mt-7">
        <Text className="text-mist">
          Games with friends are coming to the phone app soon. They're on the website until then.
        </Text>
      </View>
    </Screen>
  );
}

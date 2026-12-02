import { View } from 'react-native';
import { Header } from '../../../components/ui/Header.tsx';
import { Screen } from '../../../components/ui/Screen.tsx';
import { Text } from '../../../components/ui/Text.tsx';

/** Play. Games, friends and tournaments arrive in the next change. */
export default function PlayRoute() {
  return (
    <Screen>
      <Header />
      <View className="mt-7">
        <Text className="text-mist">Games with friends are coming to the phone app next.</Text>
      </View>
    </Screen>
  );
}

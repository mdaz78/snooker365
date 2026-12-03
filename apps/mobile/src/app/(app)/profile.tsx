import { useAuth } from '@snooker365/client';
import { View } from 'react-native';
import { BackHeader } from '../../components/BackHeader.tsx';
import { Button } from '../../components/Button.tsx';
import { Screen } from '../../components/Screen.tsx';
import { Headline, Text } from '../../components/Text.tsx';

export default function ProfileScreen() {
  const auth = useAuth();
  const name = auth.useSession().data?.user.name ?? '';
  return (
    <Screen>
      <BackHeader title="Profile" />
      <View className="mt-7 flex-row items-center gap-4">
        <View className="size-14 items-center justify-center bg-gold">
          <Text className="font-extrabold text-2xl text-ink">
            {name.trim().charAt(0).toUpperCase() || '?'}
          </Text>
        </View>
        <Headline className="flex-1 text-3xl">{name}</Headline>
      </View>
      <Button className="mt-8" onPress={() => void auth.signOut()}>
        Sign out
      </Button>
    </Screen>
  );
}

import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

/** A back button and the screen's title, on every screen but Practice and Play. */
export function BackHeader({ title }: { title: string }) {
  return (
    <View className="flex-row items-center gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        className="size-11 items-center justify-center bg-panel active:bg-line"
      >
        <ChevronLeft color="#eef2fa" size={24} />
      </Pressable>
      <Text accessibilityRole="header" className="font-bold text-lg text-ice">
        {title}
      </Text>
    </View>
  );
}

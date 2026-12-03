import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import Animated, { ReduceMotion, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from './Button.tsx';
import { Headline } from './Text.tsx';

/** A panel that slides up from the bottom over the screen. Close, a tap outside or Back close it. */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        <Pressable
          accessibilityLabel="Close"
          onPress={onClose}
          className="absolute inset-0 bg-black/60"
        />
        <Animated.View
          entering={SlideInDown.duration(350).reduceMotion(ReduceMotion.System)}
          accessibilityViewIsModal
          className="max-h-[88%] border-t border-line bg-ink px-5 pt-3"
          style={{ paddingBottom: insets.bottom + 24 }}
        >
          <View className="h-1 w-10 self-center rounded-full bg-line" />
          <View className="mt-3 flex-row items-center justify-between gap-4">
            <Headline className="text-2xl">{title}</Headline>
            <IconButton
              icon="close"
              label="Close"
              variant="quiet"
              size={44}
              iconSize={24}
              onPress={onClose}
            />
          </View>
          <ScrollView className="mt-4">{children}</ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

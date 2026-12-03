import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { IconButton } from './Button.tsx';
import { Text } from './Text.tsx';

/** The top of every screen below Practice or Play: a way back, and where you are. */
export function BackHeader({
  href,
  label,
  title,
  action,
  returnToPrevious = false,
}: {
  /** Where back goes, or where it goes when the screen was opened directly. */
  href: Href;
  /** Read out for the back button, such as "Back to week 3". */
  label: string;
  title?: string;
  action?: ReactNode;
  /** Go back to the screen this one was opened from, for screens reached from many places. */
  returnToPrevious?: boolean;
}) {
  function back() {
    if (returnToPrevious && router.canGoBack()) router.back();
    else router.dismissTo(href);
  }
  return (
    <View className="min-h-11 flex-row items-center gap-2">
      <IconButton
        icon="back"
        label={label}
        variant="quiet"
        size={44}
        iconSize={26}
        onPress={back}
        className="-ml-2"
      />
      <Text className="flex-1 text-sm text-mist">{title}</Text>
      {action}
    </View>
  );
}

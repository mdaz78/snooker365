import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * A screen's page: navy, inside the safe area, scrolling when taller than the phone. `footer` stays
 * pinned below the scrolling part, such as the live game bar.
 *
 * Uniwind styles only React Native's own views, so the safe area comes from insets on a plain
 * View: a class on SafeAreaView would be dropped and the page would have no height.
 */
export function Screen({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="flex-1 bg-ink"
      style={{ paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right }}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="grow px-4 pt-3 pb-12"
        >
          {children}
        </ScrollView>
        {footer && <View style={{ paddingBottom: insets.bottom }}>{footer}</View>}
      </KeyboardAvoidingView>
    </View>
  );
}

import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * A screen's page: navy, inside the safe area, scrolling when taller than the phone. `footer` stays
 * pinned below the scrolling part, such as the live game bar.
 */
export function Screen({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-ink">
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
        {footer && <View>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

import type { Platform } from '@snooker365/client';
import { addNetworkStateListener } from 'expo-network';
import { AppState } from 'react-native';

/** The phone's side of the shared state. An app is not closed with a warning, so there is none. */
export const phonePlatform: Platform = {
  // Only a backgrounded app stops refreshing. At startup the state can still be unknown.
  isVisible: () => AppState.currentState !== 'background',
  onReconnect(listener) {
    const subscription = addNetworkStateListener(({ isConnected }) => {
      if (isConnected) listener();
    });
    return () => subscription.remove();
  },
};

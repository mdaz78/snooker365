import { useLocalSearchParams } from 'expo-router';
import { InviteScreen } from '../../../screens/play/InviteScreen.tsx';

/** Opened by snooker365://invite/<code>, and later by web invite links. */
export default function InviteRoute() {
  const { code } = useLocalSearchParams<{ code: string }>();
  return <InviteScreen code={code} />;
}

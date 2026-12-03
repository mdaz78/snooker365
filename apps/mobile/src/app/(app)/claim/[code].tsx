import { useLocalSearchParams } from 'expo-router';
import { ClaimScreen } from '../../../screens/play/ClaimScreen.tsx';

/** Opened by a guest player's link, sent by whoever scored their games. */
export default function ClaimRoute() {
  const { code } = useLocalSearchParams<{ code: string }>();
  return <ClaimScreen code={code} />;
}

import { useLocalSearchParams } from 'expo-router';
import { FinishScreen } from '../../../../../../screens/practice/FinishScreen.tsx';

export default function FinishRoute() {
  const { week, sessionId } = useLocalSearchParams<{ week: string; sessionId: string }>();
  return <FinishScreen week={Number(week)} sessionId={sessionId} />;
}

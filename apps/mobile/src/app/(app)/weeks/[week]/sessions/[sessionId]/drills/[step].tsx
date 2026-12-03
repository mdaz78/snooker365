import { useLocalSearchParams } from 'expo-router';
import { DrillScreen } from '../../../../../../../screens/practice/DrillScreen.tsx';

export default function DrillRoute() {
  const { week, sessionId, step } = useLocalSearchParams<{
    week: string;
    sessionId: string;
    step: string;
  }>();
  return <DrillScreen week={Number(week)} sessionId={sessionId} step={Number(step)} />;
}

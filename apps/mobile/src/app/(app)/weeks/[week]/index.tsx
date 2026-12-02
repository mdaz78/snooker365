import { useLocalSearchParams } from 'expo-router';
import { WeekScreen } from '../../../../screens/practice/WeekScreen.tsx';

export default function WeekRoute() {
  const { week } = useLocalSearchParams<{ week: string }>();
  return <WeekScreen number={Number(week)} />;
}

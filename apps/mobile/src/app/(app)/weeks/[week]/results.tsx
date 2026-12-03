import { useLocalSearchParams } from 'expo-router';
import { ResultsScreen } from '../../../../screens/practice/ResultsScreen.tsx';

export default function ResultsRoute() {
  const { week } = useLocalSearchParams<{ week: string }>();
  return <ResultsScreen week={Number(week)} />;
}

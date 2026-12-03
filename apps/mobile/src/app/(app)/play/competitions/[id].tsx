import { useLocalSearchParams } from 'expo-router';
import { CompetitionScreen } from '../../../../screens/play/CompetitionScreen.tsx';

export default function CompetitionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CompetitionScreen key={id} id={id} />;
}

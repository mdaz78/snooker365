import { useLocalSearchParams } from 'expo-router';
import { GameScreen } from '../../../../screens/play/GameScreen.tsx';

export default function GameRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // A new game is a new scoreboard, with nothing carried over.
  return <GameScreen key={id} id={id} />;
}

import { MatchStatsPanel } from '../../components/play/MatchStatsPanel.tsx';
import { ProfileScreen } from '../../screens/ProfileScreen.tsx';

export default function ProfileRoute() {
  return <ProfileScreen matches={(me) => <MatchStatsPanel me={me} />} />;
}

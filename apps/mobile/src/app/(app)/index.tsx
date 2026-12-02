import { useProgress } from '@snooker365/client';
import { currentWeek, weekPath } from '@snooker365/shared';
import { Redirect } from 'expo-router';

/** Opens the first unfinished week. */
export default function CurrentWeek() {
  const { progress } = useProgress();
  return <Redirect href={weekPath(currentWeek(progress))} />;
}

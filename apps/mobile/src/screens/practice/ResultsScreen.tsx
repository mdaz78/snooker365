import { forgetCountdowns, useApi, useLoad, useProgress } from '@snooker365/client';
import {
  buildReport,
  isWeekNumber,
  weekPath,
  weeksWithResults,
  type Week,
  type WeekSummary,
} from '@snooker365/shared';
import * as Clipboard from 'expo-clipboard';
import { Redirect, router } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { BackHeader } from '../../components/ui/BackHeader.tsx';
import { Button } from '../../components/ui/Button.tsx';
import { Entrance } from '../../components/ui/Entrance.tsx';
import { LoadState } from '../../components/ui/LoadState.tsx';
import { Screen } from '../../components/ui/Screen.tsx';
import { Headline, Text } from '../../components/ui/Text.tsx';

/** Loads the programme summary and every week with results, for the report and the stats. */
export function useWeeksWithResults() {
  const api = useApi();
  const { progress } = useProgress();
  // A string, so the loader only changes when the list of weeks does.
  const numbers = weeksWithResults(progress).join();
  const load = useCallback(() => {
    const withResults = numbers.split(',').filter(Boolean).map(Number);
    return Promise.all([api.listWeeks(), Promise.all(withResults.map((n) => api.getWeek(n)))]);
  }, [api, numbers]);
  return useLoad(load);
}

/** All results as text to share, and the option to start the current week again. */
export function ResultsScreen({ week }: { week: number }) {
  const { data, failed, retry } = useWeeksWithResults();
  if (!isWeekNumber(week)) return <Redirect href="/" />;

  return (
    <Screen>
      <BackHeader href={weekPath(week)} label="Back" returnToPrevious />
      <Entrance>
        <Headline className="mt-6 text-[40px] leading-[42px]">Results and notes</Headline>
      </Entrance>
      {data ? (
        <Report summaries={data[0]} weeks={data[1]} />
      ) : (
        <LoadState failed={failed} onRetry={retry} />
      )}
      <View className="mt-10 border-t border-line pt-6">
        <ResetWeek week={week} />
      </View>
    </Screen>
  );
}

function Report({ summaries, weeks }: { summaries: WeekSummary[]; weeks: Week[] }) {
  const { progress } = useProgress();
  const report = buildReport(summaries, weeks, progress);
  const [message, setMessage] = useState('');

  async function copy() {
    await Clipboard.setStringAsync(report);
    setMessage('Copied.');
  }

  return (
    <>
      <Text className="mt-2 text-mist">Share them with your coach.</Text>
      <View
        accessibilityLabel="Results report"
        className="mt-5 border border-line bg-panel px-4 py-3"
      >
        <Text selectable className="text-sm leading-relaxed" style={{ fontFamily: 'Menlo' }}>
          {report}
        </Text>
      </View>
      <Button
        variant="primary"
        className="mt-4"
        textClassName="text-lg"
        icon="copy"
        onPress={() => void copy()}
      >
        Copy results
      </Button>
      <Text accessibilityLiveRegion="polite" className="mt-2 min-h-5 text-sm text-mist">
        {message}
      </Text>
    </>
  );
}

/** Takes two taps, because it cannot be undone. */
function ResetWeek({ week }: { week: number }) {
  const { resetWeek } = useProgress();
  const [confirming, setConfirming] = useState(false);

  function reset() {
    if (!confirming) return setConfirming(true);
    forgetCountdowns(`w${week}.`);
    resetWeek(week);
    router.dismissTo(weekPath(week));
  }

  return (
    <Button
      variant={confirming ? 'primary' : 'secondary'}
      icon={confirming ? 'erase' : 'reset'}
      onPress={reset}
    >
      {confirming ? `Tap again to erase week ${week}` : `Reset week ${week} only`}
    </Button>
  );
}

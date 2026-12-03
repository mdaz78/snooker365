import { useAuth, useIsGuest, useProgress } from '@snooker365/client';
import {
  TOTAL_WEEKS,
  WEEKS_PER_PHASE,
  currentWeek,
  phaseOfWeek,
  practiceStats,
  resultsPath,
  weekPath,
  type Week,
  type WeekSummary,
} from '@snooker365/shared';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { KeepProgress } from '../components/KeepProgress.tsx';
import { BreakChart } from '../components/practice/BreakChart.tsx';
import { BackHeader } from '../components/ui/BackHeader.tsx';
import { HighestBreakInput } from '../components/onboarding/HighestBreakInput.tsx';
import { Button, IconButton } from '../components/ui/Button.tsx';
import { cn } from '../components/ui/cn.ts';
import { Entrance } from '../components/ui/Entrance.tsx';
import { LinkRow, List } from '../components/ui/List.tsx';
import { Milestones } from '../components/ui/Milestones.tsx';
import { LoadState } from '../components/ui/LoadState.tsx';
import { Screen } from '../components/ui/Screen.tsx';
import { Segmented } from '../components/ui/Segmented.tsx';
import { Sheet } from '../components/ui/Sheet.tsx';
import { Stat, StatRow } from '../components/ui/Stat.tsx';
import { Tag } from '../components/ui/Tag.tsx';
import { Text } from '../components/ui/Text.tsx';
import { useWeeksWithResults } from './practice/ResultsScreen.tsx';

/**
 * Who you are, how your practice is going, and the way out. `matches` draws the Matches tab;
 * without it only practice is shown.
 */
export function ProfileScreen({ matches }: { matches?: (me: string) => ReactNode }) {
  const { progress } = useProgress();
  const { data, failed, retry } = useWeeksWithResults();
  const week = currentWeek(progress);
  const [tab, setTab] = useState<'practice' | 'matches'>('practice');
  const me = useAuth().useSession().data?.user.id ?? '';

  return (
    <Screen>
      <BackHeader href={weekPath(week)} label="Back" returnToPrevious />
      <Identity />
      {matches && (
        <View className="mt-6">
          <Segmented
            options={[
              { value: 'practice', label: 'Practice' },
              { value: 'matches', label: 'Matches' },
            ]}
            value={tab}
            onChange={setTab}
          />
        </View>
      )}
      {tab === 'matches' && matches ? (
        matches(me)
      ) : data ? (
        <Stats summaries={data[0]} weeks={data[1]} week={week} />
      ) : (
        <LoadState failed={failed} onRetry={retry} />
      )}
    </Screen>
  );
}

function Identity() {
  const auth = useAuth();
  const name = auth.useSession().data?.user.name ?? '';
  const guest = useIsGuest();
  // A guest who leaves cannot come back to what they did, so leaving takes two taps.
  const [leaving, setLeaving] = useState(false);

  return (
    <>
      <View className="mt-3 flex-row items-center gap-3">
        <View className="size-12 items-center justify-center bg-gold">
          <Text className="font-sans-extrabold text-xl text-ink">
            {name.trim().charAt(0).toUpperCase() || '?'}
          </Text>
        </View>
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          className="flex-1 font-sans-bold text-xl tracking-tight"
        >
          {name}
        </Text>
        {guest && leaving ? (
          <Button
            variant="primary"
            className="min-h-10 px-3"
            textClassName="text-sm"
            onPress={() => void auth.signOut()}
          >
            Leave and lose progress
          </Button>
        ) : (
          <IconButton
            icon="signOut"
            label={guest ? 'Leave guest mode' : 'Sign out'}
            variant="quiet"
            onPress={() => (guest ? setLeaving(true) : void auth.signOut())}
          />
        )}
      </View>
      {guest && (
        <View className="mt-5">
          <KeepProgress>
            Your progress is kept on this phone only. Sign in to keep it for good, on any device.
            Nothing you've done is lost.
          </KeepProgress>
        </View>
      )}
    </>
  );
}

/** The break the player's targets are set from, and a way to change it. */
function TargetsFrom() {
  const { progress, saveHighestBreak } = useProgress();
  const saved = progress.highestBreak ?? 0;
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(saved);

  return (
    <View className="mt-2 flex-row items-center justify-between gap-4 bg-panel px-4 py-3">
      <Text className="flex-1">
        Targets set from a break of{' '}
        <Text className="font-sans-extrabold">{saved || 'not sure'}</Text>
      </Text>
      <Button
        variant="quiet"
        onPress={() => {
          setValue(saved);
          setOpen(true);
        }}
      >
        Change
      </Button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Your highest break">
        <Text className="text-mist">
          Your break targets follow this number, including weeks you've already played.
        </Text>
        <View className="mt-6">
          <HighestBreakInput value={value} onChange={setValue} />
        </View>
        <Button
          variant="primary"
          className="mt-8"
          onPress={() => {
            saveHighestBreak(value);
            setOpen(false);
          }}
        >
          Save
        </Button>
      </Sheet>
    </View>
  );
}

function Stats({
  summaries,
  weeks,
  week,
}: {
  summaries: WeekSummary[];
  weeks: Week[];
  week: number;
}) {
  const { progress } = useProgress();
  const stats = practiceStats(summaries, weeks, progress);
  const bestWeek = stats.breaksByWeek.find((w) => w.best === stats.bestBreak)?.week;
  const gateWeek = (phaseOfWeek(week) + 1) * WEEKS_PER_PHASE;
  const goal = summaries.find((w) => w.number === gateWeek)?.breakTarget;
  const hours = Math.round((stats.minutesPractised / 60) * 10) / 10;

  return (
    <>
      <View className="mt-7" accessibilityLabel="Highest break">
        <Entrance>
          <Tag>Highest break</Tag>
        </Entrance>
        <Entrance index={1} className="flex-row bg-ice">
          <View className="flex-1 px-4 py-3">
            <Text className="font-sans-semibold text-sm text-ink/60">In practice</Text>
            <Text className="mt-1 font-sans-extrabold text-6xl leading-[64px] tracking-tighter text-ink">
              {stats.bestBreak ?? '–'}
            </Text>
            <Text className="mt-1 text-xs text-ink/60">
              {bestWeek ? `Week ${bestWeek}` : 'Log a break in session 3'}
            </Text>
          </View>
          <View className="flex-1 border-l border-ink/10 px-4 py-3">
            <Text className="font-sans-semibold text-sm text-ink/60">Goal by week {gateWeek}</Text>
            <Text className="mt-1 font-sans-extrabold text-6xl leading-[64px] tracking-tighter text-ink/70">
              {goal ?? '–'}
            </Text>
          </View>
        </Entrance>
        <TargetsFrom />
      </View>

      {stats.breaksByWeek.length > 1 && (
        <Entrance index={2} className="mt-7">
          <BreakChart points={stats.breaksByWeek} />
        </Entrance>
      )}

      <View className="mt-8">
        <View className="flex-row items-baseline justify-between">
          <Text accessibilityRole="header" className="text-sm text-mist">
            Programme
          </Text>
          <Text className="text-sm">
            Week {week} of {TOTAL_WEEKS}
          </Text>
        </View>
        <View className="mt-2 h-1.5 bg-line">
          <View
            className="h-full bg-gold"
            style={{ width: `${(stats.weeksDone / TOTAL_WEEKS) * 100}%` }}
          />
        </View>
        <StatRow className="mt-5">
          <Stat icon="sessions" label="Sessions" value={stats.sessionsDone} />
          <Stat icon="hours" label="Hours" value={hours} />
          <Stat
            icon="test"
            label="Tests"
            value={`${stats.testsPassed}/${stats.testsTaken}`}
            accent
          />
        </StatRow>
      </View>

      <View className="mt-8">
        <Text accessibilityRole="header" className="text-sm text-mist">
          Breaks in practice
        </Text>
        <Milestones milestones={stats.breakMilestones} />
      </View>

      {stats.bestDrills.length > 0 && (
        <View className="mt-8">
          <Text accessibilityRole="header" className="mb-2 text-sm text-mist">
            Best drill scores
          </Text>
          <List>
            {stats.bestDrills.map((drill, index) => (
              <View
                key={drill.name}
                className={cn(
                  'flex-row justify-between gap-4 py-3',
                  index > 0 && 'border-t border-line',
                )}
              >
                <Text className="flex-1">{drill.name}</Text>
                <Text className="font-sans-extrabold">
                  {drill.value} of {drill.max}
                </Text>
              </View>
            ))}
          </List>
        </View>
      )}

      <List className="mt-10">
        <LinkRow href={resultsPath(week)} icon="results">
          Results
        </LinkRow>
      </List>
    </>
  );
}

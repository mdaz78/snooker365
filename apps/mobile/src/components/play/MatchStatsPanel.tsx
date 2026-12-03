import { useApi, useLoad } from '@snooker365/client';
import { firstName, playPath, type MatchStats } from '@snooker365/shared';
import { router } from 'expo-router';
import { useCallback } from 'react';
import { View } from 'react-native';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { cn } from '../ui/cn.ts';
import { Entrance } from '../ui/Entrance.tsx';
import { LoadState } from '../ui/LoadState.tsx';
import { Milestones } from '../ui/Milestones.tsx';
import { Stat, StatRow } from '../ui/Stat.tsx';
import { Tag } from '../ui/Tag.tsx';
import { Text } from '../ui/Text.tsx';
import { GameList } from './GameList.tsx';

/** Your record in games against friends: breaks, results, form, rivals and history. */
export function MatchStatsPanel({ me }: { me: string }) {
  const api = useApi();
  const load = useCallback(() => api.getMatchStats(), [api]);
  const { data, failed, retry } = useLoad(load);
  if (!data) return <LoadState failed={failed} onRetry={retry} />;
  if (data.played === 0 && data.highBreak === 0) {
    return (
      <Entrance className="mt-7">
        <Text className="text-mist">Your record starts with your first game against a friend.</Text>
        <Button
          variant="primary"
          icon="play"
          className="mt-5"
          textClassName="text-lg"
          onPress={() => router.replace(playPath)}
        >
          Play
        </Button>
      </Entrance>
    );
  }
  return <Stats stats={data} me={me} />;
}

function Stats({ stats, me }: { stats: MatchStats; me: string }) {
  const winRate = stats.played ? Math.round((stats.won / stats.played) * 100) : 0;
  return (
    <>
      <View accessibilityLabel="Record in matches" className="mt-7">
        <Entrance>
          <Tag>Record</Tag>
        </Entrance>
        <Entrance index={1} className="flex-row bg-ice">
          <View className="flex-1 px-4 py-3">
            <Text className="font-sans-semibold text-sm text-ink/60">Highest break</Text>
            <Text className="mt-1 font-sans-extrabold text-6xl leading-[64px] tracking-tighter text-ink">
              {stats.highBreak || '–'}
            </Text>
          </View>
          <View className="flex-1 border-l border-ink/10 px-4 py-3">
            <Text className="font-sans-semibold text-sm text-ink/60">Won</Text>
            <Text
              accessibilityLabel={`Won ${stats.won} of ${stats.played}`}
              className="mt-1 font-sans-extrabold text-6xl leading-[64px] tracking-tighter text-ink"
            >
              {stats.won}
              <Text className="font-sans-extrabold text-2xl text-ink/50">/{stats.played}</Text>
            </Text>
          </View>
        </Entrance>
      </View>

      {stats.form.length > 0 && (
        <View className="mt-8">
          <Text accessibilityRole="header" className="text-sm text-mist">
            Form, latest first
          </Text>
          <View className="mt-2 flex-row gap-1.5">
            {stats.form.map((result, i) => (
              <View
                key={i}
                accessible
                accessibilityLabel={result === 'won' ? 'Won' : 'Lost'}
                className={cn(
                  'size-10 items-center justify-center',
                  result === 'won' ? 'bg-gold' : 'bg-panel',
                )}
              >
                <Text
                  className={cn('font-sans-extrabold', result === 'won' ? 'text-ink' : 'text-mist')}
                >
                  {result === 'won' ? 'W' : 'L'}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <StatRow className="mt-8">
        <Stat icon="play" label="Played" value={stats.played} />
        <Stat icon="trophy" label="Win rate" value={`${winRate}%`} accent />
        <Stat icon="goal" label="Frames" value={`${stats.framesWon}–${stats.framesLost}`} />
      </StatRow>

      <View className="mt-8">
        <Text accessibilityRole="header" className="text-sm text-mist">
          Breaks in matches
        </Text>
        <Milestones milestones={stats.breakMilestones} />
      </View>

      {stats.headToHead.length > 0 && (
        <View className="mt-8">
          <Text accessibilityRole="header" className="text-sm text-mist">
            Head to head
          </Text>
          <View className="mt-2 border-y border-line">
            {stats.headToHead.map(({ opponent, won, lost }, index) => (
              <View
                key={opponent.id}
                className={cn(
                  'min-h-14 flex-row items-center gap-3 py-2',
                  index > 0 && 'border-t border-line',
                )}
              >
                <Avatar player={opponent} size={36} />
                <Text numberOfLines={1} className="min-w-0 flex-1 font-sans-semibold">
                  {opponent.name}
                </Text>
                <Text
                  accessibilityLabel={`You won ${won}, ${firstName(opponent.name)} won ${lost}`}
                  className="font-sans-extrabold text-xl"
                >
                  <Text className={cn('font-sans-extrabold text-xl', won > lost && 'text-gold')}>
                    {won}
                  </Text>
                  –{lost}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <GameList title="History" games={stats.history} me={me} />
    </>
  );
}

import { useApi, useLoad, useProgress } from '@snooker365/client';
import {
  PHASES,
  TOTAL_WEEKS,
  WEEKS_PER_PHASE,
  bestBreak,
  completedSessions,
  currentWeek,
  drillPath,
  isWeekComplete,
  isWeekNumber,
  passMarks,
  phaseOfWeek,
  resultsPath,
  scoreKey,
  sessionKey,
  testResult,
  weekPath,
  type Progress,
  type Session,
  type Week,
  type WeekSummary,
} from '@snooker365/shared';
import { Redirect, router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { cn } from '../../components/ui/cn.ts';
import { colours } from '../../components/ui/colours.ts';
import { Entrance } from '../../components/ui/Entrance.tsx';
import { Header } from '../../components/ui/Header.tsx';
import { Icon } from '../../components/ui/Icon.tsx';
import { Disclosure, LinkRow, List } from '../../components/ui/List.tsx';
import { LoadState } from '../../components/ui/LoadState.tsx';
import { LowerThird } from '../../components/ui/LowerThird.tsx';
import { PrimaryAction } from '../../components/ui/PrimaryAction.tsx';
import { Screen } from '../../components/ui/Screen.tsx';
import { Sheet } from '../../components/ui/Sheet.tsx';
import { Stat, StatRow } from '../../components/ui/Stat.tsx';
import { Tag } from '../../components/ui/Tag.tsx';
import { Headline, Text } from '../../components/ui/Text.tsx';

export function WeekScreen({ number }: { number: number }) {
  const api = useApi();
  const load = useCallback(
    () => Promise.all([api.listWeeks(), api.getWeek(number)]),
    [api, number],
  );
  const { data, failed, retry } = useLoad(load);

  if (!isWeekNumber(number)) return <Redirect href="/" />;
  if (!data) {
    return (
      <Screen>
        <Header />
        <LoadState failed={failed} onRetry={retry} />
      </Screen>
    );
  }
  const [weeks, week] = data;
  return <WeekOverview key={week.number} weeks={weeks} week={week} />;
}

const minutesOf = (session: Session) => session.drills.reduce((sum, d) => sum + d.minutes, 0);

function WeekOverview({ weeks, week }: { weeks: WeekSummary[]; week: Week }) {
  const { progress } = useProgress();
  const [showWeeks, setShowWeeks] = useState(false);
  const isDone = (session: Session) =>
    progress.sessions[sessionKey(week.number, session.id)]?.completed === true;
  const done = completedSessions(week.number, progress);

  return (
    <Screen>
      <Header />

      <View className="mt-7">
        <LowerThird
          caption={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Week ${week.number} of ${TOTAL_WEEKS}${week.isTestWeek ? ', gate test' : ''}. Show all weeks`}
              onPress={() => setShowWeeks(true)}
            >
              <Tag icon="down">
                {`Week ${week.number} of ${TOTAL_WEEKS}${week.isTestWeek ? ', gate test' : ''}`}
              </Tag>
            </Pressable>
          }
        >
          <Headline className="text-[40px] leading-[42px]">{week.title}</Headline>
          <View
            accessible
            accessibilityLabel={`${done} of ${week.sessions.length} sessions done`}
            className="mt-5 flex-row gap-1"
          >
            {week.sessions.map((session) => (
              <View
                key={session.id}
                className={cn('h-1 flex-1', isDone(session) ? 'bg-gold' : 'bg-line')}
              />
            ))}
          </View>
        </LowerThird>
      </View>

      <View className="mt-4">
        <NextUp week={week} weeks={weeks} isDone={isDone} />
      </View>

      <Entrance index={3} className="mt-8">
        <Targets weeks={weeks} week={week.number} />
      </Entrance>

      <Text className="mt-8 mb-1 text-sm text-mist">This week</Text>
      <SessionList week={week} isDone={isDone} />

      <WeeklyTest week={week} />
      <List className="-mt-px">
        <LinkRow href={resultsPath(week.number)} icon="results">
          Results
        </LinkRow>
      </List>

      <Sheet open={showWeeks} onClose={() => setShowWeeks(false)} title="All weeks">
        <AllWeeks
          weeks={weeks}
          selected={week.number}
          onPick={(number) => {
            setShowWeeks(false);
            if (number !== week.number) router.replace(weekPath(number));
          }}
        />
      </Sheet>
    </Screen>
  );
}

/** Resume at the first drill without a score. */
function startStep(week: Week, session: Session, progress: Progress, done: boolean) {
  const unlogged = session.drills.findIndex(
    (drill) => progress.scores[scoreKey(week.number, session.id, drill.id)] === undefined,
  );
  return done || unlogged < 0 ? 1 : unlogged + 1;
}

/** The one main action: the next session, or the next week once this one is done. */
function NextUp({
  week,
  weeks,
  isDone,
}: {
  week: Week;
  weeks: WeekSummary[];
  isDone: (session: Session) => boolean;
}) {
  const { progress } = useProgress();
  const session = week.sessions.find((s) => !isDone(s));

  if (!session) {
    const next = weeks.find((w) => w.number === week.number + 1);
    if (!next) return <Text className="text-mist">You've finished the programme.</Text>;
    return (
      <PrimaryAction
        href={weekPath(next.number)}
        detail={`Week ${week.number} done`}
        detailIcon="tick"
        label={next.title}
        cta={`Week ${next.number}`}
        ctaIcon="arrow"
      />
    );
  }

  const step = startStep(week, session, progress, false);
  const cta = step > 1 ? 'Continue' : 'Start';
  return (
    <PrimaryAction
      href={drillPath(week.number, session.id, step)}
      number={week.sessions.indexOf(session) + 1}
      detail={`${minutesOf(session)} min`}
      detailIcon="hours"
      label={session.title}
      cta={cta}
      accessibilityLabel={`Next session, ${session.title}, ${minutesOf(session)} minutes. ${cta}`}
    />
  );
}

function Targets({ weeks, week }: { weeks: WeekSummary[]; week: number }) {
  const { progress } = useProgress();
  const gateWeek = (phaseOfWeek(week) + 1) * WEEKS_PER_PHASE;
  const target = weeks.find((w) => w.number === gateWeek)?.breakTarget;

  return (
    <StatRow>
      <Stat icon="trophy" label="Best break" value={bestBreak(weeks, progress) ?? '–'} />
      <Stat icon="goal" label={`Week ${gateWeek} goal`} value={target ?? '–'} accent />
    </StatRow>
  );
}

function SessionList({ week, isDone }: { week: Week; isDone: (session: Session) => boolean }) {
  const { progress } = useProgress();

  return (
    <View>
      {week.sessions.map((session, index) => {
        const done = isDone(session);
        return (
          <Pressable
            key={session.id}
            accessibilityRole="link"
            accessibilityLabel={`${session.title}${done ? ', done' : `, ${minutesOf(session)} minutes`}`}
            onPress={() =>
              router.push(
                drillPath(week.number, session.id, startStep(week, session, progress, done)),
              )
            }
            className={cn(
              'min-h-12 flex-row items-center gap-4 py-3',
              index > 0 && 'border-t border-line',
            )}
          >
            {done ? (
              <Icon name="tick" colour={colours.gold} />
            ) : (
              <Text className="w-5 text-center font-sans-bold text-sm">{index + 1}</Text>
            )}
            <Text className={cn('flex-1', done && 'text-mist')}>{session.title}</Text>
            {!done && (
              <View className="flex-row items-center gap-1">
                <Icon name="hours" size={14} colour={colours.mist} />
                <Text className="text-sm text-mist">{minutesOf(session)}m</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const resultStyle = {
  Passed: 'text-gold',
  'Not yet': 'text-red',
  'Not taken': 'text-mist',
} as const;

function WeeklyTest({ week }: { week: Week }) {
  const { progress } = useProgress();
  const result = testResult(week, progress);

  return (
    <View className="border-t border-line">
      <Disclosure
        defaultOpen={result !== 'Not taken'}
        summary={
          <View className="flex-row items-center gap-3">
            <Icon name="test" colour={colours.mist} />
            <Text>{week.isTestWeek ? 'Gate test' : 'Weekly test'}</Text>
            <Text className={cn('font-sans-semibold', resultStyle[result])}>{result}</Text>
          </View>
        }
      >
        <View className="gap-2">
          {passMarks(week).map((mark) => (
            <Text key={mark} className="text-sm text-mist">
              {mark}
            </Text>
          ))}
        </View>
        {result === 'Not yet' && (
          <Text className="mt-3 font-sans-semibold">Repeat this week before moving on.</Text>
        )}
      </Disclosure>
    </View>
  );
}

/** Every phase and week, with where you are. */
function AllWeeks({
  weeks,
  selected,
  onPick,
}: {
  weeks: WeekSummary[];
  selected: number;
  onPick: (week: number) => void;
}) {
  const { progress } = useProgress();
  const current = currentWeek(progress);

  return (
    <View className="gap-7">
      {PHASES.map((name, phase) => {
        const first = phase * WEEKS_PER_PHASE + 1;
        const numbers = Array.from({ length: WEEKS_PER_PHASE }, (_, i) => first + i);
        const gate = weeks.find((w) => w.number === first + WEEKS_PER_PHASE - 1);
        return (
          <View key={name} accessibilityLabel={name}>
            <View className="flex-row items-baseline justify-between gap-3">
              <Text className="font-sans-bold">{name}</Text>
              {gate?.breakTarget && (
                <View
                  accessible
                  accessibilityLabel={`Gate goal: break of ${gate.breakTarget}`}
                  className="flex-row items-center gap-1.5"
                >
                  <Icon name="goal" size={16} colour={colours.mist} />
                  <Text className="text-sm text-mist">{gate.breakTarget}</Text>
                </View>
              )}
            </View>
            <View className="mt-2 flex-row flex-wrap gap-1">
              {numbers.map((number) => {
                const done = isWeekComplete(number, progress);
                const isGate = number % WEEKS_PER_PHASE === 0;
                const isSelected = number === selected;
                return (
                  <Pressable
                    key={number}
                    accessibilityRole="link"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`Week ${number}${done ? ', done' : ''}${isGate ? ', gate test' : ''}${number === current ? ', current' : ''}`}
                    onPress={() => onPick(number)}
                    style={{ width: '13.4%' }}
                    className={cn(
                      'h-10 items-center justify-center',
                      isSelected
                        ? 'border-2 border-gold bg-ice'
                        : done
                          ? 'bg-gold'
                          : isGate
                            ? 'border border-red'
                            : 'bg-panel',
                    )}
                  >
                    <Text
                      className={cn(
                        'font-sans-semibold text-sm',
                        isSelected || done ? 'text-ink' : isGate ? 'text-ice' : 'text-mist',
                      )}
                    >
                      {number}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}

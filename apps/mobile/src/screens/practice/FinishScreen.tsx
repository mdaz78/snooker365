import { useProgress } from '@snooker365/client';
import {
  DIFFICULTIES,
  formatScore,
  scoreKey,
  sessionKey,
  weekPath,
  type Difficulty,
} from '@snooker365/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { BackHeader } from '../../components/ui/BackHeader.tsx';
import { Button, IconButton } from '../../components/ui/Button.tsx';
import { cn } from '../../components/ui/cn.ts';
import { colours } from '../../components/ui/colours.ts';
import { Entrance } from '../../components/ui/Entrance.tsx';
import { Screen } from '../../components/ui/Screen.tsx';
import { Choice } from '../../components/ui/Segmented.tsx';
import { Headline, Text } from '../../components/ui/Text.tsx';
import { SessionRoute, type SessionContext } from './SessionRoute.tsx';

export function FinishScreen({ week, sessionId }: { week: number; sessionId: string }) {
  return (
    <SessionRoute week={week} sessionId={sessionId}>
      {(context) => <FinishView {...context} />}
    </SessionRoute>
  );
}

const field = 'mt-2 border border-line bg-panel px-4 py-3 font-sans text-[15px] text-ice';

function FinishView({ week, session, sessionNumber }: SessionContext) {
  const { progress, saveSessionLog } = useProgress();
  const saved = progress.sessions[sessionKey(week.number, session.id)];
  const [minutes, setMinutes] = useState(saved?.minutes?.toString() ?? '');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(saved?.difficulty ?? null);
  const [notes, setNotes] = useState(saved?.notes ?? '');

  const results = session.drills.map((drill) => ({
    drill,
    value: progress.scores[scoreKey(week.number, session.id, drill.id)],
  }));
  const missing = results.filter(({ value }) => value === undefined).length;

  function save() {
    saveSessionLog(week.number, session.id, {
      completed: true,
      minutes: minutes === '' ? null : Math.min(600, Math.max(0, Math.round(Number(minutes)))),
      difficulty,
      notes,
    });
    router.dismissTo(weekPath(week.number));
  }

  return (
    <Screen>
      <BackHeader
        href={weekPath(week.number)}
        label={`Back to week ${week.number}`}
        title={`Session ${sessionNumber}`}
      />
      <Entrance>
        <Headline className="mt-6 text-[40px] leading-[42px]">How was it?</Headline>
      </Entrance>

      <Entrance index={1} className="mt-6">
        <View accessibilityLabel="Scores" className="bg-ice">
          {results.map(({ drill, value }, index) => (
            <View
              key={drill.id}
              className={cn(
                'flex-row items-center justify-between gap-4 px-4 py-3',
                index > 0 && 'border-t border-ink/10',
              )}
            >
              <Text className="flex-1 text-ink">{drill.name}</Text>
              <Text
                className={cn('text-ink', value === undefined ? 'text-ink/50' : 'font-sans-bold')}
              >
                {formatScore(drill, value)}
              </Text>
            </View>
          ))}
        </View>
        {missing > 0 && (
          <Text className="mt-2 text-sm text-mist">
            {missing} not logged. Tap Back to add {missing === 1 ? 'it' : 'them'}.
          </Text>
        )}
      </Entrance>

      <View className="mt-8 gap-6">
        <View>
          <Text className="text-sm text-mist">Minutes taken</Text>
          <TextInput
            accessibilityLabel="Minutes taken"
            keyboardType="number-pad"
            returnKeyType="done"
            value={minutes}
            onChangeText={(text) => setMinutes(text.replace(/\D/g, '').slice(0, 3))}
            className={field}
          />
        </View>
        <View>
          <Text className="text-sm text-mist">Difficulty</Text>
          <View className="mt-2 flex-row gap-2">
            {DIFFICULTIES.map((option) => (
              <Choice
                key={option}
                label={option}
                selected={difficulty === option}
                onPress={() => setDifficulty(option)}
                className="flex-1"
                textClassName="text-sm"
              />
            ))}
          </View>
        </View>
        <View>
          <Text className="text-sm text-mist">What was unclear or missing?</Text>
          <TextInput
            accessibilityLabel="What was unclear or missing?"
            multiline
            maxLength={2000}
            value={notes}
            onChangeText={setNotes}
            placeholderTextColor={colours.mist}
            className={cn(field, 'min-h-28')}
            style={{ textAlignVertical: 'top' }}
          />
        </View>
        <View className="flex-row gap-3">
          <IconButton icon="back" label="Back" onPress={() => router.back()} />
          <Button
            variant="primary"
            className="flex-1"
            textClassName="text-lg"
            icon="tick"
            iconAfter
            onPress={save}
          >
            Save session
          </Button>
        </View>
      </View>
    </Screen>
  );
}

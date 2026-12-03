import { useProgress } from '@snooker365/client';
import { BASELINE_BREAK } from '@snooker365/shared';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { HighestBreakInput } from '../components/onboarding/HighestBreakInput.tsx';
import { Button } from '../components/ui/Button.tsx';
import { cn } from '../components/ui/cn.ts';
import { Entrance } from '../components/ui/Entrance.tsx';
import { Screen } from '../components/ui/Screen.tsx';
import { Headline, Text } from '../components/ui/Text.tsx';

const INTRO: { title: string; body: ReactNode }[] = [
  {
    title: '52 weeks to a century',
    body: (
      <Text className="text-lg">
        Three sessions a week, each under an hour. The programme starts from a 15 to 20 break and
        builds towards a hundred.
      </Text>
    ),
  },
  {
    title: 'How a session works',
    body: (
      <View className="gap-3">
        <Text className="text-lg">Warm up, then work through the drills one at a time.</Text>
        <Text className="text-lg">Each drill shows the table, how to play it, and a timer.</Text>
        <Text className="text-lg">
          Log what you made. The third session each week ends with a short test.
        </Text>
      </View>
    ),
  },
  {
    title: 'Play your friends',
    body: (
      <Text className="text-lg">
        Score frames ball by ball while your friends watch live on their phones, or run a tournament
        for the whole evening.
      </Text>
    ),
  },
];
const STEPS = INTRO.length + 1;

/** The first visit: what the app is, then the player's highest break. */
export function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const isLast = step === STEPS - 1;

  return (
    <Screen>
      <View className="flex-1 pb-6">
        <View className="min-h-12 flex-row items-center justify-between">
          <Dots step={step} />
          {!isLast && (
            <Button variant="quiet" onPress={() => setStep(STEPS - 1)}>
              Skip
            </Button>
          )}
        </View>
        {/* A new key per step, so each screen gets its own entrance. */}
        <View key={step} className="flex-1">
          {isLast ? (
            <BreakQuestion />
          ) : (
            <>
              <Panel title={INTRO[step]!.title}>{INTRO[step]!.body}</Panel>
              <Button
                variant="primary"
                className="mt-10"
                textClassName="text-lg"
                onPress={() => setStep(step + 1)}
              >
                Next
              </Button>
            </>
          )}
        </View>
      </View>
    </Screen>
  );
}

function Dots({ step }: { step: number }) {
  return (
    <View
      accessible
      accessibilityLabel={`Step ${step + 1} of ${STEPS}`}
      className="flex-row gap-1.5"
    >
      {Array.from({ length: STEPS }, (_, i) => (
        <View key={i} className={cn('h-1.5 w-6', i <= step ? 'bg-gold' : 'bg-line')} />
      ))}
    </View>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="mt-auto">
      <Entrance className="border-l-4 border-gold bg-panel px-4 py-5">
        <Headline className="text-5xl leading-[52px]">{title}</Headline>
      </Entrance>
      <Entrance index={1} className="mt-6">
        {children}
      </Entrance>
    </View>
  );
}

function BreakQuestion() {
  const { progress, saveHighestBreak } = useProgress();
  const [value, setValue] = useState(BASELINE_BREAK);
  const hasStarted = Object.keys(progress.scores).length > 0;

  return (
    <>
      <Panel title="What's your highest break?">
        <Text className="text-mist">
          Your best from the last few months. Your break targets are set from it, and you can change
          it later in Profile.
        </Text>
        <View className="mt-8">
          <HighestBreakInput value={value} onChange={setValue} />
        </View>
      </Panel>
      <Button
        variant="primary"
        className="mt-10"
        textClassName="text-lg"
        onPress={() => saveHighestBreak(value)}
      >
        {hasStarted ? 'Save and continue' : 'Start week 1'}
      </Button>
      <Button variant="quiet" className="mt-5 self-center" onPress={() => saveHighestBreak(0)}>
        I'm not sure yet
      </Button>
    </>
  );
}

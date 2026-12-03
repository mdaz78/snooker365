import { useProgress } from '@snooker365/client';
import { drillPath, finishPath, scoreKey, weekPath, type Drill } from '@snooker365/shared';
import { Redirect, router } from 'expo-router';
import { View } from 'react-native';
import { DrillDiagram } from '../../components/diagrams/DrillDiagram.tsx';
import { DrillTimer } from '../../components/practice/DrillTimer.tsx';
import { HowToGuide } from '../../components/practice/HowToGuide.tsx';
import { ScoreInput } from '../../components/practice/ScoreInput.tsx';
import { BackHeader } from '../../components/ui/BackHeader.tsx';
import { Button, IconButton } from '../../components/ui/Button.tsx';
import { cn } from '../../components/ui/cn.ts';
import { colours } from '../../components/ui/colours.ts';
import { Entrance } from '../../components/ui/Entrance.tsx';
import { Icon, type IconName } from '../../components/ui/Icon.tsx';
import { Screen } from '../../components/ui/Screen.tsx';
import { Headline, Text } from '../../components/ui/Text.tsx';
import { SessionRoute, type SessionContext } from './SessionRoute.tsx';

export function DrillScreen({
  week,
  sessionId,
  step,
}: {
  week: number;
  sessionId: string;
  step: number;
}) {
  return (
    <SessionRoute week={week} sessionId={sessionId}>
      {(context) => {
        const drill = context.session.drills[step - 1];
        if (!drill) return <Redirect href={weekPath(context.week.number)} />;
        // The key gives each drill a fresh timer.
        const key = scoreKey(context.week.number, context.session.id, drill.id);
        return <DrillView key={key} timerKey={key} drill={drill} step={step} {...context} />;
      }}
    </SessionRoute>
  );
}

type DrillViewProps = SessionContext & { drill: Drill; step: number; timerKey: string };

function DrillView({ week, session, sessionNumber, drill, step, timerKey }: DrillViewProps) {
  const { progress, saveScore } = useProgress();
  const total = session.drills.length;
  const isLast = step === total;

  return (
    <Screen>
      <BackHeader
        href={weekPath(week.number)}
        label={`Back to week ${week.number}`}
        title={`Session ${sessionNumber}`}
        action={
          <Text className="font-sans-semibold text-sm">
            {step}/{total}
          </Text>
        }
      />
      <View
        accessible
        accessibilityLabel={`Drill ${step} of ${total}`}
        className="mt-2 flex-row gap-1"
      >
        {session.drills.map((d, index) => (
          <View key={d.id} className={cn('h-1 flex-1', index < step ? 'bg-gold' : 'bg-line')} />
        ))}
      </View>

      <Entrance>
        <Headline className="mt-6 text-[32px] leading-[34px]">{drill.name}</Headline>
      </Entrance>

      <Entrance index={1} className="mt-5">
        <DrillDiagram diagram={drill.diagram} />
      </Entrance>

      <Instructions drill={drill} />

      {drill.coachingPoints && (
        <View className="mt-6">
          <Label icon="tip">Tips</Label>
          <View className="mt-2 gap-1.5">
            {drill.coachingPoints.map((point) => (
              <View key={point} className="flex-row gap-3">
                <View className="mt-2.5 h-0.5 w-3 bg-gold" />
                <Text className="flex-1">{point}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View className="mt-6">
        <HowToGuide key={drill.id} howTo={drill.howTo} defaultOpen={session.id === 's1'} />
      </View>

      <View className="mt-6">
        <DrillTimer timerKey={timerKey} minutes={drill.minutes} />
      </View>

      <View accessibilityLabel="Score" className="mt-3 bg-panel px-4 py-4">
        <ScoreInput
          score={drill.score}
          value={progress.scores[timerKey]}
          onChange={(value) => saveScore(week.number, session.id, drill.id, value)}
        />
      </View>

      <View className="mt-6 flex-row gap-3">
        {/* On the first drill, back leaves the session for the week. */}
        <IconButton
          icon="back"
          label="Back"
          onPress={() => (step === 1 ? router.dismissTo(weekPath(week.number)) : router.back())}
        />
        <Button
          variant="primary"
          className="flex-1"
          textClassName="text-lg"
          icon={isLast ? 'tick' : 'arrow'}
          iconAfter
          onPress={() =>
            router.push(
              isLast
                ? finishPath(week.number, session.id)
                : drillPath(week.number, session.id, step + 1),
            )
          }
        >
          {isLast ? 'Finish session' : 'Next drill'}
        </Button>
      </View>
    </Screen>
  );
}

function Label({ icon, children }: { icon: IconName; children: string }) {
  return (
    <View className="flex-row items-center gap-1.5">
      <Icon name={icon} size={16} colour={colours.mist} />
      <Text accessibilityRole="header" className="text-sm text-mist">
        {children}
      </Text>
    </View>
  );
}

function Instructions({ drill }: { drill: Drill }) {
  const { diagram } = drill;
  const showsPaths =
    diagram.kind === 'table' && diagram.shapes.some((shape) => shape.type === 'zone');

  return (
    <View className="mt-6 gap-5">
      <View>
        <Label icon="setup">Set up</Label>
        <Text className="mt-1">{drill.setup}</Text>
      </View>
      <View>
        <Label icon="steps">Steps</Label>
        <View className="mt-2 gap-2">
          {drill.steps.map((text, index) => (
            <View key={text} className="flex-row gap-3">
              <View className="size-6 items-center justify-center bg-panel">
                <Text className="font-sans-bold text-sm">{index + 1}</Text>
              </View>
              <Text className="flex-1">{text}</Text>
            </View>
          ))}
        </View>
      </View>
      {showsPaths && (
        <View className="flex-row items-center gap-1.5">
          <Icon name="info" size={16} colour={colours.mist} />
          <Text className="text-sm text-mist">Paths and zones are a guide.</Text>
        </View>
      )}
    </View>
  );
}

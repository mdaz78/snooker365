import type { HowTo, Video } from '@snooker365/shared';
import { Linking, Pressable, View } from 'react-native';
import { RollPicture } from '../diagrams/RollPicture.tsx';
import { StrikePicture } from '../diagrams/StrikePicture.tsx';
import { cn } from '../ui/cn.ts';
import { colours } from '../ui/colours.ts';
import { Icon } from '../ui/Icon.tsx';
import { Disclosure } from '../ui/List.tsx';
import { Text } from '../ui/Text.tsx';

const LEVELS = [1, 2, 3, 4, 5];

function PaceMeter({ pace }: { pace: number }) {
  return (
    <View accessible accessibilityLabel={`Pace ${pace} of ${LEVELS.length}`}>
      <Text className="text-sm text-mist">
        Pace {pace} of {LEVELS.length}
      </Text>
      <View className="mt-1.5 flex-row gap-1">
        {LEVELS.map((level) => (
          <View key={level} className={cn('h-2.5 flex-1', level <= pace ? 'bg-gold' : 'bg-line')} />
        ))}
      </View>
    </View>
  );
}

/** A tutorial video. It opens in the YouTube app, or the browser without it. */
function VideoLink({ video }: { video: Video }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Play tutorial on YouTube: ${video.title}`}
      onPress={() => void Linking.openURL(`https://www.youtube.com/watch?v=${video.youtubeId}`)}
      className="min-h-14 flex-row items-center gap-4 bg-panel px-4 py-3 active:bg-line"
    >
      <View className="size-9 items-center justify-center bg-red">
        <Icon name="play" size={16} filled />
      </View>
      <Text className="flex-1 font-sans-semibold">{video.title}</Text>
      <Icon name="external" size={16} colour={colours.mist} />
    </Pressable>
  );
}

/** How to play the shot, followed by tutorial videos. */
export function HowToGuide({ howTo, defaultOpen }: { howTo: HowTo; defaultOpen: boolean }) {
  const { strike, pace, straightShotRoll, effect, steps, videos } = howTo;
  return (
    <View>
      <View className="border-t border-line">
        <Disclosure summary="How to play it" defaultOpen={defaultOpen}>
          <View className="gap-4">
            {strike && (
              <View className="flex-row items-center gap-4">
                <View className="flex-1">
                  <StrikePicture strike={strike} />
                </View>
                <View className="flex-1">{pace !== undefined && <PaceMeter pace={pace} />}</View>
              </View>
            )}
            {straightShotRoll !== undefined && (
              <View>
                <Text className="mb-2 text-sm text-mist">On a straight shot:</Text>
                <RollPicture roll={straightShotRoll} />
              </View>
            )}
            {effect && (
              <Text>
                <Text className="font-sans-semibold">Cue ball:</Text> {effect}
              </Text>
            )}
            <View className="gap-1.5">
              {steps.map((step, index) => (
                <View key={step} className="flex-row gap-2">
                  <Text className="w-5 text-mist">{index + 1}.</Text>
                  <Text className="flex-1">{step}</Text>
                </View>
              ))}
            </View>
          </View>
        </Disclosure>
      </View>
      {videos.length > 0 && (
        <View className="mt-3 gap-2">
          {videos.map((video) => (
            <VideoLink key={video.youtubeId} video={video} />
          ))}
        </View>
      )}
    </View>
  );
}

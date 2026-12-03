import type { Video } from '@snooker365/shared';
import { Linking, Pressable, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { API_URL } from '../../lib/config.ts';
import { colours } from '../ui/colours.ts';
import { Icon } from '../ui/Icon.tsx';
import { Text } from '../ui/Text.tsx';

/**
 * The embed page, served as if from our own site. YouTube refuses to play an embed that arrives with
 * no referrer, so the frame needs a real page around it.
 */
function embedPage(youtubeId: string) {
  const src = `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&playsinline=1&rel=0`;
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%}</style>
</head><body><iframe src="${src}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`;
}

const watchUrl = (youtubeId: string) => `https://www.youtube.com/watch?v=${youtubeId}`;

/**
 * A tutorial video that plays inside the app. Nothing loads from YouTube until the player taps it.
 */
export function VideoPlayer({
  video,
  playing,
  onPlay,
}: {
  video: Video;
  playing: boolean;
  onPlay: () => void;
}) {
  if (!playing) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Play tutorial: ${video.title}`}
        onPress={onPlay}
        className="min-h-14 flex-row items-center gap-4 bg-panel px-4 py-3 active:bg-line"
      >
        <View className="size-9 items-center justify-center bg-red">
          <Icon name="play" size={16} filled />
        </View>
        <Text className="flex-1 font-sans-semibold">{video.title}</Text>
      </Pressable>
    );
  }

  return (
    <View className="bg-panel">
      {/* WebView is not a core component, so it takes a style rather than classes. */}
      <View style={{ aspectRatio: 16 / 9, backgroundColor: '#000' }}>
        <WebView
          testID="video-player"
          source={{ html: embedPage(video.youtubeId), baseUrl: API_URL }}
          style={{ flex: 1, backgroundColor: '#000' }}
          allowsInlineMediaPlayback
          allowsFullscreenVideo
          mediaPlaybackRequiresUserAction={false}
          // Links inside the player (the YouTube logo, the title) open outside the app.
          onShouldStartLoadWithRequest={({ url, navigationType }) => {
            if (navigationType !== 'click') return true;
            void Linking.openURL(url);
            return false;
          }}
        />
      </View>
      <View className="flex-row items-center gap-3 px-4 py-3">
        <Text className="flex-1 font-sans-semibold">{video.title}</Text>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Open on YouTube: ${video.title}`}
          onPress={() => void Linking.openURL(watchUrl(video.youtubeId))}
          hitSlop={8}
          className="flex-row items-center gap-1.5"
        >
          <Text className="text-sm text-mist">YouTube</Text>
          <Icon name="external" size={14} colour={colours.mist} />
        </Pressable>
      </View>
    </View>
  );
}

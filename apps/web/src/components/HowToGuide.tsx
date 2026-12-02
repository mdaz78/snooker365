import type { HowTo } from '@snooker365/shared';
import { PaceMeter } from './PaceMeter.tsx';
import { RollPicture } from './RollPicture.tsx';
import { StrikePicture } from './StrikePicture.tsx';
import { Disclosure } from './ui/List.tsx';
import { VideoPlayer } from './VideoPlayer.tsx';

/** How to play the shot, followed by tutorial videos. */
export function HowToGuide({ howTo, defaultOpen }: { howTo: HowTo; defaultOpen: boolean }) {
  const { strike, pace, straightShotRoll, effect, steps, videos } = howTo;
  return (
    <div>
      <div className="border-t border-line">
        <Disclosure summary="How to play it" defaultOpen={defaultOpen}>
          <div className="space-y-4">
            {strike && (
              <div className="grid grid-cols-2 items-center gap-4">
                <StrikePicture strike={strike} />
                {pace !== undefined && <PaceMeter pace={pace} />}
              </div>
            )}
            {straightShotRoll !== undefined && (
              <div>
                <p className="mb-2 text-sm text-mist">On a straight shot:</p>
                <RollPicture roll={straightShotRoll} />
              </div>
            )}
            {effect && (
              <p>
                <span className="font-semibold">Cue ball:</span> {effect}
              </p>
            )}
            <ol className="list-decimal space-y-1.5 pl-5 marker:text-mist">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </Disclosure>
      </div>
      {videos.length > 0 && (
        <div className="mt-3 space-y-2">
          {videos.map((video) => (
            <VideoPlayer key={video.youtubeId} video={video} />
          ))}
        </div>
      )}
    </div>
  );
}

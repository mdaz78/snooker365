import type { HowTo } from '@snooker365/shared';
import { PaceMeter } from './PaceMeter.tsx';
import { RollPicture } from './RollPicture.tsx';
import { StrikePicture } from './StrikePicture.tsx';
import { VideoPlayer } from './VideoPlayer.tsx';

/** How to play the shot, followed by tutorial videos. */
export function HowToGuide({ howTo, defaultOpen }: { howTo: HowTo; defaultOpen: boolean }) {
  const { strike, pace, straightShotRoll, effect, steps, videos } = howTo;
  return (
    <>
      <details className="card" open={defaultOpen}>
        <summary className="label">HOW TO PLAY IT</summary>
        {strike && (
          <div className="strike-and-pace">
            <StrikePicture strike={strike} />
            {pace !== undefined && <PaceMeter pace={pace} />}
          </div>
        )}
        {straightShotRoll !== undefined && (
          <>
            <p className="muted">On a straight shot:</p>
            <RollPicture roll={straightShotRoll} />
          </>
        )}
        {effect && (
          <p>
            <b>Cue ball:</b> {effect}
          </p>
        )}
        <ol>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </details>
      {videos.map((video) => (
        <VideoPlayer key={video.youtubeId} video={video} />
      ))}
    </>
  );
}

import type { Video } from '@snooker365/shared';
import { useState } from 'react';

/**
 * An embedded YouTube tutorial. Nothing is loaded from YouTube until the player asks, and the
 * privacy-enhanced domain is used.
 */
export function VideoPlayer({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  const { youtubeId, title } = video;

  return (
    <div className="video">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&playsinline=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          // YouTube refuses to play embeds that send no referrer.
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className="play" onClick={() => setPlaying(true)}>
          <span aria-hidden="true">▶</span>
          <span>
            <span className="label block">PLAY TUTORIAL</span>
            <span className="block">{title}</span>
          </span>
        </button>
      )}
      <a href={`https://www.youtube.com/watch?v=${youtubeId}`} target="_blank" rel="noreferrer">
        Open on YouTube
      </a>
    </div>
  );
}

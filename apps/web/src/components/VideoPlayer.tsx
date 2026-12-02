import type { Video } from '@snooker365/shared';
import { useState } from 'react';
import { Icon } from './ui/icons.tsx';

/**
 * An embedded YouTube tutorial. Nothing is loaded from YouTube until the player asks, and the
 * privacy-enhanced domain is used.
 */
export function VideoPlayer({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  const { youtubeId, title } = video;

  return (
    <div className="flex flex-col gap-1">
      {playing ? (
        <iframe
          className="aspect-video w-full bg-black"
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&playsinline=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          // YouTube refuses to play embeds that send no referrer.
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="flex min-h-14 w-full items-center gap-4 bg-panel px-4 py-3 text-left transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-gold"
        >
          <span className="grid size-9 shrink-0 place-items-center bg-red text-ice">
            <Icon name="play" className="size-4 fill-current" />
          </span>
          <span className="font-semibold">
            <span className="sr-only">Play tutorial: </span>
            {title}
          </span>
        </button>
      )}
      <a
        href={`https://www.youtube.com/watch?v=${youtubeId}`}
        target="_blank"
        rel="noreferrer"
        title="Open on YouTube"
        className="flex items-center gap-1.5 self-end py-1.5 text-sm text-mist hover:text-ice"
      >
        <span className="sr-only">Open on </span>YouTube
        <Icon name="external" className="size-4" />
      </a>
    </div>
  );
}

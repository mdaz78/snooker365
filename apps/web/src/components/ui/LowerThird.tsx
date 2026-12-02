import type { CSSProperties, ReactNode } from 'react';

/**
 * A caption above a panel with a gold edge: the screen's title, shown the way TV shows a
 * player's name. Both parts wipe in when the screen opens.
 */
export function LowerThird({ caption, children }: { caption: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="entrance" style={{ '--i': 0 } as CSSProperties}>
        {caption}
      </div>
      <div
        className="entrance border-l-4 border-gold bg-panel px-4 pt-4 pb-5"
        style={{ '--i': 1 } as CSSProperties}
      >
        {children}
      </div>
    </section>
  );
}

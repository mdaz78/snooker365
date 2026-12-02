import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { renderSVG } from 'uqr';
import { useDesktop } from '../state/use-desktop.ts';
import { Button } from './ui/Button.tsx';
import { Tag } from './ui/Tag.tsx';

/** Remembers that this computer chose to carry on here. */
export const DESKTOP_CHOSEN_KEY = 'snooker365.desktop-chosen';

function chosenBefore() {
  try {
    return localStorage.getItem(DESKTOP_CHOSEN_KEY) === 'yes';
  } catch {
    return false;
  }
}

/**
 * On a computer, suggests moving to a phone first, with a QR code that opens the same page there.
 * Choosing to carry on here is remembered. Phones and tablets go straight to the app.
 */
export function DesktopNotice({ children }: { children: ReactNode }) {
  const desktop = useDesktop();
  const [chosen, setChosen] = useState(chosenBefore);
  if (!desktop || chosen) return children;

  function stay() {
    try {
      localStorage.setItem(DESKTOP_CHOSEN_KEY, 'yes');
    } catch {
      // Without storage it asks again next time, which is harmless.
    }
    setChosen(true);
  }

  return <Notice onStay={stay} />;
}

function Notice({ onStay }: { onStay: () => void }) {
  const { pathname, search } = useLocation();
  const link = `${window.location.origin}${pathname}${search}`;
  const qr = useMemo(
    () => renderSVG(link, { border: 2, whiteColor: '#eef2fa', blackColor: '#0a1630' }),
    [link],
  );

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col justify-center pb-6">
      <div className="entrance">
        <Tag>Snooker 365</Tag>
      </div>
      <h1
        className="entrance headline border-l-4 border-gold bg-panel px-4 py-5 text-5xl"
        style={{ '--i': 1 } as CSSProperties}
      >
        Made for your phone
      </h1>
      <p className="entrance mt-6 text-lg" style={{ '--i': 2 } as CSSProperties}>
        Scan this with your phone's camera to carry on there. The timer, scores and scoreboard are
        built to use with one hand at the table.
      </p>
      <div
        role="img"
        aria-label="QR code that opens this page on your phone"
        className="entrance mt-6 w-56 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
        style={{ '--i': 3 } as CSSProperties}
        // uqr builds the SVG from this page's address alone, with no outside input.
        dangerouslySetInnerHTML={{ __html: qr }}
      />
      <p className="mt-2 text-sm break-all text-mist">{link}</p>
      <Button className="mt-8 w-full" onClick={onStay}>
        Continue on this computer
      </Button>
    </div>
  );
}

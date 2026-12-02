import { invitePath, type Me } from '@snooker365/shared';
import { useMemo, useState } from 'react';
import { renderSVG } from 'uqr';
import { Button } from './ui/Button.tsx';
import { Icon } from './ui/icons.tsx';

/** Your invite link as a QR code to scan, with ways to send it. */
export function InviteCard({ me }: { me: Me }) {
  const link = `${window.location.origin}${invitePath(me.inviteCode)}`;
  const qr = useMemo(
    () => renderSVG(link, { border: 2, whiteColor: '#eef2fa', blackColor: '#0a1630' }),
    [link],
  );
  const [message, setMessage] = useState('');
  const canShare = typeof navigator.share === 'function';

  async function share() {
    try {
      await navigator.share({ title: 'Play snooker with me', url: link });
    } catch {
      // Closing the share sheet is not an error worth showing.
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setMessage('Link copied.');
    } catch {
      setMessage(link);
    }
  }

  return (
    <section aria-labelledby="invite" className="bg-panel p-4">
      <h2 id="invite" className="font-bold">
        Invite a friend
      </h2>
      <p className="mt-1 text-sm text-mist">They scan this, or open the link, and sign in.</p>
      <div
        role="img"
        aria-label="QR code for your invite link"
        className="mx-auto mt-4 w-48 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
        // uqr builds the SVG from the link alone, with no outside input.
        dangerouslySetInnerHTML={{ __html: qr }}
      />
      <div className="mt-4 grid grid-cols-2 gap-2">
        {canShare && (
          <Button variant="primary" onClick={share}>
            <Icon name="share" />
            Share
          </Button>
        )}
        <Button onClick={copy} className={canShare ? 'bg-line' : 'col-span-2 bg-line'}>
          <Icon name="copy" />
          Copy link
        </Button>
      </div>
      <p className="mt-2 min-h-5 text-center text-sm break-all text-mist" role="status">
        {message}
      </p>
    </section>
  );
}

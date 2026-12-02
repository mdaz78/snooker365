import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Icon } from './icons.tsx';

/** The top of every screen below Practice or Play: a way back, and where you are. */
export function BackHeader({
  to,
  backLabel,
  children,
  action,
  returnToPrevious = false,
}: {
  /** Where back goes, or where it goes when the screen was opened directly. */
  to: string;
  /** Go back to the screen this one was opened from, for screens reached from many places. */
  returnToPrevious?: boolean;
  /** Read out for the back button, such as "Back to the week". */
  backLabel: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  const navigate = useNavigate();
  // React Router names the first entry of a visit "default"; anything else came from this app.
  const cameFromApp = useLocation().key !== 'default';

  return (
    <header className="grid min-h-11 grid-cols-[2.75rem_1fr_auto] items-center gap-2">
      <Link
        to={to}
        onClick={(event) => {
          if (!returnToPrevious || !cameFromApp) return;
          event.preventDefault();
          void navigate(-1);
        }}
        aria-label={backLabel}
        className="-ml-2 grid size-11 place-items-center text-mist hover:text-ice focus-visible:outline-2 focus-visible:outline-gold"
      >
        <Icon name="back" className="size-6" />
      </Link>
      <div className="text-sm text-mist">{children}</div>
      <div>{action}</div>
    </header>
  );
}

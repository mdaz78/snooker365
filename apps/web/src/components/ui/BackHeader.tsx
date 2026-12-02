import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from './icons.tsx';

/** The top of every screen below Practice or Play: a way back, and where you are. */
export function BackHeader({
  to,
  backLabel,
  children,
  action,
}: {
  to: string;
  /** Read out for the back button, such as "Back to the week". */
  backLabel: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="grid min-h-11 grid-cols-[2.75rem_1fr_auto] items-center gap-2">
      <Link
        to={to}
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

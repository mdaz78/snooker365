import { Link, NavLink } from 'react-router';
import { useAuth } from '@snooker365/client';
import { playPath } from '@snooker365/shared';
import { cx } from './cx.ts';

const tab = ({ isActive }: { isActive: boolean }) =>
  cx(
    'border-b-2 pb-1 transition-colors',
    isActive ? 'border-gold text-ice' : 'border-transparent text-mist hover:text-ice',
  );

/** The top of Practice and Play: switch between them, and your initial for Profile. */
export function Header({ practicePath = '/' }: { practicePath?: string }) {
  const { data } = useAuth().useSession();
  const name = data?.user.name ?? '';

  return (
    <header className="flex items-center justify-between">
      <nav aria-label="Main" className="flex gap-6 text-lg font-extrabold tracking-tight">
        <NavLink to={practicePath} className={tab}>
          Practice
        </NavLink>
        <NavLink to={playPath} className={tab}>
          Play
        </NavLink>
      </nav>
      <Link
        to="/profile"
        aria-label="Your profile and stats"
        className="grid size-9 place-items-center bg-gold font-extrabold text-ink transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        {name.trim().charAt(0).toUpperCase() || '?'}
      </Link>
    </header>
  );
}

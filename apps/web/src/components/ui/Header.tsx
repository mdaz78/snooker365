import { Link, NavLink } from 'react-router';
import { useAuth } from '../../state/auth.tsx';
import { cx } from './cx.ts';

/** The top of Practice: where you are, and your initial for Profile. */
export function Header({ practicePath }: { practicePath: string }) {
  const { data } = useAuth().useSession();
  const name = data?.user.name ?? '';

  return (
    <header className="flex items-center justify-between">
      <nav aria-label="Main" className="flex gap-6 text-lg font-extrabold tracking-tight">
        <NavLink
          to={practicePath}
          className={({ isActive }) =>
            cx(
              'border-b-2 pb-1',
              isActive ? 'border-gold text-ice' : 'border-transparent text-mist hover:text-ice',
            )
          }
        >
          Practice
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

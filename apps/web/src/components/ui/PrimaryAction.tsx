import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router';

/** The one thing to do next on a screen, as a light strip with a red number block. */
export function PrimaryAction({
  to,
  number,
  detail,
  label,
  cta,
  index = 2,
}: {
  to: string;
  number?: ReactNode;
  detail?: ReactNode;
  label: ReactNode;
  cta: string;
  /** Its place in the screen's entrance. */
  index?: number;
}) {
  return (
    <Link
      to={to}
      className="entrance group flex items-stretch bg-ice text-ink transition-transform active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      style={{ '--i': index } as CSSProperties}
    >
      {number !== undefined && (
        <span
          className="grid w-16 shrink-0 place-items-center bg-red text-3xl font-extrabold text-ice"
          aria-hidden="true"
        >
          {number}
        </span>
      )}
      <span className="min-w-0 flex-1 px-4 py-4">
        {detail && <span className="block text-sm text-ink/60">{detail}</span>}
        <span className="block truncate text-xl font-bold tracking-tight">{label}</span>
      </span>
      <span className="grid place-items-center pr-4">
        <span className="bg-red px-3 py-1.5 text-sm font-bold text-ice transition-transform group-hover:translate-x-0.5">
          {cta}
        </span>
      </span>
    </Link>
  );
}

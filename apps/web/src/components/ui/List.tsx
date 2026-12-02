import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon, type IconName } from './icons.tsx';

/** A quiet list between rules. */
export function List({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ul aria-label={label} className="divide-y divide-line border-y border-line">
      {children}
    </ul>
  );
}

/** A row that opens another screen. */
export function LinkRow({
  to,
  icon,
  children,
}: {
  to: string;
  icon?: IconName;
  children: ReactNode;
}) {
  return (
    <li>
      <Link
        to={to}
        className="flex min-h-12 items-center justify-between gap-3 py-3 hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
      >
        <span className="flex items-center gap-3">
          {icon && <Icon name={icon} className="size-5 text-mist" />}
          {children}
        </span>
        <Icon name="next" className="size-4 text-mist" />
      </Link>
    </li>
  );
}

/** Something folded away until it is wanted. */
export function Disclosure({
  summary,
  children,
  defaultOpen = false,
}: {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details className="group border-b border-line" open={defaultOpen}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 [&::-webkit-details-marker]:hidden">
        <span>{summary}</span>
        <Icon name="down" className="size-4 text-mist transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

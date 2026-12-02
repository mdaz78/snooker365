import type { ReactNode } from 'react';
import { cx } from './cx.ts';

/** Big numbers with small labels, side by side between two rules. */
export function StatRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <dl
      className={cx(
        'grid auto-cols-fr grid-flow-col divide-x divide-line border-y border-line',
        className,
      )}
    >
      {children}
    </dl>
  );
}

export function Stat({
  label,
  value,
  accent = false,
}: {
  label: ReactNode;
  value: ReactNode;
  /** Gold, for the number that matters most. */
  accent?: boolean;
}) {
  return (
    <div className="py-3.5 pl-4 first:pl-0">
      <dt className="text-sm text-mist">{label}</dt>
      <dd className={cx('headline mt-0.5 text-4xl', accent && 'text-gold')}>{value}</dd>
    </div>
  );
}

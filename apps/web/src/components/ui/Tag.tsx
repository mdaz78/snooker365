import type { ReactNode } from 'react';
import { cx } from './cx.ts';

/** The gold label that sits on top of a strip, like a TV caption. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 bg-gold px-2.5 py-1 text-sm font-semibold text-ink',
        className,
      )}
    >
      {children}
    </span>
  );
}

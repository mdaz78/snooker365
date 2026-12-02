import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx } from './cx.ts';
import { Icon } from './icons.tsx';

/**
 * A panel that slides up from the bottom over the screen. Focus moves into it and back out
 * again; Escape, Close and a tap outside all close it.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    panel.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (opener.current instanceof HTMLElement) opener.current.focus();
    };
  }, [open, onClose]);

  return (
    <div className={cx('fixed inset-0 z-40', !open && 'pointer-events-none')} inert={!open}>
      <div
        className={cx(
          'absolute inset-0 bg-black/60 transition-opacity duration-250',
          open ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cx(
          'absolute bottom-0 left-1/2 max-h-[88dvh] w-full max-w-md -translate-x-1/2 overflow-y-auto bg-ink px-5 pt-3 pb-8 ring-1 ring-line outline-none',
          'transition-transform duration-350 ease-[cubic-bezier(.2,.8,.2,1)]',
          open ? 'translate-y-0' : 'translate-y-full',
        )}
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-line" aria-hidden="true" />
        <div className="mt-3 flex items-center justify-between gap-4">
          <h2 id={titleId} className="headline text-2xl">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            title="Close"
            className="-mr-2 grid size-11 place-items-center text-mist hover:text-ice focus-visible:outline-2 focus-visible:outline-gold"
          >
            <Icon name="close" className="size-6" />
          </button>
        </div>
        <div className="mt-4">{open && children}</div>
      </div>
    </div>
  );
}

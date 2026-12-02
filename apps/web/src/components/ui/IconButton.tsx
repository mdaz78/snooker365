import type { ButtonHTMLAttributes } from 'react';
import { buttonClass } from './Button.tsx';
import { cx } from './cx.ts';
import { Icon, type IconName } from './icons.tsx';

/** A square button that is only an icon. The label is read out and shown on hover. */
export function IconButton({
  icon,
  label,
  variant = 'secondary',
  className,
  type = 'button',
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icon: IconName;
  label: string;
  variant?: 'primary' | 'secondary' | 'light' | 'quiet';
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={buttonClass(variant, cx('size-12 shrink-0 px-0', className))}
      {...props}
    >
      <Icon name={icon} className="size-5" />
    </button>
  );
}

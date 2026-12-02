import type { ButtonHTMLAttributes } from 'react';
import { cx } from './cx.ts';

const variants = {
  /** The one main action on a screen. */
  primary: 'bg-red text-ice font-bold disabled:bg-panel disabled:text-mist',
  /** A second, quieter choice. */
  secondary: 'bg-panel text-ice font-semibold hover:bg-line disabled:text-mist/50',
  /** Light on dark, for an action inside a strip. */
  light: 'bg-ice text-ink font-bold disabled:opacity-50',
  /** Text only. */
  quiet: 'text-mist underline underline-offset-4 hover:text-ice',
} as const;

export const buttonClass = (variant: keyof typeof variants = 'secondary', className?: string) =>
  cx(
    'inline-flex items-center justify-center gap-2 transition-[transform,background-color] active:scale-[.98] disabled:active:scale-100',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold',
    variant !== 'quiet' && 'min-h-12 px-4',
    variants[variant],
    className,
  );

export function Button({
  variant = 'secondary',
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

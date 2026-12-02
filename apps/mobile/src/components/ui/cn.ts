import { twMerge } from 'tailwind-merge';

/**
 * Joins class names, the later ones winning where they clash (`text-ice` then `text-mist` gives
 * `text-mist`), so a screen can override a component's defaults.
 */
export const cn = (...classes: (string | false | null | undefined)[]) =>
  twMerge(classes.filter(Boolean).join(' '));

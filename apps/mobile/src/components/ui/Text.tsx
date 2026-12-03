import { Text as NativeText, type TextProps } from 'react-native';
import { cn } from './cn.ts';

type Props = TextProps & { className?: string };

/** Inter in ice, at the web app's body size. Every piece of text goes through this. */
export function Text({ className, ...props }: Props) {
  return (
    <NativeText className={cn('font-sans text-[15px] leading-5 text-ice', className)} {...props} />
  );
}

/** Big numbers and headlines: heavy and tight, as on the web. */
export function Headline({ className, ...props }: Props) {
  return (
    <NativeText
      accessibilityRole="header"
      className={cn('font-sans-extrabold tracking-tighter text-ice', className)}
      {...props}
    />
  );
}

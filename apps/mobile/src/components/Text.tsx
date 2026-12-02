import { Text as NativeText, type TextProps } from 'react-native';

/** Inter in ice on ink, at the web app's body size. Pass className to change it. */
export function Text({ className, ...props }: TextProps & { className?: string }) {
  return <NativeText className={`font-sans text-[15px] text-ice ${className ?? ''}`} {...props} />;
}

/** Big numbers and headlines: heavy and tight, as on the web. */
export function Headline({ className, ...props }: TextProps & { className?: string }) {
  return (
    <NativeText
      accessibilityRole="header"
      className={`font-extrabold tracking-tighter text-ice ${className ?? ''}`}
      {...props}
    />
  );
}

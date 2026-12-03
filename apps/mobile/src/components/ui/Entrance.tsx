import type { ReactNode } from 'react';
import Animated, { FadeInLeft, ReduceMotion } from 'react-native-reanimated';

/**
 * A screen's panels slide in once, one after another, as the web's wipe does. `index` is the
 * panel's place in that order. Reduced motion, set on the phone, turns it off.
 */
export function Entrance({
  index = 0,
  className,
  children,
}: {
  index?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Animated.View
      className={className}
      entering={FadeInLeft.duration(420)
        .delay(80 + index * 90)
        .reduceMotion(ReduceMotion.System)}
    >
      {children}
    </Animated.View>
  );
}

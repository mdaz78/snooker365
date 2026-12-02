import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Entrance } from './Entrance.tsx';

/** A caption above a panel with a gold edge: the screen's title, the way TV shows a name. */
export function LowerThird({ caption, children }: { caption: ReactNode; children: ReactNode }) {
  return (
    <View>
      <Entrance index={0}>{caption}</Entrance>
      <Entrance index={1} className="border-l-4 border-gold bg-panel px-4 pt-4 pb-5">
        {children}
      </Entrance>
    </View>
  );
}

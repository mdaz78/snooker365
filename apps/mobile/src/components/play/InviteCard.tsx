import { invitePath, type Me } from '@snooker365/shared';
import * as Clipboard from 'expo-clipboard';
import { useMemo, useState } from 'react';
import { Share, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { encode } from 'uqr';
import { API_URL } from '../../lib/config.ts';
import { Button } from '../ui/Button.tsx';
import { colours } from '../ui/colours.ts';
import { Text } from '../ui/Text.tsx';

/** Your invite link as a QR code to scan, with ways to send it. */
export function InviteCard({ me }: { me: Me }) {
  // The web app and the API share an address, so the link opens the web app's invite page.
  const link = `${API_URL}${invitePath(me.inviteCode)}`;
  const qr = useMemo(() => {
    const { size, data } = encode(link, { border: 2 });
    // One path of unit squares, one for each dark module.
    const d = data
      .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : '')))
      .join('');
    return { size, d };
  }, [link]);
  const [message, setMessage] = useState('');

  async function share() {
    try {
      await Share.share({ message: `Play snooker with me: ${link}` });
    } catch {
      // Closing the share sheet is not an error worth showing.
    }
  }

  async function copy() {
    await Clipboard.setStringAsync(link);
    setMessage('Link copied.');
  }

  return (
    <View className="bg-panel p-4">
      <Text accessibilityRole="header" className="font-sans-bold">
        Invite a friend
      </Text>
      <Text className="mt-1 text-sm text-mist">They scan this, or open the link, and sign in.</Text>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel="QR code for your invite link"
        className="mt-4 items-center"
      >
        <Svg width={192} height={192} viewBox={`0 0 ${qr.size} ${qr.size}`}>
          <Path d={`M0 0h${qr.size}v${qr.size}h-${qr.size}z`} fill={colours.ice} />
          <Path d={qr.d} fill={colours.ink} />
        </Svg>
      </View>
      <View className="mt-4 flex-row gap-2">
        <Button variant="primary" icon="share" className="flex-1" onPress={() => void share()}>
          Share
        </Button>
        <Button variant="secondary" icon="copy" className="flex-1" onPress={() => void copy()}>
          Copy link
        </Button>
      </View>
      <Text accessibilityLiveRegion="polite" className="mt-2 min-h-5 text-center text-sm text-mist">
        {message}
      </Text>
    </View>
  );
}

import { useEffect, useState } from 'react';

/** Time left on each drill timer, so it survives moving between drills during a visit. */
const remembered = new Map<string, number>();

export function forgetCountdowns(keyPrefix: string): void {
  for (const key of remembered.keys()) {
    if (key.startsWith(keyPrefix)) remembered.delete(key);
  }
}

const secondsUntil = (time: number) => Math.max(0, Math.ceil((time - Date.now()) / 1000));

/**
 * A countdown measured against the clock, so it stays right when the phone sleeps. Leaving the
 * screen pauses it. The component using it should be keyed by `key`.
 */
export function useCountdown(key: string, totalSeconds: number) {
  const [secondsLeft, setSecondsLeft] = useState(() => remembered.get(key) ?? totalSeconds);
  const [endsAt, setEndsAt] = useState<number | null>(null);

  useEffect(() => {
    if (endsAt === null) return;
    const interval = setInterval(() => {
      const left = secondsUntil(endsAt);
      remembered.set(key, left);
      setSecondsLeft(left);
      if (left === 0) setEndsAt(null);
    }, 250);
    return () => clearInterval(interval);
  }, [endsAt, key]);

  return {
    secondsLeft,
    running: endsAt !== null,
    start() {
      const from = secondsLeft || totalSeconds;
      setSecondsLeft(from);
      setEndsAt(Date.now() + from * 1000);
    },
    pause() {
      if (endsAt === null) return;
      const left = secondsUntil(endsAt);
      remembered.set(key, left);
      setSecondsLeft(left);
      setEndsAt(null);
    },
    reset() {
      remembered.delete(key);
      setSecondsLeft(totalSeconds);
      setEndsAt(null);
    },
  };
}

import { ApiError, applyShot, replay, type Game, type Shot } from '@snooker365/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApi } from './api.tsx';
import { usePlatform } from './platform.tsx';

/** How often a game is checked for news while the screen is open. */
export const POLL_MS = 2000;

const messageFor = (error: unknown) => {
  if (error instanceof ApiError && error.status === 409) {
    return 'The score changed on another phone. Showing the latest.';
  }
  if (error instanceof ApiError && error.status === 403) return 'Someone else is scoring now.';
  return 'Could not save. Check your connection; the score shown is the last one saved.';
};

/**
 * A game kept up to date. Watchers see changes within a couple of seconds. The scorer's taps show
 * at once and are saved one after another; if one fails, the rest are dropped and the screen
 * shows the last saved score with a message.
 */
export function useGame(id: string) {
  const api = useApi();
  const platform = usePlatform();
  const [game, setGame] = useState<Game | null>(null);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  /** The last version the server confirmed. */
  const saved = useRef<Game | null>(null);
  const pending = useRef(0);
  const queue = useRef(Promise.resolve());
  /** Goes up when a save fails, so changes queued behind it are dropped. */
  const generation = useRef(0);

  useEffect(() => {
    let stopped = false;
    async function check() {
      if (pending.current > 0 || !platform.isVisible()) return;
      try {
        const next = await api.getGame(id, saved.current?.version);
        if (stopped || pending.current > 0) return;
        if (next) {
          saved.current = next;
          setGame(next);
        }
        setFailed(false);
      } catch {
        if (!stopped && !saved.current) setFailed(true);
      }
    }
    void check();
    const timer = setInterval(() => void check(), POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [api, platform, id, attempt]);

  const change = useCallback(
    (show: (game: Game) => Game, save: (game: Game) => Promise<Game>) => {
      setGame((current) => (current ? show(current) : current));
      setError('');
      pending.current += 1;
      const mine = generation.current;
      queue.current = queue.current.then(async () => {
        try {
          if (mine !== generation.current || !saved.current) return;
          saved.current = await save(saved.current);
          if (pending.current === 1) setGame(saved.current);
        } catch (failure) {
          generation.current += 1;
          setError(messageFor(failure));
          const latest = await api.getGame(id).catch(() => null);
          if (latest) saved.current = latest;
          setGame(saved.current);
        } finally {
          pending.current -= 1;
        }
      });
    },
    [api, id],
  );

  const shoot = useCallback(
    (shot: Shot) => {
      if (!game) return;
      // The pad only offers legal shots; this stops a double tap getting through.
      try {
        applyShot(replay(game.bestOf, game.shots), shot);
      } catch {
        return;
      }
      change(
        (g) => ({ ...g, shots: [...g.shots, shot] }),
        (g) => api.addShot(g.id, shot, g.version),
      );
    },
    [api, change, game],
  );

  const undo = useCallback(() => {
    if (!game || game.shots.length === 0) return;
    change(
      (g) => ({ ...g, shots: g.shots.slice(0, -1) }),
      (g) => api.undoShot(g.id, g.version),
    );
  }, [api, change, game]);

  const handOver = useCallback(
    (scorerId: string) =>
      change(
        (g) => ({ ...g, scorerId }),
        (g) => api.handOver(g.id, scorerId, g.version),
      ),
    [api, change],
  );

  return {
    game,
    failed,
    error,
    retry: () => setAttempt((n) => n + 1),
    shoot,
    undo,
    handOver,
  };
}

/** Sends changes to the server one at a time, in the order they were made. */
import { ApiError } from './api-client.ts';

/**
 * - `offline`: a change could not be sent. It is kept and sent again on the next push or retry.
 * - `signed-out`: the session has ended. Changes are kept until the player signs in again.
 * - `rejected`: the server refused a change, so it was dropped.
 */
export type SaveStatus = 'saved' | 'saving' | 'offline' | 'signed-out' | 'rejected';

type Task = () => Promise<void>;

const isSignedOut = (error: unknown) => error instanceof ApiError && error.status === 401;

const isRefusal = (error: unknown) =>
  error instanceof ApiError && error.status >= 400 && error.status < 500;

export function createSaveQueue(onStatus: (status: SaveStatus) => void) {
  const pending: Task[] = [];
  let running = false;

  async function run() {
    if (running || pending.length === 0) return;
    running = true;
    onStatus('saving');
    let outcome: SaveStatus = 'saved';

    while (pending.length > 0) {
      try {
        await pending[0]!();
      } catch (error) {
        if (isSignedOut(error)) {
          outcome = 'signed-out';
          break;
        }
        if (!isRefusal(error)) {
          outcome = 'offline';
          break;
        }
        outcome = 'rejected';
      }
      pending.shift();
    }

    running = false;
    onStatus(outcome);
  }

  return {
    push(task: Task) {
      pending.push(task);
      void run();
    },
    retry() {
      void run();
    },
  };
}

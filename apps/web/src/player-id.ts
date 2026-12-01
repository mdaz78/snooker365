/** The anonymous id this browser uses to keep its own progress. */
import { playerIdSchema } from '@snooker365/shared';

const STORAGE_KEY = 'snooker365.playerId';

/** `crypto.randomUUID` only exists on HTTPS and localhost, so build one from random bytes. */
function randomUuid(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
}

export function getPlayerId(): string {
  try {
    const stored = playerIdSchema.safeParse(localStorage.getItem(STORAGE_KEY));
    if (stored.success) return stored.data;
    const created = randomUuid();
    localStorage.setItem(STORAGE_KEY, created);
    return created;
  } catch {
    // Storage is blocked: progress will only last for this visit.
    return randomUuid();
  }
}

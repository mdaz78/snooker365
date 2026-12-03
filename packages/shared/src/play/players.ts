/**
 * People you play with. Most have an account. A guest player is someone without the app, added by
 * name by the person scoring, so their games can still be kept.
 */
import { z } from 'zod';

export interface Player {
  id: string;
  name: string;
  /** A picture from the sign-in provider, if there is one. */
  image: string | null;
  /** Present, and true, for someone without the app. A guest player can play but never score. */
  guest?: true;
}

/** A guest player, as the person who added them sees them. */
export interface GuestPlayer extends Player {
  guest: true;
  /** Makes the link that lets them take over their games once they join. */
  claimCode: string;
}

/** What a guest player's claim link shows before it is accepted. */
export interface Claim {
  guest: Player;
  /** Who added the guest and scored their games. */
  owner: Player;
  /** True when you added this guest yourself. */
  isYours: boolean;
}

export const newGuestSchema = z.strictObject({ name: z.string().trim().min(1).max(40) });
export type NewGuest = z.infer<typeof newGuestSchema>;

/** You, with the code that makes your invite link. */
export interface Me extends Player {
  inviteCode: string;
}

/** What an invite link shows before it is accepted. */
export interface Invite {
  from: Player;
  /** True when the link is your own. */
  isYours: boolean;
  alreadyFriends: boolean;
}

export const invitePath = (code: string) => `/invite/${code}`;

export const claimPath = (code: string) => `/claim/${code}`;

/** First letter of a name, for the square avatar. */
export const initialOf = (name: string) => name.trim().charAt(0).toUpperCase() || '?';

/** First name only, where space is short. */
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

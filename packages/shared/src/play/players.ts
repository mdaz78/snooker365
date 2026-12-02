/** People you play with. Everyone has an account; there are no guest players. */

export interface Player {
  id: string;
  name: string;
  /** A picture from the sign-in provider, if there is one. */
  image: string | null;
}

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

/** First letter of a name, for the square avatar. */
export const initialOf = (name: string) => name.trim().charAt(0).toUpperCase() || '?';

/** First name only, where space is short. */
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

import type { AppAuth } from '../src/auth.ts';

/** Tests sign in by naming a user in this header. Only the fake reads it. */
export const TEST_USER_HEADER = 'x-test-user';
/** The user's display name; their id when left out. */
export const TEST_NAME_HEADER = 'x-test-name';
/** Present when the user is a guest, trying the app without an account. */
export const TEST_GUEST_HEADER = 'x-test-guest';

export const fakeAuth: AppAuth = {
  handler: (_req, res) => {
    res.sendStatus(404);
  },
  getUser: async (req) => {
    const id = req.header(TEST_USER_HEADER);
    if (!id) return null;
    const isGuest = req.header(TEST_GUEST_HEADER) !== undefined;
    return { id, name: req.header(TEST_NAME_HEADER) ?? id, image: null, isGuest };
  },
};

import type { AppAuth } from '../src/auth.ts';

/** Tests sign in by naming a user in this header. Only the fake reads it. */
export const TEST_USER_HEADER = 'x-test-user';
/** The user's display name; their id when left out. */
export const TEST_NAME_HEADER = 'x-test-name';

export const fakeAuth: AppAuth = {
  handler: (_req, res) => {
    res.sendStatus(404);
  },
  getUser: async (req) => {
    const id = req.header(TEST_USER_HEADER);
    return id ? { id, name: req.header(TEST_NAME_HEADER) ?? id, image: null } : null;
  },
};

import type { AppAuth } from '../src/auth.ts';

/** Tests sign in by naming a user in this header. Only the fake reads it. */
export const TEST_USER_HEADER = 'x-test-user';

export const fakeAuth: AppAuth = {
  handler: (_req, res) => {
    res.sendStatus(404);
  },
  getUserId: async (req) => req.header(TEST_USER_HEADER) ?? null,
};

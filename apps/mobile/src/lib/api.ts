import { cacheContent } from '@snooker365/client';
import { createApiClient } from '@snooker365/shared';
import { betterAuth } from './auth-client.ts';
import { API_URL } from './config.ts';

/** The same API client as the web app, sending the session cookie that sign-in stored. */
export const api = cacheContent(
  createApiClient({
    baseUrl: API_URL,
    async fetch(url, init) {
      const cookie = await betterAuth.getCookie();
      return fetch(url, {
        ...init,
        headers: { ...init.headers, ...(cookie && { cookie }) },
        // The cookie is set by hand above; letting fetch add its own could send a stale one.
        credentials: 'omit',
      });
    },
  }),
);

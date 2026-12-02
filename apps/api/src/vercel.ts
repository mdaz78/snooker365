import { createApp } from './app.ts';
import { programme } from './programme/index.ts';
import { openProgressStore } from './progress/open-store.ts';

/**
 * The entry point on Vercel, which runs the app as a function instead of calling `listen`. Vercel
 * serves the web app itself, so this serves only the API.
 */
export default createApp({ programme, progressStore: openProgressStore() });
